/** Box-Muller transform: standard normal distribution */
export function gaussian(mean = 0, std = 1): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return mean + std * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Uniform random in [min, max] */
export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Seeded deterministic pseudo-random in [0, 1) */
export function seeded(seed: number, offset = 0): number {
  const x = Math.sin(seed * 9301 + offset * 49297 + 233723) * 93701;
  return x - Math.floor(x);
}

/** Smooth noise: sine-based composited octaves */
export function smoothNoise(t: number, scale = 1): number {
  return (
    Math.sin(t * 0.13 * scale) * 0.5 +
    Math.sin(t * 0.37 * scale + 1.7) * 0.3 +
    Math.sin(t * 0.89 * scale + 0.5) * 0.15 +
    Math.sin(t * 2.1 * scale + 2.9) * 0.05
  );
}

/** Clamp a value to [min, max] */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** Linear interpolation */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
