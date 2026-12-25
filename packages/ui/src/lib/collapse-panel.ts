'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { Arrivals, AUTO_HEIGHT, useAutoHeight } from './arrival';
import { collapse, collapseStill } from './motion';

interface CollapsePanelProps {
  id: string;
  open: boolean;
  arrivals?: boolean;
  children?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

export function CollapsePanel({ id, open, arrivals = true, children, ref }: CollapsePanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const [growRef, growStyle] = useAutoHeight();
  const content = arrivals ? React.createElement(Arrivals, null, children) : children;

  const panel = React.createElement(
    motion.div,
    {
      key: 'panel',
      ref,
      id: `${id}-content`,
      role: 'region',
      'aria-labelledby': `${id}-trigger`,
      variants: shouldReduceMotion ? collapseStill : collapse,
      initial: 'closed',
      animate: 'open',
      exit: 'closed',
      className: 'overflow-hidden',
    },
    React.createElement(
      'div',
      { style: growStyle, className: AUTO_HEIGHT },
      React.createElement('div', { ref: growRef, className: 'flow-root' }, content),
    ),
  );

  return React.createElement(AnimatePresence, { initial: false }, open && panel);
}
