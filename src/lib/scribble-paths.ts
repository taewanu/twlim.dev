export function scribblePaths(
  lines: Iterable<Pick<DOMRect, "left" | "bottom" | "width" | "height">>,
  anchor: Pick<DOMRect, "left" | "top">,
) {
  return Array.from(lines)
    .filter(({ width, height }) => width > 0 && height > 0)
    .map(({ left, bottom, width }) => {
      const start = left - anchor.left;
      const y = bottom - anchor.top + 0.5;
      const x = (part: number) => start + width * part;

      return `M ${start} ${y + 0.8}
        C ${x(0.15)} ${y - 1.9} ${x(0.29)} ${y - 1.7} ${x(0.46)} ${y - 0.3}
        S ${x(0.77)} ${y + 1.5} ${x(0.92)} ${y - 0.4}
        Q ${x(1.02)} ${y - 1.7} ${x(0.99)} ${y + 0.3}
        Q ${x(0.98)} ${y + 1.2} ${x(0.93)} ${y + 1.8}`;
    });
}
