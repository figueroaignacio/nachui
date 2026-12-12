/**
 * Fails the build when interface copy breaks the rules on the Writing page
 * (/docs/guidelines/writing): three dots instead of the ellipsis character,
 * dashes, exclamation marks, the phrases the page bans, tú forms in the
 * Spanish copy (the docs use voseo), and a count before a plural noun with no
 * ICU plural rule ("Search {count} components" renders "Search 1 components").
 */

/* global console, process */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES_ROOT = join(APP_ROOT, 'src/locales');

const SKIP_KEYS = [/\.href$/, /\.prompt$/, /^siteConfig\./];

const EVERY_LOCALE = [
  { test: /\.\.\./, why: 'use the ellipsis character "…", not three dots' },
  { test: /[—–]/, why: 'no em or en dashes' },
  { test: /![\s"]*$|¡/, why: 'no exclamation marks' },
];

const BY_LOCALE = {
  en: [
    { test: /something (went wrong|broke)/i, why: 'say what failed and what to do' },
    { test: /click here/i, why: 'link text says where it goes' },
    { test: /^learn more$/i, why: 'link text says where it goes' },
    { test: /are you sure/i, why: 'ask the action with its object' },
    { test: /\b(seamless|effortless|robust|leverage)\b/i, why: 'filler the Writing page bans' },
  ],
  es: [
    { test: /algo (salió mal|falló)/i, why: 'decí qué falló y qué hacer' },
    { test: /haz clic|hacé clic/i, why: 'el texto del link dice adónde va' },
    { test: /¿estás seguro/i, why: 'preguntá la acción con su objeto' },
    {
      test: /\b(puedes|tienes|quieres|necesitas|buscas|ayúdanos|explícame|haz)\b/i,
      why: 'voseo: podés, tenés, querés, necesitás, buscás, ayudanos, explicame, hacé',
    },
  ],
};

function flatten(value, prefix, out) {
  if (typeof value === 'string') out.push([prefix, value]);
  else if (Array.isArray(value))
    value.forEach((item, index) => flatten(item, `${prefix}.${index}`, out));
  else if (value && typeof value === 'object')
    for (const [key, item] of Object.entries(value))
      flatten(item, prefix ? `${prefix}.${key}` : key, out);
  return out;
}

function countWithoutPlural(text) {
  for (const match of text.matchAll(/\{(\w+)\}\s+(\p{L}+)/gu)) {
    const [, name, word] = match;
    const plural = new RegExp(`\\{${name},\\s*plural`);
    if (word.length > 2 && /s$/.test(word) && !plural.test(text)) return `{${name}} ${word}`;
  }
  return null;
}

const problems = [];
for (const locale of readdirSync(LOCALES_ROOT)) {
  const rules = [...EVERY_LOCALE, ...(BY_LOCALE[locale] ?? [])];
  for (const file of readdirSync(join(LOCALES_ROOT, locale))) {
    if (!file.endsWith('.json')) continue;
    const name = file.replace(/\.json$/, '');
    const messages = flatten(
      JSON.parse(readFileSync(join(LOCALES_ROOT, locale, file), 'utf8')),
      name,
      [],
    );
    for (const [key, text] of messages) {
      if (SKIP_KEYS.some((pattern) => pattern.test(key))) continue;
      for (const rule of rules)
        if (rule.test.test(text)) problems.push(`${locale} ${key}: ${rule.why}: "${text}"`);
      const count = countWithoutPlural(text);
      if (count) problems.push(`${locale} ${key}: ${count} needs an ICU plural rule: "${text}"`);
    }
  }
}

if (problems.length > 0) {
  console.error('check-copy FAILED\n');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log('check-copy passed');
