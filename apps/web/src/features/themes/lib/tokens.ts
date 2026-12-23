import {
  flatten,
  formatValue,
  type ThemeTokens,
  type TokenGroup,
} from '@nachui/ui/tokens/lib/format';

export function findToken(tree: TokenGroup, name: string) {
  for (const bucket of flatten(tree)) {
    const found = bucket.tokens.find((entry) => entry.name === name);
    if (found) return found.token;
  }
  return undefined;
}

export function findColor(tree: TokenGroup, name: string) {
  const token = findToken(tree, name);
  return token?.$type === 'color' ? token.$value : undefined;
}

export type CssVariables = Record<`--${string}`, string>;

export function cssVariables(tree: TokenGroup): CssVariables {
  const variables: CssVariables = {};
  for (const { tokens } of flatten(tree)) {
    for (const { name, token } of tokens) variables[`--${name}`] = formatValue(token);
  }
  return variables;
}

export function modeVariables(theme: ThemeTokens, mode: 'light' | 'dark'): CssVariables {
  const light = cssVariables(theme.light);
  return mode === 'light' ? light : { ...light, ...cssVariables(theme.dark) };
}

export function serializeTokens(tree: TokenGroup) {
  return `${JSON.stringify(tree, (key, value) => (key === '$extensions' ? undefined : value), 2)}\n`;
}
