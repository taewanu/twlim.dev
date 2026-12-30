import type { DrawerDrag } from "@/hooks/use-drawer-drag";

import { autoCommitDistance } from "./pointer-gesture";
import { swipeRowAt } from "./swipe-row";
import { stepTrackpad, type TrackpadGesture } from "./trackpad-gesture";

const GESTURE_GAP_MS = 150;

export function listenForTrackpadSwipes(drag: DrawerDrag, signal: AbortSignal) {
  let gesture: TrackpadGesture | null = null;
  let row: HTMLElement | null = null;
  let idle: ReturnType<typeof setTimeout> | undefined;

  function onWheel(event: WheelEvent) {
    if (event.target instanceof Element && event.target.closest("pre, table")) {
      return;
    }
    const commitAt = autoCommitDistance(innerWidth);
    if (!gesture?.dragging) {
      row = swipeRowAt(event.clientX, event.clientY);
    }
    const [next, step] = stepTrackpad(gesture, event, { open: drag.isOpen(), commitAt });
    if (step.type !== "pass" && !next.closing && !drag.canOpen(row)) {
      gesture = null;
      return;
    }
    gesture = next;

    clearTimeout(idle);
    idle = setTimeout(() => {
      if (gesture?.dragging) {
        drag.end(false);
      }
      gesture = null;
    }, GESTURE_GAP_MS);

    if (step.type === "pass") {
      return;
    }
    event.preventDefault();
    if (step.type === "hold") {
      return;
    }
    drag.move(step.travel, event.timeStamp, row);
    if (step.type === "commit") {
      drag.end(true);
    }
  }

  addEventListener("wheel", onWheel, { passive: false, signal });
  signal.addEventListener("abort", () => clearTimeout(idle));
}
