import { Suspense } from 'react';
import { CopyButton } from '@/components/molecules/copy-button';
import { commonMessages } from '@/config/messages';
import { siteConfig } from '@/config/site';
import { landingMessages } from '../../messages';
import { getOpenIssues } from '../../repository';

const { title, presence, issues } = landingMessages.contribute;

async function OpenIssues() {
  const open = await getOpenIssues();
  if (open?.length === 0) {
    return (
      <p className="lead">
        {issues.empty} <a href={siteConfig.links.newIssue}>{issues.create}</a>
      </p>
    );
  }
  return (
    <>
      {open && (
        <ul className="issues">
          {open.map(({ number, title: name, url, isGoodFirst }) => (
            <li key={number}>
              <span>#{number}</span>
              <a href={url}>{name}</a>
              {isGoodFirst && <em>{issues.goodFirst}</em>}
            </li>
          ))}
        </ul>
      )}
      <p>
        <a href={siteConfig.links.issues}>{issues.all}</a>
      </p>
    </>
  );
}

export function Contribute() {
  return (
    <section id="contribute" className="contribute section" aria-labelledby="contribute-title">
      <h2 id="contribute-title" className="contribute__title">
        {title}
      </h2>
      <div className="contribute__ways">
        <div className="contribute__way">
          <h3>{presence.title}</h3>
          <p className="lead">{presence.body}</p>
          <div className="panel contribute__prompt">
            <pre>{presence.prompt}</pre>
            <div className="btn-row">
              <CopyButton text={presence.prompt}>{commonMessages.actions.copyPrompt}</CopyButton>
              <a className="btn btn--quiet" href={siteConfig.links.fork}>
                {presence.fork}
              </a>
            </div>
          </div>
        </div>
        <div className="contribute__way">
          <h3>{issues.title}</h3>
          <Suspense fallback={<div className="issues issues--loading" />}>
            <OpenIssues />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
