import { findPresence } from '@/data/presences';
import type { ActivityConfig, PresenceArt } from '@/types';

export interface Scene {
  say: string;
  art: PresenceArt;
  activity: ActivityConfig;
}

function artOf(id: string): PresenceArt {
  const presence = findPresence(id);
  if (!presence) throw new Error(`Unknown presence: ${id}`);
  return presence.art;
}

const scene = (
  say: string,
  artId: string,
  name: string,
  details: string,
  state: string,
  type: ActivityConfig['type'] = 0
): Scene => ({ say, art: artOf(artId), activity: { name, details, state, type } });

/** What each agent is asked in the hero demo. */
export const demoScenes: { agent: string; scene: Scene }[] = [
  {
    agent: 'Claude Code',
    scene: scene(
      'I am rewriting the parser until lunch. Set my presence.',
      'midnight-code',
      'Deep work',
      'Rewriting the parser',
      'Back at lunch'
    )
  },
  {
    agent: 'Codex',
    scene: scene(
      'Show that I am listening to something ambient.',
      'aether-music',
      'Aether Waves',
      'Deep work, creative flow',
      'Floating through ambient soundscapes',
      2
    )
  },
  {
    agent: 'Pi',
    scene: scene(
      'I am reviewing pull requests for RPCraft.',
      'engineering-reality',
      'Code review',
      'RPCraft pull requests',
      'Reading diffs'
    )
  },
  {
    agent: 'Antigravity',
    scene: scene(
      'Use the castle one from the gallery.',
      'last-sanctuary',
      'Last Sanctuary',
      'My fortress in a world of chaos',
      'Building, surviving, thriving'
    )
  },
  {
    agent: 'Cursor CLI',
    scene: scene(
      'Coffee break. Tell people I will be back in fifteen.',
      'coffee-chat',
      'Coffee break',
      'Back in fifteen',
      'Away from the keyboard'
    )
  }
];

export interface DayMoment {
  /** Minute of the day. */
  at: number;
  label: string;
  note: string;
  tool: 'set_activity' | 'disconnect';
  scene: Scene;
}

export const DAY_END = 23 * 60 + 59;

export const dayMoments: DayMoment[] = [
  {
    at: 9 * 60 + 10,
    label: 'Start',
    note: 'You ask once, in the session you already have open.',
    tool: 'set_activity',
    scene: scene(
      '“I am fixing the login bug. Set my presence.”',
      'dungeon-delver',
      'Bug hunt',
      'Fixing the login',
      'Reading the logs'
    )
  },
  {
    at: 11 * 60 + 40,
    label: 'New task',
    note: 'The task changed, so your agent updated it. That is the rule you will see below.',
    tool: 'set_activity',
    scene: scene('nothing.', 'engineering-reality', 'Code review', 'Two pull requests', 'Reading diffs')
  },
  {
    at: 13 * 60 + 5,
    label: 'Lunch',
    note: 'Your team sees it without a message in the channel.',
    tool: 'set_activity',
    scene: scene(
      '“Lunch. Back in thirty.”',
      'coffee-chat',
      'Lunch break',
      'Back in thirty',
      'Away from the keyboard'
    )
  },
  {
    at: 16 * 60 + 30,
    label: 'Focus',
    note: 'It can be playing, listening, watching or competing.',
    tool: 'set_activity',
    scene: scene(
      '“Headphones on. Something ambient.”',
      'aether-music',
      'Aether Waves',
      'Deep work, creative flow',
      'Floating through ambient soundscapes',
      2
    )
  },
  {
    at: 23 * 60 + 45,
    label: 'Night',
    note: 'RPCraft disconnects from Discord and your profile is quiet again.',
    tool: 'disconnect',
    scene: scene('“Go dark.”', 'engineering-reality', '', '', '')
  }
];
