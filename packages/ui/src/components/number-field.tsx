'use client';

import * as React from 'react';
import { flushSync } from 'react-dom';
import { cn } from '../lib/cn';
import { FormValue, useFormReset } from '../lib/form-control';
import { decimalsOf } from '../lib/number';
import { assignRef } from '../lib/overlay';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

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

type NumberFieldVariant = 'rocker' | 'plain';

interface NumberFieldProps extends Omit<
  React.ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'id'
> {
  variant?: NumberFieldVariant;
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  format?: Intl.NumberFormatOptions;
  locale?: string | string[];
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  allowWheel?: boolean;
  id?: string;
}

type NumberFieldGroupProps = React.ComponentProps<'div'>;

type NumberFieldInputProps = Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'type' | 'min' | 'max' | 'step'
>;

type NumberFieldButtonProps = React.ComponentProps<'button'>;

interface ForwardedAria {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
}

interface NumberFieldContextValue {
  variant: NumberFieldVariant;
  inputId: string;
  setInputElement: (node: HTMLInputElement | null) => void;
  value: number | null;
  text: string;
  formatted: string | undefined;
  min?: number;
  max?: number;
  step: number;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  inputMode: 'numeric' | 'decimal';
  canIncrement: boolean;
  canDecrement: boolean;
  aria: ForwardedAria;
  setDraft: (draft: string) => void;
  commit: () => void;
  stepBy: (amount: number) => boolean;
  onInputKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

const REPEAT_DELAY_MS = 400;
const REPEAT_EVERY_MS = 100;

const NumberFieldContext = React.createContext<NumberFieldContextValue | null>(null);

function useNumberFieldContext(): NumberFieldContextValue {
  const context = React.use(NumberFieldContext);
  if (!context) throw new Error('NumberField parts must be used within NumberField');
  return context;
}

function createParser(locale: string | string[], format: Intl.NumberFormatOptions | undefined) {
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: true,
    minimumFractionDigits: 1,
  }).formatToParts(-11111.1);
  const group = parts.find((part) => part.type === 'group')?.value ?? ',';
  const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.';
  const digitFormatter = new Intl.NumberFormat(locale, { useGrouping: false });
  const digits = new Map(
    Array.from({ length: 10 }, (_, digit) => [digitFormatter.format(digit), String(digit)]),
  );
  const percent = format?.style === 'percent';

  return (text: string): number | null => {
    let source = Array.from(text.trim())
      .map((character) => digits.get(character) ?? character)
      .join('');
    if (!source) return null;
    const negative = /^\(.*\)$/.test(source) || /[-−]/.test(source);
    source = source.split(group).join('').replace(/\s/g, '').split(decimal).join('.');
    const cleaned = source.replace(/[^0-9.]/g, '');
    if (!/^(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
    let parsed = Number(cleaned);
    if (negative) parsed = -parsed;
    if (percent) parsed /= 100;
    return parsed;
  };
}

interface IntlEntry {
  formatter: Intl.NumberFormat;
  parse: (text: string) => number | null;
}

const intlCache = new Map<string, IntlEntry>();

function getIntl(locale: string | string[], format: Intl.NumberFormatOptions | undefined) {
  const key = `${String(locale)}|${JSON.stringify(format ?? {})}`;
  const cached = intlCache.get(key);
  if (cached) return cached;
  const entry = {
    formatter: new Intl.NumberFormat(locale, format),
    parse: createParser(locale, format),
  };
  intlCache.set(key, entry);
  return entry;
}

function NumberFieldRoot({
  variant = 'rocker',
  value: valueProp,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep = 10,
  format,
  locale = 'en-US',
  name,
  form,
  required = false,
  disabled = false,
  readOnly = false,
  allowWheel = false,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  className,
  children,
  ref,
  ...props
}: NumberFieldProps) {
  const [value, setValue] = useControllableState<number | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });
  const [draft, setDraft] = React.useState<string | null>(null);
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const valueRef = React.useRef(value);
  const initialRef = React.useRef(defaultValue ?? null);
  const { formatter, parse } = getIntl(locale, format);

  React.useLayoutEffect(() => {
    valueRef.current = value;
  });

  const update = (next: number | null) => {
    valueRef.current = next;
    setValue(next);
  };

  const normalize = (raw: number) => {
    const base = min ?? 0;
    let next = raw;
    if (step > 0) {
      next = base + Math.round((raw - base) / step) * step;
      next = Number(next.toFixed(Math.max(decimalsOf(step), decimalsOf(base))));
    }
    if (max !== undefined) next = Math.min(next, max);
    if (min !== undefined) next = Math.max(next, min);
    return next;
  };

  const readCurrent = () => {
    if (draft === null) return valueRef.current;
    const parsed = parse(draft);
    return parsed === null || Number.isNaN(parsed) ? valueRef.current : parsed;
  };

  const interactive = !disabled && !readOnly;

  const stepBy = (amount: number) => {
    if (!interactive) return false;
    const current = readCurrent();
    const next = current === null ? normalize(min ?? 0) : normalize(current + amount);
    setDraft(null);
    if (next === valueRef.current) return false;
    update(next);
    return true;
  };

  const setTo = (target: number) => {
    setDraft(null);
    if (target !== valueRef.current) update(target);
  };

  const commit = () => {
    if (draft === null) return;
    const parsed = parse(draft);
    setDraft(null);
    if (parsed === null) {
      if (valueRef.current !== null) update(null);
      return;
    }
    if (Number.isNaN(parsed)) return;
    const next = normalize(parsed);
    if (next !== valueRef.current) update(next);
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      flushSync(commit);
      return;
    }
    if (!interactive) return;
    const amount = event.shiftKey ? largeStep : step;
    switch (event.key) {
      case 'ArrowUp':
        stepBy(amount);
        break;
      case 'ArrowDown':
        stepBy(-amount);
        break;
      case 'PageUp':
        stepBy(largeStep);
        break;
      case 'PageDown':
        stepBy(-largeStep);
        break;
      case 'Home':
        if (min === undefined) return;
        setTo(min);
        break;
      case 'End':
        if (max === undefined) return;
        setTo(max);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const stepRef = React.useRef(stepBy);
  React.useLayoutEffect(() => {
    stepRef.current = stepBy;
  });

  React.useEffect(() => {
    const input = inputRef.current;
    if (!allowWheel || !input) return;
    const handleWheel = (event: WheelEvent) => {
      if (input.ownerDocument.activeElement !== input || event.deltaY === 0) return;
      event.preventDefault();
      stepRef.current(event.deltaY < 0 ? step : -step);
    };
    input.addEventListener('wheel', handleWheel, { passive: false });
    return () => input.removeEventListener('wheel', handleWheel);
  }, [allowWheel, step]);

  useFormReset(
    rootRef,
    () => {
      setDraft(null);
      update(initialRef.current);
    },
    form,
  );

  const formatted = value === null ? undefined : formatter.format(value);
  const integerOnly = Number.isInteger(step) && (min ?? -1) >= 0 && format?.style !== 'percent';

  const context: NumberFieldContextValue = {
    variant,
    inputId,
    setInputElement: (node) => {
      inputRef.current = node;
    },
    value,
    text: draft ?? formatted ?? '',
    formatted,
    min,
    max,
    step,
    disabled,
    readOnly,
    required,
    inputMode: integerOnly ? 'numeric' : 'decimal',
    canIncrement: interactive && (value === null || max === undefined || value < max),
    canDecrement: interactive && (value === null || min === undefined || value > min),
    aria: {
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
    },
    setDraft,
    commit,
    stepBy,
    onInputKeyDown,
  };

  const setRootRef = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    assignRef(ref, node);
  };

  return (
    <NumberFieldContext value={context}>
      <div
        ref={setRootRef}
        data-slot="number-field"
        data-variant={variant}
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnly ? '' : undefined}
        className={cn('relative flex flex-col gap-1.5', className)}
        {...props}
      >
        {children}
        <FormValue
          name={name}
          value={value === null ? '' : String(value)}
          form={form}
          disabled={disabled}
        />
      </div>
    </NumberFieldContext>
  );
}
NumberFieldRoot.displayName = 'NumberField';

const PLAIN = cn(
  'bg-field inset-shadow-field overflow-hidden rounded-md transition-[color,box-shadow]',
  'hover:bg-hover-layer focus-within:ring-ring focus-within:ring-2',
  'has-[[aria-invalid=true]]:ring-destructive has-[[aria-invalid=true]]:ring-2',
);

const ROCKER = cn(
  'bg-card rounded-lg [--rocker-side:color-mix(in_oklab,var(--foreground)_24%,var(--card))]',
  'shadow-[0_0_0_1px_var(--rocker-side),0_3px_0_1px_var(--rocker-side)]',
  'origin-bottom transition-[rotate] duration-200 ease-[cubic-bezier(0.3,1.7,0.5,1)] motion-reduce:transition-none',
  '[--tilt:1.4deg] rtl:[--tilt:-1.4deg] motion-reduce:[--tilt:0deg]',
  'has-[[data-slot=number-field-increment]:enabled:active]:rotate-(--tilt) has-[[data-slot=number-field-increment]:enabled:active]:duration-75',
  'has-[[data-slot=number-field-decrement]:enabled:active]:-rotate-(--tilt) has-[[data-slot=number-field-decrement]:enabled:active]:duration-75',
);

function NumberFieldGroup({ className, ref, ...props }: NumberFieldGroupProps) {
  const { variant, disabled } = useNumberFieldContext();

  return (
    <div
      ref={ref}
      data-slot="number-field-group"
      data-variant={variant}
      data-disabled={disabled ? '' : undefined}
      className={cn(
        'group/number-field-group text-foreground flex h-9 w-full items-stretch',
        variant === 'rocker' ? ROCKER : PLAIN,
        'data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

function NumberFieldInput({
  className,
  onChange,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: NumberFieldInputProps) {
  const context = useNumberFieldContext();

  const setInputRef = (node: HTMLInputElement | null) => {
    context.setInputElement(node);
    assignRef(ref, node);
  };

  return (
    <input
      {...context.aria}
      id={context.inputId}
      required={context.required || undefined}
      {...props}
      ref={setInputRef}
      type="text"
      role="spinbutton"
      inputMode={context.inputMode}
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      value={context.text}
      disabled={context.disabled}
      readOnly={context.readOnly}
      aria-valuenow={context.value ?? undefined}
      aria-valuemin={context.min}
      aria-valuemax={context.max}
      aria-valuetext={context.formatted}
      data-slot="number-field-input"
      className={cn(
        'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground w-full min-w-0 flex-1 bg-transparent px-3 text-center text-base tabular-nums outline-none md:text-sm',
        'disabled:cursor-not-allowed',
        'group-data-[variant=rocker]/number-field-group:bg-field group-data-[variant=rocker]/number-field-group:inset-shadow-field group-data-[variant=rocker]/number-field-group:focus:ring-ring group-data-[variant=rocker]/number-field-group:my-1 group-data-[variant=rocker]/number-field-group:rounded-sm group-data-[variant=rocker]/number-field-group:transition-[box-shadow] group-data-[variant=rocker]/number-field-group:focus:ring-2',
        'group-data-[variant=rocker]/number-field-group:aria-invalid:ring-destructive group-data-[variant=rocker]/number-field-group:aria-invalid:ring-2',
        className,
      )}
      onChange={(event) => {
        onChange?.(event);
        context.setDraft(event.target.value);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        context.commit();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) context.onInputKeyDown(event);
      }}
    />
  );
}

function useRepeatPress(action: () => boolean) {
  const actionRef = React.useRef(action);

  React.useLayoutEffect(() => {
    actionRef.current = action;
  });

  const [controller] = React.useState(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const stop = () => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };

    const start = () => {
      stop();
      if (!actionRef.current()) return;
      const tick = () => {
        if (!actionRef.current()) {
          stop();
          return;
        }
        timer = setTimeout(tick, REPEAT_EVERY_MS);
      };
      timer = setTimeout(tick, REPEAT_DELAY_MS);
      window.addEventListener('pointerup', stop);
      window.addEventListener('pointercancel', stop);
    };

    return { start, stop };
  });

  React.useEffect(() => controller.stop, [controller]);

  return controller;
}

function NumberFieldStepper({
  direction,
  className,
  children,
  onPointerDown,
  onPointerLeave,
  onClick,
  ref,
  ...props
}: NumberFieldButtonProps & { direction: 1 | -1 }) {
  const context = useNumberFieldContext();
  const enabled = direction === 1 ? context.canIncrement : context.canDecrement;
  const repeat = useRepeatPress(() => context.stepBy(direction * context.step));
  const increment = direction === 1;

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={increment ? 'Increase' : 'Decrease'}
      aria-controls={context.inputId}
      {...props}
      ref={ref}
      disabled={!enabled}
      data-slot={increment ? 'number-field-increment' : 'number-field-decrement'}
      data-disabled={enabled ? undefined : ''}
      className={cn(
        'text-muted-foreground flex w-9 shrink-0 cursor-pointer items-center justify-center bg-transparent transition-colors outline-none select-none',
        'hover:bg-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-50',
        increment ? 'border-s' : 'border-e',
        'group-data-[variant=rocker]/number-field-group:text-foreground group-data-[variant=rocker]/number-field-group:relative group-data-[variant=rocker]/number-field-group:rounded-lg group-data-[variant=rocker]/number-field-group:border-0 group-data-[variant=rocker]/number-field-group:before:absolute group-data-[variant=rocker]/number-field-group:before:inset-x-0 group-data-[variant=rocker]/number-field-group:before:-inset-y-1.5',
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || event.button !== 0 || !enabled) return;
        event.preventDefault();
        repeat.start();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        repeat.stop();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && event.detail === 0) context.stepBy(direction * context.step);
      }}
    >
      {children ??
        (increment ? (
          <PlusIcon size={16} className="size-4" />
        ) : (
          <MinusIcon size={16} className="size-4" />
        ))}
    </button>
  );
}

function NumberFieldIncrement(props: NumberFieldButtonProps) {
  return <NumberFieldStepper direction={1} {...props} />;
}

function NumberFieldDecrement(props: NumberFieldButtonProps) {
  return <NumberFieldStepper direction={-1} {...props} />;
}

const NumberField = Object.assign(NumberFieldRoot, {
  Group: NumberFieldGroup,
  Input: NumberFieldInput,
  Increment: NumberFieldIncrement,
  Decrement: NumberFieldDecrement,
});

export { NumberField };
export type {
  NumberFieldButtonProps,
  NumberFieldGroupProps,
  NumberFieldInputProps,
  NumberFieldProps,
  NumberFieldVariant,
};
