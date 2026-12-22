import Link from 'next/link';
import { commonMessages } from '@/config/messages';
import { siteConfig } from '@/config/site';

const { footer } = commonMessages;

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <p>{footer.copyright(new Date().getFullYear())}</p>
          <p>{footer.disclaimer}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/presences">Gallery</Link>
          <Link href="/docs">Docs</Link>
          <a href={siteConfig.repository}>GitHub</a>
          <a href={siteConfig.links.releases}>Releases</a>
          <a href={siteConfig.links.linktree}>Linktree</a>
        </nav>
      </div>
      <div className="footer__word" aria-hidden>
        {siteConfig.name}
      </div>
    </footer>
  );
}
