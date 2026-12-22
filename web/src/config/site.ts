export const site = {
  url: "https://www.rpcraft.cloud",
  title: "RPCraft — Your Discord presence, on your terms",
  description:
    "An open-source, local-first Discord Rich Presence toolkit. Craft profiles in your terminal, explore the gallery, and make your presence yours.",
  socialImage: {
    url: "/og.png",
    width: 1200,
    height: 630,
    alt: "RPCraft — open-source Discord presence, crafted in your terminal",
  },
  repository: "https://github.com/fxckcode/discord-rpc-tui",
  issues: "https://github.com/fxckcode/discord-rpc-tui/issues",
  license: "https://github.com/fxckcode/discord-rpc-tui/blob/main/LICENSE",
  name: "RPCraft",
  navigation: [
    { label: "Gallery", href: "/presences" },
    { label: "Documentation", href: "/docs" },
  ],
  source: "View on GitHub",
  install: "Get started",
  menu: "Open navigation",
  menuClose: "Close navigation",
  skip: "Skip to content",
  footer: {
    tagline: "A little more you. Right on your Discord profile.",
    license: "Free & open source · MIT license",
    contribute: "Contribute",
    issues: "Report an issue",
    credit: "Built by fxckcode. Made for everyone.",
    disclaimer: "Not affiliated with Discord.",
  },
} as const;
