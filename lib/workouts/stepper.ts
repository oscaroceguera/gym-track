/** value + delta, rounded to 2 decimals (no 0.1 + 0.2 drift) and kept within [min, max]. */
export function step(
  value: number,
  delta: number,
  { min, max }: { min: number; max: number },
): number {
  const next = Math.round((value + delta) * 100) / 100;
  return Math.min(max, Math.max(min, next));
}
