import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Footer } from '@/components/layout/footer';
import { Nav } from '@/components/layout/nav';
import { commonMessages } from '@/config/messages';
import { siteConfig } from '@/config/site';
import './globals.css';

const display = localFont({
  src: '../../node_modules/@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2',
  weight: '300 800',
  variable: '--font-funnel-display'
});
const sans = localFont({
  src: '../../node_modules/@fontsource-variable/funnel-sans/files/funnel-sans-latin-wght-normal.woff2',
  weight: '300 800',
  variable: '--font-funnel-sans'
});
const mono = localFont({
  src: '../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  weight: '100 800',
  variable: '--font-jetbrains-mono'
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  keywords: [
    'discord rich presence',
    'discord rpc',
    'mcp server',
    'claude code discord',
    'codex discord',
    'discord presence gallery',
    'rpcraft'
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description
  },
  twitter: { card: 'summary_large_image' }
};

export const viewport: Viewport = { themeColor: '#090a13', colorScheme: 'dark' };

const schema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Linux',
  license: siteConfig.links.license,
  codeRepository: siteConfig.repository,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <a href="#content" className="btn btn--primary skip-link">
          {commonMessages.navigation.skip}
        </a>
        <Nav />
        <main id="content">{children}</main>
        <Footer />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
