import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/icon';
import { PresenceArt } from '@/components/atoms/presence-art';
import { ACTIVITY_VERBS, type ActivityConfig, type PresenceArt as Artwork } from '@/types';

interface ActivityCardProps {
  activity: ActivityConfig;
  art: Artwork;
  elapsed: string;
  /** The first line, usually a link to the presence. */
  title: (text: string) => ReactNode;
}

/** An activity as Discord lays it out: only "Playing" keeps the name below its header. */
export function ActivityCard({ activity, art, elapsed, title }: ActivityCardProps) {
  const { type, name = '', details, state } = activity;
  const isPlaying = type === 0;
  const verb = isPlaying ? ACTIVITY_VERBS[type] : `${ACTIVITY_VERBS[type]} ${name}`;
  const [heading = name, ...lines] = [isPlaying ? name : details, isPlaying ? details : state, isPlaying ? state : name].filter(
    (line): line is string => Boolean(line)
  );

  return (
    <div className="profile__activity">
      <span className="profile__verb profile__line">{verb}</span>
      <div className="profile__row">
        <span className="profile__image">
          <PresenceArt art={art} />
        </span>
        <span className="profile__text">
          <strong className="profile__line">{title(heading)}</strong>
          {lines.map(line => (
            <span key={line} className="profile__line">
              {line}
            </span>
          ))}
          <span className="profile__elapsed">
            <Icon name="timer" />
            {elapsed}
          </span>
        </span>
      </div>
    </div>
  );
}
