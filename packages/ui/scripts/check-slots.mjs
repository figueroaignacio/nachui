import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

import { FAMILIES } from './families.mjs';

const UI_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function findMissingSlots(text, fileName = 'source.tsx') {
  const source = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  if (!text.includes('data-slot')) return [{ line: 1, tag: 'the whole file' }];
  const missing = [];

  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      const attributes = node.attributes.properties;
      const takesProps = attributes.some(
        (attribute) =>
          ts.isJsxSpreadAttribute(attribute) && attribute.expression.getText(source) === 'props',
      );
      const hasSlot = attributes.some(
        (attribute) =>
          (ts.isJsxAttribute(attribute) && attribute.name.getText(source) === 'data-slot') ||
          (ts.isJsxSpreadAttribute(attribute) && attribute.expression.getText(source) === 'shared'),
      );
      if (/^([a-z]+\d?|motion\.\w+)$/.test(tag) && tag !== 'svg' && takesProps && !hasSlot) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        missing.push({ line: line + 1, tag: `<${tag}>` });
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(source);
  return missing;
}

function main() {
  const failures = [];

  for (const { codeDir } of FAMILIES) {
    const dir = join(UI_ROOT, codeDir);
    for (const name of readdirSync(dir)) {
      if (!/\.tsx$/.test(name) || /\.test\.tsx$/.test(name)) continue;
      const file = join(dir, name);
      for (const { line, tag } of findMissingSlots(readFileSync(file, 'utf8'), file)) {
        failures.push(`${relative(UI_ROOT, file)}:${line}  ${tag}`);
      }
    }
  }

  if (failures.length > 0) {
    console.error('check-slots FAILED: every part needs a data-slot="component-part".\n');
    for (const failure of failures) console.error(`  ${failure}`);
    process.exit(1);
  }

  console.log('check-slots: every component part has a data-slot.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
