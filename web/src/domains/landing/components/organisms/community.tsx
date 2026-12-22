import { Suspense } from 'react';
import { Icon, type IconName } from '@/components/atoms/icon';
import { siteConfig } from '@/config/site';
import { landingMessages } from '../../messages';
import { COMMIT_LIMIT, getCommits } from '../../repository';
import { CommitWall } from './commit-wall';

const { commits: messages, talk } = landingMessages;

const channels: { label: string; note: string; icon: IconName; color: string; href: string }[] = [
  { label: 'Bugs and ideas', note: 'GitHub issues', icon: 'alert', color: '#ff8a57', href: siteConfig.links.newIssue },
  { label: 'How to contribute', note: 'Guide', icon: 'book', color: '#c9b8ff', href: siteConfig.links.contributing },
  { label: 'Source code', note: 'TypeScript, Next.js', icon: 'code', color: '#9be0c0', href: siteConfig.repository },
  { label: 'License', note: 'MIT', icon: 'file', color: '#ffc940', href: siteConfig.links.license }
];

async function Commits() {
  const commits = await getCommits();
  const count = commits && (commits.length === COMMIT_LIMIT ? `${COMMIT_LIMIT}+` : String(commits.length));
  const people = new Set(commits?.map(({ author }) => author)).size;

  return (
    <>
      <h2 id="community-title" className="heading heading--small">
        {count ? messages.title(count, people) : messages.fallbackTitle}
        <br />
        {messages.next}
      </h2>
      {commits ? (
        <CommitWall commits={commits} />
      ) : (
        <p>
          <a href={`${siteConfig.repository}/commits/main`}>{messages.history}</a>
        </p>
      )}
    </>
  );
}

export function Community() {
  return (
    <section className="community section" aria-labelledby="community-title">
      <div className="community__commits">
        <Suspense fallback={<div className="wall wall--loading" />}>
          <Commits />
        </Suspense>
      </div>
      <div className="community__talk">
        <h2 className="heading heading--small">{talk.title}</h2>
        <ul className="rows">
          {channels.map(({ label, note, icon, color, href }) => (
            <li key={label}>
              <a href={href}>
                <span style={{ color }}>
                  <Icon name={icon} />
                </span>
                <strong>{label}</strong>
                <span>{note}</span>
                <Icon name="external" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
