import type { Metadata } from 'next';
import { DocsContent } from '@/domains/docs/components/docs-content';
import '@/domains/docs/docs.css';

const title = 'Docs';
const description =
  'Install RPCraft, get a Discord Client ID, connect Claude Code, Codex, Pi, Cursor or any MCP agent, and fix common problems.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/docs' },
  openGraph: { title, description, url: '/docs' }
};

export default function DocsPage() {
  return <DocsContent />;
}
