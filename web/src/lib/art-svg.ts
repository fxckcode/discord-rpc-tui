import type { PresenceArt } from '@/types';

/** The artwork as a standalone SVG, used to render the PNG that Discord loads. */
export function artToSvg({ background, shapes }: PresenceArt, size = 1024): string {
  const paths = shapes
    .map(({ fill, path }) => `<path d="${path}" fill="${fill}" fill-rule="evenodd"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/>${paths}</svg>`;
}

/** Text that stays readable on top of an artwork background. */
export function inkFor(background: string): string {
  const [red, green, blue] = [1, 3, 5].map(at => parseInt(background.slice(at, at + 2), 16));
  return (red * 299 + green * 587 + blue * 114) / 1000 > 125 ? '#12060a' : '#ffffff';
}
