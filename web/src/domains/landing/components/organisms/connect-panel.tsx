'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { Mark } from '@/components/atoms/mark';
import { CopyButton } from '@/components/molecules/copy-button';
import { agentSetups } from '@/data/agent-setups';
import { landingMessages } from '../../messages';

const { connect } = landingMessages;

export function ConnectPanel() {
  const [selected, setSelected] = useState(0);
  const setup = agentSetups[selected];

  return (
    <section id="connect" className="connect section" aria-labelledby="connect-title">
      <h2 id="connect-title" className="heading">
        {connect.titleStart}
        <br />
        {connect.titleEnd}
      </h2>
      <div className="connect__layout">
        <div
          className="connect__agents"
          role="group"
          aria-label={connect.choose}
          style={{ '--selected': selected } as CSSProperties}
        >
          <span className="connect__cursor" aria-hidden>
            <Mark />
          </span>
          {agentSetups.map(({ name, command }, index) => (
            <button key={name} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
              {name}
              <span className="mono">{command}</span>
            </button>
          ))}
        </div>

        <ol className="panel panel--drawn connect__steps">
          <li>
            <div className="connect__step-bar">
              <h3>{connect.install.title}</h3>
              <CopyButton text={connect.install.command} variant="quiet">
                {connect.install.copy}
              </CopyButton>
            </div>
            <pre>{connect.install.command}</pre>
            <p>
              {connect.install.needs} <Link href="/docs#client-id">{connect.install.clientId}</Link>.
            </p>
          </li>
          <li>
            <h3>2. {setup.title}</h3>
            <pre key={setup.name} className="field connect__code">
              {setup.code}
            </pre>
            <CopyButton key={`copy-${setup.name}`} text={setup.code} className="btn--large">
              {setup.isConfig ? connect.copyConfig : connect.copyCommand}
            </CopyButton>
          </li>
          <li>
            <h3>{connect.check.title}</h3>
            <p>
              {setup.check} {connect.check.say}
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
