export const landingMessages = {
  eyebrow: "YOUR DISCORD, A LITTLE MORE YOU",
  heading: "Don’t just be online.",
  headingAccent: "Be in your element.",
  introduction:
    "Turn what you’re doing into a presence that feels like you. Craft it in your terminal. Make it yours on Discord.",
  primary: "Craft your presence",
  secondary: "Explore the gallery",
  note: "Open source. Local-first. Unapologetically yours.",
  preview: {
    label: "THE WORKBENCH",
    title: "Small config. Big personality.",
    description: "Pick a mood. See how it comes to life.",
    terminal: "rpc-tui — live preview",
    status: "Preview",
    profile: "Choose a presence preview",
    output: "Presence ready. Your move.",
    discord: "HOW YOU’LL SHOW UP",
    username: "you",
    userStatus: "In my element",
    elapsed: "00:42 elapsed",
    button: "Make this one yours",
    caption: "Illustrative preview · Discord desktop required to apply",
  },
  gallery: {
    eyebrow: "FIND YOUR NEXT MOOD",
    title: "A starting point, not a template for you.",
    description:
      "For late-night builds, one more level, and everything in between.",
    link: "Explore all presences",
    action: "View presence",
  },
  features: [
    {
      number: "01",
      title: "Your terminal. Your rules.",
      description:
        "A keyboard-first TUI to manage profiles, switch activities, and keep your flow.",
    },
    {
      number: "02",
      title: "Let your presence evolve.",
      description:
        "Rotate between profiles automatically. Coding session to gaming session, without missing a beat.",
    },
    {
      number: "03",
      title: "Works with your agents.",
      description:
        "An included MCP server lets compatible AI tools manage your Rich Presence, too.",
    },
  ],
  install: {
    eyebrow: "FROM CLONE TO PRESENCE",
    title: "Your next side quest starts here.",
    description:
      "Bring a terminal, Node.js 22+, pnpm, and the Discord desktop app. Start with the source. Keep control of your config.",
    terminal: "Install from source · Bash",
    command:
      "git clone https://github.com/fxckcode/discord-rpc-tui.git\ncd discord-rpc-tui\npnpm install\nmkdir -p ~/.config/discord-rpc-tui\ncp -n config.example.json ~/.config/discord-rpc-tui/config.json\n# Set your Discord application's Client ID before installing\n${EDITOR:-nano} ~/.config/discord-rpc-tui/config.json\nbash install.sh",
    copy: "Copy install commands",
    copied: "Copied!",
    failed: "Couldn’t copy. Select the commands below.",
    next: "Create an application in the Discord Developer Portal, then replace the sample Client ID before running the installer. Keep Discord desktop open when starting rpc-tui.",
    docs: "Follow the setup guide",
    compatibility: "Bash installer · Optional systemd auto-start on Linux",
  },
  community: {
    eyebrow: "BUILT IN THE OPEN",
    title: "Good things are better when they’re shared.",
    description:
      "Found a bug? Have an idea? Want to add a presence? There’s a place for you here. Fork it, shape it, make it better.",
    source: "Find us on GitHub",
    license: "MIT licensed. Yours to build on.",
  },
} as const;
