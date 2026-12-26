import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const emptyVariants = cva(
  'flex w-full flex-col items-center justify-center gap-4 rounded-lg px-6 py-10 text-center',
  {
    variants: {
      variant: {
        default: '',
        outline: 'border-border border border-dashed',
        card: 'bg-card shadow-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const BOX =
  'relative isolate gap-4 rounded-none px-[52px] pt-[132px] pb-7 [--box-flap:color-mix(in_oklab,var(--foreground)_5%,var(--secondary))] [--box-edge:color-mix(in_oklab,var(--foreground)_18%,var(--box-flap))] [--box-inside:color-mix(in_oklab,var(--foreground)_34%,var(--card))] dark:[--box-inside:color-mix(in_oklab,var(--foreground)_5%,var(--background))] [&_[data-slot=empty-media]]:absolute [&_[data-slot=empty-media]]:inset-x-0 [&_[data-slot=empty-media]]:top-5 [&_[data-slot=empty-media]]:-z-2 [&_[data-slot=empty-media]]:mx-auto [&_[data-slot=empty-media]]:mb-0 [&_[data-slot=empty-media]]:max-w-[60%] [&_[data-slot=empty-media]]:transition-transform [&_[data-slot=empty-media]]:duration-500 [&_[data-slot=empty-media]]:ease-in data-filled:[&_[data-slot=empty-media]]:translate-y-24 data-filled:[&_[data-slot=empty-media]]:scale-90 motion-reduce:[&_[data-slot=empty-media]]:transition-none';

const BOX_MEDIA_ICON =
  '[&_[data-slot=empty-media][data-variant=icon]]:bg-card dark:[&_[data-slot=empty-media][data-variant=icon]]:bg-secondary [&_[data-slot=empty-media][data-variant=icon]]:text-foreground [&_[data-slot=empty-media][data-variant=icon]]:h-[72px] [&_[data-slot=empty-media][data-variant=icon]]:w-16 [&_[data-slot=empty-media][data-variant=icon]]:items-start [&_[data-slot=empty-media][data-variant=icon]]:rounded-md [&_[data-slot=empty-media][data-variant=icon]]:pt-3 [&_[data-slot=empty-media][data-variant=icon]]:shadow-sm';

function Box() {
  const line = { stroke: 'var(--box-edge)', vectorEffect: 'non-scaling-stroke' } as const;

  return (
    <span aria-hidden="true" data-slot="empty-box" className="contents">
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-10 -z-3 h-[58px] w-full overflow-visible"
      >
        <path d="M12 4H88L95 59H5Z" fill="var(--box-inside)" />
        <path d="M12 4L5 59L0 36L7 0Z" fill="var(--box-flap)" {...line} />
        <path d="M88 4L95 59L100 36L93 0Z" fill="var(--box-flap)" {...line} />
      </svg>
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-10 -z-1 h-[58px] w-full origin-bottom scale-y-0 opacity-0 transition-[scale,opacity] delay-0 duration-200 in-data-filled:scale-y-100 in-data-filled:opacity-100 in-data-filled:delay-[420ms] motion-reduce:transition-none"
      >
        <path d="M12 4H88L95 59H5Z" fill="var(--box-flap)" {...line} />
        <path d="M46 4H54L54.6 59H45.4Z" fill="var(--box-edge)" />
      </svg>
      <span className="bg-card absolute inset-x-[5%] top-[97px] bottom-0 -z-1 rounded-b-xl border border-(--box-edge) shadow-md before:absolute before:inset-x-0 before:top-0 before:h-5 before:bg-(--box-flap) before:[clip-path:polygon(0_0,100%_0,97%_100%,3%_100%)]" />
    </span>
  );
}

const emptyMediaVariants = cva('mb-1 flex items-center justify-center', {
  variants: {
    variant: {
      default: '',
      icon: 'bg-muted text-muted-foreground shadow-xs size-12 rounded-lg [&_svg]:size-6',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

type EmptyShape = 'box' | 'plain';

interface EmptyProps extends React.ComponentProps<'div'>, VariantProps<typeof emptyVariants> {
  shape?: EmptyShape;
  filled?: boolean;
}

type EmptyHeaderProps = React.ComponentProps<'div'>;

interface EmptyMediaProps
  extends React.ComponentProps<'div'>, VariantProps<typeof emptyMediaVariants> {}

interface EmptyTitleProps extends React.ComponentProps<'h2'> {
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

type EmptyDescriptionProps = React.ComponentProps<'p'>;
type EmptyContentProps = React.ComponentProps<'div'>;

const EmptyRoot = ({
  className,
  variant,
  shape = variant && variant !== 'default' ? 'plain' : 'box',
  filled = false,
  children,
  ref,
  ...props
}: EmptyProps) => {
  const box = shape === 'box';

  return (
    <div
      data-slot="empty"
      data-shape={shape}
      data-filled={filled ? '' : undefined}
      ref={ref}
      className={cn(emptyVariants({ variant }), box && BOX, box && BOX_MEDIA_ICON, className)}
      {...props}
    >
      {box && <Box />}
      {children}
    </div>
  );
};

EmptyRoot.displayName = 'Empty';

const EmptyHeader = ({ className, ref, ...props }: EmptyHeaderProps) => {
  return (
    <div
      data-slot="empty-header"
      ref={ref}
      className={cn('flex max-w-sm flex-col items-center gap-2', className)}
      {...props}
    />
  );
};

const EmptyMedia = ({ className, variant, ref, ...props }: EmptyMediaProps) => {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant ?? 'default'}
      ref={ref}
      aria-hidden="true"
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  );
};

const EmptyTitle = ({ className, as: Component = 'h3', ref, ...props }: EmptyTitleProps) => {
  return (
    <Component
      data-slot="empty-title"
      ref={ref}
      className={cn('text-base font-medium tracking-tight', className)}
      {...props}
    />
  );
};

const EmptyDescription = ({ className, ref, ...props }: EmptyDescriptionProps) => {
  return (
    <p
      data-slot="empty-description"
      ref={ref}
      className={cn(
        'text-muted-foreground text-sm leading-relaxed',
        '[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4',
        className,
      )}
      {...props}
    />
  );
};

const EmptyContent = ({ className, ref, ...props }: EmptyContentProps) => {
  return (
    <div
      data-slot="empty-content"
      ref={ref}
      className={cn('flex flex-wrap items-center justify-center gap-2', className)}
      {...props}
    />
  );
};

const Empty = Object.assign(EmptyRoot, {
  Header: EmptyHeader,
  Media: EmptyMedia,
  Title: EmptyTitle,
  Description: EmptyDescription,
  Content: EmptyContent,
});

export { Empty, emptyMediaVariants, emptyVariants };
export type {
  EmptyContentProps,
  EmptyDescriptionProps,
  EmptyHeaderProps,
  EmptyMediaProps,
  EmptyProps,
  EmptyShape,
  EmptyTitleProps,
};
