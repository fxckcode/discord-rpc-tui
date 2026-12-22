export const commonMessages = {
  actions: {
    copied: 'Copied',
    copyBlocked: 'Copy blocked',
    copyPrompt: 'Copy prompt'
  },
  navigation: {
    label: 'Main',
    menu: 'Menu',
    skip: 'Skip to content',
    star: 'Star on GitHub',
    links: [
      { label: 'Connect', href: '/#connect', section: 'connect' },
      { label: 'A day', href: '/#day', section: 'day' },
      { label: 'Gallery', href: '/presences', section: 'gallery' },
      { label: 'Contribute', href: '/#contribute', section: 'contribute' },
      { label: 'Docs', href: '/docs', section: '' }
    ]
  },
  footer: {
    copyright: (year: number) => `© ${year} RPCraft. MIT licensed.`,
    disclaimer: 'Not affiliated with Discord Inc.'
  },
  notFound: {
    title: 'Nothing is playing here',
    body: 'This page does not exist, or the presence was renamed.',
    action: 'Open the gallery'
  }
} as const;
