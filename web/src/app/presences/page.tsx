import type { Metadata } from 'next';
import { PresenceGrid } from '@/domains/gallery/components/presence-grid';
import { galleryMessages } from '@/domains/gallery/messages';
import '@/domains/gallery/gallery.css';

const { title, description, intro } = galleryMessages;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/presences' },
  openGraph: { title, description, url: '/presences' }
};

export default function GalleryPage() {
  return (
    <div className="page gallery-page">
      <header>
        <h1 className="heading">{title}</h1>
        <p className="lead">{intro}</p>
      </header>
      <PresenceGrid />
    </div>
  );
}
