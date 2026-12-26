import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1 px-2 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap transition-colors [&>svg]:size-3 [&>svg]:shrink-0',
  {
    variants: {
      shape: {
        tag: 'relative border-s-[11px] border-transparent bg-clip-text [filter:drop-shadow(1px_0_0_var(--tag-edge))_drop-shadow(-1px_0_0_var(--tag-edge))_drop-shadow(0_1px_0_var(--tag-edge))_drop-shadow(0_-1px_0_var(--tag-edge))] [--tag-edge:color-mix(in_oklab,currentColor_26%,transparent)] before:absolute before:inset-y-0 before:-start-[11px] before:end-0 before:-z-1 before:rounded-e-[5px] before:bg-inherit before:[clip-path:polygon(8px_0,100%_0,100%_100%,8px_100%,0_50%)] before:[mask-image:radial-gradient(circle_at_11px_50%,transparent_2.8px,black_3.2px)] rtl:before:-scale-x-100 rtl:before:rounded-s-[5px] rtl:before:rounded-e-none',
        plain: 'rounded-sm',
      },
      variant: {
        default: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        destructive: 'bg-destructive-surface text-destructive-text',
        success: 'bg-success-surface text-success-text',
        warning: 'bg-warning-surface text-warning-text',
        info: 'bg-info-surface text-info-text',
        outline: 'text-foreground bg-card',
      },
    },
    compoundVariants: [
      { shape: 'plain', variant: 'default', className: 'inset-shadow-xs' },
      { shape: 'plain', variant: 'secondary', className: 'shadow-xs' },
      { shape: 'plain', variant: 'outline', className: 'shadow-sm' },
    ],
    defaultVariants: {
      shape: 'tag',
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

const Badge = ({ className, shape, variant, ref, ...props }: BadgeProps) => {
  return (
    <span
      data-slot="badge"
      ref={ref}
      className={cn(badgeVariants({ shape, variant }), className)}
      {...props}
    />
  );
};

export { Badge, badgeVariants };
