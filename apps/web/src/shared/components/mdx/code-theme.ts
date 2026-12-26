const COLORS = {
  comment: 'var(--code-comment)',
  punctuation: 'var(--code-punctuation)',
  keyword: 'var(--code-keyword)',
  string: 'var(--code-string)',
  function: 'var(--code-function)',
  number: 'var(--code-number)',
  tag: 'var(--code-tag)',
};

type CodeToken = keyof typeof COLORS;

const PRIORITY: [types: string[], token: CodeToken][] = [
  [['comment', 'prolog', 'doctype', 'cdata'], 'comment'],
  [['attr-equals'], 'punctuation'],
  [['attr-value'], 'string'],
  [['class-name', 'maybe-class-name', 'selector'], 'tag'],
  [['function', 'attr-name', 'property'], 'function'],
  [['punctuation', 'operator'], 'punctuation'],
  [['string', 'char', 'inserted', 'regex'], 'string'],
  [['keyword', 'builtin', 'important', 'atrule'], 'keyword'],
  [['number', 'boolean', 'constant', 'symbol', 'deleted'], 'number'],
];

export function codeToken(types: string[]): CodeToken | undefined {
  const match = PRIORITY.find(([names]) => names.some((name) => types.includes(name)));
  return match?.[1] ?? (types.at(-1) === 'tag' ? 'tag' : undefined);
}

export function codeTokenStyle(types: string[]): React.CSSProperties | undefined {
  const token = codeToken(types);
  if (!token) return undefined;
  return token === 'comment'
    ? { color: COLORS.comment, fontStyle: 'italic' }
    : { color: COLORS[token] };
}
