export type Rect = { x: number; y: number; w: number; h: number };
export type Sides = [number, number, number, number];

export interface ElementBox {
  rect: Rect;
  scale: number;
  padding: Sides;
  margin: Sides;
  gaps: Rect[];
}

export type InfoKey =
  | 'size'
  | 'padding'
  | 'margin'
  | 'gap'
  | 'radius'
  | 'font'
  | 'color'
  | 'background'
  | 'shadow'
  | 'opacity';

export interface InfoRow {
  key: InfoKey;
  value: string;
  hint?: string;
  /** The color itself, for a swatch beside its token. */
  swatch?: string;
}

/** One step of the path to the pointed element, named from its `data-slot`. */
export interface Crumb {
  label: string;
  /** How many parents up from the pointed element this step is. */
  up: number;
}

export interface ElementInfo {
  name: string;
  tag: string;
  crumbs: Crumb[];
  attributes: string[];
  rows: InfoRow[];
  motion: string[];
}

const TEXT_SIZES: Record<number, string> = {
  12: 'text-xs',
  14: 'text-sm',
  16: 'text-base',
  18: 'text-lg',
  20: 'text-xl',
  24: 'text-2xl',
  30: 'text-3xl',
  36: 'text-4xl',
  48: 'text-5xl',
};

const RADII: [string, number][] = [
  ['rounded-sm', 0.66],
  ['rounded-md', 1],
  ['rounded-lg', 1.33],
  ['rounded-xl', 1.66],
  ['rounded-2xl', 2],
];

const SHOWN_ATTRIBUTES =
  /^(data-(slot|state|side|orientation|variant|size|disabled|highlighted|selected|armed)|aria-(pressed|expanded|selected|checked|current|disabled))$/;

export function relativeRect(rect: DOMRect, origin: DOMRect): Rect {
  return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height };
}

function px(value: string) {
  return Number.parseFloat(value) || 0;
}

function sides(style: CSSStyleDeclaration, prefix: 'padding' | 'margin'): Sides {
  return [
    px(style.getPropertyValue(`${prefix}-top`)),
    px(style.getPropertyValue(`${prefix}-right`)),
    px(style.getPropertyValue(`${prefix}-bottom`)),
    px(style.getPropertyValue(`${prefix}-left`)),
  ];
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

function step(value: number) {
  if (value === 0) return '0';
  const quarter = value / 4;
  return Number.isInteger(quarter * 2) ? String(quarter) : `[${round(value)}px]`;
}

function spacingClass(prefix: 'p' | 'm', [top, right, bottom, left]: Sides) {
  if (top === right && right === bottom && bottom === left) return `${prefix}-${step(top)}`;
  const parts: [string, number][] =
    top === bottom && left === right
      ? [
          ['x', left],
          ['y', top],
        ]
      : [
          ['t', top],
          ['e', right],
          ['b', bottom],
          ['s', left],
        ];
  return parts
    .filter(([, value]) => value !== 0)
    .map(([side, value]) => `${prefix}${side}-${step(value)}`)
    .join(' ');
}

function sidesLabel([top, right, bottom, left]: Sides) {
  if (top === right && right === bottom && bottom === left) return `${round(top)}`;
  if (top === bottom && left === right) return `${round(top)} · ${round(left)}`;
  return [top, right, bottom, left].map(round).join(' · ');
}

function gapBands(element: Element, style: CSSStyleDeclaration, scale: number, origin: DOMRect) {
  const display = style.display;
  if (!display.includes('flex') && !display.includes('grid')) return [];
  const columnGap = px(style.columnGap) * scale;
  const rowGap = px(style.rowGap) * scale;
  if (!columnGap && !rowGap) return [];
  const children = Array.from(element.children).filter((child) => {
    const childStyle = getComputedStyle(child);
    return (
      childStyle.position !== 'absolute' &&
      childStyle.position !== 'fixed' &&
      childStyle.display !== 'none'
    );
  });
  const bands: Rect[] = [];
  for (let index = 0; index < children.length - 1; index++) {
    const current = children[index]!.getBoundingClientRect();
    const next = children[index + 1]!.getBoundingClientRect();
    const across = next.left - current.right;
    const down = next.top - current.bottom;
    if (columnGap && Math.abs(across - columnGap) < 1.5) {
      bands.push(
        relativeRect(
          new DOMRect(
            current.right,
            Math.min(current.top, next.top),
            across,
            Math.max(current.bottom, next.bottom) - Math.min(current.top, next.top),
          ),
          origin,
        ),
      );
    } else if (rowGap && Math.abs(down - rowGap) < 1.5) {
      bands.push(
        relativeRect(
          new DOMRect(
            Math.min(current.left, next.left),
            current.bottom,
            Math.max(current.right, next.right) - Math.min(current.left, next.left),
            down,
          ),
          origin,
        ),
      );
    }
  }
  return bands;
}

export function measureBox(element: HTMLElement, origin: DOMRect): ElementBox {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const scale = element.offsetWidth > 0 ? rect.width / element.offsetWidth : 1;
  return {
    rect: relativeRect(rect, origin),
    scale,
    padding: sides(style, 'padding'),
    margin: sides(style, 'margin'),
    gaps: gapBands(element, style, scale, origin),
  };
}

export interface TokenTable {
  colors: Map<string, string>;
  rgba: (value: string) => [number, number, number, number] | null;
  radii: [string, number][];
}

export function readTokens(): TokenTable {
  const names = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSStyleRule) || rule.selectorText !== ':root') continue;
      for (const property of Array.from(rule.style)) {
        if (!property.startsWith('--')) continue;
        if (/^(oklch|#|rgb|hsl)/.test(rule.style.getPropertyValue(property).trim()))
          names.add(property);
      }
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (value: string): [number, number, number, number] | null => {
    if (!context) return null;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = '#000';
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const opaque = (value: string) => {
    const channels = rgba(value);
    return channels ? channels.slice(0, 3).join(',') : value;
  };
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const colors = new Map<string, string>();
  for (const name of names) {
    probe.style.color = `var(${name})`;
    const key = opaque(getComputedStyle(probe).color);
    if (!colors.has(key)) colors.set(key, name.slice(2));
  }
  const radii = RADII.map(([label, factor]): [string, number] => {
    probe.style.width = `calc(var(--radius) * ${factor})`;
    return [label, px(getComputedStyle(probe).width)];
  });
  probe.remove();
  return { colors, radii, rgba };
}

function colorLabel(value: string, tokens: TokenTable) {
  const channels = tokens.rgba(value);
  if (!channels) return value;
  const [r, g, b, a] = channels;
  if (a === 0) return null;
  let token = tokens.colors.get(`${r},${g},${b}`);
  if (!token && a < 1) {
    for (const [key, name] of tokens.colors) {
      const [tr = 0, tg = 0, tb = 0] = key.split(',').map(Number);
      if (Math.abs(tr - r) + Math.abs(tg - g) + Math.abs(tb - b) <= 6) {
        token = name;
        break;
      }
    }
  }
  const alpha = a < 0.995 ? ` / ${Math.round(a * 100)}%` : '';
  return token ? `${token}${alpha}` : `rgb(${r} ${g} ${b}${alpha})`;
}

function shadowLabel(value: string) {
  return value
    .split(/,(?![^(]*\))/)
    .map((layer) =>
      layer
        .replace(/(?:oklch|oklab|lab|lch|rgba?|hsla?|color)\([^)]*\)/g, '')
        .replace(/\b0px\b/g, '0')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((layer) => layer && !/^(inset )?0 0 0 0( inset)?$/.test(layer))
    .join(', ');
}

function seconds(value: string) {
  return value.split(',').map((part) => {
    const trimmed = part.trim();
    return trimmed.endsWith('ms') ? px(trimmed) : px(trimmed) * 1000;
  });
}

function easingLabel(value: string) {
  return value.startsWith('linear(')
    ? 'spring (linear)'
    : value.replace(/cubic-bezier\(([^)]*)\)/g, 'bezier($1)');
}

function describeMotion(element: HTMLElement, style: CSSStyleDeclaration) {
  const lines: string[] = [];
  const durations = seconds(style.transitionDuration);
  if (durations.some((duration) => duration > 0)) {
    const properties = style.transitionProperty.split(',').map((part) => part.trim());
    const easings = style.transitionTimingFunction.split(/,(?![^(]*\))/).map((part) => part.trim());
    const longest = Math.max(...durations);
    const shown =
      properties.length > 3
        ? `${properties.slice(0, 3).join(', ')} +${properties.length - 3}`
        : properties.join(', ');
    lines.push(
      `transition ${shown} · ${Math.round(longest)}ms · ${easingLabel(easings[0] ?? 'ease')}`,
    );
  }
  const running: string[] = [];
  for (const animation of element.getAnimations()) {
    if ('transitionProperty' in animation) {
      running.push(String((animation as CSSTransition).transitionProperty));
      continue;
    }
    const timing = animation.effect?.getComputedTiming();
    const duration = typeof timing?.duration === 'number' ? `${Math.round(timing.duration)}ms` : '';
    const name =
      'animationName' in animation ? String((animation as CSSAnimation).animationName) : 'motion';
    lines.push(
      `${name} ${duration} · ${easingLabel(String(timing?.easing ?? ''))} · ${animation.playState}`.trim(),
    );
  }
  if (running.length > 0) {
    const shown =
      running.length > 2
        ? `${running.slice(0, 2).join(', ')} +${running.length - 2}`
        : running.join(', ');
    lines.push(`▶ ${shown}`);
  }
  return lines;
}

function crumbLabel(slot: string, parent: string | undefined) {
  const words = slot.split('-');
  const own =
    parent && words.length > 1 && parent.split('-')[0] === words[0] ? words.slice(1) : words;
  return own.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('');
}

function crumbsOf(element: HTMLElement, root: HTMLElement | undefined): Crumb[] {
  const path: { slot: string; up: number }[] = [];
  let node: HTMLElement | null = element;
  let up = 0;
  while (node && node !== root) {
    const slot = node.getAttribute('data-slot');
    if (slot) path.unshift({ slot, up });
    node = node.parentElement;
    up += 1;
  }
  if (path.length === 0) {
    const tags: Crumb[] = [];
    let parent: HTMLElement | null = element;
    for (let depth = 0; depth < 3 && parent && parent !== root; depth += 1) {
      tags.unshift({ label: parent.tagName.toLowerCase(), up: depth });
      parent = parent.parentElement;
    }
    return tags;
  }
  const crumbs = path.map((step, index) => ({
    label: crumbLabel(step.slot, path[index - 1]?.slot),
    up: step.up,
  }));
  if (crumbs[crumbs.length - 1]?.up !== 0) {
    crumbs.push({ label: element.tagName.toLowerCase(), up: 0 });
  }
  return crumbs.slice(-4);
}

export function describeElement(
  element: HTMLElement,
  tokens: TokenTable,
  root?: HTMLElement,
): ElementInfo {
  const style = getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  const scale = element.offsetWidth > 0 ? rect.width / element.offsetWidth : 1;
  const rows: InfoRow[] = [
    { key: 'size', value: `${round(rect.width / scale)} × ${round(rect.height / scale)}` },
  ];
  const padding = sides(style, 'padding');
  if (padding.some(Boolean))
    rows.push({ key: 'padding', value: sidesLabel(padding), hint: spacingClass('p', padding) });
  const margin = sides(style, 'margin');
  if (margin.some(Boolean))
    rows.push({ key: 'margin', value: sidesLabel(margin), hint: spacingClass('m', margin) });
  const gap = px(style.columnGap) || px(style.rowGap);
  if (gap && (style.display.includes('flex') || style.display.includes('grid'))) {
    rows.push({ key: 'gap', value: `${round(gap)}`, hint: `gap-${step(gap)}` });
  }
  const radius = px(style.borderTopLeftRadius);
  if (radius) {
    const token = tokens.radii.find(([, value]) => Math.abs(value - radius) < 0.5)?.[0];
    rows.push({
      key: 'radius',
      value: `${round(radius)}`,
      hint: token ?? (radius >= rect.height / scale / 2 ? 'rounded-full' : undefined),
    });
  }
  const fontSize = px(style.fontSize);
  if (element.textContent?.trim()) {
    rows.push({
      key: 'font',
      value: `${round(fontSize)} / ${style.fontWeight}`,
      hint: TEXT_SIZES[Math.round(fontSize)],
    });
    const color = colorLabel(style.color, tokens);
    if (color) rows.push({ key: 'color', value: color, swatch: style.color });
  }
  const background = colorLabel(style.backgroundColor, tokens);
  if (background)
    rows.push({ key: 'background', value: background, swatch: style.backgroundColor });
  if (style.boxShadow !== 'none')
    rows.push({
      key: 'shadow',
      value: shadowLabel(style.boxShadow),
    });
  if (style.opacity !== '1') rows.push({ key: 'opacity', value: style.opacity });

  const attributes = Array.from(element.attributes)
    .filter((attribute) => SHOWN_ATTRIBUTES.test(attribute.name))
    .map((attribute) =>
      attribute.value ? `${attribute.name}="${attribute.value}"` : attribute.name,
    );
  const role = element.getAttribute('role');
  const slot = element.getAttribute('data-slot');
  const name = [element.tagName.toLowerCase(), role && `role=${role}`, slot]
    .filter(Boolean)
    .join(' · ');

  return {
    name,
    tag: element.tagName.toLowerCase(),
    crumbs: crumbsOf(element, root),
    attributes: attributes.filter((value) => !value.startsWith('data-slot')),
    rows,
    motion: describeMotion(element, style),
  };
}
