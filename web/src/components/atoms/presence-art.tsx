import Image from 'next/image';
import { cn } from '@/lib/cn';
import type { PresenceArt as Artwork } from '@/types';

interface PresenceArtProps {
  art: Artwork;
  /** Describes the image. Leave it out when nearby text already names the presence. */
  label?: string;
  hasBackground?: boolean;
  className?: string;
}

export function PresenceArt({ art, label, hasBackground = true, className }: PresenceArtProps) {
  if (art.image) {
    return (
      <Image
        src={art.image}
        width={360}
        height={360}
        unoptimized
        className={cn('art', className)}
        alt={label ?? ''}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 96 96"
      className={cn('art', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {hasBackground && <rect width="96" height="96" fill={art.background} />}
      {art.shapes.map(({ fill, path }) => (
        <path key={path} d={path} fill={fill} fillRule="evenodd" />
      ))}
    </svg>
  );
}
