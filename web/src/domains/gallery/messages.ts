export const galleryMessages = {
  title: 'Presence gallery',
  description:
    'Discord Rich Presences you can copy as a prompt for your agent or as a terminal command. The images are ready to use.',
  intro: 'Open one and copy its prompt. The image comes with it, so there is nothing to upload.',
  filter: 'Filter by category',
  all: 'All',
  add: { title: 'Yours goes here', body: 'One entry in one file. Your agent can send the pull request.', action: 'How to add one' },
  detail: {
    back: 'All presences',
    image: 'Image:',
    seen: 'Seen on Discord',
    captureAlt: (name: string) => `${name} on a Discord profile`,
    preview: 'How it looks on a Discord profile',
    agent: 'Ask your agent',
    agentBody: 'Paste this into any agent connected to RPCraft.',
    terminal: 'Or use the terminal',
    terminalBody: 'It saves the presence in your config. On Linux it also restarts the background service.',
    copyCommand: 'Copy command',
    setup: 'First time here? Install RPCraft'
  }
} as const;
