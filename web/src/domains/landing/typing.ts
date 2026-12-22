export interface Keystroke {
  char: string;
  at: number;
  duration: number;
}

const PAUSE: Record<string, number> = { ' ': 30, ',': 170, '.': 300 };

/** Uneven keystrokes, short rests between words and longer ones at punctuation. */
export function typeOut(text: string): { words: Keystroke[][]; end: number } {
  let at = 350;
  let index = 0;
  const words = text.split(' ').map((word, position, all) =>
    Array.from(position < all.length - 1 ? `${word} ` : word).map(char => {
      const gap = 26 + ((index * 37) % 11) * 4 + (PAUSE[char] ?? 0);
      index += 1;
      const keystroke = { char, at, duration: index >= text.length ? 700 : gap };
      at += gap;
      return keystroke;
    })
  );
  return { words, end: at };
}
