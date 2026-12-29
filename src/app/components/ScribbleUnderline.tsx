"use client";

import { type ReactNode, useCallback, useState } from "react";

import { scribblePaths } from "@/lib/scribble-paths";

export function ScribbleUnderline({ children }: { children: ReactNode }) {
  const [paths, setPaths] = useState<string[]>([]);
  const [drawn, setDrawn] = useState(false);

  const watchSentence = useCallback((ink: SVGSVGElement | null) => {
    const sentence = ink?.parentElement;
    if (!ink || !sentence) {
      return undefined;
    }

    const measure = () => {
      setPaths(scribblePaths(sentence.getClientRects(), ink.getBoundingClientRect()));
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(sentence.closest("p") ?? sentence.parentElement ?? sentence);
    document.fonts.addEventListener("loadingdone", measure);

    const intersection =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) {
              measure();
              setDrawn(true);
              intersection?.disconnect();
            }
          });
    if (intersection) {
      intersection.observe(sentence);
    } else {
      setDrawn(true);
    }

    return () => {
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
      intersection?.disconnect();
    };
  }, []);

  return (
    <span
      className="scribble-underline relative"
      data-drawn={drawn || undefined}
      data-measured={paths.length > 0 || undefined}
    >
      {children}
      <svg
        ref={watchSentence}
        aria-hidden="true"
        width="1"
        height="1"
        className="pointer-events-none absolute top-0 left-0 overflow-visible"
      >
        {paths.map((path) => (
          <path
            key={path}
            d={path}
            pathLength="1"
            fill="none"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    </span>
  );
}
