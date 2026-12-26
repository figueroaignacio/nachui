import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const STAMP =
  'relative isolate rounded-none bg-transparent shadow-none ring-0 inset-shadow-none [--tooth:8px] [--bite:calc(var(--tooth)*0.29)] [filter:drop-shadow(0_0_0.7px_color-mix(in_oklab,var(--tile-color)_75%,transparent))_drop-shadow(0_1px_1px_rgb(0_0_0/0.14))] before:absolute before:inset-0 before:-z-1 before:bg-(--stamp-paper) before:[mask:linear-gradient(#000_0_0)_center/calc(100%-var(--tooth))_calc(100%-var(--tooth))_no-repeat,radial-gradient(circle,transparent_var(--bite),#000_calc(var(--bite)+0.4px))_calc(var(--tooth)/-2)_calc(var(--tooth)/-2)/var(--tooth)_var(--tooth)] after:pointer-events-none after:absolute after:inset-[5px] after:-z-1 after:border after:border-(--tile-ink)/35';

const iconTileVariants = cva(
  'inline-flex shrink-0 items-center justify-center font-medium leading-none select-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        outline: 'bg-card text-(--tile-color) shadow-sm',
        elevated: 'bg-muted text-(--tile-color) ring-background shadow-sm ring-2',
        soft: 'bg-(--tile-color)/10 text-(--tile-color) ring-(--tile-color)/5 ring-4',
        solid: 'bg-(--tile-color) text-(--tile-contrast) inset-shadow-xs',
        frame: 'bg-card text-(--tile-color) ring-muted ring-4 shadow-sm',
      },
      shape: {
        stamp: '',
        plain: '',
      },
      size: {
        xs: 'size-6 text-[11px] [&_svg]:size-3.5',
        sm: 'size-8 text-xs [&_svg]:size-4',
        default: 'size-10 text-sm [&_svg]:size-[18px]',
        lg: 'size-12 text-base [&_svg]:size-[22px]',
        xl: 'size-14 text-lg [&_svg]:size-7',
      },
      radius: {
        default: 'rounded-lg',
        full: 'rounded-full',
      },
      tone: {
        default: '[--tile-color:var(--color-foreground)] [--tile-contrast:var(--color-background)]',
        muted:
          '[--tile-color:var(--color-muted-foreground)] [--tile-contrast:var(--color-background)]',
        primary:
          '[--tile-color:var(--color-primary)] [--tile-contrast:var(--color-primary-foreground)]',
        success:
          '[--tile-color:var(--color-success)] [--tile-contrast:var(--color-success-foreground)]',
        warning:
          '[--tile-color:var(--color-warning)] [--tile-contrast:var(--color-warning-foreground)]',
        info: '[--tile-color:var(--color-info)] [--tile-contrast:var(--color-info-foreground)]',
        destructive:
          '[--tile-color:var(--color-destructive)] [--tile-contrast:var(--color-destructive-foreground)]',
      },
    },
    compoundVariants: [
      { size: 'xs', radius: 'default', className: 'rounded-md' },
      { shape: 'stamp', radius: 'default', className: STAMP },
      {
        shape: 'stamp',
        radius: 'default',
        size: 'xs',
        className: '[--tooth:6px] after:hidden [&_svg]:size-3',
      },
      { shape: 'stamp', radius: 'default', size: 'sm', className: 'after:inset-1' },
      {
        shape: 'stamp',
        radius: 'default',
        variant: 'outline',
        className: '[--stamp-paper:var(--card)] [--tile-ink:var(--tile-color)]',
      },
      {
        shape: 'stamp',
        radius: 'default',
        variant: 'elevated',
        className: '[--stamp-paper:var(--muted)] [--tile-ink:var(--tile-color)]',
      },
      {
        shape: 'stamp',
        radius: 'default',
        variant: 'soft',
        className:
          '[--stamp-paper:color-mix(in_oklab,var(--tile-color)_12%,var(--card))] [--tile-ink:var(--tile-color)]',
      },
      {
        shape: 'stamp',
        radius: 'default',
        variant: 'solid',
        className: '[--stamp-paper:var(--tile-color)] [--tile-ink:var(--tile-contrast)]',
      },
      {
        shape: 'stamp',
        radius: 'default',
        variant: 'frame',
        className:
          '[--stamp-paper:var(--card)] [--tile-ink:var(--tile-color)] after:border-4 after:border-(--tile-color)/12',
      },
    ],
    defaultVariants: {
      variant: 'outline',
      shape: 'stamp',
      size: 'default',
      radius: 'default',
      tone: 'default',
    },
  },
);

type IconTileShape = 'stamp' | 'plain';

interface IconTileProps
  extends React.ComponentProps<'span'>, VariantProps<typeof iconTileVariants> {}

const IconTile = ({
  className,
  variant,
  shape = 'stamp',
  size,
  radius,
  tone,
  ref,
  ...props
}: IconTileProps) => {
  return (
    <span
      ref={ref}
      data-slot="icon-tile"
      data-shape={radius === 'full' ? 'plain' : (shape ?? 'stamp')}
      className={cn(iconTileVariants({ variant, shape, size, radius, tone }), className)}
      {...props}
    />
  );
};

export { IconTile, iconTileVariants };
export type { IconTileProps, IconTileShape };
