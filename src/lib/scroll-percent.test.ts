import { expect, test } from "vite-plus/test";

import { scrollPercent, scrollPositionForKey } from "./scroll-percent";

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

test("vertical keys move the article in their named direction", () => {
  expect(scrollPositionForKey("ArrowDown", 150, 300)).toBe(153);
  expect(scrollPositionForKey("ArrowUp", 150, 300)).toBe(147);
  expect(scrollPositionForKey("PageDown", 150, 300)).toBe(180);
  expect(scrollPositionForKey("PageUp", 150, 300)).toBe(120);
});

test("scroll keys respect both ends of the article", () => {
  expect(scrollPositionForKey("Home", 150, 300)).toBe(0);
  expect(scrollPositionForKey("End", 150, 300)).toBe(300);
  expect(scrollPositionForKey("PageUp", 1, 300)).toBe(0);
  expect(scrollPositionForKey("PageDown", 299, 300)).toBe(300);
  expect(scrollPositionForKey("ArrowDown", 0, 0)).toBe(0);
  expect(scrollPositionForKey("ArrowDown", 0, 1)).toBe(1);
});

test("unhandled keys fall back to native input behavior", () => {
  expect(scrollPositionForKey("Tab", 150, 300)).toBeUndefined();
});
