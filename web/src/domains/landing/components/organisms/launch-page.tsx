import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Gamepad2,
  GitBranch,
  Github,
  Headphones,
  Terminal,
  Workflow,
} from "lucide-react";
import { presences } from "@/data/presences";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";
import { landingMessages as messages } from "../../messages";
import { InstallCommand } from "../molecules/install-command";
import { PresenceWorkbench } from "./presence-workbench";

const previewIds = ["midnight-code", "storm-chaser", "aether-music"];
const profiles = previewIds.flatMap((id) =>
  presences.filter((presence) => presence.id === id),
);
const icons = [Terminal, Workflow, Code2];
const categoryIcons = { Coding: Code2, Gaming: Gamepad2, Music: Headphones };

export function LaunchPage() {
  return (
    <div className="launch">
      <section
        className="launch-hero container-wide"
        aria-labelledby="launch-title"
      >
        <div className="launch-hero__copy">
          <p className="launch-eyebrow">
            <span className="launch-signal" />
            {messages.eyebrow}
          </p>
          <h1 id="launch-title">
            {messages.heading}
            <br />
            <span>{messages.headingAccent}</span>
          </h1>
          <p className="launch-hero__description">{messages.introduction}</p>
          <div className="launch-actions">
            <a
              href="#get-started"
              className="launch-button launch-button--primary"
            >
              <Terminal size={17} aria-hidden="true" />
              {messages.primary}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <Link
              href="/presences"
              className="launch-button launch-button--secondary"
            >
              {messages.secondary}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <p className="launch-hero__note">
            <GitBranch size={13} aria-hidden="true" />
            {messages.note}
          </p>
        </div>
        <div className="launch-hero__motif" aria-hidden="true">
          <div className="launch-hero__orbit" />
          <div className="launch-hero__symbol">✳</div>
          <span>
            LESS IDLE.
            <br />
            MORE YOU.
          </span>
          <ArrowDown size={20} />
        </div>
      </section>
      <div className="container-wide">
        <PresenceWorkbench profiles={profiles} />
      </div>
      <section
        className="launch-features container-wide"
        aria-label="RPCraft features"
      >
        {messages.features.map((feature, index) => {
          const Icon = icons[index];
          return (
            <article className="launch-feature" key={feature.number}>
              <div className="launch-feature__top">
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                <span>{feature.number}</span>
              </div>
              <h2>{feature.title}</h2>
              <p>{feature.description}</p>
            </article>
          );
        })}
      </section>
      <section className="launch-gallery" aria-labelledby="gallery-title">
        <div className="container-wide">
          <div className="launch-section-heading">
            <div>
              <p className="launch-eyebrow">{messages.gallery.eyebrow}</p>
              <h2 id="gallery-title">{messages.gallery.title}</h2>
              <p>{messages.gallery.description}</p>
            </div>
            <Link href="/presences">
              {messages.gallery.link}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="launch-gallery__grid">
            {profiles.map((presence) => {
              const Icon =
                categoryIcons[
                  presence.category as keyof typeof categoryIcons
                ] ?? Code2;
              return (
                <Link
                  key={presence.id}
                  href={`/presences/${presence.id}`}
                  className="launch-card"
                >
                  <div
                    className={cn(
                      "launch-card__art",
                      `launch-card__art--${presence.category.toLowerCase()}`,
                    )}
                  >
                    <span className="launch-card__category">
                      {presence.category}
                    </span>
                    <Icon size={68} strokeWidth={1} aria-hidden="true" />
                    <span className="launch-card__art-label">
                      {presence.name}
                    </span>
                  </div>
                  <div className="launch-card__body">
                    <h3>{presence.name}</h3>
                    <p>{presence.description}</p>
                    <span>
                      {messages.gallery.action}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section
        id="get-started"
        tabIndex={-1}
        className="launch-install container-wide"
        aria-labelledby="install-title"
      >
        <div>
          <p className="launch-eyebrow">{messages.install.eyebrow}</p>
          <h2 id="install-title">{messages.install.title}</h2>
          <p className="launch-install__description">
            {messages.install.description}
          </p>
          <Link href="/docs" className="launch-text-link">
            {messages.install.docs}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <p className="launch-install__compatibility">
            {messages.install.compatibility}
          </p>
        </div>
        <div className="launch-install__commands">
          <InstallCommand />
          <p>{messages.install.next}</p>
        </div>
      </section>
      <section
        className="launch-community container-wide"
        aria-labelledby="community-title"
      >
        <div className="launch-community__mark" aria-hidden="true">
          <GitBranch size={52} strokeWidth={1} />
        </div>
        <p className="launch-eyebrow">{messages.community.eyebrow}</p>
        <h2 id="community-title">{messages.community.title}</h2>
        <p className="launch-community__description">
          {messages.community.description}
        </p>
        <a
          href={site.repository}
          target="_blank"
          rel="noopener noreferrer"
          className="launch-button launch-button--primary"
        >
          <Github size={17} aria-hidden="true" />
          {messages.community.source}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <p className="launch-community__license">
          {messages.community.license}
        </p>
      </section>
    </div>
  );
}
