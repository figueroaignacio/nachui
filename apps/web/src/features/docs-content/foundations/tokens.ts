import { contrastRatio as rgbContrastRatio } from '@nachui/ui/tokens/lib/color';
import {
  type ColorValue,
  colorToRgb,
  type DimensionValue,
  formatNumber,
  round,
  type ShadowValue,
  type Token,
} from '@nachui/ui/tokens/lib/format';

export type TokenTree = {
  color: Record<string, Record<string, Token>>;
  elevation?: Record<string, Token>;
  relief?: Record<string, Token>;
  radius?: Token;
};

export type ColorToken = { name: string; value: ColorValue };
export type ColorGroup = { group: string; tokens: ColorToken[] };

export function colorGroups(tree: TokenTree): ColorGroup[] {
  return Object.entries(tree.color).map(([group, tokens]) => ({
    group,
    tokens: Object.entries(tokens).flatMap(([name, token]) =>
      token.$type === 'color' ? [{ name, value: token.$value }] : [],
    ),
  }));
}

export function colorMap(tree: TokenTree): Record<string, ColorValue> {
  const out: Record<string, ColorValue> = {};
  for (const { tokens } of colorGroups(tree)) {
    for (const token of tokens) out[token.name] = token.value;
  }
  return out;
}

export function shadowMap(
  tree: TokenTree,
  group: 'elevation' | 'relief' = 'elevation',
): Record<string, ShadowValue[]> {
  const out: Record<string, ShadowValue[]> = {};
  for (const [name, token] of Object.entries(tree[group] ?? {})) {
    if (token.$type === 'shadow') out[name] = [token.$value].flat();
  }
  return out;
}

const WITHOUT_UTILITY = new Set(['grid-color']);

export function tailwindUtility(name: string): string | null {
  if (WITHOUT_UTILITY.has(name) || name.startsWith('code-')) return null;
  if (name.endsWith('foreground') || name.endsWith('-text') || name === 'muted-strong') {
    return `text-${name}`;
  }
  if (
    name.endsWith('-border') ||
    ['border', 'border-interactive', 'input', 'rule'].includes(name)
  ) {
    return name === 'border' ? 'border-border' : `border-${name}`;
  }
  if (name === 'ring') return 'ring-ring';
  return `bg-${name}`;
}

export function contrastRatio(a: ColorValue, b: ColorValue): number {
  return rgbContrastRatio(colorToRgb(a), colorToRgb(b));
}

export type PairKind = 'text' | 'ui';
export type Grade = 'AAA' | 'AA' | 'AA large' | '3:1' | 'fail';

export function grade(ratio: number, kind: PairKind = 'text'): Grade {
  if (kind === 'ui') return ratio >= 3 ? '3:1' : 'fail';
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large';
  return 'fail';
}

export function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;
}

export type ContrastPair = { fg: string; bg: string; kind?: PairKind };

const FEEDBACK = ['destructive', 'warning', 'success', 'info'] as const;

export const CONTRAST_PAIRS: ContrastPair[] = [
  { fg: 'foreground', bg: 'background' },
  { fg: 'card-foreground', bg: 'card' },
  { fg: 'popover-foreground', bg: 'popover' },
  { fg: 'inverse-foreground', bg: 'inverse' },
  { fg: 'primary-foreground', bg: 'primary' },
  { fg: 'secondary-foreground', bg: 'secondary' },
  { fg: 'accent-foreground', bg: 'accent' },
  { fg: 'muted-strong', bg: 'background' },
  { fg: 'muted-foreground', bg: 'background' },
  { fg: 'muted-foreground', bg: 'card' },
  { fg: 'muted-foreground', bg: 'muted' },
  { fg: 'foreground', bg: 'well' },
  { fg: 'muted-foreground', bg: 'well' },
  { fg: 'foreground', bg: 'field' },
  { fg: 'muted-foreground', bg: 'field' },
  ...FEEDBACK.flatMap((hue): ContrastPair[] => [
    { fg: `${hue}-foreground`, bg: hue },
    { fg: `${hue}-text`, bg: `${hue}-surface` },
    { fg: `${hue}-text`, bg: 'background' },
  ]),
  { fg: 'border-interactive', bg: 'background', kind: 'ui' },
  { fg: 'ring', bg: 'background', kind: 'ui' },
];

export type MeasuredPair = ContrastPair & {
  kind: PairKind;
  light: { ratio: number; grade: Grade };
  dark: { ratio: number; grade: Grade };
};

export function measurePairs(
  light: Record<string, ColorValue>,
  dark: Record<string, ColorValue>,
  pairs: ContrastPair[] = CONTRAST_PAIRS,
): MeasuredPair[] {
  const out: MeasuredPair[] = [];
  for (const pair of pairs) {
    const kind = pair.kind ?? 'text';
    const lf = light[pair.fg];
    const lb = light[pair.bg];
    const df = dark[pair.fg];
    const db = dark[pair.bg];
    if (!lf || !lb || !df || !db) continue;
    const lightRatio = contrastRatio(lf, lb);
    const darkRatio = contrastRatio(df, db);
    out.push({
      ...pair,
      kind,
      light: { ratio: lightRatio, grade: grade(lightRatio, kind) },
      dark: { ratio: darkRatio, grade: grade(darkRatio, kind) },
    });
  }
  return out;
}

export function radiusScale(base: DimensionValue, rootFontSize = 16) {
  const basePx = base.unit === 'rem' ? base.value * rootFontSize : base.value;
  const steps = [
    { utility: 'rounded-sm', factor: 0.66 },
    { utility: 'rounded-md', factor: 1 },
    { utility: 'rounded-lg', factor: 1.33 },
    { utility: 'rounded-xl', factor: 1.66 },
    { utility: 'rounded-2xl', factor: 2 },
  ] as const;
  return steps.map((step) => ({ ...step, px: round(basePx * step.factor, 2) }));
}

export function spacingStep(step: number, rootFontSize = 16) {
  const rem = step * 0.25;
  return { step, rem: `${formatNumber(rem)}rem`, px: round(rem * rootFontSize, 2) };
}
