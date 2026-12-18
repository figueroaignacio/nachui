const list = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });

export function plural(count: number, one: string, other: string): string {
  return `${count} ${count === 1 ? one : other}`;
}

export function formatList(items: string[]): string {
  return list.format(items);
}

export const ISSUES_URL = 'https://github.com/figueroaignacio/nachui/issues';
