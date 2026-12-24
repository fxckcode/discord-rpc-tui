'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ActivityCard } from '@/components/molecules/activity-card';
import { CopyButton } from '@/components/molecules/copy-button';
import { commonMessages } from '@/config/messages';
import { categories, presences } from '@/data/presences';
import { toPrompt } from '@/lib/presence-commands';
import { useStage } from '../../hooks/use-stage';
import { landingMessages } from '../../messages';

const { gallery, demo } = landingMessages;

/** Cards shown here; the gallery page has the rest. */
const SHOWN = 9;

export function GalleryShelf() {
  const { previewScene } = useStage();
  const [category, setCategory] = useState<string>(gallery.all);
  const list = presences.filter(presence => category === gallery.all || presence.category === category);

  return (
    <section id="gallery" className="gallery section" aria-labelledby="gallery-title">
      <header className="section__header">
        <h2 id="gallery-title" className="heading">
          {gallery.title}
        </h2>
        <div className="chips" role="group" aria-label={gallery.filter}>
          {[gallery.all, ...categories].map(name => (
            <button key={name} type="button" className="chip" aria-pressed={name === category} onClick={() => setCategory(name)}>
              {name}
            </button>
          ))}
        </div>
      </header>

      <ul className="presence-grid">
        {list.slice(0, SHOWN).map(({ id, name, art, activity }) => (
          <li key={id} className="presence-grid__card">
            <ActivityCard
              activity={activity}
              art={art}
              elapsed={gallery.elapsed}
              title={text => <Link href={`/presences/${id}`}>{text}</Link>}
            />
            <div className="presence-grid__actions">
              <CopyButton text={toPrompt(activity)}>{commonMessages.actions.copyPrompt}</CopyButton>
              <a
                className="btn btn--quiet"
                href="#demo"
                onClick={() => previewScene({ say: demo.useFromGallery(name), art, activity })}
              >
                {gallery.preview}
              </a>
            </div>
          </li>
        ))}
      </ul>

      <div className="presence-grid__more">
        <Link className="btn btn--quiet" href="/presences">
          {gallery.seeAll(presences.length)}
        </Link>
        <a className="btn btn--quiet" href="#create">
          {gallery.add}
        </a>
      </div>
    </section>
  );
}
