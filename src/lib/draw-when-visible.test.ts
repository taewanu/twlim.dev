import { afterEach, expect, test, vi } from "vite-plus/test";

import { drawWhenVisible } from "./draw-when-visible";

afterEach(() => {
  vi.unstubAllGlobals();
});

function isElement(value: unknown): value is Element {
  return typeof value === "object" && value !== null;
}

type Notify = (entries: { isIntersecting: boolean }[]) => void;

const ignore: Notify = () => {};

function setup() {
  const attributes: string[] = [];
  const observer = { observe: vi.fn(), disconnect: vi.fn() };
  let notify: Notify = ignore;
  vi.stubGlobal(
    "IntersectionObserver",
    vi.fn(function (callback: Notify) {
      notify = callback;
      return observer;
    }),
  );
  const element: unknown = { setAttribute: (name: string) => attributes.push(name) };
  if (!isElement(element)) {
    throw new Error("not an element");
  }
  const cleanup = drawWhenVisible(element);
  return { element, attributes, observer, cleanup, notify };
}

test("a sentence is drawn once, when it first scrolls into view", () => {
  const { element, attributes, observer, notify } = setup();
  expect(observer.observe).toHaveBeenCalledWith(element);

  notify([{ isIntersecting: false }]);
  expect(attributes).toEqual([]);
  expect(observer.disconnect).not.toHaveBeenCalled();

  notify([{ isIntersecting: true }]);
  expect(attributes).toEqual(["data-drawn"]);
  expect(observer.disconnect).toHaveBeenCalledOnce();
});

test("unmounting stops watching", () => {
  const { observer, cleanup } = setup();
  cleanup?.();
  expect(observer.disconnect).toHaveBeenCalledOnce();
});
