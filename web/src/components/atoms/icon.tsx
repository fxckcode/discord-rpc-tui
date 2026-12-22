import { cn } from '@/lib/cn';

const paths = {
  target: 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8M17 4h3v3',
  swap: 'M4 8h13l-3-3M20 16H7l3 3',
  list: 'M5 6h.01M9 6h10M5 12h.01M9 12h10M5 18h.01M9 18h10',
  pulse: 'M3 12h4l3-7 4 14 3-7h4',
  image:
    'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 8.5h.01',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z',
  bubble:
    'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-5 4v-4a2 2 0 0 1-2-2z',
  alert: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v5M12 16.5h.01',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  file: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  book: 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h10',
  text: 'M5 7h14M5 12h14M5 17h8',
  timer: 'M12 4a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 8.5V13l3 2M10 1.5h4',
  shuffle:
    'M4 7h3c5 0 5 10 10 10h3M4 17h3c1.7 0 2.8-1.2 3.7-2.7M13.3 9.7C14.2 8.2 15.3 7 17 7h3M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5',
  external: 'M8 16 16 8M9.5 8H16v6.5',
  down: 'M8 10l4 4 4-4',
  previous: 'M14 7l-5 5 5 5',
  next: 'M10 7l5 5-5 5',
  menu: 'M4 8h16M4 16h16',
  close: 'M6 6l12 12M18 6 6 18',
  play: 'M8 5l11 7-11 7z',
  pause: 'M9 6v12M15 6v12'
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('icon', className)}>
      <path d={paths[name]} />
    </svg>
  );
}
