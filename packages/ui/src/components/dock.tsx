'use client';

import {
  cancelFrame,
  frame,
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
import { mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { Tooltip } from './tooltip';

type DockVariant = 'wave' | 'plain';

type DockContextValue = {
  variant: DockVariant;
  redraw: () => void;
  mouseX: MotionValue<number>;
  magnify: boolean;
  swell: number;
  itemSize: number;
  magnifiedSize: number;
  range: number;
};

const DockContext = React.createContext<DockContextValue | null>(null);

const useDockContext = () => {
  const context = React.use(DockContext);
  if (!context) throw new Error('Dock parts must be used within Dock');
  return context;
};

interface DockProps extends Omit<HTMLMotionProps<'nav'>, 'children'> {
  children?: React.ReactNode;
  variant?: DockVariant;
  hidden?: boolean;
  floating?: boolean;
  magnify?: boolean;
  itemSize?: number;
  magnifiedSize?: number;
  range?: number;
  label: string;
}

const BAR_INSET = 6;
const REST_SWELL = 0.45;
const ROUND = 0.45;

const px = (value: number) => value.toFixed(1);

function crestOf(cell: HTMLElement, nav: HTMLElement) {
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = cell;
  while (node && node !== nav && nav.contains(node)) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x: left + cell.offsetWidth / 2, y: top - BAR_INSET };
}

function wavePath(nav: HTMLElement) {
  const height = nav.offsetHeight;
  const width = nav.offsetWidth;
  const crests = Array.from(nav.querySelectorAll<HTMLElement>('[data-dock-cell]'))
    .filter((cell) => cell.offsetWidth > 0)
    .map((cell) => crestOf(cell, nav))
    .sort((a, b) => a.x - b.x);
  const first = crests[0];
  const last = crests.at(-1);
  if (!first || !last || width === 0) return null;

  const slopes = crests.map((_, index) => {
    const previous = crests[index - 1];
    const next = crests[index + 1];
    if (!previous || !next || next.x === previous.x) return 0;
    return (next.y - previous.y) / (next.x - previous.x);
  });
  const radius = height / 2;
  const shoulder = height - radius;
  const climb = (y: number) => shoulder - (shoulder - y) * (1 - ROUND);
  const inset = width - last.x;

  let path = `M${px(radius)} ${px(height)}A${px(radius)} ${px(radius)} 0 0 1 0 ${px(shoulder)}`;
  path += `C0 ${px(climb(first.y))} ${px(first.x * ROUND)} ${px(first.y)} ${px(first.x)} ${px(first.y)}`;
  crests.forEach((crest, index) => {
    const previous = crests[index - 1];
    if (!previous) return;
    const third = (crest.x - previous.x) / 3;
    path += `C${px(previous.x + third)} ${px(previous.y + (slopes[index - 1] ?? 0) * third)} ${px(crest.x - third)} ${px(crest.y - (slopes[index] ?? 0) * third)} ${px(crest.x)} ${px(crest.y)}`;
  });
  path += `C${px(width - inset * ROUND)} ${px(last.y)} ${px(width)} ${px(climb(last.y))} ${px(width)} ${px(shoulder)}`;
  path += `A${px(radius)} ${px(radius)} 0 0 1 ${px(width - radius)} ${px(height)}Z`;
  return path;
}

function useWave(enabled: boolean) {
  const navRef = React.useRef<HTMLElement>(null);
  const pathRef = React.useRef<SVGPathElement>(null);

  const draw = React.useCallback(() => {
    const nav = navRef.current;
    const path = pathRef.current;
    if (!nav || !path) return;
    const d = wavePath(nav);
    if (!d) return;
    path.setAttribute('d', d);
    nav.dataset.wave = '';
  }, []);

  const redraw = React.useCallback(() => {
    if (enabled) frame.postRender(draw);
  }, [enabled, draw]);

  React.useLayoutEffect(() => {
    const nav = navRef.current;
    if (!enabled || !nav) return;
    draw();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(draw);
    observer?.observe(nav);
    return () => {
      observer?.disconnect();
      cancelFrame(draw);
      delete nav.dataset.wave;
    };
  }, [enabled, draw]);

  return { navRef, pathRef, redraw };
}

const BAR_TRANSITION = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.7 };

const DockRoot = ({
  variant = 'wave',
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
  style,
  ref,
  ...props
}: DockProps) => {
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(Infinity);
  const wave = variant === 'wave';
  const { navRef, pathRef, redraw } = useWave(wave);
  const setNav = useComposedRef<HTMLElement>(navRef, ref);

  const context = React.useMemo(
    () => ({
      variant,
      redraw,
      mouseX,
      magnify: magnify && !reduceMotion,
      swell: variant === 'wave' && magnify ? REST_SWELL : 0,
      itemSize,
      magnifiedSize,
      range,
    }),
    [variant, redraw, mouseX, magnify, reduceMotion, itemSize, magnifiedSize, range],
  );

  const bar = (
    <DockContext value={context}>
      <motion.nav
        data-slot="dock"
        ref={setNav}
        data-variant={variant}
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
        style={{ height: itemSize + BAR_INSET * 2, ...style }}
        className={cn(
          'text-foreground flex items-end gap-1 rounded-full px-1.5 pb-1.5',
          wave ? 'group/dock relative isolate' : 'bg-background/80 shadow-lg backdrop-blur-md',
          hidden && 'pointer-events-none',
          className,
        )}
        {...props}
      >
        {wave && (
          <svg
            aria-hidden="true"
            data-slot="dock-wave"
            className="fill-popover pointer-events-none absolute inset-0 -z-1 size-full overflow-visible [filter:drop-shadow(0_0_0.6px_var(--dock-edge))_drop-shadow(0_0_0.6px_var(--dock-edge))_drop-shadow(0_4px_8px_rgb(0_0_0/0.12))] [--dock-edge:color-mix(in_oklab,var(--foreground)_18%,var(--popover))]"
          >
            <rect
              width="100%"
              height="100%"
              rx={itemSize / 2 + BAR_INSET}
              className="group-data-wave/dock:hidden"
            />
            <path ref={pathRef} />
          </svg>
        )}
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

interface DockItemProps extends React.ComponentProps<'button'> {
  label: string;
  active?: boolean;
  asChild?: boolean;
  containerClassName?: string;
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
  const { variant, redraw, mouseX, magnify, swell, itemSize, magnifiedSize, range } =
    useDockContext();
  const wave = variant === 'wave';
  const restSize = active ? itemSize + (magnifiedSize - itemSize) * swell : itemSize;
  const reduceMotion = useReducedMotion();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setSlot = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);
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
  const rest = useMotionValue(restSize);
  const targetSize = useTransform(() => {
    const away = distance.get();
    if (!Number.isFinite(away)) return rest.get();
    const near = Math.max(0, 1 - Math.abs(away) / range);
    return itemSize + (magnifiedSize - itemSize) * near;
  });
  const springSize = useSpring(targetSize, { mass: 0.1, stiffness: 170, damping: 14 });
  const size = reduceMotion ? targetSize : springSize;

  React.useLayoutEffect(() => {
    rest.set(restSize);
  }, [rest, restSize]);

  React.useEffect(() => size.on('change', redraw), [size, redraw]);

  const classes = cn(
    'text-muted-foreground hover:text-foreground focus-visible:ring-ring data-[active=true]:text-foreground relative flex size-full cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none [&_svg]:size-[46%] [&_svg]:shrink-0',
    "data-[active=true]:after:bg-foreground after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:opacity-0 after:transition-opacity after:content-[''] data-[active=true]:after:opacity-100",
    className,
  );

  const state = {
    'aria-label': label,
    'aria-current': active ? ('page' as const) : undefined,
    'data-active': active ? 'true' : undefined,
  };

  const control = slot ? (
    React.cloneElement(slot, {
      ...mergeSlotProps({ ...props, className: classes }, slot.props),
      ...state,
      ref: setSlot,
    })
  ) : (
    <button data-slot="dock-item" type="button" ref={ref} className={classes} {...state} {...props}>
      {children}
    </button>
  );

  return (
    <Tooltip delayDuration={80}>
      <Tooltip.Trigger asChild>
        <motion.span
          ref={containerRef}
          tabIndex={-1}
          data-dock-cell=""
          style={{ width: size, height: size }}
          whileTap={reduceMotion ? undefined : tap}
          transition={springs.snappy}
          className={cn(
            'relative flex min-w-0 shrink items-center justify-center rounded-full transition-colors',
            !wave &&
              'hover:bg-hover data-[active=true]:bg-selected data-[active=true]:hover:bg-selected',
            containerClassName,
          )}
          data-active={active ? 'true' : undefined}
        >
          {control}
        </motion.span>
      </Tooltip.Trigger>
      <Tooltip.Content side="top" sideOffset={wave ? 12 : 8}>
        {label}
      </Tooltip.Content>
    </Tooltip>
  );
};

const DockSeparator = ({ className, ...props }: React.ComponentProps<'span'>) => (
  <span
    data-slot="dock-separator"
    role="separator"
    aria-orientation="vertical"
    className={cn('bg-border mx-1 mb-2 h-6 w-px shrink-0 self-center', className)}
    {...props}
  />
);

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
export type { DockProps, DockItemProps, DockAutoHideOptions, DockVariant };
