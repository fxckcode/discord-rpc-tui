import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="site-footer__main">
          <div>
            <Logo />
            <p>{site.footer.tagline}</p>
            <a
              href={site.license}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__license"
            >
              {site.footer.license}
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
          <div className="site-footer__links">
            {site.navigation.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
            <a href={site.repository} target="_blank" rel="noopener noreferrer">
              {site.footer.contribute}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <a href={site.issues} target="_blank" rel="noopener noreferrer">
              {site.footer.issues}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="site-footer__bottom">
          <p>{site.footer.credit}</p>
          <p>{site.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
