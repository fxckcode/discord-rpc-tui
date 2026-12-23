export type ActivityType = 0 | 1 | 2 | 3 | 5;

export interface ActivityConfig {
  name?: string;
  state?: string;
  details?: string;
  startTimestamp?: boolean | number;
  endTimestamp?: number;
  type: ActivityType;
  /** Name of an image uploaded to your own Discord application. */
  largeImageKey?: string;
  /** Public HTTPS address of an image. Works with any application. */
  largeImageUrl?: string;
  largeImageText?: string;
  smallImageKey?: string;
  smallImageUrl?: string;
  smallImageText?: string;
  buttons?: { label: string; url: string }[];
}

/** Flat artwork on a 96 by 96 grid. Shapes are painted in order. */
export interface PresenceArt {
  background: string;
  shapes: { fill: string; path: string }[];
  /** A photo or GIF under /public that replaces the shapes. */
  image?: string;
}

/** Who made a photo or GIF, and where its license comes from. */
export interface ImageCredit {
  author: string;
  url: string;
  license: 'Pexels License';
}

export interface Presence {
  id: string;
  name: string;
  description: string;
  category: string;
  activity: ActivityConfig;
  art: PresenceArt;
  credit?: ImageCredit;
  /** Screenshot of this presence on a real Discord profile, under /public. */
  capture?: string;
  tags: string[];
  featured?: boolean;
}

/** How Discord words each activity type above the name. */
export const ACTIVITY_VERBS: Record<ActivityType, string> = {
  0: 'Playing',
  1: 'Streaming',
  2: 'Listening to',
  3: 'Watching',
  5: 'Competing in'
};
