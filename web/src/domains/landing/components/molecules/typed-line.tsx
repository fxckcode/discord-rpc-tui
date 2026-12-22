import { typeOut } from '../../typing';

/** Types the sentence once per mount. Screen readers get the whole sentence. */
export function TypedLine({ text, isAnimated }: { text: string; isAnimated: boolean }) {
  if (!isAnimated) return <span>{text}</span>;
  return (
    <span>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {typeOut(text).words.map((word, index) => (
          <span key={index} className="typed__word">
            {word.map(({ char, at, duration }) => (
              <span
                key={at}
                className="typed__char"
                style={{ animationDelay: `${at}ms`, animationDuration: `${duration}ms` }}
              >
                {char}
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
