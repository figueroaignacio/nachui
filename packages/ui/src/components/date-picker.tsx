'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { format, type PlainDate, startOfMonth, today as getToday, type Weekday } from '../lib/date';
import { type Direction, resolveDirection, useDirection } from '../lib/direction';
import { FormValue, useFormReset } from '../lib/form-control';
import { springs } from '../lib/motion';
import { assignRef, useIsClient } from '../lib/overlay';
import { useControllableState } from '../lib/use-controllable-state';
import { Calendar, type DateRange } from './calendar';
import { Popover } from './popover';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function CalendarIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <rect x="4" y="5" width="16" height="15.5" rx="4.5" />
      <path d="M8.5 3.5v3" />
      <path d="M15.5 3.5v3" />
      <path d="M4 10h16" />
      <path d="M12 15h.01" />
    </svg>
  );
}

const datePickerTriggerVariants = cva(
  [
    'bg-field inset-shadow-field text-foreground flex w-full items-center gap-2 rounded-md text-start transition-[color,box-shadow] outline-none',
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

type DatePickerVariant = 'hanging' | 'plain';

type PresetValue<T> = T | (() => T);

interface DatePickerPreset<T> {
  label: string;
  value: PresetValue<T>;
}

interface DatePickerBaseProps
  extends
    Omit<
      React.ComponentProps<'button'>,
      'value' | 'defaultValue' | 'onChange' | 'children' | 'dir' | 'name' | 'form'
    >,
    VariantProps<typeof datePickerTriggerVariants> {
  variant?: DatePickerVariant;
  placeholder?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  form?: string;
  required?: boolean;
  closeOnSelect?: boolean;
  numberOfMonths?: number;
  min?: PlainDate;
  max?: PlainDate;
  isDateDisabled?: (date: PlainDate) => boolean;
  locale?: string;
  weekStartsOn?: Weekday;
  today?: PlainDate;
  showOutsideDays?: boolean;
  dir?: Direction;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
  showFooter?: boolean;
  todayLabel?: string;
  clearLabel?: string;
  dialogLabel?: string;
  calendarClassName?: string;
}

interface DatePickerSingleProps extends DatePickerBaseProps {
  mode?: 'single';
  value?: PlainDate | null;
  defaultValue?: PlainDate | null;
  onValueChange?: (value: PlainDate | null) => void;
  presets?: ReadonlyArray<DatePickerPreset<PlainDate>>;
  rangeSeparator?: never;
}

interface DatePickerRangeProps extends DatePickerBaseProps {
  mode: 'range';
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null) => void;
  presets?: ReadonlyArray<DatePickerPreset<DateRange>>;
  rangeSeparator?: string;
}

type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;

type PickerValue = PlainDate | DateRange | null;

const footerButtonClass = cn(
  'text-foreground inline-flex h-8 items-center justify-center rounded-md px-3 text-xs font-medium outline-none transition-colors',
  'hover:bg-hover ring-offset-background focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2',
  'disabled:pointer-events-none disabled:opacity-50',
);

const RINGS = 9;
const SWING_FROM = { rotateX: -50 } as const;
const SWING_TO = { rotateX: 0 } as const;
const SWING_STYLE = { transformPerspective: 800 } as const;

const leafSize = {
  sm: 'h-5 w-4.5 text-[10px]',
  default: 'h-5.5 w-5 text-[11px]',
  lg: 'h-6 w-5.5 text-xs',
} as const;

function DayLeaf({ day, size }: { day: number | null; size: keyof typeof leafSize }) {
  return (
    <span
      aria-hidden="true"
      data-slot="date-picker-leaf"
      className={cn(
        'bg-card text-foreground ring-border-interactive before:bg-primary relative flex shrink-0 items-end justify-center overflow-hidden rounded-xs pb-0.75 leading-none font-semibold tabular-nums ring-1 before:absolute before:inset-x-0 before:top-0 before:h-1.25',
        leafSize[size],
      )}
    >
      {day}
    </span>
  );
}

function HangingPaper({ rings, children }: { rings: number; children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      data-slot="date-picker-paper"
      initial={shouldReduceMotion ? false : SWING_FROM}
      animate={SWING_TO}
      transition={springs.gentle}
      style={SWING_STYLE}
      className="bg-card before:bg-card after:bg-secondary relative isolate mb-2 flex min-h-0 origin-top flex-col rounded-t-sm rounded-b-lg shadow-md before:absolute before:inset-x-1 before:top-full before:h-1 before:rounded-b-lg before:shadow-sm after:absolute after:inset-x-2 after:top-full after:-z-1 after:h-2 after:rounded-b-lg after:shadow-sm"
    >
      <div
        aria-hidden="true"
        data-slot="date-picker-rings"
        className="pointer-events-none absolute inset-x-8 -top-5.5 z-2 flex h-9 justify-between group-data-[side=top]/picker:-top-2.5 group-data-[side=top]/picker:h-6.5"
      >
        {Array.from({ length: rings }, (_, ring) => (
          <span
            key={ring}
            className="from-muted-foreground via-border to-muted-foreground w-1 rounded-full bg-linear-to-r max-sm:nth-[n+10]:hidden"
          />
        ))}
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain rounded-[inherit] pt-4">
        {children}
      </div>
    </motion.div>
  );
}

function startOf(value: PickerValue) {
  if (!value) return null;
  return typeof value === 'string' ? value : value.start;
}

const DatePicker = (props: DatePickerProps) => {
  const {
    variant = 'hanging',
    mode = 'single',
    value: valueProp,
    defaultValue,
    onValueChange,
    presets,
    placeholder,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    name,
    form,
    required,
    disabled,
    closeOnSelect = true,
    numberOfMonths,
    min,
    max,
    isDateDisabled,
    locale,
    weekStartsOn,
    today: todayProp,
    showOutsideDays,
    dir,
    previousMonthLabel,
    nextMonthLabel,
    showFooter = false,
    todayLabel = 'Today',
    clearLabel = 'Clear date',
    dialogLabel,
    calendarClassName,
    size,
    className,
    rangeSeparator = ' - ',
    ref,
    ...triggerProps
  } = props;

  const [value, setValue] = useControllableState<PickerValue>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange as ((value: PickerValue) => void) | undefined,
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [month, setMonth] = React.useState<PlainDate | null>(null);
  const [contentDir, setContentDir] = React.useState<Direction | undefined>(dir);
  const [labelled, setLabelled] = React.useState(false);

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const valueId = React.useId();
  const isClient = useIsClient();
  const direction = useDirection(dir);

  useFormReset(wrapperRef, () => setValue(defaultValue ?? null), form);

  React.useLayoutEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    setLabelled(
      Boolean(
        trigger.labels?.length ||
        trigger.hasAttribute('aria-label') ||
        trigger.hasAttribute('aria-labelledby'),
      ),
    );
  }, []);

  React.useLayoutEffect(() => {
    if (!open) return;
    setContentDir(resolveDirection(triggerRef.current, direction));
    setMonth((current) => current ?? startOfMonth(startOf(value) ?? todayProp ?? getToday()));
  }, [open, direction, value, todayProp]);

  const handleOpenChange = (next: boolean) => {
    if (disabled && next) return;
    if (!next) setMonth(null);
    setOpen(next);
  };

  const close = () => {
    setOpen(false);
    setMonth(null);
    triggerRef.current?.focus();
  };

  const commit = (next: PickerValue) => {
    setValue(next);
    const start = startOf(next);
    if (start) setMonth(startOfMonth(start));
    if (closeOnSelect && next) close();
  };

  const isDisabled = (date: PlainDate) =>
    Boolean((min && date < min) || (max && date > max) || isDateDisabled?.(date));

  const todayDate = open ? (todayProp ?? getToday()) : null;

  const handleContentFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    event.currentTarget
      .querySelector<HTMLButtonElement>('[data-slot="calendar-day"][tabindex="0"]')
      ?.focus();
  };

  const formatted = (() => {
    if (!value || (!isClient && locale === undefined)) return null;
    if (typeof value === 'string') return format(value, locale, { dateStyle: 'medium' });
    return `${format(value.start, locale, { dateStyle: 'medium' })}${rangeSeparator}${format(
      value.end,
      locale,
      { dateStyle: 'medium' },
    )}`;
  })();

  const formValue =
    mode === 'range'
      ? value && typeof value !== 'string'
        ? [value.start, value.end]
        : []
      : typeof value === 'string'
        ? value
        : '';

  const hanging = variant === 'hanging';
  const months = numberOfMonths ?? (mode === 'range' ? 2 : 1);
  const leafDate = startOf(value);

  const calendarShared = {
    variant: hanging ? ('pad' as const) : ('plain' as const),
    month: month ?? undefined,
    onMonthChange: setMonth,
    numberOfMonths: months,
    min,
    max,
    isDateDisabled,
    locale,
    weekStartsOn,
    today: todayProp,
    showOutsideDays,
    dir: contentDir,
    previousMonthLabel,
    nextMonthLabel,
    className: cn(
      hanging &&
        'm-0 bg-transparent pt-3 shadow-none before:hidden after:hidden [&>[data-slot=calendar-rings]]:hidden',
      calendarClassName,
    ),
  };

  const panel = (
    <div className="flex flex-col sm:flex-row">
      {presets && presets.length > 0 && (
        <div
          data-slot="date-picker-presets"
          className="border-border flex flex-row flex-wrap gap-0.5 border-b p-1 sm:w-36 sm:flex-col sm:border-e sm:border-b-0"
        >
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              data-slot="date-picker-preset"
              onClick={() =>
                commit(typeof preset.value === 'function' ? preset.value() : preset.value)
              }
              className="text-foreground hover:bg-hover focus-visible:bg-hover flex items-center rounded-sm px-2 py-1.5 text-start text-sm transition-colors outline-none"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-col">
        {mode === 'range' ? (
          <Calendar
            {...calendarShared}
            mode="range"
            value={value && typeof value !== 'string' ? value : null}
            onValueChange={commit}
          />
        ) : (
          <Calendar
            {...calendarShared}
            mode="single"
            value={typeof value === 'string' ? value : null}
            onValueChange={commit}
          />
        )}
        {showFooter && (
          <div
            data-slot="date-picker-footer"
            className="border-border flex items-center justify-between gap-2 border-t p-2"
          >
            <button
              type="button"
              data-slot="date-picker-today"
              disabled={!todayDate || isDisabled(todayDate)}
              onClick={() => {
                if (!todayDate) return;
                commit(mode === 'range' ? { start: todayDate, end: todayDate } : todayDate);
              }}
              className={footerButtonClass}
            >
              {todayLabel}
            </button>
            <button
              type="button"
              data-slot="date-picker-clear"
              disabled={!value}
              onClick={() => setValue(null)}
              className={footerButtonClass}
            >
              {clearLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={wrapperRef}
      data-slot="date-picker"
      data-variant={variant}
      data-state={open ? 'open' : 'closed'}
      className="relative w-full [&>span]:flex"
    >
      <Popover open={open} onOpenChange={handleOpenChange}>
        <Popover.Trigger
          {...triggerProps}
          ref={(node: HTMLButtonElement | null) => {
            triggerRef.current = node;
            assignRef(ref, node);
          }}
          data-slot="date-picker-trigger"
          data-placeholder={!formatted}
          disabled={disabled}
          aria-describedby={
            labelled && formatted
              ? cn(triggerProps['aria-describedby'], valueId)
              : triggerProps['aria-describedby']
          }
          className={cn(datePickerTriggerVariants({ size }), className)}
        >
          {hanging ? (
            <DayLeaf day={leafDate ? Number(leafDate.slice(-2)) : null} size={size ?? 'default'} />
          ) : (
            <CalendarIcon size={16} className="text-muted-foreground size-4 shrink-0" />
          )}
          <span id={valueId} data-slot="date-picker-value" className="flex-1 truncate">
            {formatted ?? placeholder ?? ' '}
          </span>
        </Popover.Trigger>
        <Popover.Content
          data-slot="date-picker-content"
          variant="plain"
          aria-label={dialogLabel}
          dir={contentDir}
          onFocus={handleContentFocus}
          sideOffset={hanging ? 14 : undefined}
          className={cn(
            'w-auto max-w-[calc(100vw-1rem)] p-0',
            hanging &&
              'group/picker flex flex-col overflow-visible rounded-none bg-transparent shadow-none',
          )}
        >
          {hanging ? <HangingPaper rings={months * RINGS}>{panel}</HangingPaper> : panel}
        </Popover.Content>
      </Popover>
      <FormValue
        name={name}
        value={formValue}
        required={required}
        disabled={disabled}
        form={form}
        onFocus={() => triggerRef.current?.focus()}
      />
    </div>
  );
};

export { DatePicker, datePickerTriggerVariants };
export type {
  DatePickerPreset,
  DatePickerProps,
  DatePickerRangeProps,
  DatePickerSingleProps,
  DatePickerVariant,
};
