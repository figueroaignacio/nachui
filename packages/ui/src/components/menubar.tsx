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
import { getNavigationIndex, useTypeahead } from '../lib/collection';
import { type Direction, resolveDirection, useDirection } from '../lib/direction';
import { type FloatingAlign, FloatingPortal, useFloating } from '../lib/floating';
import {
  focusMenuEdge,
  MENU_CONTENT,
  MENU_LABEL,
  MENU_SEPARATOR,
  MENU_SHORTCUT,
  MENU_STYLE,
  type MenuEdge,
  menuItemClass,
  menuItemHandlers,
  menuOrigin,
  moveMenuFocus,
} from '../lib/menu';
import { type FloatingSide, floatingVariants, reveal } from '../lib/motion';
import { useClickOutside, useLayer } from '../lib/overlay';
import { chain, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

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

function ChevronRightIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M10 7l5 5-5 5" />
    </svg>
  );
}

type MenubarItemRole = 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';

interface MenubarContextValue {
  variant: MenubarVariant;
  setSeam: React.Dispatch<React.SetStateAction<MenubarSeam | null>>;
  panelHeightRef: React.RefObject<number>;
  value: string;
  dir: Direction;
  tabStop: string;
  setTabStop: (value: string) => void;
  openMenu: (value: string, focus?: MenuEdge) => void;
  closeMenu: (options?: { restoreFocus?: boolean }) => void;
  moveMenu: (from: string, key: string, open: boolean) => boolean;
  focusEdgeRef: React.RefObject<MenuEdge>;
  rootRef: React.RefObject<HTMLDivElement | null>;
}

interface MenubarMenuContextValue {
  value: string;
  open: boolean;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  triggerId: string;
  contentId: string;
}

interface MenubarLevelContextValue {
  open: boolean;
  activeSub: string | null;
  setActiveSub: React.Dispatch<React.SetStateAction<string | null>>;
}

interface MenubarSubContextValue {
  open: boolean;
  openSub: (focus: MenuEdge) => void;
  closeSub: (options?: { restoreFocus?: boolean }) => void;
  focusEdgeRef: React.RefObject<MenuEdge>;
  triggerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  triggerId: string;
  contentId: string;
}

interface MenubarRadioGroupContextValue {
  value: string;
  setValue: (value: string) => void;
}

type MenubarVariant = 'blind' | 'plain';

interface MenubarProps extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'dir'> {
  variant?: MenubarVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  dir?: Direction;
  loop?: boolean;
}

interface MenubarMenuProps {
  children: React.ReactNode;
  value?: string;
}

type MenubarTriggerProps = Omit<React.ComponentProps<'button'>, 'type' | 'id'>;

interface MenubarPanelProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'id' | 'dir'> {
  children?: React.ReactNode;
  sideOffset?: number;
}

interface MenubarContentProps extends MenubarPanelProps {
  align?: 'start' | 'center' | 'end';
}

interface MenubarItemProps extends Omit<React.ComponentProps<'div'>, 'onSelect' | 'role'> {
  onSelect?: () => void;
  disabled?: boolean;
  variant?: 'default' | 'destructive';
  shortcut?: React.ReactNode;
  closeOnSelect?: boolean;
}

interface MenubarCheckboxItemProps extends Omit<MenubarItemProps, 'defaultChecked'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

interface MenubarRadioGroupProps extends Omit<
  React.ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface MenubarRadioItemProps extends MenubarItemProps {
  value: string;
}

interface MenubarSubProps {
  children: React.ReactNode;
}

interface MenubarSubTriggerProps extends Omit<React.ComponentProps<'div'>, 'id' | 'role'> {
  disabled?: boolean;
}

type MenubarSubContentProps = MenubarPanelProps;
type MenubarGroupProps = React.ComponentProps<'div'>;
type MenubarLabelProps = React.ComponentProps<'div'>;
type MenubarSeparatorProps = React.ComponentProps<'div'>;
type MenubarShortcutProps = React.ComponentProps<'span'>;

interface MenubarSurfaceProps extends MenubarPanelProps {
  open: boolean;
  id: string;
  labelledBy: string;
  slot: string;
  dir: Direction;
  side: FloatingSide;
  align: FloatingAlign;
  alignOffset: number;
  anchorRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  focusEdgeRef: React.RefObject<MenuEdge>;
  outsideRef?: React.RefObject<HTMLElement | null>;
  blind?: PanelBox;
  onOutside?: () => void;
  onEscape: () => void;
  onTab: () => void;
  onHorizontal: (key: string, forward: boolean) => void;
}

const BLEED = 48;
const PANEL_MIN = 192;
const PANEL_MAX = 320;

const ease = [0.2, 0.9, 0.3, 1] as const;

const rolled = (side: FloatingSide, hidden: string) =>
  side === 'top'
    ? `inset(${hidden} -${BLEED}px -${BLEED}px -${BLEED}px)`
    : `inset(-${BLEED}px -${BLEED}px ${hidden} -${BLEED}px)`;

const blindVariants = (side: FloatingSide): Variants => ({
  visible: { clipPath: rolled(side, `-${BLEED}px`) },
  exit: (moving: boolean) =>
    moving
      ? { opacity: 0, transition: { duration: 0 } }
      : { clipPath: rolled(side, '100%'), transition: { duration: 0.16, ease } },
});

const unfold: Variants = {
  hidden: { height: 0 },
  visible: { height: 'auto', transition: { duration: 0.2, ease } },
  exit: { height: 0, transition: { duration: 0.14, ease } },
};

interface MenubarSeam {
  side: 'top' | 'bottom';
  left: boolean;
  right: boolean;
}

const SEAM_CORNERS = {
  top: { left: '[border-top-left-radius:0]', right: '[border-top-right-radius:0]' },
  bottom: { left: '[border-bottom-left-radius:0]', right: '[border-bottom-right-radius:0]' },
};

const seamCorners = (
  edge: 'top' | 'bottom',
  { left, right }: Pick<MenubarSeam, 'left' | 'right'>,
) => cn(left && SEAM_CORNERS[edge].left, right && SEAM_CORNERS[edge].right);

const EDGE_SNAP = 12;

interface PanelBox {
  shift: number;
  gap: number;
  width: number;
  offset: number;
  barWidth: number;
}

function usePanelBox(
  open: boolean,
  triggerRef: React.RefObject<HTMLElement | null>,
  align: FloatingAlign,
) {
  const [box, setBox] = React.useState<PanelBox>({
    shift: 0,
    gap: 0,
    width: PANEL_MIN,
    offset: 0,
    barWidth: 0,
  });

  React.useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const bar = trigger?.closest<HTMLElement>('[data-slot="menubar"]');
    if (!open || !bar || !trigger) return;

    const measure = () => {
      const barRect = bar.getBoundingClientRect();
      const rect = trigger.getBoundingClientRect();
      const barWidth = Math.round(barRect.width);
      const width = Math.max(PANEL_MIN, Math.min(barWidth, PANEL_MAX));
      const start = rect.left - barRect.left;
      const wanted =
        align === 'start'
          ? start
          : align === 'end'
            ? start + rect.width - width
            : start + (rect.width - width) / 2;
      const last = barWidth - width;
      const offset =
        last < 0
          ? getComputedStyle(bar).direction === 'rtl'
            ? last
            : 0
          : wanted < EDGE_SNAP
            ? 0
            : wanted > last - EDGE_SNAP
              ? last
              : Math.round(wanted);
      const shift = Math.round(barRect.left + offset) - Math.round(rect.left);
      const gap = Math.round(barRect.bottom - rect.bottom);
      setBox((current) =>
        current.shift === shift &&
        current.gap === gap &&
        current.width === width &&
        current.offset === offset &&
        current.barWidth === barWidth
          ? current
          : { shift, gap, width, offset, barWidth },
      );
    };

    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => observer?.disconnect();
  }, [open, triggerRef, align]);

  return box;
}

const MenubarContext = React.createContext<MenubarContextValue | null>(null);
const MenubarMenuContext = React.createContext<MenubarMenuContextValue | null>(null);
const MenubarSurfaceContext = React.createContext(false);
const MenubarLevelContext = React.createContext<MenubarLevelContextValue | null>(null);
const MenubarSubContext = React.createContext<MenubarSubContextValue | null>(null);
const MenubarRadioGroupContext = React.createContext<MenubarRadioGroupContextValue | null>(null);

const useMenubarContext = (): MenubarContextValue => {
  const context = React.use(MenubarContext);
  if (!context) throw new Error('Menubar parts must be used within Menubar');
  return context;
};

const useMenubarMenuContext = (): MenubarMenuContextValue => {
  const context = React.use(MenubarMenuContext);
  if (!context)
    throw new Error('Menubar.Trigger and Menubar.Content must be used within Menubar.Menu');
  return context;
};

const useMenubarSubContext = (): MenubarSubContextValue => {
  const context = React.use(MenubarSubContext);
  if (!context)
    throw new Error('Menubar.SubTrigger and Menubar.SubContent must be used within Menubar.Sub');
  return context;
};

function getTriggers(root: HTMLElement | null): HTMLButtonElement[] {
  if (!root) return [];
  return Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-slot="menubar-trigger"]:not([disabled])'),
  );
}

const MenubarRoot = ({
  variant = 'blind',
  value: valueProp,
  defaultValue = '',
  onValueChange,
  dir: dirProp,
  loop = true,
  className,
  children,
  ref,
  ...props
}: MenubarProps) => {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const explicitDir = useDirection(dirProp);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const focusEdgeRef = React.useRef<MenuEdge>('first');
  const panelHeightRef = React.useRef(0);
  const [seam, setSeam] = React.useState<MenubarSeam | null>(null);
  const [tabStop, setTabStop] = React.useState('');
  const [dir, setDir] = React.useState<Direction>(explicitDir ?? 'ltr');

  React.useLayoutEffect(() => {
    setDir(resolveDirection(rootRef.current, explicitDir));
  }, [explicitDir]);

  React.useLayoutEffect(() => {
    const triggers = getTriggers(rootRef.current);
    if (triggers.some((trigger) => trigger.dataset.value === tabStop)) return;
    setTabStop(triggers[0]?.dataset.value ?? '');
  }, [children, tabStop]);

  React.useLayoutEffect(() => {
    if (value === '') panelHeightRef.current = 0;
  }, [value]);

  const setRootRef = useComposedRef<HTMLDivElement>(rootRef, ref);

  const openMenu = React.useCallback(
    (next: string, focus: MenuEdge = 'first') => {
      focusEdgeRef.current = focus;
      setTabStop(next);
      setValue(next);
    },
    [setValue],
  );

  const closeMenu = React.useCallback(
    (options?: { restoreFocus?: boolean }) => {
      const trigger = getTriggers(rootRef.current).find(
        (candidate) => candidate.dataset.value === value,
      );
      setValue('');
      if (options?.restoreFocus !== false) trigger?.focus();
    },
    [setValue, value],
  );

  const moveMenu = React.useCallback(
    (from: string, key: string, open: boolean) => {
      const triggers = getTriggers(rootRef.current);
      const current = triggers.findIndex((trigger) => trigger.dataset.value === from);
      const index = getNavigationIndex(key, current, triggers.length, {
        orientation: 'horizontal',
        rtl: resolveDirection(rootRef.current, explicitDir) === 'rtl',
        loop,
      });
      if (index === null) return false;
      const target = triggers[index];
      if (!target) return false;
      const next = target.dataset.value ?? '';
      if (open) {
        if (next !== value) openMenu(next, 'first');
      } else {
        setTabStop(next);
        target.focus();
      }
      return true;
    },
    [explicitDir, loop, openMenu, value],
  );

  const contextValue = React.useMemo(
    () => ({
      variant,
      setSeam,
      panelHeightRef,
      value,
      dir,
      tabStop,
      setTabStop,
      openMenu,
      closeMenu,
      moveMenu,
      focusEdgeRef,
      rootRef,
    }),
    [variant, value, dir, tabStop, openMenu, closeMenu, moveMenu],
  );

  const joined = variant === 'blind' && value !== '' ? seam : null;

  return (
    <MenubarContext value={contextValue}>
      <div
        ref={setRootRef}
        role="menubar"
        dir={dirProp}
        data-slot="menubar"
        data-variant={variant}
        data-side={joined ? joined.side : undefined}
        className={cn(
          'group/menubar bg-card flex items-center gap-1 p-1 shadow-sm',
          variant === 'blind' ? 'rounded-lg' : 'rounded-md',
          joined && seamCorners(joined.side === 'bottom' ? 'bottom' : 'top', joined),
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </MenubarContext>
  );
};

const MenubarMenu = ({ children, value: valueProp }: MenubarMenuProps) => {
  const root = useMenubarContext();
  const id = React.useId();
  const value = valueProp ?? `menubar-menu-${id}`;
  const open = root.value !== '' && root.value === value;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const triggerId = `menubar-trigger-${id}`;
  const contentId = `menubar-content-${id}`;

  const contextValue = React.useMemo(
    () => ({ value, open, triggerRef, contentRef, triggerId, contentId }),
    [value, open, triggerId, contentId],
  );

  return <MenubarMenuContext value={contextValue}>{children}</MenubarMenuContext>;
};

const MenubarTrigger = ({
  children,
  className,
  disabled = false,
  onClick,
  onKeyDown,
  onPointerEnter,
  onFocus,
  ref,
  ...props
}: MenubarTriggerProps) => {
  const root = useMenubarContext();
  const menu = useMenubarMenuContext();
  const { triggerRef } = menu;

  const setTriggerRef = useComposedRef<HTMLButtonElement>(triggerRef, ref);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || disabled) return;
    if (!menu.open) {
      root.openMenu(menu.value, 'first');
      return;
    }
    if (e.detail === 0) focusMenuEdge(menu.contentRef.current, 'first');
    else root.closeMenu();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        const edge = e.key === 'ArrowUp' ? 'last' : 'first';
        if (menu.open) focusMenuEdge(menu.contentRef.current, edge);
        else root.openMenu(menu.value, edge);
        return;
      }
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Home':
      case 'End':
        if (root.moveMenu(menu.value, e.key, root.value !== '')) e.preventDefault();
        return;
      case 'Escape':
        if (!menu.open) return;
        e.preventDefault();
        root.closeMenu();
        return;
      case 'Tab':
        if (root.value !== '') root.closeMenu({ restoreFocus: false });
        return;
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerEnter?.(e);
    if (disabled || e.pointerType === 'touch') return;
    if (root.value === '' || menu.open) return;
    root.openMenu(menu.value, 'none');
    e.currentTarget.focus();
  };

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    onFocus?.(e);
    root.setTabStop(menu.value);
  };

  return (
    <button
      ref={setTriggerRef}
      type="button"
      role="menuitem"
      id={menu.triggerId}
      aria-haspopup="menu"
      aria-expanded={menu.open}
      aria-controls={menu.open ? menu.contentId : undefined}
      tabIndex={root.tabStop === '' || root.tabStop === menu.value ? 0 : -1}
      disabled={disabled}
      data-slot="menubar-trigger"
      data-value={menu.value}
      data-state={menu.open ? 'open' : 'closed'}
      data-disabled={disabled || undefined}
      className={cn(
        'text-foreground flex items-center rounded-sm px-3 py-1.5 text-sm font-medium outline-none select-none',
        'hover:bg-hover transition-colors duration-150',
        root.variant === 'blind'
          ? 'data-[state=open]:after:bg-foreground relative after:absolute after:inset-x-3 after:-bottom-1 after:h-0.5 after:rounded-full group-data-[side=top]/menubar:after:-top-1 group-data-[side=top]/menubar:after:bottom-auto'
          : 'data-[state=open]:bg-hover',
        'ring-offset-background focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerEnter={handlePointerEnter}
      onFocus={handleFocus}
    >
      {children}
    </button>
  );
};

const MenubarLevel = ({ children }: { children: React.ReactNode }) => {
  const open = React.use(MenubarSurfaceContext);
  const [activeSub, setActiveSub] = React.useState<string | null>(null);

  const contextValue = React.useMemo(() => ({ open, activeSub, setActiveSub }), [open, activeSub]);

  return <MenubarLevelContext value={contextValue}>{children}</MenubarLevelContext>;
};

interface SurfaceKeys {
  contentRef: React.RefObject<HTMLDivElement | null>;
  dir: Direction;
  onKeyDownCapture?: React.KeyboardEventHandler<HTMLDivElement>;
  onEscape: () => void;
  onTab: () => void;
  onHorizontal: (key: string, forward: boolean) => void;
}

function useSurfaceKeys({
  contentRef,
  dir,
  onKeyDownCapture,
  onEscape,
  onTab,
  onHorizontal,
}: SurfaceKeys) {
  const typeahead = useTypeahead();

  return (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(e);
    if (e.defaultPrevented) return;
    const container = contentRef.current;
    if (!container || !(e.target instanceof Element)) return;
    if (e.target.closest('[role="menu"]') !== container) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      onEscape();
      return;
    }
    if (e.key === 'Tab') {
      onTab();
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const forward = e.key === (dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
      const active = document.activeElement;
      if (
        forward &&
        active instanceof HTMLElement &&
        active.dataset.slot === 'menubar-sub-trigger' &&
        container.contains(active)
      ) {
        return;
      }
      e.preventDefault();
      onHorizontal(e.key, forward);
      return;
    }

    moveMenuFocus(e, container, typeahead);
  };
}

function useFocusEdge(
  open: boolean,
  contentRef: React.RefObject<HTMLDivElement | null>,
  focusEdgeRef: React.RefObject<MenuEdge>,
) {
  React.useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      focusMenuEdge(contentRef.current, focusEdgeRef.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, contentRef, focusEdgeRef]);
}

const MenubarSurface = ({
  children,
  className,
  open,
  id,
  labelledBy,
  slot,
  dir,
  side,
  align,
  sideOffset,
  alignOffset,
  anchorRef,
  contentRef,
  focusEdgeRef,
  outsideRef,
  blind,
  onOutside,
  onEscape,
  onTab,
  onHorizontal,
  style,
  onKeyDownCapture,
  ref,
  ...props
}: MenubarSurfaceProps) => {
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const layer = useLayer(open, false, contentRef);
  const { value, setSeam, panelHeightRef } = useMenubarContext();
  const shouldReduceMotion = useReducedMotion();
  const { style: floatingStyle, side: resolvedSide } = useFloating({
    open,
    anchorRef,
    floatingRef: contentRef,
    side,
    align,
    sideOffset,
    alignOffset,
    padding: blind ? 0 : undefined,
    enough: blind ? 240 : undefined,
  });
  const joinedSide = resolvedSide === 'top' ? 'top' : 'bottom';
  const isBlind = blind !== undefined;
  const coversLeft = blind ? blind.offset <= 0 : false;
  const coversRight = blind ? blind.offset + blind.width >= blind.barWidth : false;

  React.useLayoutEffect(() => {
    if (open && isBlind) setSeam({ side: joinedSide, left: coversLeft, right: coversRight });
  }, [open, isBlind, setSeam, joinedSide, coversLeft, coversRight]);

  React.useLayoutEffect(() => {
    const panel = contentRef.current;
    if (!open || !isBlind || !panel) return;
    const height = panel.offsetHeight;
    const hidden = height - panelHeightRef.current;
    panelHeightRef.current = height;
    if (shouldReduceMotion || hidden <= 0 || typeof panel.animate !== 'function') return;
    const animation = panel.animate(
      { clipPath: [rolled(joinedSide, `${hidden}px`), rolled(joinedSide, `-${BLEED}px`)] },
      { duration: 240, easing: `cubic-bezier(${ease.join()})` },
    );
    return () => animation.cancel();
  }, [open, isBlind, joinedSide, contentRef, panelHeightRef, shouldReduceMotion]);

  useClickOutside(contentRef, outsideRef, onOutside, open, layer.isInsideUpperLayer);

  useFocusEdge(open, contentRef, focusEdgeRef);

  const handleKeyDown = useSurfaceKeys({
    contentRef,
    dir,
    onKeyDownCapture,
    onEscape,
    onTab,
    onHorizontal,
  });

  return (
    <MenubarSurfaceContext value={open}>
      <FloatingPortal>
        <AnimatePresence custom={value !== ''}>
          {open && (
            <motion.div
              ref={setContent}
              id={id}
              role="menu"
              tabIndex={-1}
              dir={dir}
              aria-labelledby={labelledBy}
              data-slot={slot}
              data-state="open"
              data-side={resolvedSide}
              onKeyDownCapture={handleKeyDown}
              custom={value !== ''}
              variants={
                shouldReduceMotion
                  ? reveal
                  : blind
                    ? blindVariants(joinedSide)
                    : floatingVariants[resolvedSide]
              }
              initial={blind ? 'visible' : 'hidden'}
              animate="visible"
              exit="exit"
              style={{
                ...style,
                ...floatingStyle,
                ...(open ? null : { visibility: undefined }),
                ...(blind ? { '--panel-width': `${blind.width}px` } : MENU_STYLE),
              }}
              className={cn(
                MENU_CONTENT,
                blind
                  ? [
                      'w-(--panel-width) min-w-0 rounded-lg',
                      seamCorners(joinedSide === 'bottom' ? 'top' : 'bottom', {
                        left: blind.offset >= 0,
                        right: blind.offset + blind.width <= blind.barWidth,
                      }),
                    ]
                  : menuOrigin[resolvedSide][align],
                className,
              )}
              {...props}
            >
              <MenubarLevel>
                <div className="flex flex-col gap-0.5 p-1">{children}</div>
              </MenubarLevel>
            </motion.div>
          )}
        </AnimatePresence>
      </FloatingPortal>
    </MenubarSurfaceContext>
  );
};

const MenubarContent = ({ align = 'start', sideOffset = 6, ...props }: MenubarContentProps) => {
  const root = useMenubarContext();
  const menu = useMenubarMenuContext();
  const rtl = root.dir === 'rtl';
  const physicalAlign: FloatingAlign =
    align === 'center' ? 'center' : (align === 'start') === !rtl ? 'start' : 'end';

  const blind = root.variant === 'blind';
  const box = usePanelBox(blind && menu.open, menu.triggerRef, physicalAlign);

  const { closeMenu } = root;
  const dismiss = React.useCallback(() => closeMenu({ restoreFocus: false }), [closeMenu]);

  return (
    <MenubarSurface
      open={menu.open}
      id={menu.contentId}
      labelledBy={menu.triggerId}
      slot="menubar-content"
      dir={root.dir}
      side="bottom"
      align={blind ? 'start' : physicalAlign}
      sideOffset={blind ? box.gap : sideOffset}
      alignOffset={blind ? box.shift : 0}
      blind={blind ? box : undefined}
      anchorRef={menu.triggerRef}
      contentRef={menu.contentRef}
      focusEdgeRef={root.focusEdgeRef}
      outsideRef={root.rootRef}
      onOutside={dismiss}
      onEscape={() => root.closeMenu()}
      onTab={() => root.closeMenu()}
      onHorizontal={(key) => root.moveMenu(menu.value, key, true)}
      {...props}
    />
  );
};

const MenubarShortcut = ({ className, ...props }: MenubarShortcutProps) => (
  <span data-slot="menubar-shortcut" className={cn(MENU_SHORTCUT, className)} {...props} />
);

interface MenubarItemBaseProps extends MenubarItemProps {
  role: MenubarItemRole;
  slot: string;
  checked?: boolean;
  indicator?: React.ReactNode;
}

const MenubarItemBase = ({
  children,
  onClick,
  onKeyDown,
  onPointerMove,
  onPointerLeave,
  onSelect,
  className,
  disabled = false,
  variant = 'default',
  shortcut,
  role,
  slot,
  checked,
  indicator,
  closeOnSelect = role === 'menuitem',
  ...props
}: MenubarItemBaseProps) => {
  const { variant: barVariant, closeMenu } = useMenubarContext();
  const level = React.use(MenubarLevelContext);
  const checkable = role !== 'menuitem';

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.stopPropagation();
    onClick?.(event);
    onSelect?.();
    if (closeOnSelect) closeMenu();
  };

  const handlers = menuItemHandlers(
    { onKeyDown, onPointerMove, onPointerLeave },
    { disabled, onHover: () => barVariant === 'plain' && level?.setActiveSub(null) },
  );

  return (
    <div
      role={role}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      aria-checked={checkable ? Boolean(checked) : undefined}
      data-slot={slot}
      data-state={checkable ? (checked ? 'checked' : 'unchecked') : undefined}
      data-disabled={disabled || undefined}
      data-variant={variant}
      className={cn(menuItemClass(disabled, variant), checkable && 'ps-8', className)}
      {...props}
      onClick={handleClick}
      onKeyDown={handlers.onKeyDown}
      onPointerMove={handlers.onPointerMove}
      onPointerLeave={handlers.onPointerLeave}
    >
      {indicator}
      {children}
      {shortcut !== undefined && shortcut !== null && <MenubarShortcut>{shortcut}</MenubarShortcut>}
    </div>
  );
};

const MenubarItem = (props: MenubarItemProps) => (
  <MenubarItemBase {...props} role="menuitem" slot="menubar-item" />
);

const MenubarCheckboxItem = ({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  onSelect,
  ...props
}: MenubarCheckboxItemProps) => {
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });

  return (
    <MenubarItemBase
      {...props}
      role="menuitemcheckbox"
      slot="menubar-checkbox-item"
      checked={checked}
      onSelect={() => {
        setChecked(!checked);
        onSelect?.();
      }}
      indicator={
        <span className="absolute start-2 flex size-4 items-center justify-center">
          {checked && <CheckIcon size={14} />}
        </span>
      }
    />
  );
};

const MenubarRadioGroup = ({
  children,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  className,
  ...props
}: MenubarRadioGroupProps) => {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });

  const contextValue = React.useMemo(() => ({ value, setValue }), [value, setValue]);

  return (
    <MenubarRadioGroupContext value={contextValue}>
      <div
        role="group"
        data-slot="menubar-radio-group"
        className={cn('flex flex-col gap-0.5', className)}
        {...props}
      >
        {children}
      </div>
    </MenubarRadioGroupContext>
  );
};

const MenubarRadioItem = ({
  value,
  onSelect,
  closeOnSelect = true,
  ...props
}: MenubarRadioItemProps) => {
  const group = React.use(MenubarRadioGroupContext);
  if (!group) throw new Error('Menubar.RadioItem must be used within Menubar.RadioGroup');
  const checked = group.value === value;

  return (
    <MenubarItemBase
      {...props}
      role="menuitemradio"
      slot="menubar-radio-item"
      checked={checked}
      closeOnSelect={closeOnSelect}
      onSelect={() => {
        if (!checked) group.setValue(value);
        onSelect?.();
      }}
      indicator={
        <span className="absolute start-2 flex size-4 items-center justify-center">
          {checked && <DotIcon size={14} />}
        </span>
      }
    />
  );
};

const MenubarSub = ({ children }: MenubarSubProps) => {
  const level = React.use(MenubarLevelContext);
  if (!level) throw new Error('Menubar.Sub must be used within Menubar.Content');
  const id = React.useId();
  const open = level.open && level.activeSub === id;
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const focusEdgeRef = React.useRef<MenuEdge>('none');
  const { setActiveSub } = level;

  const openSub = React.useCallback(
    (focus: MenuEdge) => {
      focusEdgeRef.current = focus;
      if (open) focusMenuEdge(contentRef.current, focus);
      else setActiveSub(id);
    },
    [open, setActiveSub, id],
  );

  const closeSub = React.useCallback(
    (options?: { restoreFocus?: boolean }) => {
      setActiveSub((current) => (current === id ? null : current));
      if (options?.restoreFocus !== false) triggerRef.current?.focus();
    },
    [setActiveSub, id],
  );

  const contextValue = React.useMemo(
    () => ({
      open,
      openSub,
      closeSub,
      focusEdgeRef,
      triggerRef,
      contentRef,
      triggerId: `menubar-sub-trigger-${id}`,
      contentId: `menubar-sub-content-${id}`,
    }),
    [open, openSub, closeSub, id],
  );

  return <MenubarSubContext value={contextValue}>{children}</MenubarSubContext>;
};

const MenubarSubTrigger = ({
  children,
  className,
  disabled = false,
  onClick,
  onKeyDown,
  onPointerMove,
  onPointerLeave,
  ref,
  ...props
}: MenubarSubTriggerProps) => {
  const root = useMenubarContext();
  const { open, openSub, closeSub, triggerRef, triggerId, contentId } = useMenubarSubContext();
  const blind = root.variant === 'blind';
  const setTrigger = useComposedRef<HTMLDivElement>(triggerRef, ref);
  const forwardKey = root.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.stopPropagation();
    if (blind && open && event.detail !== 0) closeSub();
    else openSub(event.detail === 0 ? 'first' : 'none');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (disabled || event.key !== forwardKey) return;
    event.preventDefault();
    event.stopPropagation();
    openSub('first');
  };

  const handlers = menuItemHandlers(
    { onKeyDown: chain(onKeyDown, handleKeyDown), onPointerMove, onPointerLeave },
    { disabled, onHover: () => !blind && !open && openSub('none') },
  );

  return (
    <div
      ref={setTrigger}
      id={triggerId}
      role="menuitem"
      tabIndex={-1}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      aria-disabled={disabled || undefined}
      data-slot="menubar-sub-trigger"
      data-state={open ? 'open' : 'closed'}
      data-disabled={disabled || undefined}
      className={cn(menuItemClass(disabled, 'default'), 'data-[state=open]:bg-hover', className)}
      {...props}
      onClick={chain(onClick, handleClick)}
      onKeyDown={handlers.onKeyDown}
      onPointerMove={handlers.onPointerMove}
      onPointerLeave={handlers.onPointerLeave}
    >
      {children}
      <ChevronRightIcon
        size={14}
        className={cn(
          'text-muted-foreground ms-auto size-3.5',
          blind
            ? 'rotate-90 transition-[rotate] duration-200 in-aria-expanded:-rotate-90 motion-reduce:transition-none'
            : 'rtl:rotate-180',
        )}
      />
    </div>
  );
};

const MenubarFold = ({
  children,
  className,
  onKeyDownCapture,
  ref,
  ...props
}: MenubarPanelProps) => {
  const root = useMenubarContext();
  const menu = useMenubarMenuContext();
  const sub = useMenubarSubContext();
  const shouldReduceMotion = useReducedMotion();
  const setContent = useComposedRef<HTMLDivElement>(sub.contentRef, ref);

  const handleKeyDown = useSurfaceKeys({
    contentRef: sub.contentRef,
    dir: root.dir,
    onKeyDownCapture,
    onEscape: () => sub.closeSub(),
    onTab: () => root.closeMenu(),
    onHorizontal: (key, forward) => {
      if (forward) root.moveMenu(menu.value, key, true);
      else sub.closeSub();
    },
  });

  useFocusEdge(sub.open, sub.contentRef, sub.focusEdgeRef);

  return (
    <MenubarSurfaceContext value={sub.open}>
      <AnimatePresence initial={false}>
        {sub.open && (
          <motion.div
            ref={setContent}
            id={sub.contentId}
            role="menu"
            tabIndex={-1}
            aria-labelledby={sub.triggerId}
            data-slot="menubar-sub-content"
            data-state="open"
            onKeyDownCapture={handleKeyDown}
            variants={shouldReduceMotion ? reveal : unfold}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn('overflow-hidden outline-none', className)}
            {...props}
          >
            <MenubarLevel>
              <div className="ms-3 flex flex-col gap-0.5 border-s ps-1">{children}</div>
            </MenubarLevel>
          </motion.div>
        )}
      </AnimatePresence>
    </MenubarSurfaceContext>
  );
};

const MenubarSubContent = ({ sideOffset = 6, ...props }: MenubarSubContentProps) => {
  const root = useMenubarContext();
  const menu = useMenubarMenuContext();
  const sub = useMenubarSubContext();

  if (root.variant === 'blind') return <MenubarFold {...props} />;

  return (
    <MenubarSurface
      open={sub.open}
      id={sub.contentId}
      labelledBy={sub.triggerId}
      slot="menubar-sub-content"
      dir={root.dir}
      side={root.dir === 'rtl' ? 'left' : 'right'}
      align="start"
      sideOffset={sideOffset}
      alignOffset={-5}
      anchorRef={sub.triggerRef}
      contentRef={sub.contentRef}
      focusEdgeRef={sub.focusEdgeRef}
      onEscape={() => sub.closeSub()}
      onTab={() => root.closeMenu()}
      onHorizontal={(key, forward) => {
        if (forward) root.moveMenu(menu.value, key, true);
        else sub.closeSub();
      }}
      {...props}
    />
  );
};

const MenubarGroup = ({ className, ...props }: MenubarGroupProps) => (
  <div
    role="group"
    data-slot="menubar-group"
    className={cn('flex flex-col gap-0.5', className)}
    {...props}
  />
);

const MenubarLabel = ({ className, ...props }: MenubarLabelProps) => (
  <div
    role="presentation"
    data-slot="menubar-label"
    className={cn(MENU_LABEL, className)}
    {...props}
  />
);

const MenubarSeparator = ({ className, ...props }: MenubarSeparatorProps) => (
  <div
    role="separator"
    aria-orientation="horizontal"
    data-slot="menubar-separator"
    className={cn(MENU_SEPARATOR, className)}
    {...props}
  />
);

MenubarRoot.displayName = 'Menubar';

const Menubar = Object.assign(MenubarRoot, {
  Menu: MenubarMenu,
  Trigger: MenubarTrigger,
  Content: MenubarContent,
  Item: MenubarItem,
  CheckboxItem: MenubarCheckboxItem,
  RadioGroup: MenubarRadioGroup,
  RadioItem: MenubarRadioItem,
  Sub: MenubarSub,
  SubTrigger: MenubarSubTrigger,
  SubContent: MenubarSubContent,
  Group: MenubarGroup,
  Label: MenubarLabel,
  Separator: MenubarSeparator,
  Shortcut: MenubarShortcut,
});

export { Menubar };
export type {
  MenubarCheckboxItemProps,
  MenubarContentProps,
  MenubarGroupProps,
  MenubarItemProps,
  MenubarLabelProps,
  MenubarMenuProps,
  MenubarProps,
  MenubarRadioGroupProps,
  MenubarRadioItemProps,
  MenubarSeparatorProps,
  MenubarShortcutProps,
  MenubarSubContentProps,
  MenubarSubProps,
  MenubarSubTriggerProps,
  MenubarTriggerProps,
  MenubarVariant,
};
