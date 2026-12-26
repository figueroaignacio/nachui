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
import { useTypeahead } from '../lib/collection';
import { FloatingPortal, useFloating } from '../lib/floating';
import {
  focusMenuEdge,
  MENU_CONTENT,
  MENU_LABEL,
  MENU_SEPARATOR,
  MENU_STYLE,
  type MenuEdge,
  menuItemClass,
  menuItemHandlers,
  menuOrigin,
  moveMenuFocus,
} from '../lib/menu';
import { flip, floatingVariants, reveal, springs, tap } from '../lib/motion';
import { useClickOutside, useLayer } from '../lib/overlay';
import { chain, mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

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

function CheckIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M5 12.5l4.5 4.5 9.5-9.5" />
    </svg>
  );
}

function DotIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="1" />
    </svg>
  );
}

type DropdownMenuVariant = 'joined' | 'plain';

type SeamSide = 'top' | 'bottom';

interface DropdownContextValue {
  variant: DropdownMenuVariant;
  seam: SeamSide;
  setSeam: (side: SeamSide) => void;
  isOpen: boolean;
  toggleMenu: () => void;
  closeMenu: (options?: { restoreFocus?: boolean }) => void;
  openMenu: (focus?: MenuEdge) => void;
  initialFocusRef: React.RefObject<MenuEdge>;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  triggerId: string;
  contentId: string;
}

interface DropdownMenuProps extends React.ComponentProps<'div'> {
  variant?: DropdownMenuVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface DropdownMenuTriggerProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'id'> {
  children?: React.ReactNode;
  asChild?: boolean;
}

interface DropdownMenuContentProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'id'> {
  children?: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
}

type DropdownMenuItemRole = 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';

interface DropdownMenuItemProps extends Omit<React.ComponentProps<'div'>, 'onSelect' | 'role'> {
  disabled?: boolean;
  onSelect?: () => void;
  variant?: 'default' | 'destructive';
  asChild?: boolean;
  role?: DropdownMenuItemRole;
  checked?: boolean;
  closeOnSelect?: boolean;
}

interface DropdownMenuCheckableItemProps extends Omit<
  DropdownMenuItemProps,
  'role' | 'checked' | 'asChild'
> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

type DropdownMenuLabelProps = React.ComponentProps<'div'>;
type DropdownMenuSeparatorProps = React.ComponentProps<'div'>;

const ICON_STYLE = { willChange: 'transform' } as const;

const SHOULDER = 14;
const BLEED = 40;

const EDGE =
  '[--menu-edge:color-mix(in_oklab,var(--foreground)_18%,var(--popover))] [filter:drop-shadow(0_0_0.6px_var(--menu-edge))_drop-shadow(0_0_0.6px_var(--menu-edge))_drop-shadow(0_2px_3px_rgb(0_0_0/0.08))]';

const JOINED_TRIGGER = cn(
  'data-joined:bg-popover! data-joined:bg-none! data-joined:text-popover-foreground! data-joined:translate-none data-joined:shadow-none data-joined:transition-none',
  'data-[joined=bottom]:rounded-b-none data-[joined=top]:rounded-t-none',
  'data-joined:[--menu-edge:color-mix(in_oklab,var(--foreground)_18%,var(--popover))] data-joined:[filter:drop-shadow(0_0_0.6px_var(--menu-edge))_drop-shadow(0_0_0.6px_var(--menu-edge))]',
);

const open = `inset(-${BLEED}px)`;

const grow = (folded: string): Variants => ({
  hidden: { opacity: 1, clipPath: folded },
  visible: { opacity: 1, clipPath: open, transition: { duration: 0.24, ease: [0.2, 0.9, 0.3, 1] } },
  exit: { opacity: 0, clipPath: open, transition: { duration: 0.1 } },
});

const growVariants: Record<SeamSide, Variants> = {
  bottom: grow(`inset(-${BLEED}px -${BLEED}px 260px -${BLEED}px)`),
  top: grow(`inset(260px -${BLEED}px -${BLEED}px -${BLEED}px)`),
};

function joinShape(side: SeamSide, neck: number, anchorWidth: number, width: number) {
  const before = Math.min(SHOULDER, Math.max(0, neck) / 2);
  const after = Math.min(SHOULDER, Math.max(0, width - neck - anchorWidth) / 2);
  const end = neck + anchorWidth;
  const seam = side === 'bottom' ? '0px' : '100%';
  const away = side === 'bottom' ? `-${BLEED}px` : `calc(100% + ${BLEED}px)`;
  const far = side === 'bottom' ? `calc(100% + ${BLEED}px)` : `-${BLEED}px`;
  const right = `calc(100% + ${BLEED}px)`;
  const near = side === 'bottom' ? 'Top' : 'Bottom';
  const centre = side === 'bottom' ? '0%' : '100%';
  const curve = (size: number, left: number, x: string): React.CSSProperties => ({
    width: size,
    height: size,
    left,
    [side === 'bottom' ? 'bottom' : 'top']: 'calc(100% - 1px)',
    background: `radial-gradient(circle at ${x} ${centre}, transparent ${size - 0.5}px, var(--popover) ${size}px)`,
  });

  return {
    clip: {
      clipPath: `polygon(-${BLEED}px ${away}, ${neck}px ${away}, ${neck}px ${seam}, ${end}px ${seam}, ${end}px ${away}, ${right} ${away}, ${right} ${far}, -${BLEED}px ${far})`,
    } as React.CSSProperties,
    corners: {
      [`border${near}LeftRadius`]: before,
      [`border${near}RightRadius`]: after,
    } as React.CSSProperties,
    shoulders: [
      { key: 'before', size: before, style: curve(before, neck - before, '0%') },
      { key: 'after', size: after, style: curve(after, end, '100%') },
    ].filter((shoulder) => shoulder.size > 1),
  };
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null);

const useDropdownContext = (): DropdownContextValue => {
  const context = React.use(DropdownContext);
  if (!context) throw new Error('DropdownMenu parts must be used within DropdownMenu');
  return context;
};

const DropdownMenuRoot = ({
  variant = 'joined',
  children,
  className,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  ...props
}: DropdownMenuProps) => {
  const [isOpen, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const initialFocusRef = React.useRef<MenuEdge>('first');
  const [seam, setSeam] = React.useState<SeamSide>('bottom');

  const openMenu = React.useCallback(
    (focus: MenuEdge = 'first') => {
      initialFocusRef.current = focus;
      if (isOpen) focusMenuEdge(contentRef.current, focus);
      else setOpen(true);
    },
    [isOpen, setOpen],
  );

  const closeMenu = React.useCallback(
    (options?: { restoreFocus?: boolean }) => {
      setOpen(false);
      if (options?.restoreFocus !== false) {
        triggerRef.current?.focus();
      }
    },
    [setOpen],
  );

  const toggleMenu = React.useCallback(() => {
    initialFocusRef.current = 'first';
    setOpen(!isOpen);
  }, [setOpen, isOpen]);

  const id = React.useId();
  const triggerId = `dropdown-trigger-${id}`;
  const contentId = `dropdown-content-${id}`;

  const contextValue = React.useMemo(
    () => ({
      variant,
      seam,
      setSeam,
      isOpen,
      openMenu,
      closeMenu,
      toggleMenu,
      initialFocusRef,
      triggerRef,
      contentRef,
      triggerId,
      contentId,
    }),
    [variant, seam, isOpen, openMenu, closeMenu, toggleMenu, triggerId, contentId],
  );

  return (
    <DropdownContext value={contextValue}>
      <div
        data-slot="dropdown-menu"
        data-variant={variant}
        className={cn('relative inline-block text-start', className)}
        {...props}
      >
        {children}
      </div>
    </DropdownContext>
  );
};

const DropdownMenuTrigger = ({
  children,
  onClick,
  onKeyDown,
  className,
  asChild = false,
  ref,
  ...props
}: DropdownMenuTriggerProps) => {
  const { variant, seam, isOpen, toggleMenu, openMenu, triggerRef, triggerId, contentId } =
    useDropdownContext();
  const joined = variant === 'joined';
  const shouldReduceMotion = useReducedMotion();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setTrigger = useComposedRef<HTMLButtonElement>(triggerRef, ref);
  const setSlot = useComposedRef<HTMLButtonElement>(setTrigger, slot?.props.ref);

  const handlers = {
    onClick: chain(onClick, toggleMenu),
    onKeyDown: chain(onKeyDown, (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const edge = event.key === 'ArrowUp' ? 'last' : 'first';
      openMenu(edge);
    }),
  };

  const a11y = {
    'aria-expanded': isOpen,
    'aria-haspopup': 'menu' as const,
    'aria-controls': isOpen ? contentId : undefined,
    'data-joined': joined && isOpen ? seam : undefined,
    id: triggerId,
  };

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps(
        { ...props, ...handlers, className: cn(joined && JOINED_TRIGGER, className) },
        slot.props,
      ),
      ...a11y,
      ref: setSlot,
    });
  }

  return (
    <motion.button
      data-slot="dropdown-menu-trigger"
      ref={setTrigger}
      type="button"
      whileTap={!shouldReduceMotion && !joined ? tap : undefined}
      transition={springs.snappy}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium',
        'text-foreground',
        'hover:bg-hover transition-colors',
        'ring-offset-background focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        joined && JOINED_TRIGGER,
        className,
      )}
      {...props}
      {...handlers}
      {...a11y}
    >
      {children}
      <motion.span
        aria-hidden="true"
        variants={flip}
        animate={isOpen ? 'open' : 'closed'}
        transition={springs.snappy}
        style={ICON_STYLE}
      >
        <ChevronDownIcon className="text-muted-foreground size-4" size={16} />
      </motion.span>
    </motion.button>
  );
};

const DropdownMenuContent = ({
  children,
  className,
  align = 'start',
  sideOffset = 6,
  style,
  onKeyDownCapture,
  ref,
  ...props
}: DropdownMenuContentProps) => {
  const {
    variant,
    setSeam,
    isOpen,
    closeMenu,
    contentId,
    triggerId,
    triggerRef,
    contentRef,
    initialFocusRef,
  } = useDropdownContext();
  const joined = variant === 'joined';
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const layer = useLayer(isOpen, false, contentRef);
  const typeahead = useTypeahead();
  const shouldReduceMotion = useReducedMotion();
  const {
    style: floatingStyle,
    side,
    anchorLeft,
    anchorWidth = 0,
    floatingWidth,
  } = useFloating({
    open: isOpen,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    side: 'bottom',
    align,
    sideOffset: joined ? 0 : sideOffset,
  });
  const verticalSide = side === 'top' ? 'top' : 'bottom';
  const shape = joined
    ? joinShape(
        verticalSide,
        anchorLeft - Number(floatingStyle.left ?? 0),
        anchorWidth,
        floatingWidth,
      )
    : null;

  React.useLayoutEffect(() => {
    if (isOpen) setSeam(verticalSide);
  }, [isOpen, setSeam, verticalSide]);

  const closeWithoutFocus = React.useCallback(
    () => closeMenu({ restoreFocus: false }),
    [closeMenu],
  );

  useClickOutside(contentRef, triggerRef, closeWithoutFocus, isOpen, layer.isInsideUpperLayer);

  React.useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => {
      focusMenuEdge(contentRef.current, initialFocusRef.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, contentRef, initialFocusRef]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      if (!layer.isTopmost()) return;
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key === 'Tab') {
      closeMenu();
      return;
    }
    moveMenuFocus(event, contentRef.current, typeahead);
  };

  return (
    <FloatingPortal>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            data-slot="dropdown-menu-content"
            ref={setContent}
            id={contentId}
            role="menu"
            tabIndex={-1}
            aria-labelledby={triggerId}
            onKeyDownCapture={handleKeyDown}
            data-side={verticalSide}
            variants={
              shouldReduceMotion
                ? reveal
                : joined
                  ? growVariants[verticalSide]
                  : floatingVariants[verticalSide]
            }
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              ...style,
              ...floatingStyle,
              ...(isOpen ? null : { visibility: undefined }),
              ...MENU_STYLE,
            }}
            className={cn(
              shape
                ? 'text-popover-foreground z-500 flex max-h-(--available-height) min-w-[max(12rem,var(--anchor-width))] flex-col outline-none'
                : cn(MENU_CONTENT, menuOrigin[verticalSide][align]),
              className,
            )}
            {...props}
          >
            {shape ? (
              <div
                className={cn(
                  'relative flex min-h-0 flex-col',
                  verticalSide === 'bottom' ? '-mt-px' : '-mb-px',
                  EDGE,
                )}
                style={shape.clip}
              >
                {shape.shoulders.map((shoulder) => (
                  <span
                    key={shoulder.key}
                    aria-hidden="true"
                    data-slot="dropdown-menu-shoulder"
                    className="absolute"
                    style={shoulder.style}
                  />
                ))}
                <div
                  data-slot="dropdown-menu-panel"
                  style={shape.corners}
                  className="bg-popover min-h-0 overflow-y-auto overscroll-contain rounded-xl"
                >
                  <div className="flex flex-col gap-0.5 p-1.5">{children}</div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-0.5 p-1">{children}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </FloatingPortal>
  );
};

const DropdownMenuItem = ({
  children,
  onClick,
  onKeyDown,
  onPointerMove,
  onPointerLeave,
  className,
  disabled = false,
  variant = 'default',
  onSelect,
  asChild = false,
  role = 'menuitem',
  checked,
  closeOnSelect = role === 'menuitem',
  ref,
  ...props
}: DropdownMenuItemProps) => {
  const { closeMenu } = useDropdownContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setSlot = useComposedRef<HTMLDivElement>(ref, slot?.props.ref);

  const itemProps = {
    ...props,
    ...menuItemHandlers({ onKeyDown, onPointerMove, onPointerLeave }, { disabled }),
    onClick: (event: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      event.stopPropagation();
      onClick?.(event);
      onSelect?.();
      if (closeOnSelect) closeMenu();
    },
    className: cn(menuItemClass(disabled, variant), className),
  };

  const a11y = {
    role,
    tabIndex: -1,
    'aria-disabled': disabled || undefined,
    'aria-checked': role === 'menuitem' ? undefined : Boolean(checked),
  };

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps(itemProps, slot.props),
      ...a11y,
      ref: setSlot,
    });
  }

  return (
    <div data-slot="dropdown-menu-item" ref={ref} {...itemProps} {...a11y}>
      {children}
    </div>
  );
};

const DropdownMenuCheckboxItem = ({
  checked = false,
  onCheckedChange,
  onSelect,
  children,
  className,
  ...props
}: DropdownMenuCheckableItemProps) => (
  <DropdownMenuItem
    {...props}
    role="menuitemcheckbox"
    checked={checked}
    className={cn('ps-8', className)}
    onSelect={() => {
      onCheckedChange?.(!checked);
      onSelect?.();
    }}
  >
    <span className="absolute start-2 flex size-4 items-center justify-center">
      {checked && <CheckIcon size={14} />}
    </span>
    {children}
  </DropdownMenuItem>
);

const DropdownMenuRadioItem = ({
  checked = false,
  onCheckedChange,
  onSelect,
  children,
  className,
  closeOnSelect = true,
  ...props
}: DropdownMenuCheckableItemProps) => (
  <DropdownMenuItem
    {...props}
    role="menuitemradio"
    checked={checked}
    closeOnSelect={closeOnSelect}
    className={cn('ps-8', className)}
    onSelect={() => {
      if (!checked) onCheckedChange?.(true);
      onSelect?.();
    }}
  >
    <span className="absolute start-2 flex size-4 items-center justify-center">
      {checked && <DotIcon size={14} />}
    </span>
    {children}
  </DropdownMenuItem>
);

const DropdownMenuLabel = ({ className, ...props }: DropdownMenuLabelProps) => (
  <div
    data-slot="dropdown-menu-label"
    role="presentation"
    className={cn(MENU_LABEL, className)}
    {...props}
  />
);

const DropdownMenuSeparator = ({ className, ...props }: DropdownMenuSeparatorProps) => (
  <div
    data-slot="dropdown-menu-separator"
    role="separator"
    aria-orientation="horizontal"
    className={cn(MENU_SEPARATOR, className)}
    {...props}
  />
);

DropdownMenuRoot.displayName = 'DropdownMenu';

const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioItem: DropdownMenuRadioItem,
  Label: DropdownMenuLabel,
  Separator: DropdownMenuSeparator,
});

export { DropdownMenu };
export type {
  DropdownMenuCheckableItemProps,
  DropdownMenuContentProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuProps,
  DropdownMenuSeparatorProps,
  DropdownMenuTriggerProps,
  DropdownMenuVariant,
};
