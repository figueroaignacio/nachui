import * as React from 'react';
import { cn } from '../lib/cn';

type SkeletonProps = React.ComponentProps<'div'>;

function Skeleton({ className, ref, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      ref={ref}
      aria-hidden="true"
      className={cn('bg-muted rounded-md motion-safe:animate-pulse', className)}
      {...props}
    />
  );
}

export { Skeleton };
export type { SkeletonProps };
