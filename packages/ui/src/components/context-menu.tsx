'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useTypeahead } from '../lib/collection';
import { FloatingPortal, useFloating } from '../lib/floating';
import {
  focusMenuEdge,
  MENU_CONTENT,
  MENU_LABEL,
  MENU_SEPARATOR,
  MENU_SHORTCUT,
  MENU_STYLE,
  menuItemClass,
  menuItemHandlers,
  menuOrigin,
  moveMenuFocus,
} from '../lib/menu';
import { floatingVariants, reveal } from '../lib/motion';
import { useLayer } from '../lib/overlay';
import { chain, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

interface ContextMenuContextValue {
  isOpen: boolean;
  point: { x: number; y: number } | null;
  openAt: (x: number, y: number) => void;
  closeMenu: (options?: { restoreFocus?: boolean }) => void;
  triggerRef: React.RefObject<HTMLDivElement | null>;
  triggerId: string;
  contentId: string;
}

interface ContextMenuProps extends React.ComponentProps<'div'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ContextMenuTriggerProps extends Omit<React.ComponentProps<'div'>, 'id'> {
  disabled?: boolean;
}

interface ContextMenuContentProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'id'> {
  children?: React.ReactNode;
}

interface ContextMenuItemProps extends Omit<React.ComponentProps<'div'>, 'onSelect' | 'role'> {
  disabled?: boolean;
  onSelect?: () => void;
  variant?: 'default' | 'destructive';
}

type ContextMenuLabelProps = React.ComponentProps<'div'>;
type ContextMenuSeparatorProps = React.ComponentProps<'div'>;
type ContextMenuShortcutProps = React.ComponentProps<'span'>;

const LONG_PRESS_MS = 500;
const LONG_PRESS_TOLERANCE = 10;
const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(null);

const useContextMenuContext = (): ContextMenuContextValue => {
  const context = React.use(ContextMenuContext);
  if (!context) throw new Error('ContextMenu parts must be used within ContextMenu');
  return context;
};

const ContextMenuRoot = ({
  children,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ContextMenuProps) => {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [point, setPoint] = React.useState<{ x: number; y: number } | null>(null);
  const triggerRef = React.useRef<HTMLDivElement>(null);

  const openAt = React.useCallback(
    (x: number, y: number) => {
      setPoint({ x, y });
      setIsOpen(true);
    },
    [setIsOpen],
  );

  const closeMenu = React.useCallback(
    (options?: { restoreFocus?: boolean }) => {
      setIsOpen(false);
      if (options?.restoreFocus !== false) {
        triggerRef.current?.focus();
      }
    },
    [setIsOpen],
  );

  const id = React.useId();
  const triggerId = `context-menu-trigger-${id}`;
  const contentId = `context-menu-content-${id}`;

  const contextValue = React.useMemo(
    () => ({ isOpen, point, openAt, closeMenu, triggerRef, triggerId, contentId }),
    [isOpen, point, openAt, closeMenu, triggerId, contentId],
  );

  return (
    <ContextMenuContext value={contextValue}>
      <div data-slot="context-menu" className={cn('relative', className)} {...props}>
        {children}
      </div>
    </ContextMenuContext>
  );
};

const ContextMenuTrigger = ({
  children,
  className,
  disabled = false,
  onContextMenu,
  onKeyDown,
  ref,
  ...props
}: ContextMenuTriggerProps) => {
  const { isOpen, openAt, triggerRef, triggerId } = useContextMenuContext();
  const setTrigger = useComposedRef<HTMLDivElement>(triggerRef, ref);
  const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressStart = React.useRef<{ x: number; y: number } | null>(null);

  const clearLongPress = React.useCallback(() => {
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  React.useEffect(() => clearLongPress, [clearLongPress]);

  const handleContextMenu = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onContextMenu?.(e);
      if (disabled) return;
      e.preventDefault();
      openAt(e.clientX, e.clientY);
    },
    [disabled, openAt, onContextMenu],
  );

  const handleTouchStart = React.useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (disabled) return;
      const touch = e.touches[0];
      if (!touch) return;
      const { clientX, clientY } = touch;
      clearLongPress();
      longPressStart.current = { x: clientX, y: clientY };
      longPressTimer.current = setTimeout(() => openAt(clientX, clientY), LONG_PRESS_MS);
    },
    [disabled, openAt, clearLongPress],
  );

  const handleTouchMove = React.useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = longPressStart.current;
      const touch = e.touches[0];
      if (!start || !touch) return;
      const distance = Math.hypot(touch.clientX - start.x, touch.clientY - start.y);
      if (distance > LONG_PRESS_TOLERANCE) clearLongPress();
    },
    [clearLongPress],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (disabled || e.defaultPrevented) return;
      if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
        e.preventDefault();
        const rect = triggerRef.current?.getBoundingClientRect();
        if (rect) openAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    },
    [disabled, openAt, triggerRef, onKeyDown],
  );

  return (
    <div
      data-slot="context-menu-trigger"
      ref={setTrigger}
      id={triggerId}
      tabIndex={disabled ? undefined : 0}
      aria-keyshortcuts={disabled ? undefined : 'Shift+F10 ContextMenu'}
      data-state={isOpen ? 'open' : 'closed'}
      onContextMenu={handleContextMenu}
      onTouchStart={handleTouchStart}
      onTouchEnd={clearLongPress}
      onTouchCancel={clearLongPress}
      onTouchMove={handleTouchMove}
      onKeyDown={handleKeyDown}
      className={cn(
        'ring-offset-background focus-visible:ring-ring select-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const ContextMenuContent = ({
  children,
  className,
  style,
  onKeyDownCapture,
  onContextMenu,
  ref,
  ...props
}: ContextMenuContentProps) => {
  const { isOpen, point, closeMenu, triggerRef, contentId, triggerId } = useContextMenuContext();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const layer = useLayer(isOpen, false, contentRef);
  const typeahead = useTypeahead();
  const shouldReduceMotion = useReducedMotion();
  const { style: floatingStyle, side } = useFloating({
    open: isOpen,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    point,
    side: 'bottom',
    align: 'start',
    sideOffset: point ? 0 : 4,
  });
  const verticalSide = side === 'top' ? 'top' : 'bottom';

  React.useEffect(() => {
    if (!isOpen) return;
    const dismiss = () => closeMenu({ restoreFocus: false });
    const handlePointerDown = (event: PointerEvent) => {
      if (contentRef.current?.contains(event.target as Node)) return;
      if (layer.isInsideUpperLayer(event.target)) return;
      dismiss();
    };
    const handleScroll = (event: Event) => {
      if (event.target instanceof Node && contentRef.current?.contains(event.target)) return;
      dismiss();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('resize', dismiss);
    window.addEventListener('blur', dismiss);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('blur', dismiss);
    };
  }, [isOpen, closeMenu, layer]);

  React.useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => {
      focusMenuEdge(contentRef.current, 'first', { preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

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
            data-slot="context-menu-content"
            ref={setContent}
            id={contentId}
            role="menu"
            tabIndex={-1}
            aria-labelledby={triggerId}
            onKeyDownCapture={handleKeyDown}
            onContextMenu={chain(onContextMenu, (event) => event.preventDefault())}
            variants={shouldReduceMotion ? reveal : floatingVariants[verticalSide]}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              ...style,
              ...floatingStyle,
              ...(isOpen ? null : { visibility: undefined }),
              ...MENU_STYLE,
            }}
            className={cn(MENU_CONTENT, menuOrigin[verticalSide].start, className)}
            {...props}
          >
            <div className="flex flex-col gap-0.5 p-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </FloatingPortal>
  );
};

const ContextMenuItem = ({
  onClick,
  onKeyDown,
  onPointerMove,
  onPointerLeave,
  className,
  disabled = false,
  variant = 'default',
  onSelect,
  ...props
}: ContextMenuItemProps) => {
  const { closeMenu } = useContextMenuContext();

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.stopPropagation();
    onClick?.(event);
    onSelect?.();
    closeMenu();
  };

  const handlers = menuItemHandlers({ onKeyDown, onPointerMove, onPointerLeave }, { disabled });

  return (
    <div
      data-slot="context-menu-item"
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      className={cn(menuItemClass(disabled, variant), className)}
      {...props}
      onClick={handleClick}
      onKeyDown={handlers.onKeyDown}
      onPointerMove={handlers.onPointerMove}
      onPointerLeave={handlers.onPointerLeave}
    />
  );
};

const ContextMenuLabel = ({ className, ...props }: ContextMenuLabelProps) => (
  <div
    data-slot="context-menu-label"
    role="presentation"
    className={cn(MENU_LABEL, className)}
    {...props}
  />
);

const ContextMenuSeparator = ({ className, ...props }: ContextMenuSeparatorProps) => (
  <div
    data-slot="context-menu-separator"
    role="separator"
    aria-orientation="horizontal"
    className={cn(MENU_SEPARATOR, className)}
    {...props}
  />
);

const ContextMenuShortcut = ({ className, ...props }: ContextMenuShortcutProps) => (
  <span data-slot="context-menu-shortcut" className={cn(MENU_SHORTCUT, className)} {...props} />
);

ContextMenuRoot.displayName = 'ContextMenu';

const ContextMenu = Object.assign(ContextMenuRoot, {
  Trigger: ContextMenuTrigger,
  Content: ContextMenuContent,
  Item: ContextMenuItem,
  Label: ContextMenuLabel,
  Separator: ContextMenuSeparator,
  Shortcut: ContextMenuShortcut,
});

export { ContextMenu };
export type {
  ContextMenuContentProps,
  ContextMenuItemProps,
  ContextMenuLabelProps,
  ContextMenuProps,
  ContextMenuSeparatorProps,
  ContextMenuShortcutProps,
  ContextMenuTriggerProps,
};
