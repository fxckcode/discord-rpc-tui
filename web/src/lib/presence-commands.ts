import { ACTIVITY_VERBS, type ActivityConfig } from '@/types';

/** What to say to an agent that has the rpcraft MCP server. */
export function toPrompt(activity: ActivityConfig): string {
  const parts = [`${ACTIVITY_VERBS[activity.type].toLowerCase()} "${activity.name ?? 'Presence name'}"`];
  if (activity.details) parts.push(`details "${activity.details}"`);
  if (activity.state) parts.push(`state "${activity.state}"`);
  if (activity.largeImageUrl) parts.push(`image ${activity.largeImageUrl}`);
  if (activity.startTimestamp) parts.push('with elapsed time');
  return `Set my Discord presence with rpcraft: ${parts.join(', ')}`;
}

/** The same activity as a shell command. Single quotes are escaped for POSIX shells. */
export function toShellCommand(activity: ActivityConfig): string {
  const json = JSON.stringify(activity, null, 2).replaceAll("'", `'\\''`);
  return `rpc-tui set-activity '${json}'`;
}
