import type { DocItem, DocSection } from './definitions';

export interface DocsTranslator {
  raw(key: 'navigation'): unknown;
}

export function getDocsSections(t: DocsTranslator): DocSection[] {
  return t.raw('navigation') as DocSection[];
}

export function getDocItems(sections: DocSection[]): DocItem[] {
  return sections.flatMap((section) => section.items);
}

export function findDocItem(sections: DocSection[], href: string): DocItem | undefined {
  return sections.flatMap((section) => section.items).find((item) => item.href === href);
}
