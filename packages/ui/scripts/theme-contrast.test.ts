import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { AA_NORMAL_TEXT, contrastRatio } from '../tokens/lib/color.ts';
import { type ColorValue, colorToRgb } from '../tokens/lib/format.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const THEMES = path.join(here, '..', 'tokens', 'themes');

const TEXT_PAIRS: Array<[string, string]> = [
  ['foreground', 'background'],
  ['card-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'muted'],
  ['foreground', 'well'],
  ['muted-foreground', 'well'],
  ['foreground', 'field'],
  ['muted-foreground', 'field'],
  ['primary-foreground', 'primary'],
  ['secondary-foreground', 'secondary'],
  ['accent-foreground', 'accent'],
  ['foreground', 'muted'],
  ['muted-strong', 'muted'],
  ['inverse-foreground', 'inverse'],
  ['destructive-foreground', 'destructive'],
  ['destructive-text', 'destructive-surface'],
  ['warning-text', 'warning-surface'],
  ['success-text', 'success-surface'],
  ['info-text', 'info-surface'],
  ['destructive-text', 'background'],
];

function ratio(a: ColorValue, b: ColorValue) {
  return contrastRatio(colorToRgb(a), colorToRgb(b));
}

function readColors(theme: string, mode: 'light' | 'dark') {
  const file = path.join(THEMES, theme, `${mode}.tokens.json`);
  const tree = JSON.parse(readFileSync(file, 'utf8')) as {
    color: Record<string, Record<string, { $value: ColorValue }>>;
  };
  const colors: Record<string, ColorValue> = {};
  for (const group of Object.values(tree.color)) {
    for (const [name, token] of Object.entries(group)) colors[name] = token.$value;
  }
  return colors;
}

describe.each(readdirSync(THEMES))('theme %s', (theme) => {
  it.each(['light', 'dark'] as const)('keeps every text pair at AA in %s mode', (mode) => {
    const colors = readColors(theme, mode);
    const failures = TEXT_PAIRS.filter(([text, surface]) => colors[text] && colors[surface])
      .map(([text, surface]) => ({
        pair: `${text} on ${surface}`,
        value: ratio(colors[text] as ColorValue, colors[surface] as ColorValue),
      }))
      .filter(({ value }) => value < AA_NORMAL_TEXT)
      .map(({ pair, value }) => `${pair}: ${value.toFixed(2)}`);
    expect(failures).toEqual([]);
  });

  it('measures black on white as 21:1', () => {
    const black: ColorValue = { colorSpace: 'srgb', components: [0, 0, 0] };
    const white: ColorValue = { colorSpace: 'oklch', components: [1, 0, 0] };
    expect(ratio(black, white)).toBeCloseTo(21, 0);
  });
});
