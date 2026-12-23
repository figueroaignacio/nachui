import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { contrastRatio, type Oklch, oklchToSrgb } from '../tokens/lib/color.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const GLOBALS = path.join(here, '..', 'src', 'css', 'globals.css');

export const AA = 4.5;
export const AA_NON_TEXT = 3;

export function contrast(a: Oklch, b: Oklch) {
  return contrastRatio(oklchToSrgb(a), oklchToSrgb(b));
}

export function readTokens(block: ':root' | '.dark', file = GLOBALS): Record<string, Oklch> {
  const css = readFileSync(file, 'utf8');
  const start = css.indexOf(`${block} {`);
  const end = css.indexOf('\n}', start);
  const body = css.slice(start, end);
  const out: Record<string, Oklch> = {};
  for (const m of body.matchAll(/--([\w-]+):\s*oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)/g)) {
    out[m[1]!] = { l: Number(m[2]) / 100, c: Number(m[3]), h: Number(m[4]) };
  }
  return out;
}

export type Pair = { name: string; fg: string; bg: string; min: number };

export function pairsFor(tokens: Record<string, Oklch>): Pair[] {
  const pairs: Pair[] = [];
  const hues = ['destructive', 'warning', 'success', 'info'] as const;

  for (const hue of hues) {
    pairs.push({
      name: `${hue}-text on ${hue}-surface`,
      fg: `${hue}-text`,
      bg: `${hue}-surface`,
      min: AA,
    });
    pairs.push({ name: `${hue}-text on background`, fg: `${hue}-text`, bg: 'background', min: AA });
    pairs.push({ name: `${hue}-text on card`, fg: `${hue}-text`, bg: 'card', min: AA });
    pairs.push({ name: `${hue}-foreground on ${hue}`, fg: `${hue}-foreground`, bg: hue, min: AA });
  }

  for (const surface of [
    'background',
    'card',
    'popover',
    'muted',
    'surface-muted',
    'accent',
    'secondary',
    'well',
    'field',
    'code',
  ]) {
    pairs.push({
      name: `muted-foreground on ${surface}`,
      fg: 'muted-foreground',
      bg: surface,
      min: AA,
    });
    pairs.push({ name: `foreground on ${surface}`, fg: 'foreground', bg: surface, min: AA });
  }

  for (const role of [
    'plain',
    'comment',
    'punctuation',
    'keyword',
    'string',
    'function',
    'number',
    'tag',
  ]) {
    pairs.push({ name: `code-${role} on code`, fg: `code-${role}`, bg: 'code', min: AA });
  }

  pairs.push({
    name: 'border-interactive on card',
    fg: 'border-interactive',
    bg: 'card',
    min: AA_NON_TEXT,
  });
  pairs.push({
    name: 'border-interactive on background',
    fg: 'border-interactive',
    bg: 'background',
    min: AA_NON_TEXT,
  });

  for (const surface of ['background', 'surface-muted', 'card', 'popover', 'field']) {
    pairs.push({ name: `ring on ${surface}`, fg: 'ring', bg: surface, min: AA_NON_TEXT });
  }

  return pairs.filter((p) => tokens[p.fg] && tokens[p.bg]);
}

export function measure(block: ':root' | '.dark') {
  const tokens = readTokens(block);
  return pairsFor(tokens).map((p) => ({
    ...p,
    ratio: contrast(tokens[p.fg]!, tokens[p.bg]!),
    get passes() {
      return this.ratio >= p.min;
    },
  }));
}

const invokedDirectly =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  let failed = 0;
  for (const block of [':root', '.dark'] as const) {
    console.log(`\n${block === ':root' ? 'LIGHT' : 'DARK'}`);
    for (const r of measure(block)) {
      const ok = r.ratio >= r.min;
      if (!ok) failed++;
      console.log(
        `  ${ok ? 'ok  ' : 'FAIL'} ${r.ratio.toFixed(2).padStart(6)}  (min ${r.min})  ${r.name}`,
      );
    }
  }
  console.log(failed ? `\n${failed} pair(s) below target` : '\nall pairs pass');
  process.exit(failed ? 1 : 0);
}
