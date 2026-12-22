'use client';

import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/atoms/icon';
import { PresenceArt } from '@/components/atoms/presence-art';
import { CopyButton } from '@/components/molecules/copy-button';
import { commonMessages } from '@/config/messages';
import { categories, presences } from '@/data/presences';
import { inkFor } from '@/lib/art-svg';
import { toPrompt } from '@/lib/presence-commands';
import { useStage } from '../../hooks/use-stage';
import { landingMessages } from '../../messages';

const { gallery, demo } = landingMessages;

export function GalleryShelf() {
  const { previewScene } = useStage();
  const shelfRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<string>(gallery.all);
  const [index, setIndex] = useState(0);
  const list = presences.filter(presence => category === gallery.all || presence.category === category);
  const current = list[index];

  const open = (next: number) => {
    setIndex(next);
    const shelf = shelfRef.current;
    if (!shelf) return;
    // Centre it with the widths it will settle at, not the ones it has mid-transition.
    const styles = getComputedStyle(shelf);
    const closed = parseFloat(styles.getPropertyValue('--spine'));
    const opened = parseFloat(styles.getPropertyValue('--spine-open'));
    shelf.scrollTo({ left: Math.max(0, next * (closed + 8) - (shelf.clientWidth - opened) / 2) });
  };
  const handleStep = (step: number) => open((index + step + list.length) % list.length);
  const handleFilter = (next: string) => {
    setCategory(next);
    open(0);
  };
  const handlePreview = () =>
    previewScene({ say: demo.useFromGallery(current.name), art: current.art, activity: current.activity });

  return (
    <section id="gallery" className="gallery section" aria-labelledby="gallery-title">
      <header className="section__header">
        <h2 id="gallery-title" className="heading">
          {gallery.title}
        </h2>
        <div className="chips" role="group" aria-label={gallery.filter}>
          {[gallery.all, ...categories].map(name => (
            <button key={name} type="button" className="chip" aria-pressed={name === category} onClick={() => handleFilter(name)}>
              {name}
            </button>
          ))}
        </div>
      </header>

      <div ref={shelfRef} className="shelf" role="group" aria-label={gallery.shelf}>
        {list.map(({ id, name, art }, position) => (
          <button
            key={id}
            type="button"
            className="spine"
            aria-label={name}
            aria-pressed={position === index}
            style={{ '--art': art.background, '--ink': inkFor(art.background) } as CSSProperties}
            onClick={() => open(position)}
          >
            <PresenceArt art={art} hasBackground={false} />
            <span aria-hidden>{name}</span>
          </button>
        ))}
        <article className="shelf__yours">
          <Icon name="image" />
          <h3>{gallery.yours}</h3>
          <p>{gallery.yoursBody}</p>
          <a className="btn btn--primary" href="#create">
            {gallery.add}
          </a>
        </article>
      </div>

      <div className="gallery__footer">
        <div aria-live="polite">
          <div key={current.id} className="gallery__current">
            <h3>
              <Link href={`/presences/${current.id}`}>{current.name}</Link>
            </h3>
            <p>{current.activity.state}</p>
            <p>{current.activity.details}</p>
          </div>
        </div>
        <div className="gallery__controls">
          <button type="button" className="round-btn" aria-label={gallery.previous} onClick={() => handleStep(-1)}>
            <Icon name="previous" />
          </button>
          <span>
            {index + 1} / {list.length}
          </span>
          <button type="button" className="round-btn" aria-label={gallery.next} onClick={() => handleStep(1)}>
            <Icon name="next" />
          </button>
          <CopyButton key={current.id} text={toPrompt(current.activity)}>
            {commonMessages.actions.copyPrompt}
          </CopyButton>
          <a className="btn btn--quiet" href="#demo" onClick={handlePreview}>
            {gallery.preview}
          </a>
        </div>
      </div>
    </section>
  );
}
