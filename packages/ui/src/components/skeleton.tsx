import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

type SkeletonVariant = NonNullable<VariantProps<typeof skeletonVariants>['variant']>;

interface SkeletonProps extends React.ComponentProps<'div'> {
  variant?: SkeletonVariant;
}

const SKELETON_CSS =
  '@keyframes nachui-skeleton-light{from{background-position:120% 0}to{background-position:-20% 0}}';

const skeletonVariants = cva('rounded-md', {
  variants: {
    variant: {
      mold: 'bg-[color-mix(in_oklab,var(--foreground)_12%,var(--card))] bg-[image:linear-gradient(100deg,transparent_35%,color-mix(in_oklab,var(--card)_75%,transparent)_50%,transparent_65%)] bg-[length:300%_100%] bg-[position:120%_0] shadow-[inset_0_1.5px_2.5px_rgb(40_34_20/0.16),inset_0_0_0_0.5px_color-mix(in_oklab,var(--foreground)_18%,transparent),0_1px_0_color-mix(in_oklab,var(--card)_60%,transparent)] motion-safe:animate-[nachui-skeleton-light_1.9s_linear_infinite] dark:bg-[color-mix(in_oklab,var(--foreground)_9%,var(--background))] dark:bg-[image:linear-gradient(100deg,transparent_35%,color-mix(in_oklab,var(--foreground)_12%,transparent)_50%,transparent_65%)] dark:shadow-[inset_0_1.5px_2.5px_rgb(0_0_0/0.5),0_1px_0_color-mix(in_oklab,var(--foreground)_8%,transparent)]',
      plain: 'bg-muted motion-safe:animate-pulse',
    },
  },
  defaultVariants: { variant: 'mold' },
});

function Skeleton({ className, variant = 'mold', ref, ...props }: SkeletonProps) {
  return (
    <>
      {variant === 'mold' && (
        <style href="nachui-skeleton" precedence="default">
          {SKELETON_CSS}
        </style>
      )}
      <div
        data-slot="skeleton"
        data-variant={variant}
        ref={ref}
        aria-hidden="true"
        className={cn(skeletonVariants({ variant }), className)}
        {...props}
      />
    </>
  );
}

export { Skeleton, skeletonVariants };
export type { SkeletonProps, SkeletonVariant };
