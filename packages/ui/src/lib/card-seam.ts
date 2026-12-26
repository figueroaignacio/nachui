'use client';

import * as React from 'react';

function seamOf(card: HTMLElement, footer: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = footer;
  while (node && node !== card && card.contains(node)) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return node === card ? top : top - card.offsetTop;
}

export function CardSeam() {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const footer = ref.current?.parentElement;
    const card = footer?.closest<HTMLElement>('[data-slot="card"]');
    if (!footer || !card || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      card.style.setProperty('--card-seam', `${seamOf(card, footer)}px`);
      card.dataset.seam = '';
    };
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    observer.observe(footer);
    measure();
    return () => {
      observer.disconnect();
      card.style.removeProperty('--card-seam');
      delete card.dataset.seam;
    };
  }, []);

  return React.createElement('span', { ref, hidden: true, 'data-slot': 'card-seam' });
}
