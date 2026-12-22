'use client';

import type { CSSProperties, PointerEvent } from 'react';
import { Icon } from '@/components/atoms/icon';
import { Mark } from '@/components/atoms/mark';
import { DiscordProfile } from '@/components/molecules/discord-profile';
import { cn } from '@/lib/cn';
import { useAgentDemo } from '../../hooks/use-agent-demo';
import { landingMessages } from '../../messages';
import { TypedLine } from '../molecules/typed-line';

const { hero, demo } = landingMessages;

const formatSeconds = (value: number) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;

function handleTilt({ currentTarget, clientX, clientY, pointerType }: PointerEvent<HTMLElement>) {
  if (pointerType !== 'mouse') return;
  const box = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty('--ry', `${(((clientX - box.left) / box.width - 0.5) * 9).toFixed(2)}deg`);
  currentTarget.style.setProperty('--rx', `${((0.5 - (clientY - box.top) / box.height) * 9).toFixed(2)}deg`);
}

function handleTiltEnd({ currentTarget }: PointerEvent<HTMLElement>) {
  currentTarget.style.setProperty('--ry', '0deg');
  currentTarget.style.setProperty('--rx', '0deg');
}

export function Hero() {
  const { run, phase, shown, seconds, agent, isPlaying, canPlay, handleToggle, handleNextAgent } = useAgentDemo();
  const hasStarted = run.id > 0;
  const isCalling = phase !== 'typing';
  const isSent = phase === 'sent' || phase === 'shown';
  const { activity } = isCalling ? run.scene : shown.scene;

  return (
    <section id="top" className="hero section">
      <div className="hero__intro">
        <h1 className="hero__title">
          {hero.titleStart}
          <br />
          {hero.titleEnd}
        </h1>
        <div className="hero__lead">
          <p>{hero.body}</p>
          <a className="btn btn--primary btn--large" href="#connect">
            {hero.action}
          </a>
        </div>
      </div>

      <div id="demo" className="demo">
        <div className="demo__bar">
          <p>{demo.intro}</p>
          <button type="button" className="demo__agent" title={demo.nextAgent} onClick={handleNextAgent}>
            {demo.shownWith} <strong key={agent}>{agent}</strong>
            <Icon name="next" />
          </button>
          {canPlay && (
            <button
              type="button"
              className="round-btn demo__toggle"
              aria-label={isPlaying ? demo.pause : demo.play}
              onClick={handleToggle}
            >
              <Icon name={isPlaying ? 'pause' : 'play'} />
            </button>
          )}
        </div>

        <div className="demo__stage">
          <div className="panel demo__chat" key={`chat-${run.id}`}>
            <p className="demo__say">
              <span className="demo__speaker">{agent}</span>
              <TypedLine text={run.scene.say} isAnimated={hasStarted} />
            </p>
            <div className={cn('demo__call', isCalling && 'is-visible')}>
              <span className="demo__tool">
                <Mark />
                {demo.tool}
              </span>
              <dl>
                {(['name', 'details', 'state'] as const).map(field => (
                  <div key={field}>
                    <dt>{field}</dt>
                    <dd>{activity[field]}</dd>
                  </div>
                ))}
              </dl>
              <span className={cn('demo__result', isSent && 'is-visible')}>{demo.result}</span>
            </div>
            <p className={cn('demo__done', phase === 'shown' && 'is-visible')}>
              {demo.done(shown.scene.activity.name ?? '')}
            </p>
          </div>

          <svg className="demo__wire" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
            <path d="M0 5H100" />
            {phase === 'sent' && <path d="M0 5H100" pathLength={1} className="demo__signal" />}
          </svg>

          <div
            className="demo__tile"
            style={{ '--tint': shown.scene.art.background } as CSSProperties}
            onPointerMove={handleTilt}
            onPointerLeave={handleTiltEnd}
          >
            <div className="tinted demo__profile">
              <DiscordProfile
                activity={shown.scene.activity}
                art={shown.scene.art}
                label={demo.profile}
                revealKey={shown.id}
                elapsed={formatSeconds(seconds)}
                hasMessageBox
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
