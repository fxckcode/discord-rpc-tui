"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Code2,
  Gamepad2,
  Headphones,
  Terminal,
} from "lucide-react";
import { ACTIVITY_TYPE_LABELS, type Presence } from "@/types";
import { cn } from "@/lib/utils";
import { landingMessages as messages } from "../../messages";
import { usePresencePreview } from "../../hooks/use-presence-preview";

const categoryIcons = { Coding: Code2, Gaming: Gamepad2, Music: Headphones };

export function PresenceWorkbench({ profiles }: { profiles: Presence[] }) {
  const { presence, handleSelect } = usePresencePreview(profiles);
  const Icon =
    categoryIcons[presence.category as keyof typeof categoryIcons] ?? Code2;
  return (
    <section className="workbench" aria-labelledby="workbench-title">
      <div className="workbench__heading">
        <div>
          <p className="launch-eyebrow">{messages.preview.label}</p>
          <h2 id="workbench-title">{messages.preview.title}</h2>
        </div>
        <p>{messages.preview.description}</p>
      </div>
      <div className="workbench__surface">
        <div className="workbench__editor">
          <div className="workbench__bar">
            <span>
              <Terminal size={14} aria-hidden="true" />
              {messages.preview.terminal}
            </span>
            <span className="workbench__status">{messages.preview.status}</span>
          </div>
          <div
            className="workbench__profiles"
            role="group"
            aria-label={messages.preview.profile}
          >
            {profiles.map((profile) => {
              const ProfileIcon =
                categoryIcons[profile.category as keyof typeof categoryIcons] ??
                Code2;
              return (
                <button
                  key={profile.id}
                  type="button"
                  aria-pressed={presence.id === profile.id}
                  className={cn(
                    "workbench__profile",
                    presence.id === profile.id && "workbench__profile--active",
                  )}
                  onClick={() => handleSelect(profile.id)}
                >
                  <ProfileIcon size={14} aria-hidden="true" />
                  {profile.category}
                </button>
              );
            })}
          </div>
          <div className="workbench__code" aria-live="polite">
            <p>
              <span className="workbench__prompt">❯</span> rpc-tui
            </p>
            <p className="workbench__comment"># {presence.name}</p>
            <pre>
              <code>
                {"{\n"}
                {"  "}
                <span className="workbench__key">
                  &quot;details&quot;
                </span>:{" "}
                <span className="workbench__value">
                  {JSON.stringify(presence.activity.details)}
                </span>
                ,{"\n"}
                {"  "}
                <span className="workbench__key">&quot;state&quot;</span>:{" "}
                <span className="workbench__value">
                  {JSON.stringify(presence.activity.state)}
                </span>
                ,{"\n"}
                {"  "}
                <span className="workbench__key">&quot;type&quot;</span>:{" "}
                <span className="workbench__number">
                  {presence.activity.type}
                </span>
                {"\n}"}
              </code>
            </pre>
            <p className="workbench__output">
              <span aria-hidden="true">✓</span> {messages.preview.output}
              <span className="workbench__cursor" aria-hidden="true">
                ▌
              </span>
            </p>
          </div>
        </div>
        <div className="workbench__result">
          <div className="workbench__connector" aria-hidden="true">
            <ArrowUpRight size={20} />
          </div>
          <p className="workbench__result-label">{messages.preview.discord}</p>
          <div className="discord-preview" aria-live="polite">
            <div className="discord-preview__banner" />
            <div className="discord-preview__avatar">
              <span>:)</span>
              <i />
            </div>
            <div className="discord-preview__body">
              <p className="discord-preview__name">
                {messages.preview.username}
                <span>✦</span>
              </p>
              <p className="discord-preview__user-status">
                {messages.preview.userStatus}
              </p>
              <div className="discord-preview__activity">
                <p className="discord-preview__type">
                  {ACTIVITY_TYPE_LABELS[presence.activity.type]}
                </p>
                <div className="discord-preview__content">
                  <div
                    className={cn(
                      "presence-art",
                      `presence-art--${presence.category.toLowerCase()}`,
                    )}
                  >
                    <Icon size={29} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div>
                    <strong>{presence.name}</strong>
                    <p>{presence.activity.details}</p>
                    <p>{presence.activity.state}</p>
                    <span>{messages.preview.elapsed}</span>
                  </div>
                </div>
              </div>
              <Link
                href={`/presences/${presence.id}`}
                className="discord-preview__button"
              >
                {messages.preview.button}
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <p className="workbench__caption">{messages.preview.caption}</p>
        </div>
      </div>
    </section>
  );
}
