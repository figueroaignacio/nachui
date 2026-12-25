'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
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

interface MenubarProps extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'dir'> {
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
  onOutside?: () => void;
  onEscape: () => void;
  onTab: () => void;
  onHorizontal: (key: string, forward: boolean) => void;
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
    [value, dir, tabStop, openMenu, closeMenu, moveMenu],
  );

  return (
    <MenubarContext value={contextValue}>
      <div
        ref={setRootRef}
        role="menubar"
        dir={dirProp}
        data-slot="menubar"
        className={cn('bg-card flex items-center gap-1 rounded-md p-1 shadow-sm', className)}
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
        'hover:bg-hover data-[state=open]:bg-hover transition-colors duration-150',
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
  const typeahead = useTypeahead();
  const shouldReduceMotion = useReducedMotion();
  const { style: floatingStyle, side: resolvedSide } = useFloating({
    open,
    anchorRef,
    floatingRef: contentRef,
    side,
    align,
    sideOffset,
    alignOffset,
  });

  useClickOutside(contentRef, outsideRef, onOutside, open, layer.isInsideUpperLayer);

  React.useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      focusMenuEdge(contentRef.current, focusEdgeRef.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, contentRef, focusEdgeRef]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(e);
    if (e.defaultPrevented) return;
    const container = contentRef.current;
    if (!container || !container.contains(e.target as Node)) return;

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

  return (
    <MenubarSurfaceContext value={open}>
      <FloatingPortal>
        <AnimatePresence>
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
              variants={shouldReduceMotion ? reveal : floatingVariants[resolvedSide]}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{
                ...style,
                ...floatingStyle,
                ...(open ? null : { visibility: undefined }),
                ...MENU_STYLE,
              }}
              className={cn(MENU_CONTENT, menuOrigin[resolvedSide][align], className)}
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
      align={physicalAlign}
      sideOffset={sideOffset}
      alignOffset={0}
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
  const { closeMenu } = useMenubarContext();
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
    { disabled, onHover: () => level?.setActiveSub(null) },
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
  const { open, openSub, triggerRef, triggerId, contentId } = useMenubarSubContext();
  const setTrigger = useComposedRef<HTMLDivElement>(triggerRef, ref);
  const forwardKey = root.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.stopPropagation();
    openSub(event.detail === 0 ? 'first' : 'none');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (disabled || event.key !== forwardKey) return;
    event.preventDefault();
    event.stopPropagation();
    openSub('first');
  };

  const handlers = menuItemHandlers(
    { onKeyDown: chain(onKeyDown, handleKeyDown), onPointerMove, onPointerLeave },
    { disabled, onHover: () => !open && openSub('none') },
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
        className="text-muted-foreground ms-auto size-3.5 rtl:rotate-180"
      />
    </div>
  );
};

const MenubarSubContent = ({ sideOffset = 6, ...props }: MenubarSubContentProps) => {
  const root = useMenubarContext();
  const menu = useMenubarMenuContext();
  const sub = useMenubarSubContext();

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
};
