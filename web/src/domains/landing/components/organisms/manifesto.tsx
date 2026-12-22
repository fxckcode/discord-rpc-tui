import { cn } from '@/lib/cn';
import { landingMessages } from '../../messages';

const { label, text, ending } = landingMessages.manifesto;

const words = [
  ...text.split(' ').map(word => ({ word, isEnding: false })),
  ...ending.split(' ').map(word => ({ word, isEnding: true }))
];

/** Each word lights up as it crosses the screen. */
export function Manifesto() {
  return (
    <section className="manifesto section" aria-label={label}>
      <p>
        {words.map(({ word, isEnding }, index) => (
          <span
            key={index}
            className={cn('manifesto__word', isEnding && 'manifesto__word--underlined')}
            style={{
              animationRange: `cover ${(27 + index * 1.9).toFixed(1)}% cover ${(34 + index * 1.9).toFixed(1)}%`
            }}
          >
            {word}{' '}
          </span>
        ))}
      </p>
    </section>
  );
}
