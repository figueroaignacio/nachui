const list = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });

/** `plural(1, 'file', 'files')` gives `1 file`, `plural(2, ...)` gives `2 files`. */
export function plural(count: number, one: string, other: string): string {
  return `${count} ${count === 1 ? one : other}`;
}

/** `['a', 'b', 'c']` gives `a, b and c`. */
export function formatList(items: string[]): string {
  return list.format(items);
}

export const ISSUES_URL = 'https://github.com/figueroaignacio/nachui/issues';
