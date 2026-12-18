export const HIDDEN_PRODUCT_LINKS = ['/bricks/login'] as const;

export function isHiddenProductLink(href: string) {
  return (HIDDEN_PRODUCT_LINKS as readonly string[]).includes(href);
}

export const HIDDEN_DOC_SECTIONS = ['hybrids'] as const;

export function isHiddenDocSection(id: string) {
  return (HIDDEN_DOC_SECTIONS as readonly string[]).includes(id);
}
