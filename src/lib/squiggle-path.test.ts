import { expect, test } from "vite-plus/test";

import { squigglePath } from "./squiggle-path";

const points = (path: string) =>
  [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));

test("spans exactly the width of its line", () => {
  const xs = points(squigglePath(-40, 20, 200, 0)).map(({ x }) => x);

  expect(Math.min(...xs)).toBe(-40);
  expect(Math.max(...xs)).toBe(160);
});

test("wobbles thinly around the baseline", () => {
  const ys = points(squigglePath(0, 20, 300, 3)).map(({ y }) => y);

  expect(Math.min(...ys)).toBeGreaterThanOrEqual(18);
  expect(Math.max(...ys)).toBeLessThanOrEqual(22);
  expect(new Set(ys).size).toBeGreaterThan(10);
});

test("is stable across redraws and differs between lines", () => {
  expect(squigglePath(0, 20, 120, 1)).toBe(squigglePath(0, 20, 120, 1));
  expect(squigglePath(0, 20, 120, 1)).not.toBe(squigglePath(0, 20, 120, 2));
});

test("still draws a stroke under a very short fragment", () => {
  expect(squigglePath(0, 20, 2, 0)).toMatch(/^M 0 20 C /);
});
