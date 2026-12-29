import { annotate } from "rough-notation";

import { prefersReducedMotion } from "./motion";

const VISIBLE_FRACTION = 0.5;

function drawThesisUnderline(sentence: HTMLSpanElement) {
  const annotation = annotate(sentence, {
    type: "underline",
    multiline: true,
    color: "var(--color-thesis-underline)",
    strokeWidth: 3,
    padding: 0,
    iterations: 2,
    animationDuration: 550,
    animate: !prefersReducedMotion(),
  });
  sentence.nextElementSibling?.setAttribute("aria-hidden", "true");
  annotation.show();

  return () => annotation.remove();
}

export function revealThesisUnderline(sentence: HTMLSpanElement | null) {
  if (!sentence) {
    return undefined;
  }
  if (typeof IntersectionObserver === "undefined") {
    return drawThesisUnderline(sentence);
  }

  let stopDrawing: (() => void) | undefined;
  let observing = true;
  const observer = new IntersectionObserver(
    (entries) => {
      if (observing && entries.some((entry) => entry.intersectionRatio >= VISIBLE_FRACTION)) {
        observing = false;
        observer.disconnect();
        stopDrawing = drawThesisUnderline(sentence);
      }
    },
    { threshold: VISIBLE_FRACTION },
  );
  observer.observe(sentence);

  return () => {
    if (observing) {
      observing = false;
      observer.disconnect();
    }
    stopDrawing?.();
  };
}
