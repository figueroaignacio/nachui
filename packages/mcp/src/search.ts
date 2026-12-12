import { splitSections } from './docs';
import type { DocLocale, DocPage } from './sources';

const STOP_WORDS = new Set(
  (
    'a an and are as at be by can do does for from how i in into is it its of on or that the this to use ' +
    'used using what when where which with you your ' +
    'al como con cual cuando de del donde el en es esta este hay la las lo los mas para por que se ' +
    'sin su sus un una uno usar y'
  ).split(' '),
);

const K1 = 1.2;
const B = 0.75;
const WEIGHT = { title: 3, heading: 2, description: 2, body: 1 } as const;
const PREFIX_FACTOR = 0.5;
const MAX_HITS_PER_PAGE = 2;

function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function stem(term: string): string {
  if (term.length > 4 && term.endsWith('ies')) return `${term.slice(0, -3)}y`;
  if (term.length > 4 && /(ss|x|ch|sh)es$/.test(term)) return term.slice(0, -2);
  if (term.length > 3 && term.endsWith('s') && !term.endsWith('ss')) return term.slice(0, -1);
  return term;
}

/** Lowercase, accent-free, stop words out, light plural stemming for en and es. */
export function tokenize(text: string): string[] {
  return fold(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .map(stem);
}

type Entry = {
  doc: DocPage;
  heading: string | null;
  anchor: string | null;
  text: string;
  terms: Map<string, number>;
  length: number;
};

export type SearchHit = {
  doc: DocPage;
  heading: string | null;
  anchor: string | null;
  snippet: string;
  score: number;
};

function addTerms(terms: Map<string, number>, text: string, weight: number): number {
  const tokens = tokenize(text);
  for (const token of tokens) terms.set(token, (terms.get(token) ?? 0) + weight);
  return tokens.length;
}

function compactRow(line: string): string {
  if (/^\s*\|?[-:| ]+\|?\s*$/.test(line)) return '';
  return line
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/\\\|/g, '|').trim())
    .filter(Boolean)
    .join(' · ');
}

function proseOf(markdown: string, keepTables: boolean): string {
  const withoutTables = markdown.replace(/^\s*\|.*$/gm, (line) =>
    keepTables ? `${compactRow(line)};` : ' ',
  );

  return withoutTables
    .replace(/(```|~~~)[\s\S]*?\1/g, ' ')
    .replace(/<\/?[A-Z][^>]*>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1')
    .replace(/(^|\s);/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/;$/, '');
}

function snippetFor(entry: Entry, queryTerms: string[], size = 320): string {
  const prose = proseOf(entry.text, false) || proseOf(entry.text, true) || entry.doc.description;
  if (prose.length <= size) return prose;

  const folded = fold(prose);
  const positions = queryTerms
    .map((term) => folded.indexOf(term))
    .filter((position) => position >= 0);
  const hit = positions.length > 0 ? Math.min(...positions) : 0;

  let start = Math.max(0, hit - Math.floor(size / 3));
  if (start > 0) start = prose.indexOf(' ', start) + 1 || start;
  const end = Math.min(prose.length, start + size);
  const cut = end < prose.length ? prose.lastIndexOf(' ', end) : end;

  return `${start > 0 ? '...' : ''}${prose.slice(start, cut > start ? cut : end).trim()}${end < prose.length ? '...' : ''}`;
}

export class DocsIndex {
  private readonly entries: Entry[] = [];
  private readonly documentFrequency = new Map<string, number>();
  private readonly averageLength: number;

  constructor(docs: DocPage[]) {
    for (const doc of docs) {
      splitSections(doc.raw).forEach((section, position) => {
        const terms = new Map<string, number>();
        let length = addTerms(terms, doc.title, WEIGHT.title);
        if (section.heading) length += addTerms(terms, section.heading, WEIGHT.heading);
        if (position === 0) length += addTerms(terms, doc.description, WEIGHT.description);
        length += addTerms(terms, section.text, WEIGHT.body);

        this.entries.push({
          doc,
          heading: section.heading,
          anchor: section.anchor,
          text: section.text,
          terms,
          length,
        });
        for (const term of terms.keys()) {
          this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1);
        }
      });
    }

    const total = this.entries.reduce((sum, entry) => sum + entry.length, 0);
    this.averageLength = this.entries.length > 0 ? total / this.entries.length : 1;
  }

  private expand(term: string): Array<[string, number]> {
    const matches: Array<[string, number]> = [];
    if (this.documentFrequency.has(term)) matches.push([term, 1]);
    if (term.length >= 4) {
      for (const candidate of this.documentFrequency.keys()) {
        if (candidate !== term && candidate.startsWith(term)) {
          matches.push([candidate, PREFIX_FACTOR]);
        }
      }
    }
    return matches;
  }

  search(query: string, options: { locale: DocLocale; limit: number }): SearchHit[] {
    const queryTerms = [...new Set(tokenize(query))];
    if (queryTerms.length === 0) return [];

    const expanded = queryTerms.map((term) => this.expand(term));
    const count = this.entries.length;
    const scored: Array<{ entry: Entry; score: number }> = [];

    for (const entry of this.entries) {
      if (entry.doc.locale !== options.locale) continue;

      let score = 0;
      let matched = 0;
      for (const variants of expanded) {
        let best = 0;
        for (const [term, factor] of variants) {
          const tf = entry.terms.get(term);
          if (!tf) continue;
          const df = this.documentFrequency.get(term) ?? 0;
          const idf = Math.log(1 + (count - df + 0.5) / (df + 0.5));
          const norm = tf + K1 * (1 - B + (B * entry.length) / this.averageLength);
          best = Math.max(best, factor * idf * ((tf * (K1 + 1)) / norm));
        }
        if (best > 0) matched += 1;
        score += best;
      }

      if (score > 0) scored.push({ entry, score: score * (matched / queryTerms.length) });
    }

    scored.sort((a, b) => b.score - a.score);

    const perPage = new Map<string, number>();
    const hits: SearchHit[] = [];
    for (const { entry, score } of scored) {
      const seen = perPage.get(entry.doc.slug) ?? 0;
      if (seen >= MAX_HITS_PER_PAGE) continue;
      perPage.set(entry.doc.slug, seen + 1);
      hits.push({
        doc: entry.doc,
        heading: entry.heading,
        anchor: entry.anchor,
        snippet: snippetFor(entry, queryTerms),
        score,
      });
      if (hits.length >= options.limit) break;
    }

    return hits;
  }
}

const cache = new WeakMap<DocPage[], DocsIndex>();

/** One index per catalog snapshot; a refreshed catalog builds a new one. */
export function indexFor(docs: DocPage[]): DocsIndex {
  let index = cache.get(docs);
  if (!index) {
    index = new DocsIndex(docs);
    cache.set(docs, index);
  }
  return index;
}
