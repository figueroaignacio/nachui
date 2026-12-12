import { describe, expect, it } from 'vitest';

import { DocsIndex, indexFor, tokenize } from './search';
import type { DocPage } from './sources';

function page(slug: string, title: string, raw: string, locale: 'en' | 'es' = 'en'): DocPage {
  return { slug, locale, title, description: '', raw };
}

const docs: DocPage[] = [
  page(
    'elements/ui/dialog',
    'Dialog',
    'A modal window.\n\n## Accessibility\nFocus is trapped inside the dialog while it is open.\n\n## Props\n`open`, `onOpenChange`.',
  ),
  page(
    'elements/ui/button',
    'Button',
    'Triggers an action.\n\n## Variants\nPrimary, secondary and ghost buttons.',
  ),
  page(
    'concepts/theming',
    'Theming',
    'Tokens are CSS variables.\n\n## Dark mode\nToggle the class.',
  ),
  page(
    'elements/ui/dialog',
    'Diálogo',
    'Una ventana modal.\n\n## Accesibilidad\nEl foco queda atrapado.',
    'es',
  ),
  page(
    'elements/ui/button',
    'Botón',
    'Dispara una acción.\n\n## Variantes\nBotones primarios.',
    'es',
  ),
];

describe('tokenize', () => {
  it('folds case and accents, drops stop words and plurals', () => {
    expect(tokenize('The Diálogos and Buttons')).toEqual(['dialogo', 'button']);
    expect(tokenize('prompt-input')).toEqual(['prompt', 'input']);
  });
});

describe('DocsIndex', () => {
  const index = new DocsIndex(docs);

  it('ranks the section that answers the query first', () => {
    const [first] = index.search('dialog focus', { locale: 'en', limit: 5 });
    expect(first?.doc.slug).toBe('elements/ui/dialog');
    expect(first?.heading).toBe('Accessibility');
    expect(first?.anchor).toBe('accessibility');
    expect(first?.snippet).toContain('Focus is trapped');
  });

  it('only searches the requested locale', () => {
    const hits = index.search('dialogo', { locale: 'es', limit: 5 });
    expect(hits.every((hit) => hit.doc.locale === 'es')).toBe(true);
    expect(hits[0]?.doc.title).toBe('Diálogo');
    expect(index.search('dialogo', { locale: 'en', limit: 5 })).toEqual([]);
  });

  it('matches plurals and prefixes', () => {
    expect(index.search('buttons', { locale: 'en', limit: 1 })[0]?.doc.slug).toBe(
      'elements/ui/button',
    );
    expect(index.search('boton', { locale: 'es', limit: 1 })[0]?.doc.slug).toBe(
      'elements/ui/button',
    );
  });

  it('finds prop names in code spans', () => {
    expect(index.search('onOpenChange', { locale: 'en', limit: 1 })[0]?.heading).toBe('Props');
  });

  it('caps results per page and respects the limit', () => {
    const hits = index.search('dialog', { locale: 'en', limit: 10 });
    expect(hits.filter((hit) => hit.doc.slug === 'elements/ui/dialog')).toHaveLength(2);
    expect(index.search('dialog', { locale: 'en', limit: 1 })).toHaveLength(1);
  });

  it('builds snippets from prose, then tables, then the description', () => {
    const preview = new DocsIndex([
      {
        ...page(
          'elements/ui/tabs',
          'Tabs',
          '<ComponentPreview component="tabs" />\n\n## Props\n| Prop | Type |\n| --- | --- |\n| `value` | `string` |',
        ),
        description: 'Switch between views.',
      },
    ]);
    const [intro] = preview.search('tabs', { locale: 'en', limit: 1 });
    expect(intro?.snippet).toBe('Switch between views.');
    const [props] = preview.search('value string', { locale: 'en', limit: 1 });
    expect(props?.snippet).toBe('Prop · Type; `value` · `string`');
  });

  it('returns nothing for stop words only', () => {
    expect(index.search('the and of', { locale: 'en', limit: 5 })).toEqual([]);
  });

  it('reuses the index for the same catalog snapshot', () => {
    expect(indexFor(docs)).toBe(indexFor(docs));
    expect(indexFor([...docs])).not.toBe(indexFor(docs));
  });
});
