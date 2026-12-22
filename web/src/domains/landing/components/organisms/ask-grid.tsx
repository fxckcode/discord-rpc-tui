'use client';

import type { CSSProperties } from 'react';
import { Icon } from '@/components/atoms/icon';
import { commonMessages } from '@/config/messages';
import { useClipboard } from '@/hooks/use-clipboard';
import { askExamples, landingMessages } from '../../messages';

type Example = (typeof askExamples)[number];

function AskCard({ text, note, icon, color }: Example) {
  const { status, copy } = useClipboard();
  const { copied, copyBlocked } = commonMessages.actions;

  return (
    <button type="button" className="ask" style={{ '--hue': color } as CSSProperties} onClick={() => copy(text)}>
      <Icon name={icon} />
      <span>
        <strong>{text}</strong>
        <span aria-live="polite">{status === 'copied' ? copied : status === 'blocked' ? copyBlocked : note}</span>
      </span>
    </button>
  );
}

export function AskGrid() {
  return (
    <section id="ask" className="asks section" aria-labelledby="ask-title">
      <header className="section__header">
        <h2 id="ask-title" className="heading">
          {landingMessages.asks.title}
        </h2>
        <p>{landingMessages.asks.body}</p>
      </header>
      <div className="asks__grid">
        {askExamples.map(example => (
          <AskCard key={example.text} {...example} />
        ))}
      </div>
    </section>
  );
}
