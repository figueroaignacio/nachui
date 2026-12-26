'use client';

import * as React from 'react';

const RADIUS = 17;
const HEIGHT = RADIUS * 2;
const FILLET = 8;

export function jointPath(above: number, below: number, mirrored: boolean) {
  const narrow = Math.min(above, below);
  const wide = Math.max(above, below);
  const step = wide - narrow;
  const x = (value: number) => (mirrored ? wide - value : value);
  const y = (value: number) => (above <= below ? value : HEIGHT - value);

  if (step >= RADIUS + FILLET) {
    return `M${x(0)} ${y(0)}L${x(narrow)} ${y(0)}L${x(narrow)} ${y(RADIUS - FILLET)}Q${x(narrow)} ${y(RADIUS)} ${x(narrow + FILLET)} ${y(RADIUS)}L${x(narrow + FILLET)} ${y(RADIUS + 1)}L${x(narrow)} ${y(HEIGHT)}L${x(0)} ${y(HEIGHT)}Z`;
  }
  return `M${x(0)} ${y(0)}L${x(narrow)} ${y(0)}C${x(narrow)} ${y(RADIUS)} ${x(wide)} ${y(RADIUS)} ${x(wide)} ${y(HEIGHT)}L${x(0)} ${y(HEIGHT)}Z`;
}

function melts(above: HTMLElement | undefined, below: HTMLElement) {
  return (
    above?.dataset.shape === 'melt' &&
    below.dataset.shape === 'melt' &&
    above.dataset.variant === below.dataset.variant &&
    above.dataset.align === below.dataset.align &&
    above.offsetWidth > 0
  );
}

function join(group: HTMLElement) {
  const rtl = getComputedStyle(group).direction === 'rtl';
  const bubbles = Array.from(group.querySelectorAll<HTMLElement>(':scope > [data-slot="bubble"]'));
  const joints = bubbles.map((bubble, index) => {
    const above = bubbles[index - 1];
    if (!above || !melts(above, bubble)) return null;
    const mirrored = (bubble.dataset.align === 'end') !== rtl;
    return {
      width: Math.max(above.offsetWidth, bubble.offsetWidth),
      path: jointPath(above.offsetWidth, bubble.offsetWidth, mirrored),
    };
  });
  bubbles.forEach((bubble, index) => {
    const joint = joints[index];
    if (joint) {
      bubble.style.setProperty('--joint', `path('${joint.path}')`);
      bubble.style.setProperty('--joint-width', `${joint.width}px`);
    } else {
      bubble.style.removeProperty('--joint');
      bubble.style.removeProperty('--joint-width');
    }
  });
  return bubbles;
}

export function BubbleJoints() {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const group = ref.current?.parentElement;
    if (!group || typeof ResizeObserver === 'undefined') return;
    const sizes = new ResizeObserver(() => join(group));
    const watch = () => {
      sizes.disconnect();
      sizes.observe(group);
      for (const bubble of join(group)) sizes.observe(bubble);
    };
    const changes = new MutationObserver(watch);
    changes.observe(group, {
      childList: true,
      subtree: true,
      attributeFilter: ['data-variant', 'data-align', 'data-shape'],
    });
    watch();
    return () => {
      sizes.disconnect();
      changes.disconnect();
    };
  }, []);

  return React.createElement('span', { ref, hidden: true, 'data-slot': 'bubble-joints' });
}
