import { expect, test } from "vite-plus/test";

import { scribblePaths } from "./scribble-paths";

const anchor = { left: 100, top: 20 };

test("places a separate stroke under each wrapped line at its own width", () => {
  const paths = scribblePaths(
    [
      { left: 100, bottom: 40, width: 80, height: 16 },
      { left: 40, bottom: 64, width: 40, height: 16 },
    ],
    anchor,
  );

  expect(paths).toHaveLength(2);
  expect(paths[0]).toMatch(/^M 0 21\.3\s+C 12 /);
  expect(paths[1]).toMatch(/^M -60 45\.3\s+C -54 /);
});

test("leaves empty sentences undecorated", () => {
  expect(scribblePaths([], anchor)).toEqual([]);
});

test("ignores collapsed fragments, such as those in a hidden drawer", () => {
  expect(
    scribblePaths(
      [
        { left: 100, bottom: 40, width: 0, height: 16 },
        { left: 40, bottom: 64, width: 80, height: 0 },
      ],
      anchor,
    ),
  ).toEqual([]);
});
