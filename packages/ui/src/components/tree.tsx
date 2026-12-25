'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { getNavigationIndex, isTypeaheadKey, useTypeahead } from '../lib/collection';
import { collapse } from '../lib/motion';
import { chain, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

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

function MinusIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

type ToggleIcon = 'chevron' | 'plus-minus';

interface TreeSnapshot {
  expanded: ReadonlySet<string>;
  selected: string | undefined;
}

interface TreeStore {
  subscribe: (listener: () => void) => () => void;
  get: () => TreeSnapshot;
  set: (snapshot: TreeSnapshot) => void;
}

function createTreeStore(initial: TreeSnapshot): TreeStore {
  let snapshot = initial;
  const listeners = new Set<() => void>();
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get: () => snapshot,
    set: (next) => {
      if (next.expanded === snapshot.expanded && next.selected === snapshot.selected) return;
      snapshot = next;
      for (const listener of listeners) listener();
    },
  };
}

interface TreeContextValue {
  store: TreeStore;
  toggleExpanded: (value: string) => void;
  select: (value: string) => void;
  indent: number;
  toggleIcon: ToggleIcon;
  showLines: boolean;
}

interface TreeProps extends React.ComponentProps<'div'> {
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  defaultSelected?: string;
  selected?: string;
  onSelectedChange?: (value: string) => void;
  indent?: number;
  toggleIcon?: ToggleIcon;
  showLines?: boolean;
  label: string;
}

interface TreeItemProps extends Omit<React.ComponentProps<'div'>, 'onSelect'> {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  iconOpen?: React.ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}

const TreeContext = React.createContext<TreeContextValue | null>(null);
const DepthContext = React.createContext(0);

const useTreeContext = (): TreeContextValue => {
  const context = React.use(TreeContext);
  if (!context) throw new Error('Tree parts must be used within Tree');
  return context;
};

const EMPTY_EXPANDED: string[] = [];

function isHidden(item: HTMLElement, root: HTMLElement) {
  const inert = item.parentElement?.closest('[inert]');
  return inert ? root.contains(inert) : false;
}

function getVisibleItems(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]')).filter(
    (item) => !isHidden(item, root),
  );
}

function getRow(item: HTMLElement) {
  return item.querySelector<HTMLElement>(':scope > [data-tree-row]');
}

function getLabelText(item: HTMLElement) {
  const label = item.querySelector(':scope > [data-tree-row] > [data-tree-label]');
  return label?.textContent?.trim() ?? '';
}

function getParentItem(item: HTMLElement, root: HTMLElement): HTMLElement | null {
  const parent = item.parentElement?.closest<HTMLElement>('[role="treeitem"]');
  return parent && root.contains(parent) ? parent : null;
}

const TreeRoot = ({
  children,
  className,
  expanded: controlledExpanded,
  defaultExpanded = EMPTY_EXPANDED,
  onExpandedChange,
  defaultSelected,
  selected: controlledSelected,
  onSelectedChange,
  indent = 16,
  toggleIcon = 'chevron',
  showLines = false,
  label,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  ...props
}: TreeProps) => {
  const [expandedList, setExpandedList] = useControllableState<string[]>({
    value: controlledExpanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [selected, select] = useControllableState<string | undefined>({
    value: controlledSelected,
    defaultValue: defaultSelected,
    onChange: (value) => {
      if (value !== undefined) onSelectedChange?.(value);
    },
  });
  const expanded = React.useMemo<ReadonlySet<string>>(() => new Set(expandedList), [expandedList]);
  const [store] = React.useState(() => createTreeStore({ expanded, selected }));
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tabStopRef = React.useRef<HTMLElement | null>(null);
  const setRoot = useComposedRef<HTMLDivElement>(rootRef, ref);
  const typeahead = useTypeahead();
  const focusInsideRef = React.useRef(false);

  React.useLayoutEffect(() => {
    store.set({ expanded, selected });
  }, [store, expanded, selected]);

  const toggleExpanded = React.useCallback(
    (value: string) => {
      setExpandedList((previous) =>
        previous.includes(value) ? previous.filter((item) => item !== value) : [...previous, value],
      );
    },
    [setExpandedList],
  );

  const expandMany = React.useCallback(
    (values: string[]) => {
      setExpandedList((previous) => {
        const added = values.filter((value) => !previous.includes(value));
        return added.length > 0 ? [...previous, ...added] : previous;
      });
    },
    [setExpandedList],
  );

  const moveTabStop = React.useCallback((item: HTMLElement) => {
    const previous = tabStopRef.current;
    if (previous && previous !== item) previous.tabIndex = -1;
    item.tabIndex = 0;
    tabStopRef.current = item;
  }, []);

  const syncTabStop = React.useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = getVisibleItems(root);
    const active = document.activeElement;
    const stop =
      items.find((item) => item === active) ??
      items.find((item) => item.getAttribute('aria-selected') === 'true') ??
      items.find((item) => item === tabStopRef.current) ??
      items[0];
    for (const item of items) {
      if (item !== stop && item.tabIndex !== -1) item.tabIndex = -1;
    }
    const previous = tabStopRef.current;
    if (previous && previous !== stop) previous.tabIndex = -1;
    if (stop) stop.tabIndex = 0;
    tabStopRef.current = stop ?? null;
  }, []);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const root = rootRef.current;
      const target = e.target as HTMLElement;
      if (!root || target.getAttribute('role') !== 'treeitem') return;

      const items = getVisibleItems(root);
      if (items.length === 0) return;
      const currentIndex = items.indexOf(target);
      const isDisabled = target.getAttribute('aria-disabled') === 'true';

      const isExpanded = target.getAttribute('aria-expanded');

      if (isTypeaheadKey(e, typeahead.isTyping()) && e.key !== '*') {
        const match = typeahead.search(e.key, items, currentIndex, getLabelText);
        if (!match && e.key !== ' ') return;
        e.preventDefault();
        match?.focus();
        return;
      }

      if (e.key === '*') {
        e.preventDefault();
        const siblings = Array.from(target.parentElement?.children ?? []).filter(
          (item): item is HTMLElement =>
            item instanceof HTMLElement &&
            item.getAttribute('role') === 'treeitem' &&
            item.getAttribute('aria-expanded') === 'false' &&
            item.getAttribute('aria-disabled') !== 'true',
        );
        expandMany(siblings.flatMap((item) => (item.dataset.value ? [item.dataset.value] : [])));
        return;
      }

      const opens = e.key === 'ArrowRight' && isExpanded === 'false';
      const closes = e.key === 'ArrowLeft' && isExpanded === 'true';
      if ((opens || closes) && !isDisabled) {
        e.preventDefault();
        getRow(target)?.click();
        return;
      }

      if (e.key === 'ArrowLeft') {
        const parent = getParentItem(target, root);
        if (!parent) return;
        e.preventDefault();
        parent.focus();
        return;
      }

      const key = e.key === 'ArrowRight' && isExpanded === 'true' ? 'ArrowDown' : e.key;
      const nextIndex = getNavigationIndex(key, currentIndex, items.length, { loop: false });
      if (nextIndex === null || nextIndex === currentIndex) return;
      e.preventDefault();
      items[nextIndex]?.focus();
    },
    [expandMany, onKeyDown, typeahead],
  );

  React.useLayoutEffect(() => {
    if (rootRef.current?.contains(document.activeElement)) return;
    syncTabStop();
  }, [selected, syncTabStop]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver((records) => {
      const stop = tabStopRef.current;
      if (stop && !stop.isConnected) {
        const active = document.activeElement;
        if (focusInsideRef.current && (!active || active === document.body)) {
          const record = records.find((entry) =>
            Array.from(entry.removedNodes).some((node) => node.contains(stop)),
          );
          const owner =
            record?.target instanceof HTMLElement
              ? record.target.closest<HTMLElement>('[role="treeitem"]')
              : null;
          if (owner && root.contains(owner) && !isHidden(owner, root)) {
            owner.focus();
            return;
          }
        }
      }
      if (!stop || !stop.isConnected || isHidden(stop, root)) syncTabStop();
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['inert'],
    });
    return () => observer.disconnect();
  }, [syncTabStop]);

  const contextValue = React.useMemo(
    () => ({ store, toggleExpanded, select, indent, toggleIcon, showLines }),
    [store, toggleExpanded, select, indent, toggleIcon, showLines],
  );

  return (
    <TreeContext value={contextValue}>
      <div
        data-slot="tree"
        ref={setRoot}
        role="tree"
        tabIndex={-1}
        aria-label={label}
        onKeyDown={handleKeyDown}
        onFocus={(e) => {
          onFocus?.(e);
          focusInsideRef.current = true;
          const target = e.target as HTMLElement;
          if (target.getAttribute('role') === 'treeitem') moveTabStop(target);
          else if (!tabStopRef.current?.isConnected) syncTabStop();
        }}
        onBlur={(e) => {
          onBlur?.(e);
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          if ((e.target as Node).isConnected) focusInsideRef.current = false;
        }}
        className={cn('w-full text-sm', className)}
        {...props}
      >
        {children}
      </div>
    </TreeContext>
  );
};

const TreeItem = ({
  value,
  label,
  icon,
  iconOpen,
  disabled = false,
  onSelect,
  children,
  className,
  onClick,
  onKeyDown,
  ref,
  ...props
}: TreeItemProps) => {
  const { store, toggleExpanded, select, indent, toggleIcon, showLines } = useTreeContext();
  const depth = React.use(DepthContext);
  const shouldReduceMotion = useReducedMotion();
  const labelId = React.useId();
  const itemRef = React.useRef<HTMLDivElement>(null);
  const setItem = useComposedRef<HTMLDivElement>(itemRef, ref);
  const groupRef = React.useRef<HTMLDivElement>(null);

  const hasChildren = React.Children.count(children) > 0;
  const getOpen = () => store.get().expanded.has(value);
  const getSelected = () => store.get().selected === value;
  const isOpen = React.useSyncExternalStore(store.subscribe, getOpen, getOpen);
  const isSelected = React.useSyncExternalStore(store.subscribe, getSelected, getSelected);
  const showSelected = !hasChildren && isSelected;

  React.useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    if (!isOpen && group.contains(document.activeElement)) itemRef.current?.focus();
    group.toggleAttribute('inert', !isOpen);
  }, [isOpen]);

  const handleActivate = () => {
    if (disabled) return;
    if (hasChildren) {
      toggleExpanded(value);
      return;
    }
    select(value);
    onSelect?.();
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const row = (e.target as Element).closest('[data-tree-row]');
    if (row?.parentElement !== e.currentTarget) return;
    handleActivate();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    handleActivate();
  };

  const resolvedIcon = isOpen && iconOpen !== undefined ? iconOpen : icon;

  return (
    <div
      data-slot="tree-item"
      ref={setItem}
      role="treeitem"
      tabIndex={-1}
      aria-labelledby={labelId}
      aria-expanded={hasChildren ? isOpen : undefined}
      aria-selected={hasChildren ? undefined : showSelected}
      aria-level={depth + 1}
      aria-disabled={disabled || undefined}
      data-tree-item=""
      data-value={value}
      onClick={chain(onClick, handleClick)}
      onKeyDown={chain(onKeyDown, handleKeyDown)}
      className="[&:focus-visible>[data-tree-row]]:ring-ring focus-visible:outline-none [&:focus-visible>[data-tree-row]]:ring-1"
      {...props}
    >
      <div
        data-tree-row=""
        className={cn(
          'flex items-center gap-1.5 rounded-md px-1.5 py-1 select-none',
          'transition-colors motion-reduce:transition-none',
          disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-hover cursor-pointer',
          showSelected && 'bg-selected text-foreground hover:bg-selected font-medium',
          className,
        )}
      >
        {hasChildren ? (
          <span
            aria-hidden="true"
            className="text-muted-foreground flex size-4 shrink-0 items-center justify-center"
          >
            {toggleIcon === 'plus-minus' ? (
              isOpen ? (
                <MinusIcon size={12} />
              ) : (
                <PlusIcon size={12} />
              )
            ) : (
              <span
                className={cn(
                  'transition-transform duration-200 motion-reduce:transition-none',
                  isOpen && 'rotate-90',
                )}
              >
                <ChevronRightIcon size={16} />
              </span>
            )}
          </span>
        ) : (
          <span aria-hidden="true" className="size-4 shrink-0" />
        )}

        {resolvedIcon !== undefined && (
          <span
            aria-hidden="true"
            className="text-muted-foreground flex shrink-0 items-center [&_svg]:size-4"
          >
            {resolvedIcon}
          </span>
        )}

        <span id={labelId} data-tree-label="" className="min-w-0 flex-1 truncate">
          {label}
        </span>
      </div>

      {hasChildren && (
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              data-slot="tree-group"
              ref={groupRef}
              data-tree-group=""
              role="group"
              initial={shouldReduceMotion ? false : 'closed'}
              animate="open"
              exit={shouldReduceMotion ? undefined : 'closed'}
              variants={collapse}
              className={cn('ms-3.5 overflow-hidden', showLines && 'border-border border-s')}
              style={{ paddingLeft: Math.max(indent - 8, 4) }}
            >
              <DepthContext value={depth + 1}>{children}</DepthContext>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

TreeRoot.displayName = 'Tree';

const Tree = Object.assign(TreeRoot, {
  Item: TreeItem,
});

export { Tree };
export type { TreeItemProps, TreeProps };
