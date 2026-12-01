import { isIndexPage } from "./article";

export type DrawerPhase = "closed" | "opening" | "open" | "closing";

export type DrawerState = {
  phase: DrawerPhase;
  pathname: string;
  index: string;
  lastArticle: string | null;
  target: string | null;
  preview: { href: string; title: string } | null;
  revert: boolean;
};

export type DrawerNavigation = {
  push: (href: string) => void;
  replace: (href: string) => void;
  back: () => void;
  isBehind: (pathname: string) => boolean;
};

export type SwipeRow = { href: string; title: string } | null;

export type Drawer = ReturnType<typeof createDrawer>;

const CLOSED: Partial<DrawerState> = {
  phase: "closed",
  target: null,
  preview: null,
  revert: false,
};

export function createDrawer(
  initialPath: string,
  nav: DrawerNavigation,
  onSwipeOpened: () => void = () => {},
) {
  const onIndex = isIndexPage(initialPath);
  let state: DrawerState = {
    phase: onIndex ? "closed" : "open",
    pathname: initialPath,
    index: onIndex ? initialPath : "/",
    lastArticle: onIndex ? null : initialPath,
    target: null,
    preview: null,
    revert: false,
  };
  const listeners = new Set<() => void>();

  function set(next: Partial<DrawerState>) {
    state = { ...state, ...next };
    for (const listener of listeners) {
      listener();
    }
  }

  const targetOf = (row: SwipeRow) => row?.href ?? state.lastArticle;

  return {
    get: () => state,

    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    isOpen: () => state.phase === "open",

    canOpen: (row: SwipeRow) => targetOf(row) !== null,

    urlChanged(next: string) {
      if (next === state.pathname) {
        return;
      }
      const toIndex = isIndexPage(next);
      const change: Partial<DrawerState> = { pathname: next };
      if (toIndex) {
        change.index = next;
      }
      if (state.preview?.href === next) {
        change.preview = null;
      }
      const cancelledArrival = state.revert && next === state.target;
      if (
        (state.phase === "closed" || (state.phase === "closing" && !cancelledArrival)) &&
        !toIndex
      ) {
        Object.assign(change, { phase: "open", lastArticle: next });
      } else if (state.phase === "open" && !toIndex) {
        change.lastArticle = next;
      } else if ((state.phase === "open" || state.phase === "closing") && toIndex) {
        Object.assign(change, CLOSED);
      }
      set(change);
    },

    startOpening(row: SwipeRow) {
      const target = targetOf(row);
      if (!target) {
        return;
      }
      const loads = target !== state.pathname;
      set({
        phase: "opening",
        target,
        revert: false,
        preview: loads ? { href: target, title: row?.title ?? "" } : null,
      });
      if (loads) {
        nav.push(target);
      }
    },

    release(closing: boolean, commit: boolean) {
      if (closing) {
        if (commit) {
          set({ phase: "closing", revert: false, preview: null });
        }
      } else if (commit) {
        onSwipeOpened();
        set({ phase: "open", lastArticle: state.target });
      } else {
        set({ phase: "closing", revert: true });
      }
    },

    requestClose() {
      if (state.phase === "open") {
        set({ phase: "closing", revert: false, preview: null });
      }
    },

    slidOut() {
      if (state.phase !== "closing") {
        return;
      }
      const { pathname, index, target, revert } = state;
      if (isIndexPage(pathname)) {
        if (revert) {
          nav.replace(index);
        }
        set(CLOSED);
      } else if (nav.isBehind(index) && (!revert || pathname === target)) {
        nav.back();
      } else if (revert) {
        nav.replace(index);
      } else {
        nav.push(index);
      }
    },
  };
}
