type Phrase = {
  setAttribute: (name: string, value: string) => void;
  getBoundingClientRect: () => { bottom: number };
};

const PAUSE_MS = 450;

/** Draws the phrases that are waiting one at a time, in document order. */
export function createDrawQueue() {
  const waiting = new Map<Phrase, { order: number; duration: number }>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const drawNext = () => {
    timer = undefined;
    for (const [phrase, { duration }] of [...waiting].toSorted(
      ([, a], [, b]) => a.order - b.order,
    )) {
      waiting.delete(phrase);
      phrase.setAttribute("data-drawn", "");
      // One the reader has already scrolled past must not hold up those on screen.
      if (phrase.getBoundingClientRect().bottom > 0) {
        timer = setTimeout(drawNext, duration + PAUSE_MS);
        return;
      }
    }
  };

  return (phrase: Phrase, order: number, duration: number) => {
    waiting.set(phrase, { order, duration });
    // Deferred, so that phrases coming into view together are sorted before the first is drawn.
    timer ??= setTimeout(drawNext);
    return () => {
      waiting.delete(phrase);
    };
  };
}
