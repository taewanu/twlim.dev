import { type RefObject, useLayoutEffect, useRef } from "react";

/**
 * Brings an article back where the reader left it, after reading another. Call the returned
 * function from each article's scroll handler.
 */
export function useScrollMemory(
  scrollerRef: RefObject<HTMLElement | null>,
  shownHref: string | undefined,
) {
  const positions = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const saved = shownHref ? positions.current.get(shownHref) : undefined;
    if (!scroller || !saved) {
      return undefined;
    }
    // Waits for the scroller to have a size: the panel can still be hidden here, and a hidden scroller can't scroll.
    const restore = new ResizeObserver(() => {
      if (scroller.clientHeight === 0) {
        return;
      }
      scroller.scrollTop = saved;
      restore.disconnect();
    });
    restore.observe(scroller);
    return () => restore.disconnect();
  }, [scrollerRef, shownHref]);
  return (href: string, scrollTop: number) => {
    positions.current.set(href, scrollTop);
  };
}
