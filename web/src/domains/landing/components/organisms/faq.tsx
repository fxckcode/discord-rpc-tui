import { landingMessages } from '../../messages';

const { title, items } = landingMessages.faq;

export function Faq() {
  return (
    <section className="faq section" aria-labelledby="faq-title">
      <h2 id="faq-title" className="heading heading--small">
        {title}
      </h2>
      <div>
        {items.map(({ question, answer }, index) => (
          <details key={question} open={index === 0}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
