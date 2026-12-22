'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PresenceArt } from '@/components/atoms/presence-art';
import { siteConfig } from '@/config/site';
import { categories, presences } from '@/data/presences';
import { galleryMessages } from '../messages';

const { all, filter, add } = galleryMessages;

export function PresenceGrid() {
  const [category, setCategory] = useState<string>(all);
  const list = presences.filter(presence => category === all || presence.category === category);

  return (
    <>
      <div className="chips" role="group" aria-label={filter}>
        {[all, ...categories].map(name => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={name === category}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <ul className="covers">
        {list.map(({ id, name, art, activity }) => (
          <li key={id}>
            <Link href={`/presences/${id}`} className="cover">
              <span className="cover__art">
                <PresenceArt art={art} />
              </span>
              <strong>{name}</strong>
              <span>{activity.state}</span>
            </Link>
          </li>
        ))}
        <li>
          <a href={siteConfig.links.contributing} className="cover">
            <span className="cover__art cover__art--empty">{add.action}</span>
            <strong>{add.title}</strong>
            <span>{add.body}</span>
          </a>
        </li>
      </ul>
    </>
  );
}
