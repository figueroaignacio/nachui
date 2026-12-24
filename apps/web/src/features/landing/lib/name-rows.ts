export function splitRows<T>(items: T[], count: number): T[][] {
  return Array.from({ length: count }, (_, row) =>
    items.filter((_, index) => index % count === row),
  );
}

export function centeredProgress(center: number, viewport: number, loop: number): number {
  if (loop <= 0) return 0;
  return Math.min(1, Math.max(0, center - viewport / 2) / loop);
}
