'use client';

import * as React from 'react';
import { Dialog } from '../components/dialog';
import { Kbd, KbdGroup } from '../components/kbd';
import { cn } from '../lib/cn';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function SearchIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </svg>
  );
}

function CornerDownLeftIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M19 4.5v5.5a4.5 4.5 0 0 1-4.5 4.5H5" />
      <path d="M10 9.5l-5 5 5 5" />
    </svg>
  );
}

interface SearchItem {
  id: string;
  label: string;
  group?: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string[];
  keywords?: string[];
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
}

interface SearchCommandLabels {
  placeholder: string;
  empty: string | ((query: string) => string);
  navigate: string;
  select: string;
  close: string;
  trigger: string;
}

const DEFAULT_LABELS: SearchCommandLabels = {
  placeholder: 'Search…',
  empty: (query) => {
    const term = query.trim();
    return term ? `No results for "${term}". Try a shorter or different term.` : 'No results.';
  },
  navigate: 'navigate',
  select: 'select',
  close: 'close',
  trigger: 'Search',
};

const isMac = () => typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform);

const subscribeToNothing = () => () => {};

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target.closest('input, textarea, select, [contenteditable="true"]') !== null;
};

const findEnabled = (results: SearchItem[], from: number, step: 1 | -1): number => {
  const count = results.length;
  for (let offset = 0; offset < count; offset += 1) {
    const index = (((from + offset * step) % count) + count) % count;
    if (!results[index]?.disabled) return index;
  }
  return -1;
};

const defaultFilter = (item: SearchItem, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [item.label, item.description, ...(item.keywords ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
};

interface SearchCommandItemsContextValue {
  setActiveIndex: (index: number) => void;
  select: (item: SearchItem) => void;
  id: string;
}

interface SearchCommandContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  items: SearchItem[];
  results: SearchItem[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  select: (item: SearchItem) => void;
  labels: SearchCommandLabels;
  hotkey: string;
  modifier: string;
  id: string;
}

const SearchCommandContext = React.createContext<SearchCommandContextValue | null>(null);

const SearchCommandItemsContext = React.createContext<SearchCommandItemsContextValue | null>(null);

const optionId = (id: string, item: SearchItem) => `${id}-${item.id}`;

const useSearchCommand = (): SearchCommandContextValue => {
  const context = React.use(SearchCommandContext);
  if (!context) {
    throw new Error('SearchCommand components must be used within SearchCommand');
  }
  return context;
};

interface SearchCommandProps {
  items: SearchItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  hotkey?: string | null;
  placeholder?: string;
  emptyText?: string;
  filter?: (item: SearchItem, query: string) => boolean;
  onSelect?: (item: SearchItem) => void;
  closeOnSelect?: boolean;
  labels?: Partial<SearchCommandLabels>;
  className?: string;
  children?: React.ReactNode;
}

const SearchCommandRoot = ({
  items,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  hotkey = 'k',
  placeholder,
  emptyText,
  filter = defaultFilter,
  onSelect,
  closeOnSelect = true,
  labels: labelOverrides,
  className,
  children,
}: SearchCommandProps) => {
  const [open, setStoredOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [query, setQueryState] = React.useState('');
  const [storedIndex, setActiveIndex] = React.useState(0);
  const modifier = React.useSyncExternalStore(
    subscribeToNothing,
    () => (isMac() ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  );
  const id = React.useId();

  const setOpen = React.useCallback(
    (next: boolean) => {
      setStoredOpen(next);
      if (!next) {
        setQueryState('');
        setActiveIndex(0);
      }
    },
    [setStoredOpen],
  );

  const setQuery = React.useCallback((next: string) => {
    setQueryState(next);
    setActiveIndex(0);
  }, []);

  React.useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      if (event.key.toLowerCase() !== hotkey.toLowerCase()) return;
      if (!open && isEditableTarget(event.target)) return;
      event.preventDefault();
      setOpen(!open);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hotkey, open, setOpen]);

  const results = React.useMemo(
    () => items.filter((item) => filter(item, query)),
    [items, filter, query],
  );

  const activeIndex =
    results[storedIndex] && !results[storedIndex].disabled
      ? storedIndex
      : results.length
        ? findEnabled(results, Math.min(storedIndex, results.length - 1), 1)
        : -1;

  const select = React.useCallback(
    (item: SearchItem) => {
      if (item.disabled) return;
      item.onSelect?.();
      onSelect?.(item);
      if (closeOnSelect) setOpen(false);
    },
    [closeOnSelect, onSelect, setOpen],
  );

  const labels = React.useMemo<SearchCommandLabels>(
    () => ({
      ...DEFAULT_LABELS,
      ...(placeholder ? { placeholder } : {}),
      ...(emptyText ? { empty: emptyText } : {}),
      ...labelOverrides,
    }),
    [placeholder, emptyText, labelOverrides],
  );

  const value = React.useMemo<SearchCommandContextValue>(
    () => ({
      open,
      setOpen,
      query,
      setQuery,
      items,
      results,
      activeIndex,
      setActiveIndex,
      select,
      labels,
      hotkey: hotkey ?? '',
      modifier,
      id,
    }),
    [
      open,
      setOpen,
      query,
      setQuery,
      items,
      results,
      activeIndex,
      select,
      labels,
      hotkey,
      modifier,
      id,
    ],
  );

  const itemsValue = React.useMemo<SearchCommandItemsContextValue>(
    () => ({ setActiveIndex, select, id }),
    [select, id],
  );

  return (
    <SearchCommandContext value={value}>
      <SearchCommandItemsContext value={itemsValue}>
        <Dialog open={open} onOpenChange={setOpen}>
          <div className={cn('contents', className)}>
            {children ?? (
              <>
                <SearchCommandTrigger />
                <SearchCommandDialog />
              </>
            )}
          </div>
        </Dialog>
      </SearchCommandItemsContext>
    </SearchCommandContext>
  );
};

SearchCommandRoot.displayName = 'SearchCommand';

type SearchCommandTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const SearchCommandTrigger = ({
  className,
  children,
  ref,
  ...props
}: SearchCommandTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const { labels, hotkey, modifier } = useSearchCommand();

  return (
    <Dialog.Trigger
      ref={ref}
      aria-label={labels.trigger}
      className={cn(
        'bg-field hover:bg-field/60 text-muted-foreground hover:text-foreground focus-visible:ring-ring inset-shadow-field inline-flex h-9 w-full max-w-sm items-center gap-2 rounded-md px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      <SearchIcon size={16} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate text-start">{children ?? labels.placeholder}</span>
      {hotkey ? (
        <KbdGroup aria-hidden="true">
          <Kbd size="sm">{modifier}</Kbd>
          <Kbd size="sm">{hotkey.toUpperCase()}</Kbd>
        </KbdGroup>
      ) : null}
    </Dialog.Trigger>
  );
};

SearchCommandTrigger.displayName = 'SearchCommandTrigger';

type SearchCommandDialogProps = React.ComponentProps<typeof Dialog.Content>;

const SearchCommandDialog = ({ className, children, ref, ...props }: SearchCommandDialogProps) => {
  const { labels } = useSearchCommand();

  return (
    <Dialog.Content
      ref={ref}
      aria-label={labels.trigger}
      className={cn(
        'top-[18%] max-w-lg translate-y-0 gap-0 overflow-hidden p-0 [&>button:last-child]:hidden',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <SearchCommandInput />
          <SearchCommandList />
          <SearchCommandFooter />
        </>
      )}
    </Dialog.Content>
  );
};

SearchCommandDialog.displayName = 'SearchCommandDialog';

type SearchCommandInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
>;

const SearchCommandInput = ({
  className,
  onKeyDown,
  ref,
  ...props
}: SearchCommandInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const { query, setQuery, results, activeIndex, setActiveIndex, select, labels, id } =
    useSearchCommand();

  const move = (from: number, step: 1 | -1) => {
    const next = findEnabled(results, from, step);
    if (next !== -1) setActiveIndex(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(activeIndex + 1, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(activeIndex === -1 ? results.length - 1 : activeIndex - 1, -1);
    } else if (event.key === 'Home' && results.length) {
      event.preventDefault();
      move(0, 1);
    } else if (event.key === 'End' && results.length) {
      event.preventDefault();
      move(results.length - 1, -1);
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      const item = results[activeIndex];
      if (!item || item.disabled) return;
      if (item.href && !item.onSelect) {
        const option = document.getElementById(optionId(id, item));
        if (option instanceof HTMLAnchorElement) {
          option.click();
          return;
        }
        select(item);
        window.location.assign(item.href);
        return;
      }
      select(item);
    }
  };

  const activeItem = results[activeIndex];

  return (
    <div className="border-border flex items-center gap-2 border-b px-3">
      <SearchIcon size={16} className="text-muted-foreground shrink-0" />
      <input
        ref={ref}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={`${id}-list`}
        aria-activedescendant={activeItem ? optionId(id, activeItem) : undefined}
        aria-autocomplete="list"
        aria-label={labels.trigger}
        autoComplete="off"
        spellCheck={false}
        placeholder={labels.placeholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        className={cn(
          'text-foreground placeholder:text-muted-foreground h-12 w-full bg-transparent text-base outline-none md:text-sm',
          className,
        )}
        {...props}
      />
    </div>
  );
};

SearchCommandInput.displayName = 'SearchCommandInput';

type SearchCommandListProps = React.HTMLAttributes<HTMLDivElement>;

const SearchCommandList = ({
  className,
  ref,
  ...props
}: SearchCommandListProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { results, activeIndex, id, labels } = useSearchCommand();
  const activeId = results[activeIndex]?.id;

  React.useEffect(() => {
    if (activeId === undefined) return;
    const option = document.getElementById(`${id}-${activeId}`);
    if (option && typeof option.scrollIntoView === 'function') {
      option.scrollIntoView({ block: 'nearest' });
    }
  }, [activeId, id]);

  const groups = React.useMemo(() => {
    const order: string[] = [];
    const byGroup = new Map<string, { item: SearchItem; index: number }[]>();
    results.forEach((item, index) => {
      const key = item.group ?? '';
      if (!byGroup.has(key)) {
        byGroup.set(key, []);
        order.push(key);
      }
      byGroup.get(key)?.push({ item, index });
    });
    return order.map((key) => ({ title: key, entries: byGroup.get(key) ?? [] }));
  }, [results]);

  const empty = results.length === 0;

  return (
    <>
      <div
        ref={ref}
        id={`${id}-list`}
        role="listbox"
        aria-label={labels.trigger}
        hidden={empty}
        className={cn('max-h-80 overflow-y-auto p-2', className)}
        {...props}
      >
        {groups.map((group) => (
          <div key={group.title || 'ungrouped'} role="group" aria-label={group.title || undefined}>
            {group.title ? (
              <p
                aria-hidden="true"
                className="text-muted-foreground px-2 pt-2 pb-1 font-mono text-[11px]"
              >
                {group.title}
              </p>
            ) : null}
            {group.entries.map(({ item, index }) => (
              <SearchCommandItem
                key={item.id}
                item={item}
                index={index}
                active={index === activeIndex}
              />
            ))}
          </div>
        ))}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true">
        {empty ? <SearchCommandEmpty /> : null}
      </div>
    </>
  );
};

SearchCommandList.displayName = 'SearchCommandList';

interface SearchCommandItemProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onSelect'> {
  item: SearchItem;
  index?: number;
  active?: boolean;
}

const useItemPosition = (
  item: SearchItem,
  index: number | undefined,
  active: boolean | undefined,
): { index: number; active: boolean } => {
  if (index !== undefined && active !== undefined) return { index, active };
  const context = React.use(SearchCommandContext);
  const resolved = index ?? context?.results.indexOf(item) ?? -1;
  return { index: resolved, active: active ?? resolved === context?.activeIndex };
};

const SearchCommandItemBase = ({
  item,
  index: indexProp,
  active: activeProp,
  className,
  ref,
  ...props
}: SearchCommandItemProps & { ref?: React.Ref<HTMLElement> }) => {
  const actions = React.use(SearchCommandItemsContext);
  if (!actions) {
    throw new Error('SearchCommand components must be used within SearchCommand');
  }
  const { setActiveIndex, select, id } = actions;
  const { index, active } = useItemPosition(item, indexProp, activeProp);
  const asLink = Boolean(item.href) && !item.onSelect;

  const shared = {
    id: optionId(id, item),
    role: 'option',
    'aria-selected': active,
    'aria-disabled': item.disabled || undefined,
    'data-active': active ? '' : undefined,
    'data-disabled': item.disabled ? '' : undefined,
    onMouseMove: () => {
      if (!item.disabled && !active && index !== -1) setActiveIndex(index);
    },
    onClick: (event: React.MouseEvent) => {
      if (item.disabled) {
        event.preventDefault();
        return;
      }
      if (asLink) {
        select(item);
        return;
      }
      event.preventDefault();
      select(item);
    },
    className: cn(
      'text-foreground data-[active]:bg-secondary flex w-full cursor-default items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40',
      className,
    ),
  };

  const content = (
    <>
      {item.icon ? (
        <span className="text-muted-foreground flex shrink-0 [&>svg]:size-4">{item.icon}</span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{item.label}</span>
        {item.description ? (
          <span className="text-muted-foreground truncate text-xs">{item.description}</span>
        ) : null}
      </span>
      {item.shortcut?.length ? (
        <KbdGroup aria-hidden="true" className="shrink-0">
          {item.shortcut.map((key) => (
            <Kbd key={key} size="sm">
              {key}
            </Kbd>
          ))}
        </KbdGroup>
      ) : null}
    </>
  );

  if (asLink) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={item.href}
        {...shared}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </a>
    );
  }

  return (
    <div ref={ref as React.Ref<HTMLDivElement>} {...shared} {...props}>
      {content}
    </div>
  );
};

SearchCommandItemBase.displayName = 'SearchCommandItem';

const SearchCommandItem = React.memo(SearchCommandItemBase);

SearchCommandItem.displayName = 'SearchCommandItem';

type SearchCommandEmptyProps = React.HTMLAttributes<HTMLParagraphElement>;

const SearchCommandEmpty = ({
  className,
  children,
  ref,
  ...props
}: SearchCommandEmptyProps & { ref?: React.Ref<HTMLParagraphElement> }) => {
  const { labels, query } = useSearchCommand();
  const message = typeof labels.empty === 'function' ? labels.empty(query) : labels.empty;

  return (
    <p
      ref={ref}
      className={cn('text-muted-foreground px-2 py-8 text-center text-sm', className)}
      {...props}
    >
      {children ?? message}
    </p>
  );
};

SearchCommandEmpty.displayName = 'SearchCommandEmpty';

type SearchCommandFooterProps = React.HTMLAttributes<HTMLDivElement>;

const SearchCommandFooter = ({
  className,
  children,
  ref,
  ...props
}: SearchCommandFooterProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { labels } = useSearchCommand();

  return (
    <div
      ref={ref}
      className={cn(
        'border-border text-muted-foreground flex items-center gap-4 border-t px-3 py-2 text-xs',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <span className="flex items-center gap-1.5">
            <KbdGroup aria-hidden="true">
              <Kbd size="sm">↑</Kbd>
              <Kbd size="sm">↓</Kbd>
            </KbdGroup>
            {labels.navigate}
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd size="sm" aria-hidden="true">
              <CornerDownLeftIcon size={10} />
            </Kbd>
            {labels.select}
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd size="sm" aria-hidden="true">
              esc
            </Kbd>
            {labels.close}
          </span>
        </>
      )}
    </div>
  );
};

SearchCommandFooter.displayName = 'SearchCommandFooter';

const SearchCommand = Object.assign(SearchCommandRoot, {
  Trigger: SearchCommandTrigger,
  Dialog: SearchCommandDialog,
  Input: SearchCommandInput,
  List: SearchCommandList,
  Item: SearchCommandItem,
  Empty: SearchCommandEmpty,
  Footer: SearchCommandFooter,
});

export { SearchCommand, useSearchCommand };
export type {
  SearchCommandDialogProps,
  SearchCommandEmptyProps,
  SearchCommandFooterProps,
  SearchCommandInputProps,
  SearchCommandItemProps,
  SearchCommandLabels,
  SearchCommandListProps,
  SearchCommandProps,
  SearchCommandTriggerProps,
  SearchItem,
};
