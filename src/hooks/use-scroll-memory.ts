import { type RefObject, useLayoutEffect, useRef } from "react";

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
