export function scrollPercent(position: number, range: number) {
  return range > 0 ? Math.round(Math.max(0, Math.min(100, (100 * position) / range))) : 0;
}

export function scrollPositionForKey(key: string, position: number, range: number) {
  const arrowStep = Math.max(1, Math.round(range / 100));
  const pageStep = Math.max(1, Math.round(range / 10));
  switch (key) {
    case "ArrowDown":
      return Math.min(range, Math.max(0, position) + arrowStep);
    case "ArrowUp":
      return Math.max(0, Math.min(range, position) - arrowStep);
    case "PageDown":
      return Math.min(range, Math.max(0, position) + pageStep);
    case "PageUp":
      return Math.max(0, Math.min(range, position) - pageStep);
    case "Home":
      return 0;
    case "End":
      return range;
    default:
      return undefined;
  }
}
