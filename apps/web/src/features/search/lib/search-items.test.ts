import { describe, expect, it } from 'vitest';
import { flattenNavigationItems } from './flatten-navigation-items';
import { searchItems } from './search-items';

const item = (title: string, href: string) => ({ title, href, category: 'UI' });

describe('searchItems', () => {
  const items = [
    item('Botón', '/docs/elements/ui/button'),
    item('Grupo de botones', '/docs/elements/ui/button-group'),
    item('Diálogo', '/docs/elements/ui/dialog'),
  ];

  it('returns nothing for an empty or blank query', () => {
    expect(searchItems(items, '')).toEqual([]);
    expect(searchItems(items, '   ')).toEqual([]);
  });

  it('ignores spaces around the query', () => {
    expect(searchItems(items, ' dialogo ').map((result) => result.title)).toEqual(['Diálogo']);
  });

  it('matches Spanish titles with or without accents', () => {
    expect(searchItems(items, 'boton').map((result) => result.title)).toEqual([
      'Botón',
      'Grupo de botones',
    ]);
    expect(searchItems(items, 'DIALOGO').map((result) => result.title)).toEqual(['Diálogo']);
  });

  it('keeps the original order between results with the same score', () => {
    const tied = [item('Card', '/docs/card'), item('Carousel', '/docs/carousel')];
    expect(searchItems(tied, 'car').map((result) => result.title)).toEqual(['Card', 'Carousel']);
  });
});

describe('flattenNavigationItems', () => {
  it('turns every section item into a result tagged with its section', () => {
    const sections = [
      {
        id: 'ui',
        title: 'Componentes',
        items: [
          { title: 'Button', href: '/docs/elements/ui/button', badge: 'new' as const },
          { title: 'Card', href: '/docs/elements/ui/card' },
        ],
      },
      { id: 'empty', title: 'Vacía', items: [] },
    ];

    expect(flattenNavigationItems(sections)).toEqual([
      { title: 'Button', href: '/docs/elements/ui/button', category: 'Componentes', badge: 'new' },
      { title: 'Card', href: '/docs/elements/ui/card', category: 'Componentes', badge: undefined },
    ]);
  });
});
