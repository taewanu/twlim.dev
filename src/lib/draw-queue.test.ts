import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";

import { createDrawQueue } from "./draw-queue";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function phrase(name: string, drawn: string[], bottom = 100) {
  return {
    setAttribute: () => drawn.push(name),
    getBoundingClientRect: () => ({ bottom }),
  };
}

test("draws phrases that arrive together one after another, in document order", () => {
  const drawn: string[] = [];
  const draw = createDrawQueue();
  draw(phrase("second", drawn), 1, 300);
  draw(phrase("first", drawn), 0, 300);

  vi.advanceTimersByTime(0);
  expect(drawn).toEqual(["first"]);
  vi.advanceTimersByTime(749);
  expect(drawn).toEqual(["first"]);
  vi.advanceTimersByTime(1);
  expect(drawn).toEqual(["first", "second"]);
});

test("does not wait on phrases the reader has scrolled past", () => {
  const drawn: string[] = [];
  const draw = createDrawQueue();
  draw(phrase("passed", drawn, -10), 0, 300);
  draw(phrase("on screen", drawn), 1, 300);

  vi.advanceTimersByTime(0);
  expect(drawn).toEqual(["passed", "on screen"]);
});

test("drops a phrase that unmounts while waiting", () => {
  const drawn: string[] = [];
  const draw = createDrawQueue();
  draw(phrase("first", drawn), 0, 300);
  const cancel = draw(phrase("gone", drawn), 1, 300);
  cancel();

  vi.runAllTimers();
  expect(drawn).toEqual(["first"]);
});

test("starts again after running dry", () => {
  const drawn: string[] = [];
  const draw = createDrawQueue();
  draw(phrase("first", drawn), 0, 300);
  vi.runAllTimers();
  draw(phrase("later", drawn), 1, 300);
  vi.advanceTimersByTime(0);

  expect(drawn).toEqual(["first", "later"]);
});
