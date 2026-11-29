import { type RefObject, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

import { prefersReducedMotion } from '@/lib/motion';

// globals.css owns the slide length, so clicks and released gestures take the same time.
function drawerDuration() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--duration-drawer');
  // The production build minifies 420ms to .42s.
  return value.trim().endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000;
}

type Options = {
  open: boolean;
  panelRef: RefObject<HTMLElement | null>;
  indexRef: RefObject<HTMLElement | null>;
  setOpen: (open: boolean) => void;
  /** Whether a swipe starting on `row`, or on empty space when it is null, has an article to open. */
  canOpen: (row: HTMLElement | null) => boolean;
  onOpenStart: (row: HTMLElement | null) => void;
  onCommit: (closing: boolean, row: HTMLElement | null) => void;
  /** An opening drag let go short of opening; the panel slides back out over `ms`. */
  onSpringBack: (ms: number) => void;
};

// How far a swiped row leans out ahead of the index; it eases into this, so it never races the panel.
const ROW_LEAN = 56;
const FADE = 'opacity 150ms ease-out, filter 150ms ease-out';

export type DrawerDrag = ReturnType<typeof createDrawerDrag>;

// The curve's starting slope is the finger's speed, so the panel carries on without a jump.
function releaseTransition(remaining: number, speed: number) {
  let ms = drawerDuration();
  if ((speed * ms) / remaining > 3) {
    ms = Math.max(160, (3 * remaining) / speed);
  }
  ms = Math.round(ms);
  const y1 = Math.min(1, (0.3 * speed * ms) / remaining);
  const easing = `${ms}ms cubic-bezier(0.3, ${y1.toFixed(3)}, 0.2, 1)`;
  return { ms, transition: `translate ${easing}, opacity ${easing}, filter ${easing}` };
}

function createDrawerDrag(initial: Options) {
  let current = initial;
  let drag: {
    closing: boolean;
    row: HTMLElement | null;
    travel: number;
    speed: number;
    time: number;
  } | null = null;
  let settle: ReturnType<typeof setTimeout> | undefined;
  let releasedRow: HTMLElement | null = null;
  let faded: HTMLElement[] = [];

  const layers = () => {
    const { panelRef, indexRef } = current;
    return [panelRef.current, indexRef.current].filter((el): el is HTMLElement => el !== null);
  };

  // The index reads its shift, dim and blur from CSS variables, so the drag and the open state agree.
  function paint(openness: number) {
    const { panelRef, indexRef } = current;
    if (panelRef.current) {
      panelRef.current.style.translate = `${(1 - openness) * 100}vw`;
    }
    if (indexRef.current) {
      indexRef.current.style.translate = `calc(var(--index-shift) * ${openness})`;
      indexRef.current.style.opacity = `calc(1 - (1 - var(--index-opacity)) * ${openness})`;
      // A swiped row stays sharp, so its surroundings blur instead of the whole index.
      indexRef.current.style.filter = drag?.row
        ? 'none'
        : `blur(calc(var(--index-blur) * ${openness}))`;
    }
  }

  // IndexItem styles these attributes: the swiped row lights up while the other rows step back.
  // Fades every sibling along the row's path up to the index, since fading an ancestor would fade the row too.
  function surroundings(row: HTMLElement) {
    const found: HTMLElement[] = [];
    for (let node: HTMLElement | null = row; node?.parentElement; node = node.parentElement) {
      if (node === current.indexRef.current) {
        break;
      }
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement) {
          found.push(sibling);
        }
      }
    }
    return found;
  }

  function fadeSurroundings(fade: boolean, transition: string) {
    for (const el of faded) {
      el.style.transition = transition;
      el.style.opacity = fade ? 'var(--index-opacity)' : '';
      el.style.filter = fade ? 'blur(var(--index-blur))' : '';
    }
  }

  function arm(row: HTMLElement) {
    current.indexRef.current?.setAttribute('data-swipe-arming', '');
    row.setAttribute('data-swipe-armed', '');
    row.style.transition = 'none';
    faded = surroundings(row);
    fadeSurroundings(true, FADE);
  }

  function releaseRow(row: HTMLElement, ms: number) {
    row.removeAttribute('data-swipe-armed');
    row.style.transition = `translate ${ms}ms var(--ease-drawer)`;
    row.style.translate = '';
    releasedRow = row;
  }

  // Without the arming mark, the index's own open style dims and blurs it whole, swiped row included.
  function disarm(transition: string) {
    current.indexRef.current?.removeAttribute('data-swipe-arming');
    fadeSurroundings(false, transition);
  }

  function clearReleaseTransitions() {
    if (releasedRow) {
      releasedRow.style.transition = '';
    }
    for (const el of faded) {
      el.style.transition = '';
    }
    releasedRow = null;
    faded = [];
  }

  return {
    /** The open state from the latest render, for gesture handlers that outlive it. */
    isOpen: () => current.open,

    /** Whether an opening swipe on `row`, or on empty space, has an article to open. */
    canOpen: (row: HTMLElement | null) => current.canOpen(row),

    /** Keeps the latest state and callbacks without restarting a gesture in progress. */
    update(next: Options) {
      current = next;
    },

    /** Moves the panel `travel` px toward the drawer's other state, opening `row`'s article; the first call starts the drag. */
    move(travel: number, time: number, row: HTMLElement | null = null) {
      if (!drag) {
        const { open, setOpen, canOpen, onOpenStart } = current;
        if (!open) {
          if (!canOpen(row)) {
            return { progress: 0, speed: 0 };
          }
          // Opening has to mount the panel, showing what it opens, before it can follow the finger.
          flushSync(() => {
            onOpenStart(row);
            setOpen(true);
          });
        }
        clearTimeout(settle);
        disarm('none');
        clearReleaseTransitions();
        for (const el of layers()) {
          el.style.transition = 'none';
        }
        drag = { closing: open, row: open ? null : row, travel: 0, speed: 0, time: time - 16 };
        if (drag.row) {
          arm(drag.row);
        }
      }
      drag.speed = (travel - drag.travel) / Math.max(1, time - drag.time);
      drag.travel = travel;
      drag.time = time;
      const progress = Math.min(1, travel / innerWidth);
      paint(drag.closing ? 1 - progress : progress);
      if (drag.row) {
        drag.row.style.translate = `${-ROW_LEAN * (1 - Math.exp(-travel / ROW_LEAN))}px`;
      }
      return { progress, speed: drag.speed };
    },

    /** Lets go: `commit` finishes the swipe, otherwise the panel springs back. */
    end(commit: boolean) {
      if (!drag) {
        return;
      }
      const { closing, row, travel, speed } = drag;
      drag = null;
      const progress = Math.min(1, travel / innerWidth);
      const remaining = Math.max(1, (commit ? 1 - progress : progress) * innerWidth);
      const release = releaseTransition(remaining, Math.max(0, commit ? speed : -speed));

      const { setOpen, onCommit } = current;
      flushSync(() => setOpen(closing !== commit));
      for (const el of layers()) {
        el.style.transition = prefersReducedMotion() ? 'none' : release.transition;
        el.style.translate = '';
        el.style.opacity = '';
        el.style.filter = '';
      }
      // A row swiped open stays sharp while the panel slides in, then the index blurs whole.
      const opened = row !== null && commit && !closing;
      if (row) {
        releaseRow(row, release.ms);
      }
      if (row && !opened) {
        disarm(FADE);
      }
      settle = setTimeout(() => {
        for (const el of layers()) {
          el.style.transition = '';
        }
        if (!opened) {
          return clearReleaseTransitions();
        }
        const ms = prefersReducedMotion() ? 0 : drawerDuration();
        disarm(`opacity ${ms}ms var(--ease-drawer), filter ${ms}ms var(--ease-drawer)`);
        settle = setTimeout(clearReleaseTransitions, ms + 50);
      }, release.ms + 50);
      if (commit) {
        onCommit(closing, row);
      } else if (!closing) {
        current.onSpringBack(release.ms);
      }
    },
  };
}

/** Moves the panel and the index with a finger or trackpad, then releases at the gesture's speed. */
export function useDrawerDrag(options: Options): DrawerDrag {
  const [drag] = useState(() => createDrawerDrag(options));
  useEffect(() => {
    drag.update(options);
  });
  return drag;
}
