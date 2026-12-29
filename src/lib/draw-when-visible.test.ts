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
  const IntersectionObserver = vi.fn(function (callback: Notify) {
    notify = callback;
    return observer;
  });
  vi.stubGlobal("IntersectionObserver", IntersectionObserver);
  const element: unknown = { setAttribute: (name: string) => attributes.push(name) };
  if (!isElement(element)) {
    throw new Error("not an element");
  }
  const cleanup = drawWhenVisible(element);
  return { element, attributes, observer, cleanup, notify, IntersectionObserver };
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

test("the trigger margin is a fixed height, so tall screens can still reach the last sentence", () => {
  const { IntersectionObserver } = setup();
  expect(IntersectionObserver).toHaveBeenCalledWith(expect.any(Function), {
    rootMargin: "0px 0px -48px 0px",
  });
});

test("unmounting stops watching", () => {
  const { observer, cleanup } = setup();
  cleanup?.();
  expect(observer.disconnect).toHaveBeenCalledOnce();
});
