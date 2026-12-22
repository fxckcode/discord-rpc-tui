import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/icon';
import { PresenceArt } from '@/components/atoms/presence-art';
import { cn } from '@/lib/cn';
import { ACTIVITY_VERBS, type ActivityConfig, type PresenceArt as Artwork } from '@/types';

interface DiscordProfileProps {
  activity: ActivityConfig | null;
  art: Artwork;
  label: string;
  /** Changing it replays the pixel reveal over the image. */
  revealKey?: number;
  elapsed?: string;
  emptyText?: string;
  hasMessageBox?: boolean;
  className?: string;
}

const CELLS = Array.from({ length: 64 }, (_, index) => index);

function PixelReveal({ art }: { art: Artwork }) {
  return (
    <span className="profile__pixels" aria-hidden>
      {CELLS.map(index => (
        <span
          key={index}
          style={{
            background:
              (index * 7) % 5 === 0
                ? art.shapes[0]?.fill
                : (index * 3) % 7 === 0
                  ? art.shapes[1]?.fill
                  : 'var(--surface-deep)',
            animationDelay: `${(index % 8) * 55 + ((index * 37) % 11) * 34}ms`
          }}
        />
      ))}
    </span>
  );
}

function Line({ children }: { children: ReactNode }) {
  return children ? <span className="profile__line">{children}</span> : null;
}

/** A Discord profile card with the activity where Discord puts it. */
export function DiscordProfile({
  activity,
  art,
  label,
  revealKey = 0,
  elapsed,
  emptyText,
  hasMessageBox = false,
  className
}: DiscordProfileProps) {
  return (
    <div role="group" aria-label={label} className={cn('profile', className)}>
      <div className="profile__banner" aria-hidden />
      <div className="profile__body">
        <div className="profile__who">
          <span className="profile__avatar" aria-hidden>
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4.5" />
              <path d="M3 22A9 8 0 0 1 21 22Z" />
            </svg>
          </span>
          <span className="profile__name">
            you<small>Online</small>
          </span>
        </div>
        {activity ? (
          <div className="profile__activity">
            <span className="profile__verb">{ACTIVITY_VERBS[activity.type]}</span>
            <div className="profile__row">
              <span className="profile__image">
                <PresenceArt art={art} />
                {revealKey > 0 && <PixelReveal key={revealKey} art={art} />}
              </span>
              <span className="profile__text">
                <strong className="profile__line">{activity.name}</strong>
                <Line>{activity.details}</Line>
                <Line>{activity.state}</Line>
                {elapsed && (
                  <span className="profile__elapsed">
                    <Icon name="timer" />
                    {elapsed}
                  </span>
                )}
              </span>
            </div>
          </div>
        ) : (
          <p className="profile__empty">{emptyText}</p>
        )}
        {hasMessageBox && (
          <div className="profile__message" aria-hidden>
            Message @you
          </div>
        )}
      </div>
    </div>
  );
}
