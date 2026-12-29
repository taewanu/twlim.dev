const HALF_WAVE = 5.5;
const AMPLITUDE = 1.3;

const jitter = (seed: number) => {
  const noise = Math.sin(seed * 12.9898) * 43758.5453;
  return noise - Math.floor(noise);
};

const round = (value: number) => Math.round(value * 100) / 100;

/** A hand-wobbled wave around `y`: the same line and seed always give the same stroke. */
export function squigglePath(left: number, y: number, width: number, seed: number) {
  const halfWaves = Math.max(1, Math.round(width / HALF_WAVE));
  const lengths = Array.from({ length: halfWaves }, (_, i) => 0.7 + jitter(seed + i) * 0.6);
  const total = lengths.reduce((sum, length) => sum + length, 0);

  let x = left;
  let from = y;
  let path = `M ${round(x)} ${round(from)}`;
  for (const [i, length] of lengths.entries()) {
    const step = (width * length) / total;
    const side = i % 2 === 0 ? -1 : 1;
    const to = y + side * AMPLITUDE * (0.6 + jitter(seed + i + 0.5) * 0.8);
    const middle = round(x + step / 2);
    x += step;
    path += ` C ${middle} ${round(from)} ${middle} ${round(to)} ${round(x)} ${round(to)}`;
    from = to;
  }
  return path;
}
