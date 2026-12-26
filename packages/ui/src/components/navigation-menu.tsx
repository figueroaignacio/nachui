'use client';

import {
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { floatingOrigin, floatingVariants, reveal } from '../lib/motion';
import { useLayer } from '../lib/overlay';
import { chain, mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function ChevronDownIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M7 10l5 5 5-5" />
    </svg>
  );
}

const MENU_STYLE = { willChange: 'opacity, transform, filter' } as const;

const VIEWPORT_PADDING = 8;

const SHOULDER = 10;

type TraceEdge = 'shoulder' | 'edge' | 'over';

interface PanelPlace {
  shift: number;
  left: TraceEdge;
  right: TraceEdge;
  over: number;
}

const AT_REST: PanelPlace = { shift: 0, left: 'edge', right: 'shoulder', over: 0 };

const roomFor = (space: number): TraceEdge =>
  space >= SHOULDER ? 'shoulder' : space >= -1 ? 'edge' : 'over';

function usePanelPlace(ref: React.RefObject<HTMLElement | null>, open: boolean) {
  const [place, setPlace] = React.useState(AT_REST);

  React.useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const { transform, translate } = el.style;
      el.style.transform = 'none';
      el.style.translate = '';
      const rect = el.getBoundingClientRect();
      el.style.transform = transform;
      el.style.translate = translate;
      const viewport = document.documentElement.clientWidth || window.innerWidth;
      if (!rect.width || !viewport) return;
      let next = 0;
      if (rect.right > viewport - VIEWPORT_PADDING) next = viewport - VIEWPORT_PADDING - rect.right;
      if (rect.left + next < VIEWPORT_PADDING) next = VIEWPORT_PADDING - rect.left;
      const shift = Math.round(next);
      const nav = el.closest('nav')?.getBoundingClientRect() ?? rect;
      const left = roomFor(rect.left + shift - nav.left);
      const right = roomFor(nav.right - rect.right - shift);
      const over = Math.round(
        Math.max(nav.left - rect.left - shift, rect.right + shift - nav.right, 0),
      );
      setPlace((current) =>
        current.shift === shift &&
        current.left === left &&
        current.right === right &&
        current.over === over
          ? current
          : { shift, left, right, over },
      );
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [open, ref]);

  return place;
}

const ease = [0.2, 0.9, 0.3, 1] as const;

const draw: Variants = {
  hidden: { height: 0 },
  visible: { height: 'auto', transition: { duration: 0.28, ease } },
  exit: { height: 0, transition: { duration: 0.16, ease } },
};

type NavigationMenuVariant = 'trace' | 'plain';

interface NavigationMenuProps extends React.ComponentProps<'nav'> {
  variant?: NavigationMenuVariant;
}

interface NavigationMenuItemContextValue {
  variant: NavigationMenuVariant;
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

interface NavigationMenuRootContextValue {
  variant: NavigationMenuVariant;
  openItem: string | null;
  setOpenItem: React.Dispatch<React.SetStateAction<string | null>>;
}

const NavigationMenuRootContext = React.createContext<NavigationMenuRootContextValue | null>(null);

const NavigationMenuItemContext = React.createContext<NavigationMenuItemContextValue | null>(null);

const useNavigationMenuItem = () => {
  const context = React.use(NavigationMenuItemContext);
  if (!context) {
    throw new Error('NavigationMenu parts must be used within NavigationMenu.Item');
  }
  return context;
};

const NavigationMenuRoot = ({
  className,
  variant = 'trace',
  ref,
  ...props
}: NavigationMenuProps) => {
  const [openItem, setOpenItem] = React.useState<string | null>(null);
  const contextValue = React.useMemo(
    () => ({ variant, openItem, setOpenItem }),
    [variant, openItem],
  );

  return (
    <NavigationMenuRootContext value={contextValue}>
      <nav
        data-slot="navigation-menu"
        data-variant={variant}
        ref={ref}
        className={cn(
          'flex items-center gap-6',
          variant === 'trace' && 'border-border-interactive relative border-b pb-1.5',
          className,
        )}
        {...props}
      />
    </NavigationMenuRootContext>
  );
};
NavigationMenuRoot.displayName = 'NavigationMenu';

const NavigationMenuItem = ({
  className,
  children,
  onBlur,
  ref,
  ...props
}: React.ComponentProps<'div'>) => {
  const root = React.use(NavigationMenuRootContext);
  const [localOpen, setLocalOpen] = React.useState(false);
  const id = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const variant = root?.variant ?? 'plain';
  const open = root ? root.openItem === id : localOpen;
  const layer = useLayer(open, false, containerRef);
  const setRootItem = root?.setOpenItem;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!setRootItem) {
        setLocalOpen(next);
        return;
      }
      setRootItem((current) => (next ? id : current === id ? null : current));
    },
    [setRootItem, id],
  );

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container || container.contains(e.target as Node)) return;
      if (layer.isInsideUpperLayer(e.target)) return;
      setOpen(false);
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || !layer.isTopmost()) return;
      const active = document.activeElement;
      const focusInside = !!active && !!containerRef.current?.contains(active);
      if (!focusInside && active && active !== document.body) return;
      e.preventDefault();
      setOpen(false);
      if (focusInside) triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, setOpen, layer]);

  const handleBlur = React.useCallback(
    (e: React.FocusEvent<HTMLDivElement>) => {
      onBlur?.(e);
      const next = e.relatedTarget;
      if (!open || !(next instanceof Node)) return;
      if (e.currentTarget.contains(next) || layer.isInsideUpperLayer(next)) return;
      setOpen(false);
    },
    [onBlur, open, setOpen, layer],
  );

  const contextValue = React.useMemo(
    () => ({ variant, open, setOpen, id, triggerRef }),
    [variant, open, setOpen, id],
  );

  const mergedRef = useComposedRef<HTMLDivElement>(containerRef, ref);

  return (
    <NavigationMenuItemContext value={contextValue}>
      <div
        data-slot="navigation-menu-item"
        ref={mergedRef}
        onBlur={handleBlur}
        className={cn(variant === 'plain' && 'relative', className)}
        {...props}
      >
        {children}
      </div>
    </NavigationMenuItemContext>
  );
};

const NavigationMenuTrigger = ({
  className,
  children,
  onClick,
  ref,
  ...props
}: React.ComponentProps<'button'>) => {
  const { open, setOpen, id, triggerRef } = useNavigationMenuItem();

  const mergedRef = useComposedRef<HTMLButtonElement>(triggerRef, ref);

  return (
    <button
      data-slot="navigation-menu-trigger"
      type="button"
      ref={mergedRef}
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring ring-offset-background flex min-h-9 cursor-pointer items-center gap-1 rounded-md px-2 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        open && 'text-foreground',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon
        size={13}
        aria-hidden="true"
        className={cn('transition-transform duration-200', open && 'rotate-180')}
      />
    </button>
  );
};

const LINE = 'border-border-interactive pointer-events-none absolute';

const LEFT: Record<TraceEdge, string> = {
  shoulder: '-start-[10px] w-[11px] rounded-se-[10px] border-t border-e',
  edge: 'start-0 w-px border-s',
  over: 'start-0 w-(--over) rounded-ss-[10px] border-t border-s',
};

const RIGHT: Record<TraceEdge, string> = {
  shoulder: '-end-[10px] w-[11px] rounded-ss-[10px] border-t border-s',
  edge: 'end-0 w-px border-e',
  over: 'end-0 w-(--over) rounded-se-[10px] border-t border-e',
};

function NavigationMenuTrace({ left, right }: Pick<PanelPlace, 'left' | 'right'>) {
  return (
    <span
      data-slot="navigation-menu-trace"
      aria-hidden="true"
      dir="ltr"
      className="contents bg-inherit"
    >
      <span
        className={cn(
          'absolute top-0 h-px bg-inherit',
          left === 'shoulder' ? '-start-[10px]' : 'start-0',
          right === 'shoulder' ? '-end-[10px]' : 'end-0',
        )}
      />
      <span className={cn(LINE, 'inset-x-0 top-[10px] bottom-0 rounded-b-xl border-x border-b')} />
      <span className={cn(LINE, 'top-0 h-[11px]', LEFT[left])} />
      <span className={cn(LINE, 'top-0 h-[11px]', RIGHT[right])} />
    </span>
  );
}

const NavigationMenuContent = ({ className, children, ref, ...props }: HTMLMotionProps<'div'>) => {
  const { variant, open, id } = useNavigationMenuItem();
  const trace = variant === 'trace';
  const shouldReduceMotion = useReducedMotion();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const { shift, left, right, over } = usePanelPlace(contentRef, open);
  const style = React.useMemo(
    () => ({
      ...(trace ? null : MENU_STYLE),
      translate: shift ? `${shift}px` : undefined,
      '--over': `${over}px`,
    }),
    [trace, shift, over],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-slot="navigation-menu-content"
          ref={setContent}
          id={id}
          variants={shouldReduceMotion ? reveal : trace ? draw : floatingVariants.bottom}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={style}
          className={cn(
            'absolute top-full z-500 max-w-[calc(100vw-2rem)]',
            trace
              ? 'bg-background text-foreground w-80 rounded-b-xl'
              : [
                  'bg-popover text-popover-foreground start-0 mt-2 w-72 rounded-md p-1 shadow-md',
                  floatingOrigin.bottom,
                ],
            className,
          )}
          {...props}
        >
          {trace ? (
            <>
              <NavigationMenuTrace left={left} right={right} />
              <div data-slot="navigation-menu-panel" className="h-full overflow-hidden">
                <div className="p-2.5">{children as React.ReactNode}</div>
              </div>
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="bg-popover absolute start-5 -top-[5px] size-2.5 rotate-45 rounded-[1px]"
              />
              {children as React.ReactNode}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface NavigationMenuLinkProps extends React.ComponentProps<'a'> {
  asChild?: boolean;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  badge?: React.ReactNode;
}

const NavigationMenuLink = ({
  asChild,
  icon,
  title,
  description,
  badge,
  className,
  children,
  href,
  onClick,
  ref,
  ...props
}: NavigationMenuLinkProps) => {
  const { variant, setOpen } = useNavigationMenuItem();
  const trace = variant === 'trace';
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setSlot = useComposedRef<HTMLAnchorElement>(ref, slot?.props.ref);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    setOpen(false);
  };

  const rowClassName = cn(
    'group/navlink hover:bg-hover focus-visible:ring-ring flex items-start gap-3 rounded-md px-2.5 py-2.5 transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
    className,
  );

  const content = (
    <>
      {icon && (
        <span
          className={cn(
            'text-muted-foreground group-hover/navlink:text-foreground flex shrink-0 items-center justify-center transition-colors',
            trace ? 'h-5 [&>svg]:size-[18px]' : 'bg-background size-9 rounded-md shadow-sm',
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-foreground text-sm font-medium">{title}</span>
          {badge}
        </span>
        {description && (
          <span
            className={cn(
              'text-muted-foreground mt-0.5 block',
              trace ? 'text-[13px] leading-[18px] text-pretty' : 'truncate text-xs',
            )}
          >
            {description}
          </span>
        )}
      </span>
    </>
  );

  if (slot) {
    return React.cloneElement(
      slot,
      {
        ...mergeSlotProps({ ...props, className: rowClassName, onClick: handleClick }, slot.props),
        ref: setSlot,
      },
      content,
    );
  }

  return (
    <a
      data-slot="navigation-menu-link"
      ref={ref}
      href={href}
      className={rowClassName}
      onClick={handleClick}
      {...props}
    >
      {content}
    </a>
  );
};

const NavigationMenu = Object.assign(NavigationMenuRoot, {
  Item: NavigationMenuItem,
  Trigger: NavigationMenuTrigger,
  Content: NavigationMenuContent,
  Link: NavigationMenuLink,
});

export { NavigationMenu };
export type { NavigationMenuLinkProps, NavigationMenuProps, NavigationMenuVariant };
