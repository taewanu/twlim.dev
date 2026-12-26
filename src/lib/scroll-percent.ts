export function scrollPercent(position: number, range: number) {
  return range > 0 ? Math.round(Math.max(0, Math.min(100, (100 * position) / range))) : 0;
}
