import {
  type FlatToken,
  flatten,
  formatShadowLayer,
  formatValue,
  type ThemeTokens,
  type TokenBucket,
} from './format.ts';

const PRINT_WIDTH = 100;

function wrapLayers(layers: string[]) {
  const lines: string[] = [];
  let line = '';
  for (const layer of layers) {
    const next = line ? `${line}, ${layer}` : `    ${layer}`;
    if (line && next.length + 1 > PRINT_WIDTH) {
      lines.push(line);
      line = `    ${layer}`;
    } else {
      line = next;
    }
  }
  return [...lines, line].join(',\n');
}

function declaration({ name, token }: FlatToken) {
  if (token.$type === 'shadow' && Array.isArray(token.$value) && token.$value.length > 1) {
    return `  --${name}:\n${wrapLayers(token.$value.map(formatShadowLayer))};`;
  }
  return `  --${name}: ${formatValue(token)};`;
}

export function block(selector: string, groups: TokenBucket[]) {
  const body = groups.map(({ tokens }) => tokens.map(declaration).join('\n')).join('\n\n');
  return `${selector} {\n${body}\n}`;
}

export function tailwindMapping(groups: TokenBucket[]) {
  const colors = groups
    .filter(({ group }) => group.startsWith('color'))
    .map(({ tokens }) =>
      tokens
        .filter(({ name }) => name !== 'grid-color' && !name.startsWith('code-'))
        .map(({ name }) => `  --color-${name}: var(--${name});`)
        .join('\n'),
    )
    .filter(Boolean)
    .join('\n\n');
  const radius = [
    '  --radius-sm: calc(var(--radius) * 0.66);',
    '  --radius-md: var(--radius);',
    '  --radius-lg: calc(var(--radius) * 1.33);',
    '  --radius-xl: calc(var(--radius) * 1.66);',
    '  --radius-2xl: calc(var(--radius) * 2);',
  ].join('\n');
  const shadow = [
    '  --shadow-xs: var(--elevation-xs);',
    '  --shadow-sm: var(--elevation-sm);',
    '  --shadow-md: var(--elevation-md);',
    '  --shadow-lg: var(--elevation-lg);',
    '  --inset-shadow-xs: var(--relief-fill);',
    '  --inset-shadow-sm: var(--relief-well);',
    '  --inset-shadow-field: var(--relief-field);',
  ].join('\n');
  const layer = '  --background-image-hover-layer: linear-gradient(var(--hover), var(--hover));';
  return `${colors}\n\n${layer}\n\n${radius}\n\n${shadow}`;
}

export function themeStylesheet(theme: ThemeTokens) {
  const light = flatten(theme.light);
  const dark = flatten(theme.dark);

  return `@import 'tailwindcss';
@custom-variant dark (&:where(.dark, .dark *));

${block(':root', light)}

${block('.dark', dark)}

@theme inline {
${tailwindMapping(light)}
}

@utility hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

@layer base {
  * {
    @apply border-border;
  }

  button:not(:disabled),
  [role='button']:not([aria-disabled='true']) {
    cursor: pointer;
  }

  body {
    @apply bg-background text-foreground antialiased;
  }
}
`;
}
