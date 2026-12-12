import * as React from 'react';

import type { SoloControl, SoloValue } from './define';

export type TokenKind = 'tag' | 'attr' | 'string' | 'punct' | 'text' | 'muted' | 'plain';

export interface Token {
  kind: TokenKind;
  text: string;
}

export interface Line {
  indent: number;
  tokens: Token[];
}

const WIDTH = 42;
const LONG_VALUE = 32;

interface Context {
  names: Map<unknown, string>;
  controls: Record<string, SoloControl>;
  values: Record<string, SoloValue>;
}

/**
 * Names every component a solo uses, and the parts hung on it as statics
 * (`Accordion.Item`), from the imports the solo hands over. Function names do
 * not survive a production build, the keys of this object do.
 */
function collectNames(scope: Record<string, unknown>) {
  const names = new Map<unknown, string>();
  for (const [name, component] of Object.entries(scope)) {
    if (!component || (typeof component !== 'function' && typeof component !== 'object')) continue;
    names.set(component, name);
    for (const [part, value] of Object.entries(component)) {
      if (/^[A-Z]/.test(part) && value && !names.has(value)) names.set(value, `${name}.${part}`);
    }
  }
  return names;
}

function text(kind: TokenKind, value: string): Token {
  return { kind, text: value };
}

function width(tokens: Token[]) {
  return tokens.reduce((total, token) => total + token.text.length, 0);
}

function isElement(node: unknown): node is React.ReactElement<Record<string, unknown>> {
  return React.isValidElement(node);
}

function flatten(children: unknown): unknown[] {
  if (children === null || children === undefined || typeof children === 'boolean') return [];
  if (Array.isArray(children)) return children.flatMap(flatten);
  if (isElement(children) && children.type === React.Fragment) {
    return flatten(children.props.children);
  }
  return [children];
}

function inlineValue(value: unknown, context: Context): Token[] | null {
  if (typeof value === 'string') {
    if (value.includes('\n') || value.length > LONG_VALUE) return [text('punct', '{…}')];
    return [text('string', JSON.stringify(value))];
  }
  if (typeof value === 'number') {
    return [
      text('punct', '{'),
      text('text', Number.isFinite(value) ? String(value) : 'Infinity'),
      text('punct', '}'),
    ];
  }
  if (typeof value === 'boolean') return [text('punct', `{${value}}`)];
  if (isElement(value)) {
    const lines = print(value, context, 0);
    const only = lines.length === 1 ? lines[0] : undefined;
    if (only && width(only.tokens) <= LONG_VALUE) {
      return [text('punct', '{'), ...only.tokens, text('punct', '}')];
    }
    return [text('punct', '{…}')];
  }
  if (typeof value === 'object' && value !== null) {
    try {
      const json = JSON.stringify(value);
      if (json && json.length <= LONG_VALUE) {
        return [
          text('punct', '{'),
          text('text', json.replace(/"(\w+)":/g, '$1: ')),
          text('punct', '}'),
        ];
      }
    } catch {
      return null;
    }
    return [text('punct', '{…}')];
  }
  return null;
}

function attributes(props: Record<string, unknown>, context: Context) {
  return Object.entries(props).flatMap(([key, value]): Token[][] => {
    if (key === 'children' || key === 'key' || key === 'ref') return [];
    if (value === undefined || value === null || typeof value === 'function') return [];
    const control = context.controls[key];
    if (control) {
      if (control.type === 'flag' && control.state) return [];
      if (value === control.default && context.values[key] === control.default) return [];
    }
    if (value === true) return [[text('attr', key)]];
    if (key === 'className' && typeof value === 'string' && value.length > LONG_VALUE) return [];
    const inline = inlineValue(value, context);
    return inline ? [[text('attr', key), text('punct', '='), ...inline]] : [];
  });
}

function print(node: unknown, context: Context, indent: number): Line[] {
  if (typeof node === 'string' || typeof node === 'number') {
    const value = String(node).trim();
    return value ? [{ indent, tokens: [text('text', value)] }] : [];
  }
  if (!isElement(node)) return [];

  const { type, props } = node;
  const children = flatten(props.children);
  const name = typeof type === 'string' ? type : context.names.get(type);

  if (!name) {
    const inner = children.flatMap((child) => print(child, context, indent));
    return inner.length > 0 ? inner : [{ indent, tokens: [text('muted', '…')] }];
  }

  const attrs = attributes(props, context);
  const head = [text('tag', `<${name}`)];
  const sameLine = attrs.flatMap((attr) => [text('plain', ' '), ...attr]);
  const fits = indent * 2 + width(head) + width(sameLine) + 2 <= WIDTH;
  const opening: Line[] = fits
    ? [{ indent, tokens: [...head, ...sameLine] }]
    : [{ indent, tokens: head }, ...attrs.map((attr) => ({ indent: indent + 1, tokens: attr }))];
  const close = (tokens: Token[]) => {
    const last = opening[opening.length - 1];
    if (fits && last) last.tokens.push(...tokens);
    else opening.push({ indent, tokens });
    return opening;
  };

  if (children.length === 0) return close([text('tag', fits ? ' />' : '/>')]);

  const inner = children.flatMap((child) => print(child, context, indent + 1));
  const single = inner.length === 1 ? inner[0] : undefined;
  const closing = text('tag', `</${name}>`);
  if (fits && single && opening.length === 1) {
    const line = opening[0];
    if (
      line &&
      indent * 2 + width(line.tokens) + width(single.tokens) + width([closing]) + 1 <= WIDTH
    ) {
      line.tokens.push(text('tag', '>'), ...single.tokens, closing);
      return opening;
    }
  }
  close([text('tag', '>')]);
  return [...opening, ...inner, { indent, tokens: [closing] }];
}

/**
 * The JSX a solo draws, written out the way a page would use it: the
 * components by name, the props it sets that differ from their default, and
 * the parts inside. Handlers and open state stay out, since a page wires its
 * own. Returns null when the solo draws nothing it can name.
 */
export function soloJsx(
  node: React.ReactNode,
  scope: Record<string, unknown>,
  controls: Record<string, SoloControl>,
  values: Record<string, SoloValue>,
): Line[] | null {
  const context: Context = { names: collectNames(scope), controls, values };
  const lines = print(node, context, 0);
  const named = lines.some((line) =>
    line.tokens.some((token) => token.kind === 'tag' && /^<[A-Z]/.test(token.text)),
  );
  return named ? lines : null;
}

export function linesToText(lines: Line[]) {
  return lines
    .map((line) => '  '.repeat(line.indent) + line.tokens.map((token) => token.text).join(''))
    .join('\n');
}
