export const SLUG_PATTERN = /^[a-z0-9-]+(\/[a-z0-9-]+)?$/;

export function normalizeSlug(input: string): string | null {
  const value = input.trim().toLowerCase();
  return SLUG_PATTERN.test(value) ? value : null;
}
