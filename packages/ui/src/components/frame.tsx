import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const MITER = [
  'gap-0 rounded-sm bg-(--rail-side) p-0 shadow-md ring-1 ring-(--rail-edge)',
  '[--rail-top:color-mix(in_oklab,var(--foreground)_3%,var(--secondary))] [--rail-side:color-mix(in_oklab,var(--foreground)_9%,var(--secondary))] [--rail-bottom:color-mix(in_oklab,var(--foreground)_14%,var(--secondary))] [--rail-edge:color-mix(in_oklab,var(--foreground)_18%,var(--secondary))]',
  'before:block before:rounded-t-[inherit] before:bg-(--rail-top) before:[clip-path:polygon(0_0,100%_0,calc(100%-var(--rail))_100%,var(--rail)_100%)] [&:not(:has(>[data-slot=frame-header]:first-child))]:before:h-(--rail)',
  'after:block after:rounded-b-[inherit] after:bg-(--rail-bottom) after:[clip-path:polygon(var(--rail)_0,calc(100%-var(--rail))_0,100%_100%,0_100%)] [&:not(:has(>[data-slot=frame-footer]:last-child))]:after:h-(--rail)',
  '[&>[data-slot=frame-header]]:border-x-(length:--rail) [&>[data-slot=frame-header]]:border-transparent [&>[data-slot=frame-header]:first-child]:rounded-t-[inherit] [&>[data-slot=frame-header]:first-child]:pt-3.5 [&>[data-slot=frame-header]:first-child]:bg-(--rail-top) [&>[data-slot=frame-header]:first-child]:[clip-path:polygon(0_0,100%_0,calc(100%-var(--rail))_100%,var(--rail)_100%)]',
  '[&>[data-slot=frame-footer]]:border-x-(length:--rail) [&>[data-slot=frame-footer]]:border-transparent [&>[data-slot=frame-footer]:last-child]:rounded-b-[inherit] [&>[data-slot=frame-footer]:last-child]:bg-(--rail-bottom) [&>[data-slot=frame-footer]:last-child]:[clip-path:polygon(var(--rail)_0,calc(100%-var(--rail))_0,100%_100%,0_100%)]',
  '[&>[data-slot=frame-panel]]:mx-(--rail) [&>[data-slot=frame-panel]]:rounded-none [&>[data-slot=frame-panel]]:shadow-[inset_0_0_0_1px_var(--rail-edge),inset_0_4px_5px_-2px_rgb(0_0_0/0.14)] [&>[data-slot=frame-panel]+[data-slot=frame-panel]]:mt-(--rung)',
].join(' ');

const frameVariants = cva('flex w-full flex-col rounded-xl', {
  variants: {
    shape: {
      miter: '',
      plain: '',
    },
    variant: {
      default: 'bg-muted/40 shadow-xs',
      ghost: 'bg-transparent',
    },
    spacing: {
      sm: 'p-1 gap-1',
      default: 'p-1.5 gap-1.5',
      lg: 'p-2.5 gap-2.5',
    },
    stacked: {
      true: [
        'gap-0',
        '[&>[data-slot=frame-panel]]:rounded-none',
        '[&>[data-slot=frame-panel]+[data-slot=frame-panel]]:border-t-0',
        '[&>[data-slot=frame-panel]:not([data-slot=frame-panel]+[data-slot=frame-panel])]:rounded-t-lg',
        '[&>[data-slot=frame-panel]:not(:has(+[data-slot=frame-panel]))]:rounded-b-lg',
      ].join(' '),
      false: '',
    },
    dense: {
      true: '[&>[data-slot=frame-panel]]:p-0',
      false: '',
    },
  },
  compoundVariants: [
    { shape: 'miter', variant: 'default', className: MITER },
    {
      shape: 'miter',
      variant: 'default',
      spacing: 'sm',
      className: '[--rail:10px] [--rung:4px]',
    },
    {
      shape: 'miter',
      variant: 'default',
      spacing: 'default',
      className: '[--rail:16px] [--rung:7px]',
    },
    {
      shape: 'miter',
      variant: 'default',
      spacing: 'lg',
      className: '[--rail:24px] [--rung:10px]',
    },
    {
      shape: 'miter',
      variant: 'default',
      stacked: true,
      className:
        '[--rung:0px] [&>[data-slot=frame-panel]:not(:has(+[data-slot=frame-panel]))]:rounded-none [&>[data-slot=frame-panel]:not([data-slot=frame-panel]+[data-slot=frame-panel])]:rounded-none [&>[data-slot=frame-panel]+[data-slot=frame-panel]]:-mt-px [&>[data-slot=frame-panel]+[data-slot=frame-panel]]:shadow-[inset_0_0_0_1px_var(--rail-edge)]',
    },
  ],
  defaultVariants: {
    shape: 'miter',
    variant: 'default',
    spacing: 'default',
    stacked: false,
    dense: false,
  },
});

type FrameProps = React.ComponentProps<'div'> & VariantProps<typeof frameVariants>;

type FrameHeaderProps = React.ComponentProps<'div'>;

interface FrameTitleProps extends React.ComponentProps<'h2'> {
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

type FrameDescriptionProps = React.ComponentProps<'p'>;
type FramePanelProps = React.ComponentProps<'div'>;
type FrameFooterProps = React.ComponentProps<'div'>;

const FrameRoot = ({
  className,
  shape = 'miter',
  variant,
  spacing,
  stacked,
  dense,
  ref,
  ...props
}: FrameProps) => {
  return (
    <div
      data-slot="frame"
      data-shape={shape}
      ref={ref}
      className={cn(frameVariants({ shape, variant, spacing, stacked, dense }), className)}
      {...props}
    />
  );
};

FrameRoot.displayName = 'Frame';

const FrameHeader = ({ className, ref, ...props }: FrameHeaderProps) => {
  return (
    <div
      data-slot="frame-header"
      ref={ref}
      className={cn('flex flex-col gap-1 px-3 py-2.5', className)}
      {...props}
    />
  );
};

const FrameTitle = ({ className, as: Component = 'h3', ref, ...props }: FrameTitleProps) => {
  return (
    <Component
      data-slot="frame-title"
      ref={ref}
      className={cn('text-sm leading-none font-medium tracking-tight', className)}
      {...props}
    />
  );
};

const FrameDescription = ({ className, ref, ...props }: FrameDescriptionProps) => {
  return (
    <p
      data-slot="frame-description"
      ref={ref}
      className={cn('text-muted-foreground text-xs leading-relaxed', className)}
      {...props}
    />
  );
};

const FramePanel = ({ className, ref, ...props }: FramePanelProps) => {
  return (
    <div
      ref={ref}
      data-slot="frame-panel"
      className={cn(
        'bg-card text-card-foreground overflow-hidden rounded-lg p-4 shadow-sm',
        className,
      )}
      {...props}
    />
  );
};

const FrameFooter = ({ className, ref, ...props }: FrameFooterProps) => {
  return (
    <div
      data-slot="frame-footer"
      ref={ref}
      className={cn('flex items-center gap-2 px-3 py-2.5', className)}
      {...props}
    />
  );
};

const Frame = Object.assign(FrameRoot, {
  Header: FrameHeader,
  Title: FrameTitle,
  Description: FrameDescription,
  Panel: FramePanel,
  Footer: FrameFooter,
});

export { Frame, frameVariants };
export type {
  FrameDescriptionProps,
  FrameFooterProps,
  FrameHeaderProps,
  FramePanelProps,
  FrameProps,
  FrameTitleProps,
};
