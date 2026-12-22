import Link from "next/link";
import { Command } from "lucide-react";
import { site } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" className="site-logo">
      <span className="site-logo__mark">
        <Command size={21} strokeWidth={2} aria-hidden="true" />
      </span>
      <span>
        {site.name}
        <span className="site-logo__dot">.</span>
      </span>
    </Link>
  );
}
