import { CopyButton } from '@/components/molecules/copy-button';
import { landingMessages } from '../../messages';

const { title, body, file, action, rule } = landingMessages.auto;

export function AutoRule() {
  return (
    <section id="auto" className="auto section" aria-labelledby="auto-title">
      <div className="auto__intro">
        <h2 id="auto-title" className="heading heading--medium">
          {title}
        </h2>
        <p className="lead">{body}</p>
      </div>
      <div className="panel panel--drawn auto__rule">
        <div className="auto__bar">
          <span className="mono">{file}</span>
          <CopyButton text={rule} variant="quiet">
            {action}
          </CopyButton>
        </div>
        <pre>{rule}</pre>
      </div>
    </section>
  );
}
