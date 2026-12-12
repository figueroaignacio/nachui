import { describe, expect, it } from 'vitest';

import {
  componentDocSlug,
  docMarkdown,
  docUrl,
  extractSection,
  findDoc,
  normalizeDocSlug,
  sectionHeadings,
  splitSections,
} from './docs';
import type { DocPage } from './sources';

function page(slug: string, raw = '', locale: 'en' | 'es' = 'en'): DocPage {
  return { slug, locale, title: slug || 'Introduction', description: '', raw };
}

describe('normalizeDocSlug', () => {
  it.each([
    ['concepts/mcp', 'concepts/mcp'],
    ['/docs/concepts/mcp', 'concepts/mcp'],
    ['en/docs/concepts/mcp.md', 'concepts/mcp'],
    ['https://nachui.tech/es/docs/elements/ui/button#props', 'elements/ui/button'],
    ['Elements/UI/Button/', 'elements/ui/button'],
    ['index', ''],
    ['https://nachui.tech/en/docs', ''],
  ])('%s gives %s', (input, expected) => {
    expect(normalizeDocSlug(input)).toBe(expected);
  });
});

describe('findDoc', () => {
  const docs = [
    page(''),
    page('concepts/mcp'),
    page('elements/ui/button'),
    page('elements/ui/dialog'),
    page('elements/ai/dialog'),
    page('concepts/mcp', '', 'es'),
  ];

  it('finds an exact slug in the requested locale', () => {
    const result = findDoc(docs, 'concepts/mcp', 'es');
    expect(result).toEqual({ status: 'found', doc: docs[5] });
  });

  it('finds a page by its last segments when unique', () => {
    expect(findDoc(docs, 'button', 'en')).toEqual({ status: 'found', doc: docs[2] });
    expect(findDoc(docs, 'ui/dialog', 'en')).toEqual({ status: 'found', doc: docs[3] });
  });

  it('reports ambiguity instead of guessing', () => {
    expect(findDoc(docs, 'dialog', 'en')).toEqual({
      status: 'ambiguous',
      candidates: ['elements/ai/dialog', 'elements/ui/dialog'],
    });
  });

  it('serves the home page for index', () => {
    expect(findDoc(docs, 'index', 'en')).toEqual({ status: 'found', doc: docs[0] });
  });

  it('says when nothing matches', () => {
    expect(findDoc(docs, 'nope', 'en')).toEqual({ status: 'not-found' });
    expect(findDoc(docs, 'button', 'es')).toEqual({ status: 'not-found' });
  });
});

describe('sections', () => {
  const raw = [
    'Intro text.',
    '',
    '## Usage',
    'Use it.',
    '```md',
    '## Not a heading',
    '```',
    '### With `code` and [link](/x)',
    'Nested.',
    '## Usage',
    'Again.',
    '## Props',
    'Table.',
  ].join('\n');
  const doc = page('elements/ui/button', raw);

  it('splits at headings outside code fences', () => {
    const sections = splitSections(raw);
    expect(sections.map((section) => section.heading)).toEqual([
      null,
      'Usage',
      'With code and link',
      'Usage',
      'Props',
    ]);
    expect(sections[1]?.text).toContain('## Not a heading');
  });

  it('builds the same anchors as the site, deduplicated', () => {
    expect(splitSections(raw).map((section) => section.anchor)).toEqual([
      null,
      'usage',
      'with-code-and-link',
      'usage-1',
      'props',
    ]);
  });

  it('extracts a section with its subsections', () => {
    const body = extractSection(doc, 'usage');
    expect(body).toContain('## Usage');
    expect(body).toContain('### With code and link');
    expect(body).not.toContain('Again.');
    expect(extractSection(doc, '#props')).toBe('## Props\nTable.');
    expect(extractSection(doc, 'Missing')).toBeNull();
  });

  it('lists headings', () => {
    expect(sectionHeadings(doc)).toEqual([
      '## Usage',
      '### With code and link',
      '## Usage',
      '## Props',
    ]);
  });
});

describe('links and markdown', () => {
  it('builds docs URLs', () => {
    expect(docUrl('https://nachui.tech', page('concepts/mcp'), 'setup')).toBe(
      'https://nachui.tech/en/docs/concepts/mcp#setup',
    );
    expect(docUrl('https://nachui.tech', page(''))).toBe('https://nachui.tech/en/docs');
  });

  it('renders the same markdown as the .md route', () => {
    expect(docMarkdown({ ...page('x', '\nBody\n'), title: 'X', description: 'Short.' })).toBe(
      '# X\n\n> Short.\n\nBody\n',
    );
  });

  it('maps components to their docs page', () => {
    expect(componentDocSlug('ui/button')).toBe('elements/ui/button');
    expect(componentDocSlug('icons/search')).toBe('elements/icons');
    expect(componentDocSlug('lib/cn')).toBeNull();
    expect(componentDocSlug('button')).toBeNull();
  });
});
