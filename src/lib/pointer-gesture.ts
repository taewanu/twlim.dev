const AXIS_LOCK = 10;
const FLICK_SPEED = 0.4;
const COMMIT_PROGRESS = 1 / 3;
const AUTO_COMMIT_MAX = 200;
const BACK_GESTURE_EDGE = 24;

export type PressFacts = {
  touch: boolean;
  x: number;
  plainPress: boolean;
  ignored: boolean;
  open: boolean;
  onArticleText: boolean;
  onRow: boolean;
  canOpen: boolean;
};

export function startPointer(press: PressFacts): "close" | "open" | null {
  if (press.ignored) {
    return null;
  }
  if (press.touch && press.x < BACK_GESTURE_EDGE) {
    return null;
  }
  if (!press.touch && !press.plainPress) {
    return null;
  }
  if (press.open) {
    return !press.touch && press.onArticleText ? null : "close";
  }
  if (!press.touch && !press.onRow) {
    return null;
  }
  return press.canOpen ? "open" : null;
}

export type PointerGesture = {
  x: number;
  y: number;
  closing: boolean;
  axis: "x" | "y" | null;
  moving: boolean;
  committed: boolean;
};

export type PointerStep =
  | { type: "wait" }
  | { type: "abandon" }
  | { type: "drag"; travel: number; first: boolean }
  | { type: "commit"; travel: number; first: boolean };

export function autoCommitDistance(viewportWidth: number) {
  return Math.min(viewportWidth / 3, AUTO_COMMIT_MAX);
}

export function stepPointer(
  gesture: PointerGesture,
  { x, y }: { x: number; y: number },
  { commitAt }: { commitAt: number },
): [PointerGesture, PointerStep] {
  if (gesture.committed) {
    return [gesture, { type: "wait" }];
  }
  const dx = x - gesture.x;
  const dy = y - gesture.y;
  let { axis } = gesture;
  if (!axis) {
    if (Math.hypot(dx, dy) < AXIS_LOCK) {
      return [gesture, { type: "wait" }];
    }
    axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
  }
  if (axis === "y") {
    return [{ ...gesture, axis }, { type: "abandon" }];
  }
  const travel = Math.max(0, gesture.closing ? dx : -dx);
  if (!gesture.moving && travel === 0) {
    return [{ ...gesture, axis }, { type: "wait" }];
  }
  const first = !gesture.moving;
  if (travel >= commitAt) {
    return [
      { ...gesture, axis, moving: true, committed: true },
      { type: "commit", travel, first },
    ];
  }
  return [
    { ...gesture, axis, moving: true },
    { type: "drag", travel, first },
  ];
}

export function commits({ progress, speed }: { progress: number; speed: number }) {
  return speed > FLICK_SPEED || progress > COMMIT_PROGRESS;
}
