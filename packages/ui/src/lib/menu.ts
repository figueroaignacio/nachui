import type * as React from 'react';
import { cn } from './cn';
import { getNavigationIndex, isTypeaheadKey, type useTypeahead } from './collection';
import type { FloatingAlign } from './floating';
import type { FloatingSide } from './motion';
import { chain } from './slot';

export type MenuEdge = 'first' | 'last' | 'none';

export type MenuItemVariant = 'default' | 'destructive';

export const MENU_STYLE = { willChange: 'opacity, transform, filter' } as const;

export const MENU_CONTENT =
  'bg-popover text-popover-foreground z-500 max-h-(--available-height) min-w-48 overflow-y-auto overscroll-contain rounded-md shadow-md outline-none';

export const MENU_LABEL = 'text-muted-foreground px-2 py-2 text-xs font-medium';

export const MENU_SEPARATOR = 'bg-border/50 my-1 h-px';

export const MENU_SHORTCUT = 'text-muted-foreground ms-auto ps-6 text-xs tracking-widest';

export const menuOrigin: Record<FloatingSide, Record<FloatingAlign, string>> = {
  bottom: { start: 'origin-top-left', center: 'origin-top', end: 'origin-top-right' },
  top: { start: 'origin-bottom-left', center: 'origin-bottom', end: 'origin-bottom-right' },
  right: { start: 'origin-top-left', center: 'origin-left', end: 'origin-bottom-left' },
  left: { start: 'origin-top-right', center: 'origin-right', end: 'origin-bottom-right' },
};

export const menuItemClass = (disabled: boolean, variant: MenuItemVariant) =>
  cn(
    'relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none',
    'transition-colors duration-150',
    'focus:bg-hover pointer-coarse:py-2.5',
    disabled && 'pointer-events-none opacity-50',
    variant === 'destructive' && 'text-destructive-text focus:text-destructive-text',
  );

const ITEM_SELECTOR = ['menuitem', 'menuitemcheckbox', 'menuitemradio']
  .map((role) => `[role="${role}"]:not([aria-disabled="true"])`)
  .join(', ');

export function getMenuItems(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const menu = container.closest('[role="menu"]');
  return Array.from(container.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
    (item) => item.closest('[role="menu"]') === menu,
  );
}

export function focusMenuEdge(
  container: HTMLElement | null,
  edge: MenuEdge,
  options?: FocusOptions,
) {
  if (edge === 'none') return;
  const items = getMenuItems(container);
  (edge === 'last' ? items[items.length - 1] : items[0])?.focus(options);
}

export function moveMenuFocus(
  event: React.KeyboardEvent,
  container: HTMLElement | null,
  typeahead: ReturnType<typeof useTypeahead>,
) {
  const items = getMenuItems(container);
  const current = items.indexOf(document.activeElement as HTMLElement);

  if (items.length > 0 && isTypeaheadKey(event, typeahead.isTyping())) {
    event.preventDefault();
    event.stopPropagation();
    typeahead.search(event.key, items, current)?.focus();
    return;
  }

  const next = getNavigationIndex(event.key, current, items.length);
  if (next === null) return;
  event.preventDefault();
  items[next]?.focus();
}

type MenuItemHandlers = Pick<
  React.DOMAttributes<HTMLElement>,
  'onKeyDown' | 'onPointerMove' | 'onPointerLeave'
>;

export function menuItemHandlers(
  { onKeyDown, onPointerMove, onPointerLeave }: MenuItemHandlers,
  { disabled = false, onHover }: { disabled?: boolean; onHover?: () => void } = {},
) {
  return {
    onKeyDown: chain(onKeyDown, (event: React.KeyboardEvent<HTMLElement>) => {
      if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.stopPropagation();
      const target = event.currentTarget;
      if (event.key === 'Enter' && target instanceof HTMLAnchorElement && target.href) return;
      event.preventDefault();
      target.click();
    }),
    onPointerMove: chain(onPointerMove, (event: React.PointerEvent<HTMLElement>) => {
      if (disabled || event.pointerType === 'touch') return;
      onHover?.();
      if (document.activeElement !== event.currentTarget) event.currentTarget.focus();
    }),
    onPointerLeave: chain(onPointerLeave, (event: React.PointerEvent<HTMLElement>) => {
      if (document.activeElement !== event.currentTarget) return;
      event.currentTarget.closest<HTMLElement>('[role="menu"]')?.focus();
    }),
  };
}
