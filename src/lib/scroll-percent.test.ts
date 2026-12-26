import { expect, test } from "vite-plus/test";

import { scrollPercent } from "./scroll-percent";

test("scroll position rounds to the nearest whole percent", () => {
  expect(scrollPercent(0, 300)).toBe(0);
  expect(scrollPercent(100, 300)).toBe(33);
  expect(scrollPercent(300, 300)).toBe(100);
});

test("a non-scrollable article starts at zero percent", () => {
  expect(scrollPercent(0, 0)).toBe(0);
});

test("overscroll never puts the slider value outside its bounds", () => {
  expect(scrollPercent(-10, 300)).toBe(0);
  expect(scrollPercent(310, 300)).toBe(100);
});
