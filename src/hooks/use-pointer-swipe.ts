import { useEffect } from "react";

import { listenForPointerSwipes } from "@/lib/pointer-swipe";

import type { DrawerDrag } from "./use-drawer-drag";

export function usePointerSwipe(drag: DrawerDrag, enabled: boolean) {
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const listeners = new AbortController();
    listenForPointerSwipes(drag, listeners.signal);
    return () => listeners.abort();
  }, [drag, enabled]);
}
