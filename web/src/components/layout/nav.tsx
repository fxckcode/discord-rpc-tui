'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/atoms/icon';
import { Mark } from '@/components/atoms/mark';
import { commonMessages } from '@/config/messages';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/cn';

const { navigation } = commonMessages;

/** Hides the bar on the way down, shows it on the way up, and finds the section in view. */
function useScrollState(pathname: string) {
  const [isHidden, setIsHidden] = useState(false);
  const [section, setSection] = useState('');

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) {
        setIsHidden(y > 500 && y > last);
        last = y;
      }
      const middle = window.innerHeight * 0.45;
      const current = navigation.links.find(({ section: id }) => {
        const box = id ? document.getElementById(id)?.getBoundingClientRect() : null;
        return box && box.top < middle && box.bottom > middle;
      });
      setSection(current?.section ?? '');
    };
    const handleScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [pathname]);

  return { isHidden, section };
}

export function Nav() {
  const pathname = usePathname();
  const { isHidden, section } = useScrollState(pathname);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const isCurrent = (href: string, id: string) =>
    pathname === '/' ? id !== '' && id === section : pathname.startsWith(href);

  return (
    <header className={cn('nav', isHidden && !isOpen && 'nav--hidden')}>
      <nav className="nav__inner" aria-label={navigation.label}>
        <Link href="/" className="nav__brand" onClick={() => setIsOpen(false)}>
          <Mark />
          {siteConfig.name}
        </Link>
        <div id="nav-links" className={cn('nav__links', isOpen && 'nav__links--open')}>
          {navigation.links.map(({ label, href, section: id }) => (
            <Link
              key={href}
              href={href}
              className="nav__link"
              aria-current={isCurrent(href, id) ? 'true' : undefined}
              onClick={() => setIsOpen(false)}
            >
              {label}
            </Link>
          ))}
        </div>
        <a href={siteConfig.repository} className="btn btn--quiet nav__star">
          {navigation.star}
        </a>
        <button
          type="button"
          className="round-btn nav__toggle"
          aria-label={navigation.menu}
          aria-expanded={isOpen}
          aria-controls="nav-links"
          onClick={() => setIsOpen(!isOpen)}
        >
          <Icon name={isOpen ? 'close' : 'menu'} />
        </button>
      </nav>
      <div className="nav__progress" aria-hidden />
    </header>
  );
}
