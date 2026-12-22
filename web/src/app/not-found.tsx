import type { Metadata } from 'next';
import Link from 'next/link';
import { commonMessages } from '@/config/messages';

const { title, body, action } = commonMessages.notFound;

export const metadata: Metadata = { title, robots: { index: false } };

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="heading">{title}</h1>
      <p className="lead my-6">{body}</p>
      <Link href="/presences" className="btn btn--primary">
        {action}
      </Link>
    </div>
  );
}
