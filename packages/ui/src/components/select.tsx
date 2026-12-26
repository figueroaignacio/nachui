'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { type HTMLMotionProps, motion, useReducedMotion, type Variants } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { getNavigationIndex, isTypeaheadKey, useTypeahead } from '../lib/collection';
import { FloatingPortal, useFloating } from '../lib/floating';
import {
  LISTBOX_STYLE,
  type ListboxName,
  listboxNameFor,
  listboxStill,
  listboxVariants,
} from '../lib/listbox';
import { flip, floatingOrigin, springs, still } from '../lib/motion';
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

type SelectVariant = 'window' | 'plain';

interface SelectContextValue {
  variant: SelectVariant;
  value: string;
  selectValue: (value: string) => void;
  isOpen: boolean;
  openMenu: () => void;
  closeMenu: (options?: { restoreFocus?: boolean }) => void;
  toggleMenu: () => void;
  disabled: boolean;
  labels: ReadonlyMap<string, string>;
  registerItem: (value: string, label: string) => () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  listRef: React.RefObject<HTMLDivElement | null>;
  triggerId: string;
  contentId: string;
  layer: ReturnType<typeof useLayer>;
}

interface SelectGroupContextValue {
  labelId: string;
  registerLabel: () => () => void;
}

interface SelectProps extends Omit<React.ComponentProps<'div'>, 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  variant?: SelectVariant;
  name?: string;
  required?: boolean;
}

interface SelectTriggerProps
  extends React.ComponentProps<'button'>, VariantProps<typeof selectTriggerVariants> {
  placeholder?: string;
}

interface SelectContentProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'id'> {
  children?: React.ReactNode;
  sideOffset?: number;
}

interface SelectItemProps extends React.ComponentProps<'div'> {
  value: string;
  textValue?: string;
  disabled?: boolean;
}

type SelectGroupProps = React.ComponentProps<'div'>;
type SelectLabelProps = Omit<React.ComponentProps<'div'>, 'id'>;
type SelectSeparatorProps = React.ComponentProps<'div'>;

const selectTriggerVariants = cva(
  [
    'bg-field inset-shadow-field text-foreground flex w-full items-center justify-between gap-2 rounded-md text-start transition-[color,box-shadow] outline-none',
    'hover:bg-hover-layer',
    'focus-visible:ring-ring focus-visible:ring-2',
    'aria-invalid:ring-2 aria-invalid:ring-destructive',
    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
    'data-[placeholder=true]:text-muted-foreground',
  ],
  {
    variants: {
      size: {
        sm: 'h-8 px-2.5 text-xs',
        default: 'h-9 px-3 text-sm',
        lg: 'h-10 px-4 text-base',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

const ICON_STYLE = { willChange: 'transform' } as const;

const SelectContext = React.createContext<SelectContextValue | null>(null);

const SelectGroupContext = React.createContext<SelectGroupContextValue | null>(null);

const useSelectContext = (): SelectContextValue => {
  const context = React.use(SelectContext);
  if (!context) throw new Error('Select parts must be used within Select');
  return context;
};

const noop = () => undefined;

function getOptions(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])'),
  );
}

function focusOption(container: HTMLElement | null, value: string) {
  const options = getOptions(container);
  const selected = options.find((option) => option.dataset.value === value);
  (selected ?? options[0])?.focus();
}

function focusOptionWhenShown(
  listRef: React.RefObject<HTMLElement | null>,
  value: string,
  attempts = 6,
) {
  requestAnimationFrame(() => {
    const list = listRef.current;
    focusOption(list, value);
    if (attempts > 0 && list && !list.contains(document.activeElement)) {
      focusOptionWhenShown(listRef, value, attempts - 1);
    }
  });
}

const SelectRoot = ({
  children,
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  variant = 'window',
  name,
  required,
  className,
  ...props
}: SelectProps) => {
  const [value, setValue] = useControllableState({
    value: controlledValue,
    defaultValue,
    onChange: onValueChange,
  });
  const [isOpen, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [labels, setLabels] = React.useState<ReadonlyMap<string, string>>(() => new Map());
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const layer = useLayer(isOpen, false, listRef);

  const openMenu = React.useCallback(() => {
    if (!disabled) setOpen(true);
  }, [disabled, setOpen]);

  const closeMenu = React.useCallback(
    (options?: { restoreFocus?: boolean }) => {
      setOpen(false);
      if (options?.restoreFocus !== false) triggerRef.current?.focus();
    },
    [setOpen],
  );

  const toggleMenu = React.useCallback(() => {
    if (disabled) return;
    setOpen(!isOpen);
  }, [disabled, isOpen, setOpen]);

  const selectValue = React.useCallback(
    (next: string) => {
      setValue(next);
      closeMenu();
    },
    [setValue, closeMenu],
  );

  const registerItem = React.useCallback((itemValue: string, label: string) => {
    setLabels((prev) => {
      if (prev.get(itemValue) === label) return prev;
      const next = new Map(prev);
      next.set(itemValue, label);
      return next;
    });
    return () => {
      setLabels((prev) => {
        if (!prev.has(itemValue)) return prev;
        const next = new Map(prev);
        next.delete(itemValue);
        return next;
      });
    };
  }, []);

  const id = React.useId();
  const triggerId = `select-trigger-${id}`;
  const contentId = `select-content-${id}`;

  const contextValue = React.useMemo(
    () => ({
      variant,
      value,
      selectValue,
      isOpen,
      openMenu,
      closeMenu,
      toggleMenu,
      disabled,
      labels,
      registerItem,
      triggerRef,
      listRef,
      triggerId,
      contentId,
      layer,
    }),
    [
      variant,
      value,
      selectValue,
      isOpen,
      openMenu,
      closeMenu,
      toggleMenu,
      disabled,
      labels,
      registerItem,
      triggerId,
      contentId,
      layer,
    ],
  );

  return (
    <SelectContext value={contextValue}>
      <div data-slot="select" className={cn('relative w-full', className)} {...props}>
        {children}
        {(name || required) && (
          <input
            aria-hidden="true"
            tabIndex={-1}
            name={name}
            value={value}
            required={required}
            disabled={disabled}
            onChange={noop}
            onFocus={() => triggerRef.current?.focus()}
            className="pointer-events-none absolute start-0 bottom-0 h-px w-full opacity-0"
          />
        )}
      </div>
    </SelectContext>
  );
};

const SelectTrigger = ({
  className,
  size,
  placeholder,
  children,
  onClick,
  onKeyDown,
  disabled: disabledProp,
  ref,
  ...props
}: SelectTriggerProps) => {
  const {
    value,
    labels,
    isOpen,
    toggleMenu,
    openMenu,
    disabled,
    triggerRef,
    triggerId,
    contentId,
    listRef,
    closeMenu,
    layer,
  } = useSelectContext();

  React.useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  const label = value ? labels.get(value) : undefined;
  const showPlaceholder = !label;

  const handleClick = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      const opening = !isOpen;
      toggleMenu();
      if (opening) focusOptionWhenShown(listRef, value);
    },
    [onClick, toggleMenu, isOpen, listRef, value],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      if (isOpen && e.key === 'Escape') {
        if (!layer.isTopmost()) return;
        e.preventDefault();
        closeMenu();
        return;
      }
      if (isOpen && e.key === 'Tab') {
        closeMenu({ restoreFocus: false });
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
        focusOptionWhenShown(listRef, value);
      }
    },
    [onKeyDown, openMenu, closeMenu, isOpen, layer, listRef, value],
  );

  return (
    <button
      data-slot="select-trigger"
      ref={triggerRef}
      type="button"
      role="combobox"
      id={triggerId}
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-controls={isOpen ? contentId : undefined}
      data-placeholder={showPlaceholder}
      data-state={isOpen ? 'open' : 'closed'}
      disabled={disabled || disabledProp}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
    >
      <span className="truncate">{children ?? label ?? placeholder ?? ' '}</span>
      <motion.span
        aria-hidden="true"
        variants={flip}
        animate={isOpen ? 'open' : 'closed'}
        transition={springs.snappy}
        style={ICON_STYLE}
        className="text-muted-foreground flex shrink-0"
      >
        <ChevronDownIcon size={16} className="size-4" />
      </motion.span>
    </button>
  );
};

const WINDOW_PADDING = 5;
const WINDOW_REACH = 184;
const WINDOW_ENOUGH = 160;
const WINDOW_MAX = 288;
const VIEWPORT_PADDING = 8;
const FAR_STEP = 0.06;
const FAR_LIMIT = 0.72;

const WINDOW_CSS =
  '@keyframes nachui-select-window{from{clip-path:inset(var(--window-top) 5px var(--window-bottom) 5px round 8px)}to{clip-path:inset(-24px -24px -40px -24px)}}';

const windowVariants: Variants = {
  open: { opacity: 1, scale: 1, y: 0, visibility: 'visible', transition: still },
  closed: {
    opacity: 0,
    scale: 1,
    y: 0,
    transition: { duration: 0.12 },
    transitionEnd: { visibility: 'hidden' },
  },
};

interface WindowPlace {
  top: number;
  left: number;
  width: number;
  height: number;
  above: number;
  below: number;
}

function clampBetween(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function placeWindow(trigger: HTMLElement, list: HTMLElement, value: string) {
  const anchor = trigger.getBoundingClientRect();
  const computed = getComputedStyle(trigger);
  const width = anchor.width + WINDOW_PADDING * 2;

  list.style.width = `${width}px`;
  list.style.setProperty('--window-item', `${anchor.height}px`);
  list.style.setProperty('--window-inset', computed.paddingInlineStart || '12px');
  list.style.setProperty('--window-text', computed.fontSize || '14px');

  const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
  const chosen = options.findIndex((option) => option.dataset.value === value);
  options.forEach((option, index) => {
    const distance = chosen === -1 ? 0 : Math.abs(index - chosen);
    option.style.setProperty('--far', Math.max(FAR_LIMIT, 1 - distance * FAR_STEP).toFixed(2));
  });

  const target = options[chosen] ?? getOptions(list)[0];
  const itemTop = target?.offsetTop ?? WINDOW_PADDING;
  const itemHeight = target?.offsetHeight ?? anchor.height;
  const natural = list.scrollHeight;
  const floor = (document.documentElement.clientHeight || window.innerHeight) - VIEWPORT_PADDING;
  const ideal = anchor.top + (anchor.height - itemHeight) / 2 - itemTop;

  let top = Math.max(ideal, VIEWPORT_PADDING, anchor.top - WINDOW_REACH);
  let height = Math.min(ideal + natural, floor, anchor.bottom + WINDOW_REACH) - top;
  if (height < Math.min(natural, WINDOW_ENOUGH)) {
    height = Math.min(natural, WINDOW_MAX, floor - VIEWPORT_PADDING);
    top = clampBetween(ideal, VIEWPORT_PADDING, floor - height);
  }

  const listWidth = list.offsetWidth || width;
  const aligned =
    computed.direction === 'rtl'
      ? anchor.right + WINDOW_PADDING - listWidth
      : anchor.left - WINDOW_PADDING;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;

  list.style.maxHeight = `${height}px`;
  list.scrollTo?.({ top: top - ideal, behavior: 'instant' });

  const place: WindowPlace = {
    top,
    left: clampBetween(aligned, 2, viewportWidth - listWidth - 2),
    width,
    height,
    above: clampBetween(anchor.top - top, 0, height),
    below: clampBetween(top + height - anchor.bottom, 0, height),
  };
  return { place, anchorTop: anchor.top };
}

function useWindowPlace(
  open: boolean,
  triggerRef: React.RefObject<HTMLElement | null>,
  listRef: React.RefObject<HTMLElement | null>,
  value: string,
  itemCount: number,
) {
  const [place, setPlace] = React.useState<WindowPlace | null>(null);

  React.useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const list = listRef.current;
    if (!open || !trigger || !list) return;
    let anchorTop = 0;
    let frame = 0;

    const settle = () => {
      const next = placeWindow(trigger, list, value);
      anchorTop = next.anchorTop;
      setPlace(next.place);
    };
    const follow = () => {
      frame = 0;
      const top = trigger.getBoundingClientRect().top;
      const moved = top - anchorTop;
      if (moved === 0) return;
      anchorTop = top;
      setPlace((current) => (current ? { ...current, top: current.top + moved } : current));
    };
    const handleScroll = (event: Event) => {
      if (event.target === list) return;
      if (!frame) frame = requestAnimationFrame(follow);
    };

    settle();
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('resize', settle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('resize', settle);
    };
  }, [open, triggerRef, listRef, value, itemCount]);

  return place;
}

const SelectContent = ({
  children,
  className,
  sideOffset = 4,
  style,
  onKeyDown,
  onClick,
  ref,
  ...props
}: SelectContentProps) => {
  const {
    variant,
    value,
    isOpen,
    closeMenu,
    selectValue,
    contentId,
    triggerId,
    triggerRef,
    listRef,
    labels,
    layer,
  } = useSelectContext();
  const shouldReduceMotion = useReducedMotion();
  const setList = useComposedRef<HTMLDivElement>(listRef, ref);
  const typeahead = useTypeahead();
  const [triggerWidth, setTriggerWidth] = React.useState<number>();
  const [name, setName] = React.useState<ListboxName>({ 'aria-labelledby': triggerId });
  const { style: floatingStyle, side } = useFloating({
    open: isOpen && variant === 'plain',
    anchorRef: triggerRef,
    floatingRef: listRef,
    side: 'bottom',
    align: 'start',
    sideOffset,
  });
  const position = side === 'top' ? 'top' : 'bottom';
  const windowed = variant === 'window';
  const place = useWindowPlace(isOpen && windowed, triggerRef, listRef, value, labels.size);
  const windowStyle = {
    position: 'fixed',
    top: place?.top ?? 0,
    left: place?.left ?? 0,
    width: place?.width,
    maxHeight: place?.height,
    '--window-top': `${place?.above ?? 0}px`,
    '--window-bottom': `${place?.below ?? 0}px`,
  } as React.CSSProperties;

  const closeWithoutFocus = React.useCallback(
    () => closeMenu({ restoreFocus: false }),
    [closeMenu],
  );

  useClickOutside(listRef, triggerRef, closeWithoutFocus, isOpen, layer.isInsideUpperLayer);

  React.useLayoutEffect(() => {
    const trigger = triggerRef.current;
    setName(listboxNameFor(trigger, triggerId));
    if (!isOpen || !trigger) return;
    const measure = () => setTriggerWidth(trigger.offsetWidth || undefined);
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(trigger);
    return () => observer?.disconnect();
  }, [isOpen, triggerRef, triggerId]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const options = getOptions(listRef.current);
    const currentIndex = options.findIndex((option) => option === document.activeElement);

    if (isTypeaheadKey(event, typeahead.isTyping())) {
      event.preventDefault();
      typeahead
        .search(
          event.key,
          options,
          currentIndex,
          (option) => labels.get(option.dataset.value ?? '') ?? option.textContent?.trim() ?? '',
        )
        ?.focus();
      return;
    }

    switch (event.key) {
      case 'Escape':
        if (!layer.isTopmost()) return;
        event.preventDefault();
        closeMenu();
        return;
      case 'Tab':
        closeMenu();
        return;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const active = options[currentIndex];
        if (active?.dataset.value !== undefined) selectValue(active.dataset.value);
        return;
      }
    }

    const nextIndex = getNavigationIndex(event.key, currentIndex, options.length);
    if (nextIndex === null) return;
    event.preventDefault();
    options[nextIndex]?.focus();
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (!option || option.getAttribute('aria-disabled') === 'true') return;
    if (option.dataset.value !== undefined) selectValue(option.dataset.value);
  };

  return (
    <FloatingPortal>
      {windowed && (
        <style href="nachui-select" precedence="default">
          {WINDOW_CSS}
        </style>
      )}
      <motion.div
        data-slot="select-content"
        data-variant={variant}
        ref={setList}
        id={contentId}
        role="listbox"
        {...name}
        aria-hidden={!isOpen}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        onClick={chain(onClick, handleClick)}
        variants={
          shouldReduceMotion ? listboxStill : windowed ? windowVariants : listboxVariants[position]
        }
        initial={false}
        animate={isOpen ? 'open' : 'closed'}
        style={
          windowed
            ? { ...style, ...windowStyle }
            : {
                ...style,
                ...floatingStyle,
                visibility: undefined,
                width: triggerWidth,
                ...LISTBOX_STYLE,
              }
        }
        className={cn(
          'bg-popover text-popover-foreground z-500 overflow-y-auto overscroll-contain shadow-md outline-none',
          windowed
            ? '[scrollbar-width:none] rounded-xl p-[5px] [&::-webkit-scrollbar]:hidden'
            : 'max-h-[min(18rem,var(--available-height,18rem))] rounded-md p-1',
          windowed &&
            isOpen &&
            'motion-safe:animate-[nachui-select-window_0.26s_cubic-bezier(0.2,0.9,0.3,1)]',
          !windowed && floatingOrigin[position],
          !isOpen && 'pointer-events-none',
          className,
        )}
        inert={!isOpen}
        {...props}
      >
        {children}
      </motion.div>
    </FloatingPortal>
  );
};

const SelectItem = ({
  value,
  children,
  textValue,
  disabled = false,
  className,
  ref,
  ...props
}: SelectItemProps) => {
  const { value: selectedValue, registerItem, variant } = useSelectContext();
  const windowed = variant === 'window';
  const itemRef = React.useRef<HTMLDivElement>(null);
  const setItem = useComposedRef<HTMLDivElement>(itemRef, ref);
  const isSelected = selectedValue === value;

  const staticLabel = textValue ?? (typeof children === 'string' ? children : undefined);

  React.useLayoutEffect(() => {
    const label = staticLabel ?? itemRef.current?.textContent ?? '';
    return registerItem(value, label.trim());
  }, [value, staticLabel, registerItem]);

  return (
    <div
      data-slot="select-item"
      ref={setItem}
      role="option"
      aria-selected={isSelected}
      aria-disabled={disabled || undefined}
      data-value={value}
      data-selected={isSelected}
      tabIndex={-1}
      className={cn(
        'relative flex cursor-pointer items-center gap-2 py-1.5 outline-none select-none',
        windowed
          ? 'min-h-(--window-item,2.25rem) rounded-md ps-(--window-inset,0.75rem) pe-[calc(var(--window-inset,0.75rem)+1.5rem)] text-[length:var(--window-text,0.875rem)] opacity-[var(--far,1)] transition-[color,background-color,opacity] duration-150 hover:opacity-100 focus:opacity-100 data-[selected=true]:font-medium data-[selected=true]:shadow-[0_0_0_2px_var(--primary)]'
          : 'rounded-sm ps-2 pe-8 text-sm transition-colors duration-150',
        'hover:bg-hover focus:bg-hover',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
      {...props}
    >
      <span className="flex-1 truncate">{children}</span>
      {isSelected && (
        <span
          className={cn(
            'absolute flex items-center',
            windowed ? 'end-(--window-inset,0.75rem)' : 'end-2',
          )}
          aria-hidden="true"
        >
          <CheckIcon size={16} className="size-4" />
        </span>
      )}
    </div>
  );
};

const SelectGroup = ({ className, ...props }: SelectGroupProps) => {
  const labelId = React.useId();
  const [labelCount, setLabelCount] = React.useState(0);

  const registerLabel = React.useCallback(() => {
    setLabelCount((count) => count + 1);
    return () => setLabelCount((count) => count - 1);
  }, []);

  const contextValue = React.useMemo(() => ({ labelId, registerLabel }), [labelId, registerLabel]);

  return (
    <SelectGroupContext value={contextValue}>
      <div
        data-slot="select-group"
        role="group"
        aria-labelledby={labelCount > 0 ? labelId : undefined}
        className={cn('flex flex-col', className)}
        {...props}
      />
    </SelectGroupContext>
  );
};

const SelectLabel = ({ className, ...props }: SelectLabelProps) => {
  const { variant } = useSelectContext();
  const group = React.use(SelectGroupContext);
  const registerLabel = group?.registerLabel;

  React.useLayoutEffect(() => registerLabel?.(), [registerLabel]);

  return (
    <div
      data-slot="select-label"
      id={group?.labelId}
      role="presentation"
      className={cn(
        'text-muted-foreground py-1.5 text-xs font-medium',
        variant === 'window' ? 'px-(--window-inset,0.75rem)' : 'px-2',
        className,
      )}
      {...props}
    />
  );
};

const SelectSeparator = ({ className, ...props }: SelectSeparatorProps) => (
  <div
    data-slot="select-separator"
    role="separator"
    aria-orientation="horizontal"
    className={cn('bg-border/50 my-1 h-px', className)}
    {...props}
  />
);

SelectRoot.displayName = 'Select';

const Select = Object.assign(SelectRoot, {
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
  Group: SelectGroup,
  Label: SelectLabel,
  Separator: SelectSeparator,
});

export { Select, selectTriggerVariants };
export type {
  SelectContentProps,
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectVariant,
};
