import type { PrismTheme, PrismThemeEntry } from 'prism-react-renderer';

export const TOKEN_COLORS: [types: string[], style: PrismThemeEntry][] = [
  [
    ['comment', 'prolog', 'doctype', 'cdata'],
    { color: 'var(--code-comment)', fontStyle: 'italic' },
  ],
  [['punctuation', 'operator'], { color: 'var(--code-punctuation)' }],
  [['keyword', 'builtin', 'important', 'atrule'], { color: 'var(--code-keyword)' }],
  [['string', 'char', 'attr-value', 'inserted', 'regex'], { color: 'var(--code-string)' }],
  [['function', 'class-name', 'maybe-class-name'], { color: 'var(--code-function)' }],
  [
    ['number', 'boolean', 'constant', 'symbol', 'attr-name', 'property'],
    { color: 'var(--code-number)' },
  ],
  [['tag', 'selector', 'deleted'], { color: 'var(--code-tag)' }],
];

export const codeTheme: PrismTheme = {
  plain: { color: 'var(--code-plain)', backgroundColor: 'transparent' },
  styles: TOKEN_COLORS.map(([types, style]) => ({ types, style })),
};
