import { siteConfig } from '@/config/site';
import type { Presence } from '@/types';

/** The image Discord shows: an animated WebP in /public/gallery, so there is nothing to upload. */
const galleryUrl = (id: string) => `${siteConfig.url}/gallery/${id}.webp`;

type PhotoEntry = Pick<Presence, 'id' | 'name' | 'description' | 'category' | 'tags'> &
  Pick<Presence['activity'], 'details' | 'state' | 'type'> & {
    /** Shown behind the picture and used to tint the page. */
    background: string;
    credit: NonNullable<Presence['credit']>;
  };

/** A presence with no flat artwork, only its animation. */
function photo({ background, details, state, type, ...entry }: PhotoEntry): Presence {
  return {
    ...entry,
    activity: {
      name: entry.name,
      details,
      state,
      type,
      largeImageUrl: galleryUrl(entry.id),
      largeImageText: entry.name
    },
    art: { background, shapes: [], image: `/gallery/${entry.id}.webp` }
  };
}

const pexelsVideo = (id: number, author: string) =>
  ({ author, url: `https://www.pexels.com/video/${id}/`, license: 'Pexels License' }) as const;

const entries: Presence[] = [
  {
    id: 'engineering-reality',
    name: 'Engineering Reality',
    description: 'For days of TypeScript, systems and inference.',
    category: 'Coding',
    featured: true,
    activity: {
      name: 'Engineering Reality',
      state: 'Crafting your presence',
      details: 'TypeScript · Systems · Inference',
      type: 0,
      largeImageUrl: galleryUrl('engineering-reality'),
      largeImageText: 'Engineering Reality'
    },
    credit: pexelsVideo(7140928, 'MrColo'),
    art: {
      image: '/gallery/engineering-reality.webp',
      background: '#25233F',
      shapes: [
        { fill: '#F5F4F8', path: 'M48 12 L79 30 V66 L48 84 L17 66 V30Z' },
        { fill: '#FF5A1F', path: 'M48 33 L63 48 L48 63 L33 48Z' }
      ]
    },
    tags: ['typescript', 'ai', 'engineering', 'minimal']
  },
  {
    id: 'midnight-code',
    name: 'Midnight Code',
    description:
      'Late night coding session. Headphones on, terminal open, building the next big thing.',
    category: 'Coding',
    activity: {
      name: 'Midnight Code',
      state: 'Headphones on · Terminal open',
      details: 'Building the next big thing',
      type: 0,
      largeImageUrl: galleryUrl('midnight-code'),
      largeImageText: 'Midnight Code'
    },
    credit: pexelsVideo(13522186, 'Raddy'),
    art: {
      image: '/gallery/midnight-code.webp',
      background: '#4A2380',
      shapes: [
        { fill: '#FFC940', path: 'M56 14 A34 34 0 1 0 82 62 A28 28 0 0 1 56 14Z' },
        { fill: '#F5F4F8', path: 'M60 74h24v7h-24Z' }
      ]
    },
    tags: ['coding', 'night', 'terminal', 'developer']
  },
  {
    id: 'lost-in-the-woods',
    name: 'Lost in the Woods',
    description:
      'Reading docs, following trails and coming back with answers.',
    category: 'Coding',
    activity: {
      name: 'Lost in the Woods',
      state: 'Deep in documentation',
      details: 'Reading · Learning · Emerging with knowledge',
      type: 0,
      largeImageUrl: galleryUrl('lost-in-the-woods'),
      largeImageText: 'Lost in the Woods'
    },
    credit: pexelsVideo(18360083, 'Florian Delée'),
    art: {
      image: '/gallery/lost-in-the-woods.webp',
      background: '#0F5B45',
      shapes: [
        { fill: '#9BE0C0', path: 'M32 16 L58 80 H6Z' },
        { fill: '#FFC940', path: 'M66 36 L90 80 H42Z' }
      ]
    },
    tags: ['research', 'learning', 'docs', 'deep-dive']
  },
  {
    id: 'aether-music',
    name: 'Aether Waves',
    description:
      'Floating through ambient soundscapes. Perfect for deep work and creative flow.',
    category: 'Music',
    featured: true,
    activity: {
      name: 'Aether Waves',
      state: 'Floating through ambient soundscapes',
      details: 'Deep work · Creative flow',
      type: 2,
      largeImageUrl: galleryUrl('aether-music'),
      largeImageText: 'Aether Waves'
    },
    credit: pexelsVideo(7794285, 'Dan Cristian Pădureț'),
    art: {
      image: '/gallery/aether-music.webp',
      background: '#C9B8FF',
      shapes: [
        { fill: '#4A2380', path: 'M0 32C16 12 32 12 48 32S80 52 96 32V46C80 66 64 66 48 46S16 26 0 46Z' },
        { fill: '#FF5A1F', path: 'M0 58C16 38 32 38 48 58S80 78 96 58V72C80 92 64 92 48 72S16 52 0 72Z' }
      ]
    },
    tags: ['music', 'ambient', 'focus', 'lofi']
  },
  {
    id: 'vinyl-crackle',
    name: 'Vinyl Crackle',
    description:
      'Warm analog tones spinning on the turntable. Classic records, timeless sound.',
    category: 'Music',
    activity: {
      name: 'Vinyl Crackle',
      state: 'Warm analog tones',
      details: 'Classic records · Timeless sound',
      type: 2,
      largeImageUrl: galleryUrl('vinyl-crackle'),
      largeImageText: 'Vinyl Crackle'
    },
    credit: pexelsVideo(3116498, 'Atakan Ozkan'),
    art: {
      image: '/gallery/vinyl-crackle.webp',
      background: '#FF5A1F',
      shapes: [
        { fill: '#1B1626', path: 'M12 48a36 36 0 1 0 72 0a36 36 0 1 0 -72 0Z' },
        { fill: '#FFC940', path: 'M34 48a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM45 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z' }
      ]
    },
    tags: ['music', 'vinyl', 'analog', 'classic']
  },
  {
    id: 'synthwave-city',
    name: 'Synthwave City',
    description:
      'Cruising through a neon-lit metropolis at midnight. Retro future vibes.',
    category: 'Music',
    activity: {
      name: 'Synthwave City',
      state: 'Neon-lit metropolis',
      details: 'Retro future · Midnight cruise',
      type: 2,
      largeImageUrl: galleryUrl('synthwave-city'),
      largeImageText: 'Synthwave City'
    },
    credit: pexelsVideo(32031047, 'Dibakar Roy'),
    art: {
      image: '/gallery/synthwave-city.webp',
      background: '#4A2380',
      shapes: [
        { fill: '#FF5A1F', path: 'M14 56 A34 34 0 0 1 82 56Z' },
        { fill: '#FFA6CB', path: 'M8 62h80v6h-80ZM16 72h64v5h-64ZM26 81h44v4h-44Z' }
      ]
    },
    tags: ['synthwave', 'retro', 'neon', 'chill']
  },
  {
    id: 'storm-chaser',
    name: 'Storm Chaser',
    description:
      'Racing through the open world. Every corner brings a new challenge, every storm a new story.',
    category: 'Gaming',
    featured: true,
    activity: {
      name: 'Storm Chaser',
      state: 'Racing through the open world',
      details: 'Every storm tells a story',
      type: 0,
      largeImageUrl: galleryUrl('storm-chaser'),
      largeImageText: 'Storm Chaser'
    },
    credit: pexelsVideo(32943917, 'JONATHAN ZAVALA'),
    art: {
      image: '/gallery/storm-chaser.webp',
      background: '#2C3CD0',
      shapes: [
        { fill: '#FFC940', path: 'M56 8 L24 52 H44 L36 88 L74 40 H52Z' },
        { fill: '#F5F4F8', path: 'M4 24h22v5h-22ZM0 36h16v5h-16ZM76 58h20v5h-20ZM66 70h26v5h-26Z' }
      ]
    },
    tags: ['gaming', 'open-world', 'adventure', 'racing']
  },
  {
    id: 'last-sanctuary',
    name: 'Last Sanctuary',
    description:
      'Building, surviving, thriving. In a world of chaos, your base is your fortress.',
    category: 'Gaming',
    activity: {
      name: 'Last Sanctuary',
      state: 'Building · Surviving · Thriving',
      details: 'My fortress in a world of chaos',
      type: 0,
      largeImageUrl: galleryUrl('last-sanctuary'),
      largeImageText: 'Last Sanctuary'
    },
    credit: pexelsVideo(36425432, 'Jester J'),
    art: {
      image: '/gallery/last-sanctuary.webp',
      background: '#9BE0C0',
      shapes: [
        { fill: '#0F5B45', path: 'M14 84V38H27V48H39V38H57V48H69V38H82V84Z' },
        { fill: '#FF5A1F', path: 'M40 84V68A8 8 0 0 1 56 68V84ZM46 38V10L66 18L50 26V38Z' }
      ]
    },
    tags: ['gaming', 'survival', 'building', 'base']
  },
  {
    id: 'pixel-quest',
    name: 'Pixel Quest',
    description:
      'Exploring retro worlds one tile at a time. 16-bit dreams never die.',
    category: 'Gaming',
    activity: {
      name: 'Pixel Quest',
      state: 'Exploring retro worlds',
      details: '16-bit dreams never die',
      type: 0,
      largeImageUrl: galleryUrl('pixel-quest'),
      largeImageText: 'Pixel Quest'
    },
    credit: pexelsVideo(9807885, 'Petkevich Evgeniy'),
    art: {
      image: '/gallery/pixel-quest.webp',
      background: '#25233F',
      shapes: [
        { fill: '#FFA6CB', path: 'M24 20h16v8h-16ZM56 20h16v8h-16ZM16 28h64v20h-64ZM24 48h48v8h-48ZM32 56h32v8h-32ZM40 64h16v8h-16Z' },
        { fill: '#F5F4F8', path: 'M24 28h8v8h-8Z' }
      ]
    },
    tags: ['gaming', 'retro', 'pixel', 'adventure']
  },
  {
    id: 'dungeon-delver',
    name: 'Dungeon Delver',
    description:
      'Deep beneath the surface, uncovering ancient secrets and facing unknown horrors.',
    category: 'Gaming',
    activity: {
      name: 'Dungeon Delver',
      state: 'Uncovering ancient secrets',
      details: 'Deep beneath the surface',
      type: 0,
      largeImageUrl: galleryUrl('dungeon-delver'),
      largeImageText: 'Dungeon Delver'
    },
    credit: pexelsVideo(7483320, 'Vladimir Vladimir'),
    art: {
      image: '/gallery/dungeon-delver.webp',
      background: '#C9B8FF',
      shapes: [
        { fill: '#2C3CD0', path: 'M14 88V46A34 34 0 0 1 82 46V88Z' },
        { fill: '#FFC940', path: 'M30 88V76H42V64H54V52H66V88Z' }
      ]
    },
    tags: ['gaming', 'dungeon', 'rpg', 'exploration']
  },
  {
    id: 'art-studio',
    name: 'Art Studio',
    description:
      'Creating something from nothing. Digital canvas, infinite possibilities.',
    category: 'Creative',
    activity: {
      name: 'Art Studio',
      state: 'Creating from nothing',
      details: 'Digital canvas · Infinite possibilities',
      type: 0,
      largeImageUrl: galleryUrl('art-studio'),
      largeImageText: 'Art Studio'
    },
    credit: pexelsVideo(8321930, 'Tima Miroshnichenko'),
    art: {
      image: '/gallery/art-studio.webp',
      background: '#FFC940',
      shapes: [
        { fill: '#2C3CD0', path: 'M12 58C12 26 42 10 64 18C90 28 72 46 84 56C94 68 72 86 48 84C26 84 12 76 12 58Z' },
        { fill: '#F5F4F8', path: 'M27 42a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM49 34a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM33 66a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z' }
      ]
    },
    tags: ['creative', 'art', 'design', 'drawing']
  },
  {
    id: 'pixel-perfect',
    name: 'Pixel Perfect',
    description:
      'Every pixel placed with intention, for days of interface work.',
    category: 'Creative',
    featured: true,
    activity: {
      name: 'Pixel Perfect',
      state: 'Every pixel with intention',
      details: 'Design is how it works',
      type: 0,
      largeImageUrl: galleryUrl('pixel-perfect'),
      largeImageText: 'Pixel Perfect'
    },
    credit: pexelsVideo(20466691, 'Jakub Zerdzicki'),
    art: {
      image: '/gallery/pixel-perfect.webp',
      background: '#FFA6CB',
      shapes: [
        { fill: '#1B1626', path: 'M22 22h52v52h-52ZM28 28h40v40h-40Z' },
        { fill: '#FF5A1F', path: 'M16 16h14v14h-14ZM66 16h14v14h-14ZM16 66h14v14h-14ZM66 66h14v14h-14Z' }
      ]
    },
    tags: ['design', 'ui', 'creative', 'minimal']
  },
  {
    id: 'photo-walk',
    name: 'Photo Walk',
    description:
      'Chasing the golden hour light. Street photography, urban landscapes, candid moments.',
    category: 'Creative',
    activity: {
      name: 'Photo Walk',
      state: 'Chasing golden hour light',
      details: 'Street photography · Urban landscapes',
      type: 0,
      largeImageUrl: galleryUrl('photo-walk'),
      largeImageText: 'Photo Walk'
    },
    credit: pexelsVideo(13633624, 'Erik Mclean'),
    art: {
      image: '/gallery/photo-walk.webp',
      background: '#FF5A1F',
      shapes: [
        { fill: '#FFC940', path: 'M38 38a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z' },
        { fill: '#1B1626', path: 'M0 96V50H18V62H32V34H50V66H66V54H96V96Z' }
      ]
    },
    tags: ['photography', 'creative', 'urban', 'golden-hour']
  },
  {
    id: 'coffee-chat',
    name: 'Coffee Chat',
    description:
      'Catching up with friends over a warm cup. Good conversations, better coffee.',
    category: 'Social',
    activity: {
      name: 'Coffee Chat',
      state: 'Good conversations, better coffee',
      details: 'Catching up with friends',
      type: 0,
      largeImageUrl: galleryUrl('coffee-chat'),
      largeImageText: 'Coffee Chat'
    },
    credit: pexelsVideo(9534789, 'max laurell'),
    art: {
      image: '/gallery/coffee-chat.webp',
      background: '#9BE0C0',
      shapes: [
        { fill: '#1B1626', path: 'M16 38H68V44H75A12 12 0 0 1 75 68H66A20 20 0 0 1 48 82H36A20 20 0 0 1 16 62ZM68 52V60H74A4 4 0 0 0 74 52Z' },
        { fill: '#FF5A1F', path: 'M29 12h7v18h-7ZM46 18h7v12h-7Z' }
      ]
    },
    tags: ['social', 'chill', 'friends', 'coffee']
  },
  {
    id: 'chill-zone',
    name: 'Chill Zone',
    description: 'On break. Recharging. Be back in a bit with fresh energy.',
    category: 'Social',
    activity: {
      name: 'Chill Zone',
      state: 'AFK · Recharging',
      details: 'Be back with fresh energy',
      type: 0,
      largeImageUrl: galleryUrl('chill-zone'),
      largeImageText: 'Chill Zone'
    },
    credit: pexelsVideo(31042229, 'Polat Eyyüp Albayrak'),
    art: {
      image: '/gallery/chill-zone.webp',
      background: '#2C3CD0',
      shapes: [
        { fill: '#C9B8FF', path: 'M14 48a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z' },
        { fill: '#1B1626', path: 'M35 33h9v30h-9ZM52 33h9v30h-9Z' }
      ]
    },
    tags: ['afk', 'break', 'chill', 'social']
  },
  photo({
    id: 'money-moves',
    name: 'Money Moves',
    description: 'Counting the stack, one bill at a time.',
    category: 'Social',
    details: 'Counting the stack',
    state: 'Do not disturb',
    type: 0,
    background: '#101012',
    credit: pexelsVideo(34579096, 'SHOX ART'),
    tags: ['money', 'gif', 'dark']
  }),
  photo({
    id: 'red-drift',
    name: 'Red Drift',
    description: 'Tail lights, tyre smoke and one more lap.',
    category: 'Gaming',
    details: 'Sideways all night',
    state: 'Smoke in the mirrors',
    type: 5,
    background: '#2A0D0D',
    credit: pexelsVideo(35099114, 'Videas'),
    tags: ['cars', 'gif', 'night']
  }),
  photo({
    id: 'midnight-garage',
    name: 'Midnight Garage',
    description: 'Rain outside, engine off, music on.',
    category: 'Music',
    details: 'Rain on the concrete',
    state: 'Engine off, volume up',
    type: 2,
    background: '#0E0E10',
    credit: pexelsVideo(16815341, 'Erik Mclean'),
    tags: ['cars', 'gif', 'rain']
  }),
  photo({
    id: 'late-thoughts',
    name: 'Late Thoughts',
    description: 'Quiet hours and too much to think about.',
    category: 'Social',
    details: 'Lost in thought',
    state: 'Reply tomorrow',
    type: 3,
    background: '#08080A',
    credit: pexelsVideo(34660201, 'Burak Bahadır Büyükkılınç'),
    tags: ['night', 'gif', 'mono']
  })
];

/** Presences with a screenshot in /public/captures, taken on a real profile. */
const captured = new Set([
  'aether-music',
  'art-studio',
  'chill-zone',
  'coffee-chat',
  'dungeon-delver',
  'engineering-reality',
  'last-sanctuary',
  'late-thoughts',
  'lost-in-the-woods',
  'midnight-code',
  'midnight-garage',
  'money-moves',
  'photo-walk',
  'pixel-perfect',
  'pixel-quest',
  'red-drift',
  'storm-chaser',
  'synthwave-city',
  'vinyl-crackle',
]);

export const presences: Presence[] = entries.map(presence =>
  captured.has(presence.id) ? { ...presence, capture: `/captures/${presence.id}.png` } : presence
);

export const categories = [...new Set(presences.map(p => p.category))].sort();

export function findPresence(id: string): Presence | undefined {
  return presences.find(presence => presence.id === id);
}
