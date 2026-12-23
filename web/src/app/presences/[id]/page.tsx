import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findPresence, presences } from '@/data/presences';
import { PresenceDetail } from '@/domains/gallery/components/presence-detail';
import '@/domains/gallery/gallery.css';

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return presences.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const presence = findPresence(id);
  if (!presence) return {};
  const { name: title, description } = presence;
  const url = `/presences/${id}`;
  const images = [{ url: presence.art.image ?? `/art/${id}.png`, width: 1024, height: 1024, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images },
    twitter: { card: 'summary', images }
  };
}

export default async function PresencePage({ params }: PageProps) {
  const presence = findPresence((await params).id);
  if (!presence) notFound();
  return <PresenceDetail presence={presence} />;
}
