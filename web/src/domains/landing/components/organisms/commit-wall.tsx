'use client';

import { useState, type CSSProperties } from 'react';
import { landingMessages } from '../../messages';
import type { CommitEntry } from '../../repository';

const { commits: messages } = landingMessages;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export function CommitWall({ commits }: { commits: CommitEntry[] }) {
  const [hint, setHint] = useState<string>(messages.hint);

  return (
    <>
      <div className="wall">
        {commits.map(({ sha, url, author, title, date }, index) => {
          const description = `${title}. ${author}, ${formatDate(date)}`;
          const show = () => setHint(description);
          const share = index / commits.length;
          return (
            <a
              key={sha}
              href={url}
              className="wall__commit"
              aria-label={description}
              style={
                {
                  '--light': (0.25 + share * 0.75).toFixed(2),
                  animationRange: `cover ${(12 + share * 22).toFixed(1)}% cover ${(19 + share * 22).toFixed(1)}%`
                } as CSSProperties
              }
              onMouseEnter={show}
              onFocus={show}
            />
          );
        })}
        <a
          href="#contribute"
          className="wall__next"
          aria-label={messages.yourCommit}
          onMouseEnter={() => setHint(messages.yours)}
          onFocus={() => setHint(messages.yours)}
        />
      </div>
      <p className="wall__hint" aria-live="polite">
        {hint}
      </p>
    </>
  );
}
