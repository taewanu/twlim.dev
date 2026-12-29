"use client";

import { type ReactNode, useCallback, useState } from "react";

import { squigglePath } from "@/lib/squiggle-path";

const INKS = 4;
const DRAW_MS_PER_PX = 1.8;

type Stroke = { line: number; d: string; duration: number; delay: number };

export function Squiggle({ children }: { children: ReactNode }) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  const watchSentence = useCallback((ink: SVGSVGElement | null) => {
    const sentence = ink?.parentElement;
    if (!ink || !sentence) {
      return undefined;
    }

    const siblings = sentence.closest("article")?.querySelectorAll(".squiggle") ?? [];
    const order = Math.max(0, Array.from(siblings).indexOf(sentence));
    sentence.setAttribute("data-ink", String(order % INKS));

    const measure = () => {
      const anchor = ink.getBoundingClientRect();
      const next: Stroke[] = [];
      let delay = 0;
      for (const { left, bottom, width, height } of sentence.getClientRects()) {
        if (width > 0 && height > 0) {
          const line = next.length;
          const duration = Math.round(width * DRAW_MS_PER_PX);
          const d = squigglePath(
            left - anchor.left,
            bottom - anchor.top + 1,
            width,
            order * 31 + line,
          );
          next.push({ line, d, duration, delay });
          delay += duration;
        }
      }
      setStrokes(next);
    };

    const resize = new ResizeObserver(measure);
    resize.observe(sentence.closest("p") ?? sentence);
    document.fonts.addEventListener("loadingdone", measure);

    // A fixed margin, so tall screens can still reach the last sentence.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          measure();
          sentence.setAttribute("data-drawn", "");
          visibility.disconnect();
        }
      },
      { rootMargin: "0px 0px -48px 0px" },
    );
    visibility.observe(sentence);

    return () => {
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
      visibility.disconnect();
    };
  }, []);

  return (
    <span className="squiggle relative">
      {children}
      <svg
        ref={watchSentence}
        aria-hidden="true"
        width="1"
        height="1"
        className="pointer-events-none absolute top-0 left-0 overflow-visible"
      >
        {/* Keyed by line so that a resize reshapes a stroke without drawing it again. */}
        {strokes.map(({ line, d, duration, delay }) => (
          <path
            key={line}
            d={d}
            pathLength="1"
            style={{ animationDuration: `${duration}ms`, animationDelay: `${delay}ms` }}
          />
        ))}
      </svg>
    </span>
  );
}
