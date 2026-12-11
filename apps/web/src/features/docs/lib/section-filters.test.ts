import type { DocSection } from '@/lib/definitions';
import { describe, expect, it } from 'vitest';
import { ALL_SECTIONS, buildSectionFilters, sectionOf, sidebarGroups } from './section-filters';

const sections: DocSection[] = [
  {
    id: 'start',
    title: 'Sections',
    items: [
      { title: 'Getting Started', href: '/docs' },
      { title: 'Installation', href: '/docs/installation' },
    ],
  },
  {
    id: 'ui',
    title: 'UI',
    items: [{ title: 'Button', href: '/docs/elements/ui/button' }],
  },
];

describe('sectionOf', () => {
  it('returns the id of the section that lists the path', () => {
    expect(sectionOf(sections, '/docs/installation')).toBe('start');
    expect(sectionOf(sections, '/docs/elements/ui/button')).toBe('ui');
  });

  it('matches nested paths by prefix, but never through /docs itself', () => {
    expect(sectionOf(sections, '/docs/elements/ui/button/examples')).toBe('ui');
    expect(sectionOf(sections, '/docs/unknown')).toBe(ALL_SECTIONS);
  });
});

describe('buildSectionFilters', () => {
  it('starts with the all filter and keys the rest by section id', () => {
    const filters = buildSectionFilters(sections, 'All');

    expect(filters.map(({ id, label }) => ({ id, label }))).toEqual([
      { id: ALL_SECTIONS, label: 'All' },
      { id: 'start', label: 'Getting Started' },
      { id: 'ui', label: 'UI' },
    ]);
    expect(filters.every((filter) => typeof filter.Icon === 'function')).toBe(true);
  });
});

describe('sidebarGroups', () => {
  const names = [
    'Accordion',
    'Alert',
    'Badge',
    'Button',
    'Calendar',
    'Card',
    'Checkbox',
    'Dialog',
    'Drawer',
    'Ícono',
    'Input',
    'Kbd',
  ];
  const long: DocSection = {
    id: 'long',
    title: 'Long',
    items: names.map((title) => ({ title, href: `/docs/${title}` })),
  };

  it('labels each section when every section is shown', () => {
    const groups = sidebarGroups(sections, ALL_SECTIONS, 'en');

    expect(groups.map(({ id, label }) => ({ id, label }))).toEqual([
      { id: 'start', label: 'Sections' },
      { id: 'ui', label: 'UI' },
    ]);
  });

  it('keeps a short section as one unlabeled group', () => {
    expect(sidebarGroups(sections, 'ui', 'en')).toEqual([
      { id: 'ui', items: [{ title: 'Button', href: '/docs/elements/ui/button' }] },
    ]);
  });

  it('splits a long alphabetical section by initial, ignoring accents', () => {
    const groups = sidebarGroups([long], 'long', 'es');

    expect(groups.map((group) => [group.label, group.items.length])).toEqual([
      ['A', 2],
      ['B', 2],
      ['C', 3],
      ['D', 2],
      ['I', 2],
      ['K', 1],
    ]);
  });

  it('keeps the authored order of a long section that is not alphabetical', () => {
    const shuffled = { ...long, items: [...long.items].reverse() };

    expect(sidebarGroups([shuffled], 'long', 'es')).toHaveLength(1);
  });

  it('returns nothing for an unknown section', () => {
    expect(sidebarGroups(sections, 'missing', 'en')).toEqual([]);
  });
});
