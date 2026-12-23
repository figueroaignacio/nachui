'use client';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type MotionValue,
} from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { springs, still, tap } from '../lib/motion';
import { Tooltip } from './tooltip';

type DockContextValue = {
  mouseX: MotionValue<number>;
  magnify: boolean;
  itemSize: number;
  magnifiedSize: number;
  range: number;
};

const DockContext = React.createContext<DockContextValue | null>(null);

const useDockContext = () => {
  const context = React.use(DockContext);
  if (!context) throw new Error('Dock.Item must be used inside <Dock>.');
  return context;
};

interface DockProps extends HTMLMotionProps<'nav'> {
  hidden?: boolean;
  floating?: boolean;
  magnify?: boolean;
  itemSize?: number;
  magnifiedSize?: number;
  range?: number;
  label: string;
}

const BAR_TRANSITION = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.7 };

const DockRoot = ({
  hidden = false,
  floating = true,
  magnify = true,
  itemSize = 40,
  magnifiedSize = 60,
  range = 120,
  label,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: DockProps) => {
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(Infinity);

  const context = React.useMemo(
    () => ({ mouseX, magnify: magnify && !reduceMotion, itemSize, magnifiedSize, range }),
    [mouseX, magnify, reduceMotion, itemSize, magnifiedSize, range],
  );

  const bar = (
    <DockContext value={context}>
      <motion.nav
        aria-label={label}
        data-hidden={hidden ? 'true' : undefined}
        initial={false}
        animate={hidden ? { y: 96, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={reduceMotion ? still : BAR_TRANSITION}
        inert={hidden || undefined}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse') mouseX.set(event.clientX);
          else mouseX.set(Infinity);
          onPointerMove?.(event);
        }}
        onPointerLeave={(event) => {
          mouseX.set(Infinity);
          onPointerLeave?.(event);
        }}
        style={{ height: itemSize + 12 }}
        className={cn(
          'bg-background/80 text-foreground flex items-end gap-1 rounded-full px-1.5 pb-1.5 shadow-lg backdrop-blur-md',
          hidden && 'pointer-events-none',
          className,
        )}
        {...props}
      >
        {children}
      </motion.nav>
    </DockContext>
  );

  if (!floating) return bar;

  return (
    <div className="fixed bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.5rem))] left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 [&>nav]:max-w-full">
      {bar}
    </div>
  );
};
DockRoot.displayName = 'Dock';

interface DockItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  asChild?: boolean;
  containerClassName?: string;
  ref?: React.Ref<HTMLButtonElement>;
}

const DockItem = ({
  label,
  active,
  asChild,
  className,
  containerClassName,
  children,
  ref,
  ...props
}: DockItemProps) => {
  const { mouseX, magnify, itemSize, magnifiedSize, range } = useDockContext();
  const reduceMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLSpanElement>(null);
  const centerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const forget = () => {
      centerRef.current = null;
    };
    const stopWatching = mouseX.on('change', (x) => {
      if (!Number.isFinite(x)) forget();
    });
    window.addEventListener('resize', forget);
    window.addEventListener('scroll', forget, { passive: true });
    return () => {
      stopWatching();
      window.removeEventListener('resize', forget);
      window.removeEventListener('scroll', forget);
    };
  }, [mouseX]);

  const distance = useTransform(mouseX, (x) => {
    if (!magnify || !Number.isFinite(x)) return Infinity;
    if (centerRef.current === null) {
      const bounds = containerRef.current?.getBoundingClientRect();
      if (!bounds) return Infinity;
      centerRef.current = bounds.left + bounds.width / 2;
    }
    return x - centerRef.current;
  });
  const targetSize = useTransform(
    distance,
    [-range, 0, range],
    [itemSize, magnifiedSize, itemSize],
  );
  const size = useSpring(targetSize, { mass: 0.1, stiffness: 170, damping: 14 });

  const classes = cn(
    'text-muted-foreground hover:text-foreground focus-visible:ring-ring data-[active=true]:text-foreground relative flex size-full cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none [&_svg]:size-[46%] [&_svg]:shrink-0',
    "data-[active=true]:after:bg-foreground after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:opacity-0 after:transition-opacity after:content-[''] data-[active=true]:after:opacity-100",
    className,
  );

  const control =
    asChild && React.isValidElement(children) ? (
      React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ...props,
        className: cn(
          classes,
          (children as React.ReactElement<Record<string, unknown>>).props.className as
            | string
            | undefined,
        ),
        'aria-label': label,
        'aria-current': active ? 'page' : undefined,
        'data-active': active ? 'true' : undefined,
      })
    ) : (
      <button
        type="button"
        ref={ref}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        data-active={active ? 'true' : undefined}
        className={classes}
        {...props}
      >
        {children}
      </button>
    );

  return (
    <Tooltip delayDuration={80}>
      <Tooltip.Trigger asChild>
        <motion.span
          ref={containerRef}
          tabIndex={-1}
          style={{ width: size, height: size }}
          whileTap={reduceMotion ? undefined : tap}
          transition={springs.snappy}
          className={cn(
            'hover:bg-hover data-[active=true]:bg-selected data-[active=true]:hover:bg-selected relative flex min-w-0 shrink items-center justify-center rounded-full transition-colors',
            containerClassName,
          )}
          data-active={active ? 'true' : undefined}
        >
          {control}
        </motion.span>
      </Tooltip.Trigger>
      <Tooltip.Content side="top" sideOffset={8}>
        {label}
      </Tooltip.Content>
    </Tooltip>
  );
};
DockItem.displayName = 'DockItem';

const DockSeparator = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    role="separator"
    aria-orientation="vertical"
    className={cn('bg-border mx-1 mb-2 h-6 w-px shrink-0 self-center', className)}
    {...props}
  />
);
DockSeparator.displayName = 'DockSeparator';

interface DockAutoHideOptions {
  threshold?: number;
  revealZone?: number;
  minScroll?: number;
}

function useDockAutoHide({
  threshold = 12,
  revealZone = 96,
  minScroll = 80,
}: DockAutoHideOptions = {}) {
  const [hidden, setHidden] = React.useState(false);

  React.useEffect(() => {
    let last = window.scrollY;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - last;
        const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 2;
        if (Math.abs(delta) < threshold) return;
        setHidden(delta > 0 && y > minScroll && !atBottom);
        last = y;
      });
    };

    const onMouseMove = (event: MouseEvent) => {
      if (window.innerHeight - event.clientY < revealZone) setHidden(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold, revealZone, minScroll]);

  return hidden;
}

const Dock = Object.assign(DockRoot, {
  Item: DockItem,
  Separator: DockSeparator,
});

export { Dock, useDockAutoHide };
export type { DockProps, DockItemProps, DockAutoHideOptions };
