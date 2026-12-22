'use client';

import { useState, type CSSProperties } from 'react';
import { Icon } from '@/components/atoms/icon';
import { PresenceArt } from '@/components/atoms/presence-art';
import { CopyButton } from '@/components/molecules/copy-button';
import { commonMessages } from '@/config/messages';
import { presences } from '@/data/presences';
import { toPrompt } from '@/lib/presence-commands';
import { ACTIVITY_VERBS, type ActivityType } from '@/types';
import { landingMessages } from '../../messages';

const { maker } = landingMessages;

/** Streaming needs a Twitch or YouTube link, so it is left out of this short form. */
const types: ActivityType[] = [0, 2, 3, 5];

export function PresenceMaker() {
  const [artIndex, setArtIndex] = useState(2);
  const [type, setType] = useState<ActivityType>(0);
  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [state, setState] = useState('');
  const [hasTimer, setHasTimer] = useState(true);
  const { art, name: artName, id: artId, activity } = presences[artIndex];

  const prompt = toPrompt({
    type,
    name: name.trim() || maker.name,
    details: details.trim(),
    state: state.trim(),
    largeImageUrl: activity.largeImageUrl,
    startTimestamp: hasTimer
  });
  const handleShuffle = () => {
    const step = 1 + Math.floor(Math.random() * (presences.length - 1));
    setArtIndex((artIndex + step) % presences.length);
  };

  return (
    <section
      id="create"
      className="maker"
      aria-labelledby="maker-title"
      style={{ '--tint': art.background } as CSSProperties}
    >
      <div className="maker__inner">
        <h2 id="maker-title" className="heading heading--medium">
          {maker.title}
        </h2>
        <div className="maker__form">
          <div className="maker__cover">
            <PresenceArt key={artId} art={art} label={artName} />
            <div className="maker__image">
              <label className="pick">
                <span>
                  <small>{maker.image}</small>
                  <strong>{artName}</strong>
                </span>
                <Icon name="down" />
                <select
                  aria-label={maker.image}
                  value={artId}
                  onChange={event => setArtIndex(presences.findIndex(({ id }) => id === event.target.value))}
                >
                  {presences.map(({ id, name: option }) => (
                    <option key={id} value={id}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="maker__shuffle" aria-label={maker.shuffle} onClick={handleShuffle}>
                <Icon name="shuffle" />
              </button>
            </div>
          </div>

          <div className="maker__fields">
            <label className="pick pick--short">
              <strong>{ACTIVITY_VERBS[type]}</strong>
              <Icon name="down" />
              <select
                aria-label={maker.type}
                value={type}
                onChange={event => setType(Number(event.target.value) as ActivityType)}
              >
                {types.map(value => (
                  <option key={value} value={value}>
                    {ACTIVITY_VERBS[value]}
                  </option>
                ))}
              </select>
            </label>
            <input
              className="maker__name"
              aria-label={maker.name}
              placeholder={maker.name}
              maxLength={40}
              value={name}
              onChange={event => setName(event.target.value)}
            />
            <div className="maker__rows">
              <label>
                <Icon name="text" />
                <span>{maker.details}</span>
                <input
                  placeholder={maker.detailsHint}
                  maxLength={60}
                  value={details}
                  onChange={event => setDetails(event.target.value)}
                />
              </label>
              <label>
                <Icon name="bubble" />
                <span>{maker.state}</span>
                <input
                  placeholder={maker.stateHint}
                  maxLength={60}
                  value={state}
                  onChange={event => setState(event.target.value)}
                />
              </label>
              <div>
                <Icon name="timer" />
                <span id="maker-elapsed">{maker.elapsed}</span>
                <button
                  type="button"
                  role="switch"
                  className="switch"
                  aria-checked={hasTimer}
                  aria-labelledby="maker-elapsed"
                  onClick={() => setHasTimer(!hasTimer)}
                />
              </div>
            </div>
            <CopyButton text={prompt} className="btn--large">
              {commonMessages.actions.copyPrompt}
            </CopyButton>
            <p className="maker__prompt">
              {maker.preview} {prompt}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
