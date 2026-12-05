'use client';

import * as React from 'react';

export type ScrollAxis = 'x' | 'y';

export interface ScrollEdges {
  start: boolean;
  end: boolean;
}

type Direction = 'ltr' | 'rtl';

const NONE: ScrollEdges = { start: false, end: false };
const FADE_PROPERTIES = ['--scroll-fade-start', '--scroll-fade-end'];

let fadePropertiesRegistered = false;

function registerFadeProperties() {
  if (fadePropertiesRegistered || typeof CSS === 'undefined' || !('registerProperty' in CSS)) {
    return;
  }
  fadePropertiesRegistered = true;
  for (const name of FADE_PROPERTIES) {
    try {
      CSS.registerProperty({ name, syntax: '<length>', inherits: false, initialValue: '0px' });
    } catch {
      continue;
    }
  }
}

export function readScrollEdges(element: HTMLElement, axis: ScrollAxis): ScrollEdges {
  const visible = axis === 'x' ? element.clientWidth : element.clientHeight;
  const total = axis === 'x' ? element.scrollWidth : element.scrollHeight;
  const offset = Math.abs(axis === 'x' ? element.scrollLeft : element.scrollTop);
  const range = total - visible;
  if (range <= 1) return NONE;
  return { start: offset > 1, end: offset < range - 1 };
}

export function useScrollEdges<T extends HTMLElement>(axis: ScrollAxis) {
  const [node, setNode] = React.useState<T | null>(null);
  const [edges, setEdges] = React.useState<ScrollEdges>(NONE);
  const [dir, setDir] = React.useState<Direction>('ltr');

  React.useEffect(() => {
    if (!node) return;
    registerFadeProperties();
    let frame = 0;
    const measure = () => {
      frame = 0;
      const next = readScrollEdges(node, axis);
      setEdges((current) =>
        current.start === next.start && current.end === next.end ? current : next,
      );
      setDir(getComputedStyle(node).direction === 'rtl' ? 'rtl' : 'ltr');
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    node.addEventListener('scroll', schedule, { passive: true });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(node);
    const mutation =
      typeof MutationObserver === 'undefined' ? null : new MutationObserver(schedule);
    mutation?.observe(node, { childList: true, subtree: true, characterData: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      node.removeEventListener('scroll', schedule);
      resize?.disconnect();
      mutation?.disconnect();
    };
  }, [node, axis]);

  return { track: setNode as (node: T | null) => void, edges, dir };
}

export function scrollFadeStyle(
  axis: ScrollAxis,
  edges: ScrollEdges,
  dir: Direction = 'ltr',
  size = '2.5rem',
): React.CSSProperties {
  const flip = axis === 'x' && dir === 'rtl';
  const along = axis === 'y' ? 'to bottom' : flip ? 'to left' : 'to right';
  const startAt = flip ? '100% 0' : '0 0';
  const endAt = axis === 'y' ? '0 100%' : flip ? '0 0' : '100% 0';
  const band = (length: string) => (axis === 'x' ? `${length} 100%` : `100% ${length}`);
  return {
    mask: [
      'linear-gradient(#000, #000) no-clip subtract',
      `linear-gradient(${along}, #000, transparent) ${startAt} / ${band('var(--scroll-fade-start)')} no-repeat no-clip`,
      `linear-gradient(${along}, transparent, #000) ${endAt} / ${band('var(--scroll-fade-end)')} no-repeat no-clip`,
    ].join(', '),
    ['--scroll-fade-start' as string]: edges.start ? size : '0px',
    ['--scroll-fade-end' as string]: edges.end ? size : '0px',
    transition: '--scroll-fade-start 200ms ease-out, --scroll-fade-end 200ms ease-out',
    ...(axis === 'x' ? { scrollPaddingInline: size } : { scrollPaddingBlock: size }),
  };
}

const SHADOW_SIDE = {
  top: 'inset-x-0 top-0 h-3 bg-[radial-gradient(farthest-side_at_50%_0,var(--scroll-shadow),transparent)]',
  bottom:
    'inset-x-0 bottom-0 h-3 bg-[radial-gradient(farthest-side_at_50%_100%,var(--scroll-shadow),transparent)]',
  start:
    'inset-y-0 start-0 w-3 bg-[radial-gradient(farthest-side_at_0_50%,var(--scroll-shadow),transparent)] rtl:bg-[radial-gradient(farthest-side_at_100%_50%,var(--scroll-shadow),transparent)]',
  end: 'inset-y-0 end-0 w-3 bg-[radial-gradient(farthest-side_at_100%_50%,var(--scroll-shadow),transparent)] rtl:bg-[radial-gradient(farthest-side_at_0_50%,var(--scroll-shadow),transparent)]',
} as const;

export function scrollShadowClassName(side: keyof typeof SHADOW_SIDE, visible: boolean) {
  return [
    'pointer-events-none absolute z-10 transition-opacity duration-200 ease-out motion-reduce:transition-none',
    '[--scroll-shadow:oklch(0%_0_0/0.14)] dark:[--scroll-shadow:oklch(0%_0_0/0.5)]',
    SHADOW_SIDE[side],
    visible ? 'opacity-100' : 'opacity-0',
  ].join(' ');
}
