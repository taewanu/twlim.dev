import { annotate } from "rough-notation";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";

import { prefersReducedMotion } from "./motion";
import { revealThesisUnderline } from "./thesis-underline";

vi.mock("rough-notation");
vi.mock("./motion");

const show = vi.fn();
const remove = vi.fn();
const disconnect = vi.fn();
const observe = vi.fn();
const setAttribute = vi.fn();
let intersect: (ratio: number) => void;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(annotate).mockReturnValue({ show, remove, hide: vi.fn(), isShowing: vi.fn() });
  vi.mocked(prefersReducedMotion).mockReturnValue(false);
  vi.stubGlobal(
    "HTMLSpanElement",
    class {
      nextElementSibling = { setAttribute };
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { intersectionRatio: number }[]) => void) {
        intersect = (intersectionRatio) => callback([{ intersectionRatio }]);
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

test("waits until half the sentence is visible, then draws once and removes on cleanup", () => {
  const element = new HTMLSpanElement();
  const cleanup = revealThesisUnderline(element);
  expect(observe).toHaveBeenCalledWith(element);

  intersect(0.2);
  expect(annotate).not.toHaveBeenCalled();
  intersect(0.5);
  intersect(1);

  expect(disconnect).toHaveBeenCalledTimes(1);
  expect(annotate).toHaveBeenCalledExactlyOnceWith(
    element,
    expect.objectContaining({ type: "underline", multiline: true, animate: true }),
  );
  expect(setAttribute).toHaveBeenCalledWith("aria-hidden", "true");
  expect(show).toHaveBeenCalledTimes(1);
  cleanup?.();
  expect(remove).toHaveBeenCalledTimes(1);
});

test("does nothing for a missing ref", () => {
  expect(revealThesisUnderline(null)).toBeUndefined();
  expect(observe).not.toHaveBeenCalled();
  expect(annotate).not.toHaveBeenCalled();
});

test("ignores a visibility update delivered after cleanup", () => {
  revealThesisUnderline(new HTMLSpanElement())?.();
  intersect(1);
  expect(disconnect).toHaveBeenCalledTimes(1);
  expect(annotate).not.toHaveBeenCalled();
});

test("without IntersectionObserver, draws immediately and does not animate with reduced motion", () => {
  vi.stubGlobal("IntersectionObserver", undefined);
  vi.mocked(prefersReducedMotion).mockReturnValue(true);

  const element = new HTMLSpanElement();
  const cleanup = revealThesisUnderline(element);
  expect(annotate).toHaveBeenCalledWith(element, expect.objectContaining({ animate: false }));
  expect(show).toHaveBeenCalledTimes(1);
  cleanup?.();
  expect(remove).toHaveBeenCalledTimes(1);
});
