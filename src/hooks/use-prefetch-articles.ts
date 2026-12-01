import { useRouter } from "next/navigation";
import { type RefObject, useEffect } from "react";

const START_AFTER_MS = 1500;

export function usePrefetchArticles(indexRef: RefObject<HTMLElement | null>, enabled: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const timer = setTimeout(() => {
      const rows = indexRef.current?.querySelectorAll<HTMLElement>("[data-swipe-article]") ?? [];
      const hrefs = new Set<string>();
      for (const row of rows) {
        if (row.dataset.swipeArticle) {
          hrefs.add(row.dataset.swipeArticle);
        }
      }
      for (const href of hrefs) {
        router.prefetch(href);
      }
    }, START_AFTER_MS);
    return () => clearTimeout(timer);
  }, [enabled, indexRef, router]);
}
