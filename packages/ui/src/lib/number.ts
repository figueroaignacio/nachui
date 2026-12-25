export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function decimalsOf(value: number) {
  if (!Number.isFinite(value)) return 0;
  const [, fraction = ''] = String(value).split('.');
  return fraction.length;
}
