const repository = 'https://github.com/fxckcode/discord-rpc-tui';

export const siteConfig = {
  name: 'RPCraft',
  url: 'https://www.rpcraft.cloud',
  title: 'RPCraft: change your Discord presence from your agent',
  description:
    'Tell your coding agent what you are doing and your Discord presence follows. An open source MCP server, CLI and gallery.',
  repository,
  repositorySlug: 'fxckcode/discord-rpc-tui',
  links: {
    issues: `${repository}/issues`,
    newIssue: `${repository}/issues/new/choose`,
    fork: `${repository}/fork`,
    license: `${repository}/blob/main/LICENSE`,
    contributing: `${repository}/blob/main/CONTRIBUTING.md`,
    releases: `${repository}/releases`,
    linktree: 'https://linktree.diegoduran.site/',
    developerPortal: 'https://discord.com/developers/applications'
  }
} as const;
