// RULE-04: token budget per document.
//
// A document over budget is a warning, never a failure (DEC-49): a budget is a guide for short
// documents, not a gate.
//
//   node scripts/check-size.mjs
import { execFileSync } from 'node:child_process';
import { ROOT, green, read, specFiles, tokens, yellow } from './lib.mjs';

/** The first rule whose prefix matches wins. */
const BUDGETS = [
  ['spec/foundations/glossary.md', 4000],
  ['spec/modules/', 4000],
  ['spec/foundations/business-map/', 8000], // every process with its steps (RULE-04)
  ['spec/foundations/', 2000],
  ['spec/decisions/', 1000],
  ['spec/open/', 2000],
];

const budgetOf = (path) => BUDGETS.find(([prefix]) => path.startsWith(prefix))?.[1];

function committedTokens(path) {
  try {
    return tokens(
      execFileSync('git', ['show', `HEAD:${path}`], {
        cwd: ROOT,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }),
    );
  } catch {
    return undefined; // new file, or no commits yet
  }
}

let over = 0;
for (const path of specFiles()) {
  const budget = budgetOf(path);
  if (!budget) continue;
  const now = tokens(read(path));
  if (now <= budget) continue;
  const before = committedTokens(path);
  over++;
  console.log(
    yellow(
      `! ${path}: ${now} tokens, budget ${budget}${before !== undefined && now <= before ? ' (did not grow)' : ''}`,
    ),
  );
}

console.log(
  over
    ? yellow(`${over} document(s) over budget: a warning only.`)
    : green('✓ Every document within budget.'),
);
