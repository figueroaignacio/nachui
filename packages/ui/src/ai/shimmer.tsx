'use client';

import { animate, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';

const SHIMMER_KEYFRAMES = { backgroundPosition: ['100% center', '0% center'] };
const SHIMMER_STYLE = {
  backgroundSize: '250% 100%',
  backgroundRepeat: 'no-repeat',
} as const;

interface ShimmerProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  duration?: number;
  spread?: number;
  ref?: React.Ref<HTMLElement>;
}

const Shimmer = ({
  as: Tag = 'p',
  className,
  children,
  duration = 2,
  spread = 2,
  style,
  ref,
  ...props
}: ShimmerProps) => {
  const shouldReduceMotion = useReducedMotion();
  const nodeRef = React.useRef<HTMLElement | null>(null);

  const mergedRef = useComposedRef<HTMLElement>(nodeRef, ref);

  React.useEffect(() => {
    const node = nodeRef.current;
    if (!node || shouldReduceMotion) return;
    const controls = animate(node, SHIMMER_KEYFRAMES, {
      duration,
      ease: 'linear',
      repeat: Infinity,
    });
    return () => controls.stop();
  }, [duration, shouldReduceMotion]);

  const length = typeof children === 'string' ? children.length : 12;
  const highlight = Math.max(length * spread, 16);

  return (
    <Tag
      data-slot="shimmer"
      ref={mergedRef}
      className={cn(
        'motion-reduce:text-muted-foreground motion-safe:bg-[image:var(--shimmer-gradient)] motion-safe:bg-clip-text motion-safe:text-transparent',
        className,
      )}
      style={{
        ...SHIMMER_STYLE,
        '--shimmer-gradient': `linear-gradient(90deg, var(--muted-foreground) calc(50% - ${highlight}px), var(--foreground), var(--muted-foreground) calc(50% + ${highlight}px))`,
        ...style,
      }}
      {...props}
    >
      {children}
    </Tag>
  );
};

export { Shimmer };
export type { ShimmerProps };
