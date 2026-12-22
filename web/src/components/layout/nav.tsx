"use client";

import Link from "next/link";
import { ArrowUpRight, Github, Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useMobileNavigation } from "@/components/layout/use-mobile-navigation";
import { site } from "@/config/site";

export function Nav() {
  const { isMobileOpen, setIsMobileOpen, triggerRef } = useMobileNavigation();
  return (
    <header className="site-header">
      <nav className="site-nav container-wide" aria-label="Main navigation">
        <Logo />
        <div className="site-nav__desktop">
          {site.navigation.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <a href={site.repository} target="_blank" rel="noopener noreferrer">
            <Github size={15} aria-hidden="true" />
            {site.source}
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
        <div className="site-nav__actions">
          <ThemeToggle />
          <Link
            href="/#get-started"
            className="site-nav__start"
            onClick={() => setIsMobileOpen(false)}
          >
            {site.install}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <button
            ref={triggerRef}
            type="button"
            className="site-nav__toggle"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-navigation"
            aria-label={isMobileOpen ? site.menuClose : site.menu}
          >
            {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {isMobileOpen && (
        <div id="mobile-navigation" className="site-nav__mobile">
          <Link href="/#get-started" onClick={() => setIsMobileOpen(false)}>
            {site.install}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          {site.navigation.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={site.repository}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileOpen(false)}
          >
            {site.source}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      )}
    </header>
  );
}
