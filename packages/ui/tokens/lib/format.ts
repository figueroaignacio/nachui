import { type Oklch, oklchToSrgb, type Rgb, rgbToHex, srgbToOklch } from './color.ts';

export interface ColorValue {
  colorSpace: 'oklch' | 'srgb';
  components: Rgb;
  alpha?: number;
  hex?: string;
}

export interface DimensionValue {
  value: number;
  unit: string;
}

export interface ShadowValue {
  color: ColorValue;
  offsetX: DimensionValue;
  offsetY: DimensionValue;
  blur: DimensionValue;
  spread?: DimensionValue;
  inset?: boolean;
}

export const PRIMITIVE_KEY = 'tech.nachui.primitive';

export interface TokenExtensions {
  [PRIMITIVE_KEY]?: string;
}

export type Token =
  | { $type: 'color'; $value: ColorValue; $description?: string; $extensions?: TokenExtensions }
  | { $type: 'dimension'; $value: DimensionValue; $description?: string }
  | { $type: 'shadow'; $value: ShadowValue | ShadowValue[]; $description?: string };

export interface TokenGroup {
  [key: string]: TokenGroup | Token | string;
}

export interface ThemeTokens {
  light: TokenGroup;
  dark: TokenGroup;
}

export interface FlatToken {
  name: string;
  token: Token;
}

export interface TokenBucket {
  group: string;
  tokens: FlatToken[];
}

export function isToken(node: unknown): node is Token {
  return typeof node === 'object' && node !== null && '$value' in node;
}

export const round = (value: number, digits: number) => Number(value.toFixed(digits));

export function colorToRgb(color: ColorValue): Rgb {
  if (color.colorSpace === 'oklch') {
    const [l, c, h] = color.components;
    return oklchToSrgb({ l, c, h });
  }
  return color.components;
}

export function colorToOklch(color: ColorValue): Oklch {
  if (color.colorSpace === 'oklch') {
    const [l, c, h] = color.components;
    return { l, c, h };
  }
  return srgbToOklch(color.components);
}

export function toHex(color: ColorValue) {
  return rgbToHex(colorToRgb(color));
}

export function formatNumber(value: number) {
  return String(round(value, 4));
}

export function formatColor(color: ColorValue) {
  const alpha = color.alpha ?? 1;
  if (color.colorSpace === 'oklch') {
    const [l, c, h] = color.components;
    const body = `${formatNumber(l * 100)}% ${formatNumber(c)} ${formatNumber(h)}`;
    return alpha === 1 ? `oklch(${body})` : `oklch(${body} / ${formatNumber(alpha)})`;
  }
  if (color.colorSpace !== 'srgb') {
    throw new Error(`Unsupported color space "${String(color.colorSpace)}"`);
  }
  if (alpha === 1) return color.hex ?? toHex(color);
  const [r, g, b] = color.components.map((channel) => Math.round(channel * 255));
  return `rgba(${r}, ${g}, ${b}, ${formatNumber(alpha)})`;
}

export function formatDimension({ value, unit }: DimensionValue) {
  return value === 0 ? '0' : `${formatNumber(value)}${unit}`;
}

export function formatShadowLayer(shadow: ShadowValue) {
  const lengths = [shadow.offsetX, shadow.offsetY, shadow.blur];
  if (shadow.spread && shadow.spread.value !== 0) lengths.push(shadow.spread);
  const body = `${lengths.map(formatDimension).join(' ')} ${formatColor(shadow.color)}`;
  return shadow.inset ? `inset ${body}` : body;
}

export function formatShadow(value: ShadowValue | ShadowValue[]) {
  return [value].flat().map(formatShadowLayer).join(', ');
}

export function formatValue(token: Token) {
  switch (token.$type) {
    case 'color':
      return formatColor(token.$value);
    case 'dimension':
      return formatDimension(token.$value);
    case 'shadow':
      return formatShadow(token.$value);
    default:
      throw new Error(`Unsupported token type "${(token as { $type: string }).$type}"`);
  }
}

function cssName(path: string[]) {
  if (path[0] === 'color') return path[path.length - 1] ?? '';
  return path.join('-');
}

export function flatten(tree: TokenGroup, path: string[] = [], groups: TokenBucket[] = []) {
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$') || typeof node !== 'object') continue;
    if (isToken(node)) {
      const group = path.join('.');
      let bucket = groups.find((entry) => entry.group === group);
      if (!bucket) {
        bucket = { group, tokens: [] };
        groups.push(bucket);
      }
      bucket.tokens.push({ name: cssName([...path, key]), token: node });
    } else {
      flatten(node, [...path, key], groups);
    }
  }
  return groups;
}

export function fillHex(tree: TokenGroup): boolean {
  let changed = false;
  const fill = (color: ColorValue) => {
    const hex = toHex(color);
    if (color.hex === hex) return;
    color.hex = hex;
    changed = true;
  };
  for (const { tokens } of flatten(tree)) {
    for (const { token } of tokens) {
      if (token.$type === 'color') fill(token.$value);
      if (token.$type === 'shadow') for (const layer of [token.$value].flat()) fill(layer.color);
    }
  }
  return changed;
}

export function applyPrimitives(tree: TokenGroup, primitives: TokenGroup): boolean {
  const steps = new Map<string, Token>(
    flatten(primitives).flatMap(({ group, tokens }) =>
      tokens.map(({ name, token }) => [`${group.replace(/^color\./, '')}.${name}`, token] as const),
    ),
  );
  let changed = false;
  for (const { tokens } of flatten(tree)) {
    for (const { name, token } of tokens) {
      if (token.$type !== 'color') continue;
      const step = token.$extensions?.[PRIMITIVE_KEY];
      if (!step) continue;
      const source = steps.get(step);
      if (source?.$type !== 'color') {
        throw new Error(`Token "${name}" points to "${step}", which is not a primitive.`);
      }
      const { colorSpace, components } = source.$value;
      const same =
        token.$value.colorSpace === colorSpace &&
        components.every((value, index) => value === token.$value.components[index]);
      if (same) continue;
      token.$value.colorSpace = colorSpace;
      token.$value.components = [...components];
      changed = true;
    }
  }
  return changed;
}
