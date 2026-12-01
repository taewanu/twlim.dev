import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";

import { createDrawer, type SwipeRow } from "@/lib/drawer";

import { markSwipeLearned } from "./use-swipe-hint";

function isBehind(pathname: string) {
  if (typeof navigation === "undefined" || !navigation.currentEntry) {
    return false;
  }
  const behind = navigation.entries()[navigation.currentEntry.index - 1];
  return behind?.url ? new URL(behind.url).pathname === pathname : false;
}

export function swipeRowOf(row: HTMLElement | null): SwipeRow {
  const href = row?.dataset.swipeArticle;
  return href ? { href, title: row?.querySelector("a")?.textContent ?? "" } : null;
}

export function useDrawer() {
  const pathname = usePathname();
  const router = useRouter();
  const [drawer] = useState(() =>
    createDrawer(
      pathname,
      {
        push: (href) => router.push(href, { scroll: false }),
        replace: (href) => router.replace(href, { scroll: false }),
        back: () => router.back(),
        isBehind,
      },
      markSwipeLearned,
    ),
  );
  useLayoutEffect(() => drawer.urlChanged(pathname), [drawer, pathname]);
  const state = useSyncExternalStore(drawer.subscribe, drawer.get, drawer.get);
  return { drawer, state };
}
