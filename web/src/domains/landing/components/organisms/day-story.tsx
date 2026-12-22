'use client';

import type { CSSProperties } from 'react';
import { Mark } from '@/components/atoms/mark';
import { DiscordProfile } from '@/components/molecules/discord-profile';
import { formatMinute, useDayScroll } from '../../hooks/use-day-scroll';
import { landingMessages } from '../../messages';
import { dayMoments } from '../../scenes';

const { day } = landingMessages;
const ARC = 'M20 122Q620-84 1220 122';

export function DayStory() {
  const { index, changes, goTo, sectionRef, clockRef, pathRef, markerRef } = useDayScroll();
  const moment = dayMoments[index];
  const isDark = moment.tool === 'disconnect';

  return (
    <section id="day" ref={sectionRef} className="day" aria-labelledby="day-title">
      <div className="day__stage">
        <header className="day__header">
          <h2 id="day-title">{day.title}</h2>
          <a href="#auto">{day.skip}</a>
        </header>

        <svg className="day__arc" viewBox="0 0 1240 130" aria-hidden>
          <path ref={pathRef} d={ARC} />
          <path d={ARC} pathLength={1} className="day__arc-done" />
          <path d="M0 122H1240" className="day__horizon" />
          <g ref={markerRef} transform="translate(140 87)">
            <path d="M0-26 26 0 0 26-26 0Z" />
            <path d="M0-17 17 0 0 17-17 0Z" />
          </g>
        </svg>

        <div className="day__scene">
          <div className="day__story">
            <div ref={clockRef} className="day__clock" aria-hidden>
              {formatMinute(dayMoments[0].at)}
            </div>
            <div aria-live="polite">
              <div key={changes} className="day__words">
                <p className="day__say">
                  <span>{day.says}</span> {moment.scene.say}
                </p>
                <p className="day__note">{moment.note}</p>
                <p className="day__tool">
                  <Mark /> rpcraft {moment.tool}
                </p>
              </div>
            </div>
          </div>
          <div
            className="tinted day__profile"
            style={{ '--tint': isDark ? '#12121f' : moment.scene.art.background } as CSSProperties}
          >
            <DiscordProfile
              activity={isDark ? null : moment.scene.activity}
              art={moment.scene.art}
              label={day.profile}
              revealKey={changes}
              emptyText={day.empty}
              className="profile--compact"
            />
          </div>
        </div>

        <div className="day__times" role="group" aria-label={day.jump}>
          {dayMoments.map(({ at, label }, position) => (
            <button
              key={at}
              type="button"
              aria-pressed={position === index}
              style={{ '--index': position } as CSSProperties}
              onClick={() => goTo(position)}
            >
              <span className="day__bar" aria-hidden />
              {formatMinute(at)} <span className="day__label">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
