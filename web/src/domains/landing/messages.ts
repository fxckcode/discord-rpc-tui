import type { IconName } from '@/components/atoms/icon';

export const landingMessages = {
  hero: {
    titleStart: 'Tell your agent.',
    titleEnd: 'Discord follows.',
    body: 'Change your Discord presence from the coding agent you already use. RPCraft is the open source MCP server in between.',
    action: 'Connect your agent'
  },
  demo: {
    intro: 'Any agent with MCP can do this.',
    shownWith: 'Shown here with',
    nextAgent: 'Try another agent',
    play: 'Play the demo',
    pause: 'Pause the demo',
    tool: 'rpcraft set_activity',
    result: 'Activity set successfully',
    done: (name: string) => `Done. Your presence now says ${name}.`,
    profile: 'Your Discord profile',
    useFromGallery: (name: string) => `Use ${name} from the RPCraft gallery.`
  },
  manifesto: {
    label: 'Why RPCraft',
    text: 'Most statuses are hours out of date. Your agent already knows what you are working on.',
    ending: 'Let it say so.'
  },
  day: {
    title: 'A day with your agent',
    skip: 'Skip the day',
    says: 'You say',
    profile: 'Your Discord profile at this time of day',
    empty: 'Nothing to show. Good night.',
    jump: 'Jump to a time of day'
  },
  auto: {
    title: 'Let it run by itself',
    body: "One rule in your agent's instructions file is enough. From then on, your presence follows the work without you asking.",
    file: 'AGENTS.md or CLAUDE.md',
    action: 'Copy rule',
    rule: `When you start a task, call the rpcraft tool set_activity:
- name: the kind of work, in two or three words
- details: what you are doing, in plain words
- startTimestamp: true

Update it when the task changes.
Never include client names, secrets or private file paths.`
  },
  connect: {
    titleStart: 'Pick your agent.',
    titleEnd: 'Paste one line.',
    choose: 'Choose your agent',
    install: {
      title: '1. Install RPCraft, only once',
      command: `git clone https://github.com/fxckcode/discord-rpc-tui.git
cd discord-rpc-tui
bash install.sh`,
      needs: 'You need Node.js 22, pnpm and the Discord desktop app. Then',
      clientId: 'add your Client ID',
      copy: 'Copy'
    },
    copyCommand: 'Copy command',
    copyConfig: 'Copy config',
    check: {
      title: '3. Check it, then ask',
      say: 'Then say: “Set my Discord presence to deep work.”'
    }
  },
  asks: {
    title: 'Things you can ask',
    body: 'Select one to copy it, then paste it into your agent.'
  },
  gallery: {
    title: 'Start from the gallery',
    filter: 'Filter by category',
    all: 'All',
    shelf: 'Presences',
    previous: 'Previous presence',
    next: 'Next presence',
    preview: 'Preview',
    yours: 'Yours goes here',
    yoursBody: 'Your agent can send the pull request.',
    add: 'Add a presence'
  },
  contribute: {
    title: 'Built in the open, by people and their agents',
    presence: {
      title: 'Send a presence with your agent',
      body: 'The gallery is one TypeScript file, so your first pull request can be a single prompt. Review the change before it goes out.',
      fork: 'Fork the repo',
      prompt: `Add a presence to RPCraft.
Fork fxckcode/discord-rpc-tui and add one entry to web/src/data/presences.ts, in the same shape as the others.
The mood is: [DESCRIBE YOUR PRESENCE].
Show me the change. When I approve it, open a pull request.`
    },
    issues: {
      title: 'Or pick an open issue',
      goodFirst: 'Good first issue',
      all: 'See every open issue',
      empty: 'Nothing is open right now. Your idea can be the next one.',
      create: 'Open an issue'
    }
  },
  commits: {
    title: (commits: string, people: number) =>
      `${commits} commits, ${people === 1 ? 'one person' : `${people} people`}.`,
    fallbackTitle: 'Every commit is public.',
    next: 'The next one is open.',
    hint: 'Every square is a real commit. Newer ones are brighter. Point at one to read it.',
    yours: 'Yours. A presence, a fix or a line of docs all count.',
    yourCommit: 'Your commit',
    history: 'Read the history on GitHub'
  },
  talk: {
    title: 'Where to talk'
  },
  faq: {
    title: 'Before you connect',
    items: [
      {
        question: 'Does it need my Discord password or token?',
        answer:
          "No. RPCraft talks to the Discord app already open on your computer. The only ID it uses is an application's public Client ID."
      },
      {
        question: 'Does my presence stay when I close the agent?',
        answer:
          'What your agent sets lasts as long as its session. To keep a presence on all day, leave rpc-tui open or run the Linux background service.'
      },
      {
        question: 'My agent is not on the list. Will it work?',
        answer: 'If it can start a local MCP server, yes. Point it at the command rpc-tui with the argument mcp.'
      },
      {
        question: 'Can I use it without an agent?',
        answer:
          'Yes. The rpc-tui command has its own terminal interface, and rpc-tui set-activity sets a presence directly.'
      },
      {
        question: 'Does it work on macOS or Windows?',
        answer:
          'Linux is tested in CI. On Windows 11 the CLI and MCP server were checked by hand with the Discord desktop app. macOS is not verified yet. The installer and the background service are for Linux.'
      }
    ]
  },
  maker: {
    title: 'Your turn. Make a presence.',
    image: 'Image',
    shuffle: 'Shuffle the image',
    type: 'Activity type',
    name: 'Presence name',
    details: 'Details',
    detailsHint: 'What you are doing',
    state: 'State',
    stateHint: 'Back at five',
    elapsed: 'Show elapsed time',
    preview: 'Your agent will read:'
  }
} as const;

export const askExamples: { text: string; note: string; icon: IconName; color: string }[] = [
  { text: 'Set my presence to what we are working on', note: 'Updates your profile', icon: 'target', color: '#ff8a57' },
  { text: 'Switch to my Coding profile', note: 'Loads a saved profile', icon: 'swap', color: '#c9b8ff' },
  { text: 'Which profiles do I have saved?', note: 'Lists them in the chat', icon: 'list', color: '#ffc940' },
  { text: 'Is Discord connected?', note: 'Checks the connection', icon: 'pulse', color: '#9be0c0' },
  { text: 'Open the page where I upload images', note: 'Opens the Developer Portal', icon: 'image', color: '#ffa6cb' },
  { text: 'Go dark', note: 'Clears your presence', icon: 'moon', color: '#8fa2ff' }
];
