import { ELEMENT_FAMILIES } from '@nachui/registry-client';
import type { DocLocale, DocPage } from './sources';

export const INDEX_SLUG = 'index';

export function displaySlug(slug: string): string {
  return slug === '' ? INDEX_SLUG : slug;
}

export function normalizeDocSlug(input: string): string {
  let value = input.trim();

  try {
    if (/^https?:\/\//i.test(value)) value = new URL(value).pathname;
  } catch {
    return value;
  }

  value = value
    .replace(/[?#].*$/, '')
    .replace(/\.md$/i, '')
    .replace(/^\/+|\/+$/g, '')
    .replace(/^(en|es)(\/|$)/, '')
    .replace(/^docs(\/|$)/, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

  return value === INDEX_SLUG ? '' : value;
}

export type DocLookup =
  | { status: 'found'; doc: DocPage }
  | { status: 'ambiguous'; candidates: string[] }
  | { status: 'not-found' };

export function findDoc(docs: DocPage[], input: string, locale: DocLocale): DocLookup {
  const slug = normalizeDocSlug(input);
  const pages = docs.filter((doc) => doc.locale === locale);

  const exact = pages.find((doc) => doc.slug === slug);
  if (exact) return { status: 'found', doc: exact };

  if (slug === '') return { status: 'not-found' };

  const suffix = pages.filter((doc) => doc.slug.endsWith(`/${slug}`));
  if (suffix.length === 1 && suffix[0]) return { status: 'found', doc: suffix[0] };
  if (suffix.length > 1) {
    return { status: 'ambiguous', candidates: suffix.map((doc) => doc.slug).sort() };
  }

  return { status: 'not-found' };
}

export function docUrl(siteUrl: string, doc: Pick<DocPage, 'slug' | 'locale'>, anchor?: string) {
  const path = doc.slug === '' ? '' : `/${doc.slug}`;
  return `${siteUrl}/${doc.locale}/docs${path}${anchor ? `#${anchor}` : ''}`;
}

export function docMarkdown(doc: DocPage): string {
  const description = doc.description ? `> ${doc.description}\n\n` : '';
  return `# ${doc.title}\n\n${description}${doc.raw.trim()}\n`;
}

export type DocSection = {
  heading: string | null;
  anchor: string | null;
  depth: number;
  text: string;
};

const HEADING = /^(#{2,3})\s+(.+?)\s*#*\s*$/;
const FENCE = /^\s*(```|~~~)/;

function headingText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

export function splitSections(raw: string): DocSection[] {
  const sections: DocSection[] = [];
  const seen = new Map<string, number>();
  let current: DocSection = { heading: null, anchor: null, depth: 1, text: '' };
  let fence: string | null = null;

  for (const line of raw.split('\n')) {
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch?.[1]) {
      if (fence === null) fence = fenceMatch[1];
      else if (fence === fenceMatch[1]) fence = null;
    }

    const heading = fence === null ? HEADING.exec(line) : null;
    if (heading?.[1] && heading[2]) {
      sections.push(current);
      const text = headingText(heading[2]);
      const base = slugify(text);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      current = {
        heading: text,
        anchor: count === 0 ? base : `${base}-${count}`,
        depth: heading[1].length,
        text: '',
      };
      continue;
    }

    current.text += `${line}\n`;
  }

  sections.push(current);
  return sections.filter((section) => section.heading !== null || section.text.trim() !== '');
}

export function extractSection(doc: DocPage, query: string): string | null {
  const sections = splitSections(doc.raw);
  const wanted = query.trim().replace(/^#/, '').toLowerCase();
  const index = sections.findIndex(
    (section) => section.anchor === wanted || section.heading?.toLowerCase() === wanted,
  );
  const start = sections[index];
  if (!start?.heading) return null;

  const parts = [`${'#'.repeat(start.depth)} ${start.heading}\n${start.text}`];
  for (const section of sections.slice(index + 1)) {
    if (!section.heading || section.depth <= start.depth) break;
    parts.push(`${'#'.repeat(section.depth)} ${section.heading}\n${section.text}`);
  }

  return parts.join('\n').trim();
}

export function sectionHeadings(doc: DocPage): string[] {
  return splitSections(doc.raw)
    .filter((section) => section.heading !== null)
    .map((section) => `${'#'.repeat(section.depth)} ${section.heading}`);
}

export function componentDocSlug(componentSlug: string): string | null {
  const [family, name] = componentSlug.split('/');
  if (!family || !name) return null;
  if (family === 'icons') return 'elements/icons';
  if (ELEMENT_FAMILIES.has(family)) return `elements/${family}/${name}`;
  return null;
}
