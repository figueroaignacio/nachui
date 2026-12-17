import type { DocSection } from '@/lib/definitions';
import { describe, expect, it } from 'vitest';
import enDocs from '../../../locales/en/docs.json';
import esDocs from '../../../locales/es/docs.json';
import { buildDocsTree, findGroup, flattenDocsTree, getReadingOrder } from './docs-tree';

const sections: DocSection[] = [
  {
    id: 'start',
    title: 'Sections',
    items: [
      { title: 'Getting started', href: '/docs' },
      { title: 'Components', href: '/docs/elements/ui' },
      { title: 'Foundations', href: '/docs/foundations' },
    ],
  },
  {
    id: 'ui',
    title: 'Components',
    items: [
      { title: 'Button', href: '/docs/elements/ui/button' },
      { title: 'Dialog', href: '/docs/elements/ui/dialog', badge: 'new' },
    ],
  },
  { id: 'icons', title: 'Icons', items: [{ title: 'All icons', href: '/docs/elements/icons' }] },
  {
    id: 'foundations',
    title: 'Foundations',
    items: [
      { title: 'Overview', href: '/docs/foundations' },
      { title: 'Color', href: '/docs/foundations/color' },
    ],
  },
];

const tree = buildDocsTree(sections, 'Overview');

describe('buildDocsTree', () => {
  it('keeps loose only the pages that open no group, and names a lone page after its section', () => {
    expect(tree.links.map(({ title, href }) => [title, href])).toEqual([
      ['Getting started', '/docs'],
      ['Icons', '/docs/elements/icons'],
    ]);
  });

  it('opens each group with the page that introduces it', () => {
    expect(tree.groups.map((group) => [group.id, group.items.map((item) => item.title)])).toEqual([
      ['ui', ['Overview', 'Button', 'Dialog']],
      ['foundations', ['Overview', 'Color']],
    ]);
  });

  it.each([
    ['en', enDocs],
    ['es', esDocs],
  ])('lists every page of the %s docs exactly once', (_, docs) => {
    const navigation = docs.navigation as DocSection[];
    const built = buildDocsTree(navigation, docs.sidebar.overview);
    const hrefs = [...built.links, ...built.groups.flatMap((group) => group.items)].map(
      (item) => item.href,
    );
    const expected = new Set(navigation.flatMap((section) => section.items).map((i) => i.href));

    expect(new Set(hrefs)).toEqual(expected);
    expect(hrefs).toHaveLength(expected.size);
  });
});

describe('findGroup', () => {
  it('finds the group of a page, of the page that introduces it and of a nested path', () => {
    expect(findGroup(tree, '/docs/elements/ui/dialog')?.id).toBe('ui');
    expect(findGroup(tree, '/docs/elements/ui')?.id).toBe('ui');
    expect(findGroup(tree, '/docs/elements/ui/button/examples')?.id).toBe('ui');
  });

  it('finds none for loose links and unknown pages', () => {
    expect(findGroup(tree, '/docs')).toBeUndefined();
    expect(findGroup(tree, '/docs/elements/icons')).toBeUndefined();
    expect(findGroup(tree, '/docs/unknown')).toBeUndefined();
  });
});

describe('getReadingOrder', () => {
  it('follows the sections and calls an overview by the name of its group', () => {
    expect(getReadingOrder(sections).map((item) => item.title)).toEqual([
      'Getting started',
      'Components',
      'Button',
      'Dialog',
      'Icons',
      'Foundations',
      'Color',
    ]);
  });
});

describe('flattenDocsTree', () => {
  it('swaps the name and the group of an overview, so a search by group finds it', () => {
    const items = flattenDocsTree(tree);

    expect(items.find((item) => item.href === '/docs/elements/ui')).toMatchObject({
      title: 'Components',
      category: 'Overview',
    });
    expect(items.find((item) => item.href === '/docs/elements/ui/dialog')).toMatchObject({
      title: 'Dialog',
      category: 'Components',
      badge: 'new',
    });
  });
});
