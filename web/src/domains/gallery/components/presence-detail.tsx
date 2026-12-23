import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { PresenceArt } from '@/components/atoms/presence-art';
import { CopyButton } from '@/components/molecules/copy-button';
import { DiscordProfile } from '@/components/molecules/discord-profile';
import { commonMessages } from '@/config/messages';
import { toPrompt, toShellCommand } from '@/lib/presence-commands';
import type { Presence } from '@/types';
import { galleryMessages } from '../messages';

const { detail } = galleryMessages;

export function PresenceDetail({ presence }: { presence: Presence }) {
  const { name, description, art, activity, credit, capture } = presence;
  const prompt = toPrompt(activity);
  const command = toShellCommand(activity);

  return (
    <div className="detail" style={{ '--tint': art.background } as CSSProperties}>
      <div className="page detail__inner">
        <div className="detail__intro">
          <PresenceArt art={art} label={name} />
          <div>
            <Link href="/presences">{detail.back}</Link>
            <h1 className="heading heading--medium">{name}</h1>
            <p className="lead">{description}</p>
            {credit && (
              <p className="detail__credit">
                {detail.image} <a href={credit.url}>{credit.author}</a>, {credit.license}
              </p>
            )}
          </div>
        </div>
        <div className="detail__use">
          <div className="detail__preview">
            <DiscordProfile activity={activity} art={art} label={detail.preview} hasMessageBox />
            {capture && (
              <figure className="detail__capture">
                <figcaption>{detail.seen}</figcaption>
                <Image src={capture} width={431} height={148} alt={detail.captureAlt(name)} unoptimized />
              </figure>
            )}
          </div>
          <div className="detail__ways">
            <section>
              <h2>{detail.agent}</h2>
              <p>{detail.agentBody}</p>
              <pre>{prompt}</pre>
              <CopyButton text={prompt}>{commonMessages.actions.copyPrompt}</CopyButton>
            </section>
            <section>
              <h2>{detail.terminal}</h2>
              <p>{detail.terminalBody}</p>
              <pre>{command}</pre>
              <CopyButton text={command} variant="quiet">
                {detail.copyCommand}
              </CopyButton>
            </section>
            <Link href="/docs#quick-start">{detail.setup}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
