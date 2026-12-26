'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import {
  animate,
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  type PanInfo,
  type TargetAndTransition,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn';
import { GESTURE_RESIST, isFinger, shouldCommit } from '../lib/gesture';
import { scrollShadowClassName, useScrollEdges, type ScrollEdges } from '../lib/scroll-hint';
import { focusFirst, lockPageScroll, trapFocus, useIsClient, useLayer } from '../lib/overlay';
import { backdrop, reveal, slideVariants, springs } from '../lib/motion';
import { chain, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';
import { Button, type ButtonProps } from './button';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function XIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 6.5l11 11" />
      <path d="M17.5 6.5l-11 11" />
    </svg>
  );
}

const DRAWER_OVERLAY_STYLE = { willChange: 'opacity' } as const;
const DRAWER_CONTENT_STYLE = { willChange: 'transform' } as const;
const CLOSE_BUTTON_TAP = { scale: 0.9 } as const;

let indentedDrawers = 0;
const indentListeners = new Set<() => void>();

function changeIndent(delta: number) {
  indentedDrawers += delta;
  indentListeners.forEach((listener) => listener());
}

function subscribeIndent(listener: () => void) {
  indentListeners.add(listener);
  return () => {
    indentListeners.delete(listener);
  };
}

const getIndent = () => indentedDrawers > 0;
const getServerIndent = () => false;

type DrawerVariant = 'tab' | 'plain';

type DrawerSide = 'bottom' | 'top' | 'left' | 'right';

type DrawerContextValue = {
  variant: DrawerVariant;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  id: string;
  hasTitle: boolean;
  setHasTitle: (value: boolean) => void;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
};

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

interface DrawerScrollContextValue {
  edges: ScrollEdges;
  setHasFooter: (hasFooter: boolean) => void;
}

const DrawerScrollContext = React.createContext<DrawerScrollContextValue | null>(null);

function useDrawerContext() {
  const ctx = React.use(DrawerContext);
  if (!ctx) throw new Error('Drawer parts must be used within Drawer');
  return ctx;
}

interface DrawerProps {
  children: React.ReactNode;
  variant?: DrawerVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

type DrawerCloseProps = React.ComponentProps<'button'>;
type DrawerHeaderProps = React.ComponentProps<'div'>;
type DrawerTitleProps = Omit<React.ComponentProps<'h2'>, 'id'>;
type DrawerDescriptionProps = Omit<React.ComponentProps<'p'>, 'id'>;
type DrawerFooterProps = React.ComponentProps<'div'>;

const DrawerRoot = ({
  children,
  variant = 'tab',
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: DrawerProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const id = React.useId();

  React.useEffect(() => {
    if (!open) return;
    return lockPageScroll();
  }, [open]);

  const value = React.useMemo<DrawerContextValue>(
    () => ({
      variant,
      open,
      setOpen,
      id,
      hasTitle,
      setHasTitle,
      hasDescription,
      setHasDescription,
    }),
    [variant, open, setOpen, id, hasTitle, hasDescription],
  );

  return <DrawerContext value={value}>{children}</DrawerContext>;
};

const DrawerTrigger = ({ onClick, ...props }: ButtonProps) => {
  const { open, setOpen } = useDrawerContext();

  return (
    <Button
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={chain(onClick, () => setOpen(true))}
      {...props}
    />
  );
};

const DrawerOverlay = ({ className }: { className?: string }) => {
  const { setOpen } = useDrawerContext();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={shouldReduceMotion ? reveal : backdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={DRAWER_OVERLAY_STYLE}
      className={cn('bg-overlay fixed inset-0 z-500', className)}
      onClick={() => setOpen(false)}
    />
  );
};

const expandedSize = {
  bottom:
    'h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))]',
  top: 'h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))]',
} as const;

const TAB_EXPANDED =
  'h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top),env(safe-area-inset-bottom))-2.25rem)]';

const PULL_OPEN = 40;

const dragElastic = {
  bottom: { top: GESTURE_RESIST, bottom: 1 },
  top: { top: 1, bottom: GESTURE_RESIST },
  left: { left: 1, right: GESTURE_RESIST },
  right: { left: GESTURE_RESIST, right: 1 },
} as const;

const drawerVariants = cva(
  'fixed z-500 flex flex-col bg-popover text-popover-foreground shadow-lg',
  {
    variants: {
      variant: {
        tab: 'before:absolute before:-z-1 before:bg-popover before:content-[""]',
        plain: 'overflow-hidden rounded-2xl',
      },
      side: { bottom: '', top: '', left: '', right: '' },
    },
    compoundVariants: [
      {
        variant: 'plain',
        side: 'bottom',
        className:
          'bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))]',
      },
      {
        variant: 'plain',
        side: 'top',
        className:
          'top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-max(0.75rem,env(safe-area-inset-bottom)))]',
      },
      {
        variant: 'plain',
        side: 'left',
        className:
          'left-[max(0.75rem,env(safe-area-inset-left))] top-[max(0.75rem,env(safe-area-inset-top))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] w-[85vw] sm:w-96',
      },
      {
        variant: 'plain',
        side: 'right',
        className:
          'right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] w-[85vw] sm:w-96',
      },
      {
        variant: 'tab',
        side: 'bottom',
        className:
          'bottom-0 left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-2.25rem)] rounded-t-2xl pb-[env(safe-area-inset-bottom)] before:inset-x-0 before:top-full before:h-20',
      },
      {
        variant: 'tab',
        side: 'top',
        className:
          'top-0 left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-bottom))-2.25rem)] rounded-b-2xl pt-[env(safe-area-inset-top)] before:inset-x-0 before:bottom-full before:h-20',
      },
      {
        variant: 'tab',
        side: 'left',
        className:
          'inset-y-0 left-0 w-[min(85vw,calc(100vw-3.5rem))] rounded-r-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] before:inset-y-0 before:right-full before:w-20 sm:w-96',
      },
      {
        variant: 'tab',
        side: 'right',
        className:
          'inset-y-0 right-0 w-[min(85vw,calc(100vw-3.5rem))] rounded-l-2xl pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] before:inset-y-0 before:left-full before:w-20 sm:w-96',
      },
    ],
    defaultVariants: { variant: 'tab', side: 'bottom' },
  },
);

const TAB_TRAVEL = '135%';

const tabSlide = (axis: 'x' | 'y', direction: 1 | -1): Variants => {
  const away = `${direction < 0 ? '-' : ''}${TAB_TRAVEL}`;
  const offscreen: TargetAndTransition = axis === 'x' ? { x: away } : { y: away };
  return {
    hidden: offscreen,
    visible: { x: 0, y: 0, transition: springs.gentle },
    exit: { ...offscreen, transition: { duration: 0.22, ease: 'easeIn' } },
  };
};

const tabSlideVariants: Record<DrawerSide, Variants> = {
  bottom: tabSlide('y', 1),
  top: tabSlide('y', -1),
  left: tabSlide('x', -1),
  right: tabSlide('x', 1),
};

const TAB_PATH =
  'M0 37V36A14 14 0 0 0 14 22V16A16 16 0 0 1 30 0H102A16 16 0 0 1 118 16V22A14 14 0 0 0 132 36V37Z';

const tabPlacement: Record<DrawerSide, { button: string; svg: string }> = {
  bottom: { button: 'inset-x-0 bottom-full mx-auto h-9 w-33 cursor-grab', svg: '' },
  top: { button: 'inset-x-0 top-full mx-auto h-9 w-33 cursor-grab', svg: 'rotate-180' },
  right: { button: 'inset-y-0 right-full my-auto h-33 w-9 cursor-grab', svg: '-rotate-90' },
  left: { button: 'inset-y-0 left-full my-auto h-33 w-9 cursor-grab', svg: 'rotate-90' },
};

function PullTab({
  side,
  className,
  ...props
}: { side: DrawerSide } & React.ComponentProps<'button'>) {
  const place = tabPlacement[side];
  return (
    <button
      type="button"
      data-slot="drawer-tab"
      className={cn(
        'group/tab text-muted-foreground hover:text-foreground absolute z-30 flex touch-none items-center justify-center outline-none select-none active:cursor-grabbing',
        place.button,
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 132 36"
        className={cn('h-9 w-33 shrink-0 overflow-visible transition-colors', place.svg)}
      >
        <path d={TAB_PATH} className="fill-popover" />
        <path
          d="M30 5H102A11 11 0 0 1 113 16V28A4 4 0 0 1 109 32H23A4 4 0 0 1 19 28V16A11 11 0 0 1 30 5Z"
          className="stroke-ring fill-none stroke-2 opacity-0 group-focus-visible/tab:opacity-100"
        />
        {[50, 58, 66, 74, 82].map((x) => (
          <circle key={x} cx={x} cy="18" r="2" fill="currentColor" />
        ))}
      </svg>
    </button>
  );
}

interface DrawerContentProps
  extends
    Omit<HTMLMotionProps<'div'>, 'children'>,
    Pick<VariantProps<typeof drawerVariants>, 'side'> {
  children: React.ReactNode;
  showDragHandle?: boolean;
  showClose?: boolean;
  closeLabel?: string;
  handleLabel?: string;
}

const DrawerContent = ({
  children,
  className,
  side = 'bottom',
  showDragHandle = true,
  showClose = true,
  closeLabel = 'Close',
  handleLabel = 'Expand drawer',
  ref,
  ...props
}: DrawerContentProps) => {
  const { variant, open, setOpen, id, hasTitle, hasDescription } = useDrawerContext();
  const tabbed = variant === 'tab';
  const mounted = useIsClient();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const { track: trackBody, edges: bodyEdges } = useScrollEdges<HTMLDivElement>('y');
  const [hasFooter, setHasFooter] = React.useState(false);
  const scrollContext = React.useMemo(() => ({ edges: bodyEdges, setHasFooter }), [bodyEdges]);
  const layer = useLayer(open, true);
  const triggerRef = React.useRef<HTMLElement | null>(null);

  const dragY = useMotionValue(0);
  const dragX = useMotionValue(0);
  const dragControls = useDragControls();
  const shouldReduceMotion = useReducedMotion();
  const dragged = React.useRef(false);
  const [expanded, setExpanded] = React.useState(false);
  const [wasOpen, setWasOpen] = React.useState(open);

  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setExpanded(false);
  }

  React.useEffect(() => {
    if (!open || side !== 'bottom') return;
    changeIndent(1);
    return () => changeIndent(-1);
  }, [open, side]);

  React.useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const content = contentRef.current;
      if (!content) return;

      if (e.key === 'Escape') {
        if (!layer.isTopmost()) return;
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (layer.isTopmostModal() && !layer.isInsideUpperLayer(e.target)) trapFocus(e, content);
    };

    document.addEventListener('keydown', handleKeyDown);

    const frame = requestAnimationFrame(() => {
      if (contentRef.current) focusFirst(contentRef.current);
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [open, setOpen, layer]);

  const isVertical = side === 'bottom' || side === 'top';
  const isHorizontal = side === 'left' || side === 'right';

  const dragAxis = isVertical ? 'y' : 'x';

  const placement = side ?? 'bottom';
  const dragConstraints = isVertical ? { top: 0, bottom: 0 } : { left: 0, right: 0 };

  const startDrag = (event: React.PointerEvent) => {
    dragged.current = false;
    if (!isFinger(event)) return;
    dragControls.start(event);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const node = contentRef.current;
    const size = node ? (isVertical ? node.offsetHeight : node.offsetWidth) : 0;
    const direction = side === 'bottom' || side === 'right' ? 1 : -1;
    const offset = (isVertical ? info.offset.y : info.offset.x) * direction;
    const velocity = (isVertical ? info.velocity.y : info.velocity.x) * direction;

    if (shouldCommit({ offset, velocity: velocity / 1000, size, share: 0.25 })) {
      setOpen(false);
      return;
    }
    if (tabbed && isVertical && offset < -PULL_OPEN) setExpanded(true);
    if (isVertical) animate(dragY, 0, springs.snappy);
    if (isHorizontal) animate(dragX, 0, springs.snappy);
  };

  const hasTab = tabbed && (showClose || (showDragHandle && isVertical));

  if (!mounted) return null;

  const drawer = (
    <AnimatePresence>
      {open && (
        <>
          <DrawerOverlay />
          <motion.div
            data-slot="drawer-content"
            data-variant={variant}
            data-side={placement}
            ref={setContent}
            role="dialog"
            aria-modal="true"
            aria-labelledby={hasTitle ? `${id}-title` : undefined}
            aria-describedby={hasDescription ? `${id}-description` : undefined}
            tabIndex={-1}
            drag={dragAxis}
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            dragElastic={dragElastic[placement]}
            dragConstraints={dragConstraints}
            onDragStart={() => {
              dragged.current = true;
            }}
            onDragEnd={handleDragEnd}
            style={{
              ...(isVertical ? { y: dragY } : { x: dragX }),
              ...DRAWER_CONTENT_STYLE,
            }}
            variants={
              shouldReduceMotion ? reveal : (tabbed ? tabSlideVariants : slideVariants)[placement]
            }
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              drawerVariants({ variant, side }),
              className,
              expanded &&
                isVertical &&
                (tabbed ? TAB_EXPANDED : expandedSize[placement as keyof typeof expandedSize]),
            )}
            {...props}
          >
            {hasTab && (
              <PullTab
                side={placement}
                aria-label={showClose ? closeLabel : handleLabel}
                aria-expanded={showClose ? undefined : expanded}
                tabIndex={showClose ? undefined : -1}
                onPointerDown={startDrag}
                onClick={() => {
                  if (dragged.current) {
                    dragged.current = false;
                    return;
                  }
                  if (showClose) setOpen(false);
                  else setExpanded((current) => !current);
                }}
              />
            )}
            <div
              className={cn(
                'relative z-20 h-7 shrink-0 touch-none select-none',
                tabbed && 'h-5',
                isVertical && 'mx-auto w-full max-w-lg',
              )}
              onPointerDown={startDrag}
            >
              {!tabbed && showClose && (
                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : CLOSE_BUTTON_TAP}
                  onClick={() => setOpen(false)}
                  className="text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring absolute end-3 top-4 inline-flex size-8 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:size-11"
                  aria-label={closeLabel}
                >
                  <XIcon size={16} />
                </motion.button>
              )}
              {!tabbed && showDragHandle && isVertical && (
                <button
                  type="button"
                  aria-label={handleLabel}
                  aria-expanded={expanded}
                  tabIndex={-1}
                  onClick={() => {
                    if (dragged.current) {
                      dragged.current = false;
                      return;
                    }
                    setExpanded((current) => !current);
                  }}
                  className="focus-visible:ring-ring absolute inset-x-0 top-0 mx-auto flex h-12 w-24 cursor-grab items-start justify-center rounded-md pt-2.5 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset active:cursor-grabbing"
                >
                  <span className="bg-muted-foreground/30 h-1 w-10 rounded-full" />
                </button>
              )}
            </div>
            <div
              className={cn(
                'relative flex min-h-0 flex-1 flex-col',
                tabbed && 'overflow-hidden rounded-[inherit]',
              )}
            >
              <div
                ref={trackBody}
                data-drawer-body
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
              >
                <div className={cn('px-5 pt-2 pb-5', isVertical && 'mx-auto w-full max-w-lg')}>
                  <DrawerScrollContext value={scrollContext}>{children}</DrawerScrollContext>
                </div>
              </div>
              <div aria-hidden="true" className={scrollShadowClassName('top', bodyEdges.start)} />
              {!hasFooter && (
                <div
                  aria-hidden="true"
                  className={scrollShadowClassName('bottom', bodyEdges.end)}
                />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(drawer, document.body);
};

const DrawerClose = ({ onClick, ...props }: DrawerCloseProps) => {
  const { setOpen } = useDrawerContext();

  return (
    <button
      data-slot="drawer-close"
      type="button"
      onClick={chain(onClick, () => setOpen(false))}
      {...props}
    />
  );
};

const DrawerFooter = ({ children, className, ...props }: DrawerFooterProps) => {
  const scroll = React.use(DrawerScrollContext);
  const setHasFooter = scroll?.setHasFooter;

  React.useLayoutEffect(() => {
    if (!setHasFooter) return;
    setHasFooter(true);
    return () => setHasFooter(false);
  }, [setHasFooter]);

  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        'bg-popover sticky bottom-0 z-10 -mx-5 mt-6 -mb-5 flex items-center gap-2 px-5 py-3',
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className={cn(scrollShadowClassName('bottom', Boolean(scroll?.edges.end)), 'bottom-full')}
      />
      {children}
    </div>
  );
};

const DrawerIndent = ({ children, className, ref, ...props }: React.ComponentProps<'div'>) => {
  const active = React.useSyncExternalStore(subscribeIndent, getIndent, getServerIndent);
  const shouldReduceMotion = useReducedMotion();
  const indented = active && !shouldReduceMotion;
  const indentRef = React.useRef<HTMLDivElement>(null);
  const setIndent = useComposedRef<HTMLDivElement>(indentRef, ref);

  React.useLayoutEffect(() => {
    const node = indentRef.current;
    if (!indented || !node) return;
    const top = Math.max(0, -node.getBoundingClientRect().top);
    const bottom = Math.max(0, node.offsetHeight - top - window.innerHeight);
    node.style.setProperty('--drawer-indent-top', `${top}px`);
    node.style.setProperty('--drawer-indent-bottom', `${bottom}px`);
  }, [indented]);

  return (
    <div className="bg-foreground dark:bg-background">
      <div
        data-slot="drawer-indent"
        ref={setIndent}
        data-drawer-indent=""
        data-active={indented ? '' : undefined}
        className={cn(
          'bg-background ease-snappy origin-[50%_var(--drawer-indent-top,0px)] transition-[translate,scale] duration-360 motion-reduce:transition-none',
          'data-active:translate-y-3.5 data-active:scale-[0.92] data-active:[clip-path:inset(var(--drawer-indent-top)_0_var(--drawer-indent-bottom)_0_round_var(--radius-2xl))]',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

const DrawerHeader = ({ className, ...props }: DrawerHeaderProps) => {
  const { variant } = useDrawerContext();

  return (
    <div
      data-slot="drawer-header"
      className={cn('mb-4', variant === 'plain' && 'pe-10', className)}
      {...props}
    />
  );
};

const DrawerTitle = ({ className, children, ...props }: DrawerTitleProps) => {
  const { id, setHasTitle } = useDrawerContext();

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      data-slot="drawer-title"
      id={`${id}-title`}
      className={cn('text-lg leading-tight font-semibold tracking-tight', className)}
      {...props}
    >
      {children}
    </h2>
  );
};

const DrawerDescription = ({ className, ...props }: DrawerDescriptionProps) => {
  const { id, setHasDescription } = useDrawerContext();

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      data-slot="drawer-description"
      id={`${id}-description`}
      className={cn('text-muted-foreground mt-1 text-sm', className)}
      {...props}
    />
  );
};

DrawerRoot.displayName = 'Drawer';

const Drawer = Object.assign(DrawerRoot, {
  Trigger: DrawerTrigger,
  Content: DrawerContent,
  Header: DrawerHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Footer: DrawerFooter,
  Close: DrawerClose,
  Indent: DrawerIndent,
});

export { Drawer };
export type {
  DrawerCloseProps,
  DrawerContentProps,
  DrawerDescriptionProps,
  DrawerFooterProps,
  DrawerHeaderProps,
  DrawerProps,
  DrawerTitleProps,
  DrawerVariant,
};
