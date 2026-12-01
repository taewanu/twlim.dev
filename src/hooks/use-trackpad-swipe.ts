import { useEffect } from "react";

import { listenForTrackpadSwipes } from "@/lib/trackpad-swipe";

import type { DrawerDrag } from "./use-drawer-drag";

export function useTrackpadSwipe(drag: DrawerDrag, enabled: boolean) {
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const listeners = new AbortController();
    listenForTrackpadSwipes(drag, listeners.signal);
    return () => listeners.abort();
  }, [drag, enabled]);
}
