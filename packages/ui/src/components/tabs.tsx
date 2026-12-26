'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { animate, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { scrollFadeStyle, useScrollEdges } from '../lib/scroll-hint';
import { springs, still } from '../lib/motion';
import { useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

const tabsListVariants = cva(
  'inline-flex max-w-full rounded-md p-0.5 text-muted-foreground w-full sm:w-auto overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
  {
    variants: {
      variant: {
        segmented: 'bg-well inset-shadow-sm',
        outline: 'bg-card shadow-sm',
        underline: 'bg-transparent border-b border-border rounded-none p-0 justify-start w-full',
        ghost: 'bg-transparent p-0 gap-1',
        unstyled: '',
      },
      size: {
        default: 'h-9',
        sm: 'h-8',
        lg: 'h-11',
      },
    },
  },
);

const tabsTriggerVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap px-3 py-1.5 text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 z-10 cursor-pointer',
  {
    variants: {
      variant: {
        segmented: 'text-muted-foreground data-[state=active]:text-foreground',
        outline: 'text-muted-foreground data-[state=active]:text-foreground',
        underline:
          'text-muted-foreground hover:text-foreground data-[state=active]:text-foreground rounded-none bg-transparent px-4 pb-3 pt-2',
        ghost:
          'text-muted-foreground hover:text-foreground data-[state=active]:text-foreground hover:bg-hover rounded-md',
      },
      size: {
        default: 'text-sm',
        sm: 'text-xs',
        lg: 'text-base px-5',
      },
    },
    defaultVariants: {
      variant: 'segmented',
      size: 'default',
    },
  },
);

const folderVariants = cva(
  'text-card-foreground @container/tabs w-full [--folder-edge:color-mix(in_oklab,var(--foreground)_13%,var(--folder-rest))] [--folder-rest:var(--secondary)] [--folder-sheet:var(--card)] dark:[--folder-rest:var(--surface-muted)]',
  {
    variants: {
      size: {
        default: '[--folder-h:2.75rem]',
        sm: '[--folder-h:2.5rem] pointer-coarse:[--folder-h:2.75rem]',
        lg: '[--folder-h:3.25rem]',
      },
    },
  },
);

const folderLayoutClassName = {
  horizontal: 'flex flex-col',
  vertical: cn(
    'flex flex-col pb-1.5 [&>*:not([role=tablist])]:order-1',
    '@xl/tabs:grid @xl/tabs:grid-cols-[auto_minmax(0,1fr)] @xl/tabs:pb-0 @xl/tabs:[&>*:not([role=tablist])]:col-start-2',
  ),
};

const folderListClassName = {
  horizontal:
    'relative z-1 -mb-[3px] flex w-full overflow-x-auto overflow-y-hidden overscroll-x-contain pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
  vertical: cn(
    'contents [&>[data-state=active]~*]:order-2',
    '@xl/tabs:relative @xl/tabs:z-1 @xl/tabs:-me-[3px] @xl/tabs:flex @xl/tabs:w-56 @xl/tabs:flex-col @xl/tabs:py-5 @xl/tabs:[&>[data-state=active]~*]:order-none',
  ),
};

const folderTriggerVariants = cva(
  [
    'group/folder flex shrink-0 cursor-pointer flex-col justify-start text-start font-medium outline-none [-webkit-tap-highlight-color:transparent]',
    'text-muted-foreground hover:text-foreground data-[state=active]:text-foreground disabled:pointer-events-none',
    '[--folder-fill:var(--folder-rest)] data-[state=active]:[--folder-fill:var(--folder-sheet)]',
  ],
  {
    variants: {
      orientation: {
        horizontal:
          'sticky start-(--folder-start,1.25rem) end-(--folder-end,1.25rem) z-(--folder-z) -ms-2 first:ms-5 last:me-5 [clip-path:inset(-4px_-12px_4px_-12px)] data-[state=active]:[clip-path:inset(-4px_-12px_0_-12px)]',
        vertical: cn(
          'relative w-full scroll-my-4',
          '@max-xl/tabs:h-(--folder-h)',
          '@xl/tabs:-mt-1 @xl/tabs:data-[state=active]:z-1',
          '@xl/tabs:[clip-path:inset(-12px_4px_-12px_-6px)] @xl/tabs:data-[state=active]:[clip-path:inset(-12px_0_-12px_-6px)]',
          '@xl/tabs:rtl:[clip-path:inset(-12px_-6px_-12px_4px)] @xl/tabs:rtl:data-[state=active]:[clip-path:inset(-12px_-6px_-12px_0)]',
        ),
      },
    },
  },
);

const folderBodyClassName = cn(
  'absolute inset-x-0 top-[calc(var(--folder-h)-0.5rem)] h-[calc(var(--folder-h)+0.75rem)] rounded-se-lg bg-(--folder-fill) ring-1 ring-(--folder-edge) [clip-path:inset(-2px_-2px_2px_-2px)]',
  'group-last/folder:group-data-[state=inactive]/folder:h-3.5 group-last/folder:group-data-[state=inactive]/folder:rounded-b-lg group-last/folder:group-data-[state=inactive]/folder:[clip-path:none]',
  '@xl/tabs:hidden',
);

const folderTabVariants = cva(
  [
    'relative flex items-center bg-(--folder-fill) ring-1 ring-(--folder-edge)',
    'before:ring-ring before:pointer-events-none before:absolute before:rounded-sm group-focus-visible/folder:before:ring-2',
  ],
  {
    variants: {
      orientation: {
        horizontal: cn(
          'ease-snappy rounded-t-md px-4.5 pb-[3px] transition-transform duration-360 motion-reduce:transition-none pointer-coarse:min-h-[47px]',
          'translate-y-[5px] group-hover/folder:translate-y-[2px] group-data-[state=active]/folder:translate-y-0',
          'before:inset-x-1 before:top-1 before:bottom-2',
          'after:absolute after:inset-x-0 after:top-full after:h-1 after:bg-(--folder-fill)',
        ),
        vertical: cn(
          'px-4 before:inset-1 @xl/tabs:before:end-3',
          '@max-xl/tabs:h-[calc(var(--folder-h)-0.375rem)] @max-xl/tabs:w-fit @max-xl/tabs:max-w-[82%] @max-xl/tabs:rounded-t-md @max-xl/tabs:pb-0.5',
          '@max-xl/tabs:[clip-path:inset(-2px_-10px_1px_-2px)] @max-xl/tabs:rtl:[clip-path:inset(-2px_-2px_1px_-10px)]',
          '@xl/tabs:-me-1 @xl/tabs:rounded-s-md @xl/tabs:py-2 @xl/tabs:pe-6 @xl/tabs:pointer-coarse:min-h-11',
          '@xl/tabs:ease-snappy @xl/tabs:transition-transform @xl/tabs:duration-360 @xl/tabs:motion-reduce:transition-none',
          '@xl/tabs:translate-x-1.5 @xl/tabs:group-hover/folder:translate-x-[3px] @xl/tabs:group-data-[state=active]/folder:translate-x-0',
          '@xl/tabs:rtl:-translate-x-1.5 @xl/tabs:rtl:group-hover/folder:-translate-x-[3px] @xl/tabs:rtl:group-data-[state=active]/folder:translate-x-0',
        ),
      },
      size: { default: 'text-sm', sm: 'text-xs', lg: 'text-base' },
    },
    compoundVariants: [
      { orientation: 'horizontal', size: 'default', className: 'min-h-[43px]' },
      { orientation: 'horizontal', size: 'sm', className: 'min-h-[35px]' },
      { orientation: 'horizontal', size: 'lg', className: 'min-h-[51px]' },
      { orientation: 'vertical', size: 'default', className: '@xl/tabs:min-h-10' },
      { orientation: 'vertical', size: 'sm', className: '@xl/tabs:min-h-8' },
      { orientation: 'vertical', size: 'lg', className: '@xl/tabs:min-h-12' },
    ],
  },
);

const folderCornerClassName =
  'pointer-events-none absolute [--folder-curve:transparent_6.75px,var(--folder-edge)_7.25px_7.75px,var(--folder-fill)_8.25px] rtl:-scale-x-100';

const FOLDER_CORNERS = {
  horizontal: [
    'end-full bottom-0 h-[11px] w-2 bg-[radial-gradient(circle_at_0_0,var(--folder-curve))]',
    'start-full bottom-0 h-[11px] w-2 bg-[radial-gradient(circle_at_100%_0,var(--folder-curve))]',
  ],
  vertical: [
    'end-0 bottom-full h-2 w-[11px] bg-[radial-gradient(circle_at_0_0,var(--folder-curve))] @max-xl/tabs:hidden',
    'end-0 top-full h-2 w-[11px] bg-[radial-gradient(circle_at_0_100%,var(--folder-curve))] @max-xl/tabs:hidden',
  ],
};

const folderContentClassName = {
  horizontal:
    'focus-visible:outline-ring relative min-w-0 rounded-lg bg-(--folder-sheet) p-5 ring-1 ring-(--folder-edge) focus-visible:outline-2 focus-visible:-outline-offset-4',
  vertical: cn(
    'focus-visible:outline-ring relative min-w-0 bg-(--folder-sheet) p-5 focus-visible:outline-2 focus-visible:-outline-offset-4',
    '@max-xl/tabs:-mx-px @max-xl/tabs:border-x @max-xl/tabs:border-(--folder-edge)',
    '@max-xl/tabs:after:absolute @max-xl/tabs:after:-inset-x-px @max-xl/tabs:after:top-[calc(100%-2px)] @max-xl/tabs:after:h-[calc(var(--folder-h)-0.125rem)] @max-xl/tabs:after:bg-(--folder-sheet) @max-xl/tabs:after:border-x @max-xl/tabs:after:border-(--folder-edge)',
    '@max-xl/tabs:group-has-[>[role=tablist]>[data-state=active]:last-child]/folders:rounded-b-lg @max-xl/tabs:group-has-[>[role=tablist]>[data-state=active]:last-child]/folders:border-b @max-xl/tabs:group-has-[>[role=tablist]>[data-state=active]:last-child]/folders:after:hidden',
    '@xl/tabs:rounded-lg @xl/tabs:ring-1 @xl/tabs:ring-(--folder-edge)',
  ),
};

const PILE_EDGE = 20;
const PILE_STEP = 9;
const PILE_DEPTH = 3;
const FOLDER_OVERLAP = 8;
const DRAWER_TRAVEL = 10;

function pileFolders(triggers: HTMLElement[], activeIndex: number) {
  triggers.forEach((trigger, index) => {
    const before = Math.min(index, PILE_DEPTH) * PILE_STEP + PILE_EDGE;
    const after = Math.min(triggers.length - 1 - index, PILE_DEPTH) * PILE_STEP + PILE_EDGE;
    trigger.style.setProperty('--folder-start', `${before}px`);
    trigger.style.setProperty('--folder-end', `${after}px`);
    trigger.style.setProperty(
      '--folder-z',
      String(triggers.length - Math.abs(index - Math.max(activeIndex, 0))),
    );
  });
}

function slideFolders(triggers: HTMLElement[], from: number, to: number) {
  const travel = to > from ? DRAWER_TRAVEL : -DRAWER_TRAVEL;
  triggers.slice(Math.min(from, to) + 1, Math.max(from, to) + 1).forEach((trigger) => {
    animate(trigger, { y: [travel, 0] }, springs.smooth);
  });
}

function centerFolder(
  list: HTMLElement,
  triggers: HTMLElement[],
  activeIndex: number,
  smooth: boolean,
) {
  const active = triggers[activeIndex];
  if (!active || list.scrollWidth <= list.clientWidth) return;
  const offset = triggers
    .slice(0, activeIndex)
    .reduce((total, trigger) => total + trigger.offsetWidth - FOLDER_OVERLAP, PILE_EDGE);
  const distance = Math.max(0, offset - (list.clientWidth - active.offsetWidth) / 2);
  const isRtl = getComputedStyle(list).direction === 'rtl';
  list.scrollTo({ left: isRtl ? -distance : distance, behavior: smooth ? 'smooth' : 'instant' });
}

type TabsOrientation = 'horizontal' | 'vertical';

type TabsVariant = 'folder' | 'segmented' | 'outline' | 'underline' | 'ghost';

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (value: string) => void;
  variant: TabsVariant;
  size: NonNullable<TabsProps['size']>;
  layoutId: string;
  mountedPanels: ReadonlySet<string>;
  registerPanel: (value: string) => () => void;
  orientation: TabsOrientation;
  pickedRef: React.RefObject<boolean>;
}

interface TabsListContextValue {
  orientation: TabsOrientation;
  fallbackTab: string | null;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);
const TabsListContext = React.createContext<TabsListContextValue>({
  orientation: 'horizontal',
  fallbackTab: null,
});

function useTabsContext() {
  const context = React.use(TabsContext);
  if (!context) throw new Error('Tabs parts must be used within Tabs');
  return context;
}

function toDomId(value: string) {
  return value.replace(
    /[^A-Za-z0-9-]/g,
    (char) => `_${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

function getTriggers(list: Element) {
  return Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]')).filter(
    (trigger) => trigger.closest('[role="tablist"]') === list,
  );
}

interface TabsProps extends React.ComponentProps<'div'> {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant | 'default';
  size?: 'default' | 'sm' | 'lg';
  orientation?: TabsOrientation;
}

const TabsRoot = ({
  className,
  defaultValue,
  value: controlledValue,
  onValueChange,
  variant: variantProp = 'folder',
  size = 'default',
  orientation: orientationProp,
  children,
  ref,
  ...props
}: TabsProps) => {
  const variant = variantProp === 'default' ? 'folder' : variantProp;
  const orientation = orientationProp ?? (variant === 'folder' ? 'vertical' : 'horizontal');
  const [activeTab, setActiveTab] = useControllableState({
    value: controlledValue,
    defaultValue: defaultValue || '',
    onChange: onValueChange,
  });
  const layoutId = React.useId();
  const pickedRef = React.useRef(false);
  const [mountedPanels, setMountedPanels] = React.useState<ReadonlySet<string>>(() => new Set());

  const registerPanel = React.useCallback((value: string) => {
    setMountedPanels((previous) => (previous.has(value) ? previous : new Set(previous).add(value)));
    return () => {
      setMountedPanels((previous) => {
        if (!previous.has(value)) return previous;
        const next = new Set(previous);
        next.delete(value);
        return next;
      });
    };
  }, []);

  const contextValue = React.useMemo(
    () => ({
      activeTab,
      setActiveTab,
      variant,
      size,
      orientation,
      layoutId,
      mountedPanels,
      registerPanel,
      pickedRef,
    }),
    [activeTab, setActiveTab, variant, size, orientation, layoutId, mountedPanels, registerPanel],
  );

  return (
    <TabsContext value={contextValue}>
      <div
        data-slot="tabs"
        ref={ref}
        data-variant={variant}
        className={cn(variant === 'folder' ? folderVariants({ size }) : 'w-full', className)}
        {...props}
      >
        {variant === 'folder' ? (
          <div
            data-slot="tabs-folders"
            className={cn('group/folders', folderLayoutClassName[orientation])}
          >
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    </TabsContext>
  );
};
TabsRoot.displayName = 'Tabs';

interface TabsListProps
  extends
    Omit<React.ComponentProps<'div'>, 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'>,
    Omit<VariantProps<typeof tabsListVariants>, 'variant'> {
  variant?: VariantProps<typeof tabsListVariants>['variant'] | 'default';
  orientation?: TabsOrientation;
}

const TabsList = ({
  className,
  variant,
  size,
  orientation: orientationProp,
  children,
  ref,
  ...props
}: TabsListProps) => {
  const {
    activeTab,
    variant: contextVariant,
    size: contextSize,
    orientation: contextOrientation,
  } = useTabsContext();
  const isFolder = contextVariant === 'folder';
  const orientation = isFolder ? contextOrientation : (orientationProp ?? contextOrientation);
  const isPile = isFolder && orientation === 'horizontal';
  const shouldReduceMotion = useReducedMotion();
  const centeredRef = React.useRef(false);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const [fallbackTab, setFallbackTab] = React.useState<string | null>(null);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const enabled = getTriggers(list).filter((trigger) => !trigger.disabled);
    const hasActive = enabled.some((trigger) => trigger.getAttribute('aria-selected') === 'true');
    setFallbackTab(hasActive ? null : (enabled[0]?.dataset.value ?? null));
  }, [activeTab, children]);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !isPile) return;
    const triggers = getTriggers(list);
    pileFolders(
      triggers,
      triggers.findIndex((trigger) => trigger.dataset.value === activeTab),
    );
  }, [activeTab, children, isPile]);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !isPile) return;
    const triggers = getTriggers(list);
    const activeIndex = triggers.findIndex((trigger) => trigger.dataset.value === activeTab);
    centerFolder(list, triggers, activeIndex, centeredRef.current && !shouldReduceMotion);
    centeredRef.current = true;
  }, [activeTab, isPile, shouldReduceMotion]);

  const previousTabRef = React.useRef(activeTab);
  React.useLayoutEffect(() => {
    const previousTab = previousTabRef.current;
    previousTabRef.current = activeTab;
    const list = listRef.current;
    if (!list || !isFolder || isPile || shouldReduceMotion || previousTab === activeTab) return;
    if (getComputedStyle(list).display !== 'contents') return;
    const triggers = getTriggers(list);
    const from = triggers.findIndex((trigger) => trigger.dataset.value === previousTab);
    const to = triggers.findIndex((trigger) => trigger.dataset.value === activeTab);
    if (from !== -1 && to !== -1) slideFolders(triggers, from, to);
  }, [activeTab, isFolder, isPile, shouldReduceMotion]);

  const fadeAxis = orientation === 'vertical' ? 'y' : 'x';
  const scrollEdges = useScrollEdges<HTMLDivElement>(fadeAxis);
  const trackEdges = scrollEdges.track;
  const setList = useComposedRef<HTMLDivElement>(listRef, trackEdges);
  const mergedRef = useComposedRef<HTMLDivElement>(setList, ref);

  const listContext = React.useMemo(
    () => ({ orientation, fallbackTab }),
    [orientation, fallbackTab],
  );

  return (
    <TabsListContext value={listContext}>
      <motion.div
        data-slot="tabs-list"
        ref={mergedRef}
        role="tablist"
        aria-orientation={orientation}
        layoutScroll
        className={cn(
          isFolder
            ? folderListClassName[orientation]
            : tabsListVariants({
                variant: !variant || variant === 'default' ? contextVariant : variant,
                size: size || contextSize,
              }),
          !isFolder && orientation === 'vertical' && 'h-auto flex-col self-start',
          className,
        )}
        {...props}
        style={
          isFolder
            ? props.style
            : {
                ...scrollFadeStyle(fadeAxis, scrollEdges.edges, scrollEdges.dir, '1.5rem'),
                ...props.style,
              }
        }
      >
        {isPile ? (
          <div role="presentation" data-slot="tabs-row" className="flex w-max min-w-full shrink-0">
            {children}
          </div>
        ) : (
          children
        )}
      </motion.div>
    </TabsListContext>
  );
};

interface TabsTriggerProps
  extends
    React.ComponentProps<'button'>,
    Omit<VariantProps<typeof tabsTriggerVariants>, 'variant'> {
  variant?: VariantProps<typeof tabsTriggerVariants>['variant'] | 'default';
  value: string;
  children: React.ReactNode;
}

const TabsTrigger = ({
  className,
  value,
  children,
  variant,
  size,
  onClick,
  onKeyDown,
  ref,
  ...props
}: TabsTriggerProps) => {
  const {
    activeTab,
    setActiveTab,
    variant: contextVariant,
    size: contextSize,
    layoutId,
    mountedPanels,
    pickedRef,
  } = useTabsContext();
  const { orientation, fallbackTab } = React.use(TabsListContext);
  const isActive = activeTab === value;
  const isFolder = contextVariant === 'folder';
  const isDrawer = isFolder && orientation === 'vertical';
  const finalSize = size || contextSize;
  const shouldReduceMotion = useReducedMotion();
  const domValue = toDomId(value);
  const hasPanel = mountedPanels.has(value);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const mergedRef = useComposedRef<HTMLButtonElement>(triggerRef, ref);

  React.useLayoutEffect(() => {
    if (!isActive || !pickedRef.current) return;
    pickedRef.current = false;
    if (isDrawer) triggerRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isActive, isDrawer, pickedRef]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    pickedRef.current = !isActive;
    setActiveTab(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const current = e.currentTarget;
    const list = current.closest('[role="tablist"]');
    if (!list) return;

    const triggers = getTriggers(list).filter((trigger) => !trigger.disabled);
    const currentIndex = triggers.indexOf(current);
    if (currentIndex === -1) return;

    const isRtl = orientation === 'horizontal' && getComputedStyle(list).direction === 'rtl';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : isRtl ? 'ArrowLeft' : 'ArrowRight';
    const previousKey = orientation === 'vertical' ? 'ArrowUp' : isRtl ? 'ArrowRight' : 'ArrowLeft';

    let newIndex: number;
    if (e.key === nextKey) {
      newIndex = (currentIndex + 1) % triggers.length;
    } else if (e.key === previousKey) {
      newIndex = (currentIndex - 1 + triggers.length) % triggers.length;
    } else if (e.key === 'Home') {
      newIndex = 0;
    } else if (e.key === 'End') {
      newIndex = triggers.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    if (newIndex !== currentIndex) {
      triggers[newIndex]?.focus();
      triggers[newIndex]?.click();
    }
  };

  const triggerProps = {
    ref: mergedRef,
    type: 'button' as const,
    role: 'tab',
    id: `${layoutId}-trigger-${domValue}`,
    'aria-selected': isActive,
    'aria-controls': hasPanel ? `${layoutId}-content-${domValue}` : undefined,
    tabIndex: isActive || fallbackTab === value ? 0 : -1,
    'data-state': isActive ? 'active' : 'inactive',
    'data-value': value,
  };

  if (isFolder) {
    return (
      <button
        data-slot="tabs-trigger"
        {...triggerProps}
        className={cn(folderTriggerVariants({ orientation }), className)}
        {...props}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {isDrawer && <span aria-hidden className={folderBodyClassName} />}
        <span className={folderTabVariants({ orientation, size: finalSize })}>
          <span
            className={cn(
              'min-w-0 group-disabled/folder:opacity-50',
              isDrawer
                ? '@max-xl/tabs:truncate @xl/tabs:line-clamp-2'
                : 'max-w-[min(14rem,44cqi)] truncate',
            )}
          >
            {children}
          </span>
          {isDrawer && (
            <span
              aria-hidden
              className={cn(
                folderCornerClassName,
                'start-full bottom-0 h-2.5 w-2 bg-[radial-gradient(circle_at_100%_0,var(--folder-curve))] @xl/tabs:hidden',
              )}
            />
          )}
        </span>
        {isActive &&
          FOLDER_CORNERS[orientation].map((corner) => (
            <span key={corner} aria-hidden className={cn(folderCornerClassName, corner)} />
          ))}
      </button>
    );
  }

  const finalVariant = !variant || variant === 'default' ? contextVariant : variant;

  return (
    <button
      data-slot="tabs-trigger"
      {...triggerProps}
      className={cn(tabsTriggerVariants({ variant: finalVariant, size: finalSize }), className)}
      {...props}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <span className="inherit relative z-20">{children}</span>
      {isActive && (
        <motion.div
          layoutId={`${layoutId}-indicator`}
          className={cn(
            'absolute inset-0 z-10',
            finalVariant === 'underline'
              ? 'bg-foreground top-auto bottom-0 h-[1.5px]'
              : 'bg-background dark:bg-input shadow-sm',
            finalVariant === 'ghost' ? 'rounded-md' : 'rounded-[calc(var(--radius-md)-3px)]',
          )}
          transition={shouldReduceMotion ? still : springs.smooth}
        />
      )}
    </button>
  );
};

interface TabsContentProps extends React.ComponentProps<'div'> {
  value: string;
  forceMount?: boolean;
}

const TabsContent = ({
  className,
  value,
  forceMount = false,
  children,
  ref,
  ...props
}: TabsContentProps) => {
  const { activeTab, layoutId, registerPanel, variant, orientation } = useTabsContext();
  const isActive = activeTab === value;
  const domValue = toDomId(value);

  const isRendered = isActive || forceMount;

  React.useLayoutEffect(() => {
    if (!isRendered) return;
    return registerPanel(value);
  }, [isRendered, registerPanel, value]);

  if (!isActive && !forceMount) return null;

  return (
    <div
      data-slot="tabs-content"
      ref={ref}
      role="tabpanel"
      id={`${layoutId}-content-${domValue}`}
      aria-labelledby={`${layoutId}-trigger-${domValue}`}
      tabIndex={0}
      hidden={!isActive}
      data-state={isActive ? 'active' : 'inactive'}
      className={cn(
        variant === 'folder'
          ? folderContentClassName[orientation]
          : 'ring-offset-background focus-visible:ring-ring mt-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const Tabs = Object.assign(TabsRoot, {
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
});

export { Tabs };
export type { TabsContentProps, TabsListProps, TabsProps, TabsTriggerProps };
