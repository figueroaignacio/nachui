'use client';

import * as React from 'react';
import { cn } from '../lib/cn';
import { resolveDirection } from '../lib/direction';
import { useFormReset } from '../lib/form-control';
import { useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type InputOTPPattern = 'digits' | 'alphanumeric' | RegExp;

const PATTERNS: Record<'digits' | 'alphanumeric', RegExp> = {
  digits: /^[0-9]$/,
  alphanumeric: /^[a-zA-Z0-9]$/,
};

function allows(pattern: InputOTPPattern, char: string) {
  const regex = typeof pattern === 'string' ? PATTERNS[pattern] : pattern;
  regex.lastIndex = 0;
  return regex.test(char);
}

function sanitize(raw: string, pattern: InputOTPPattern) {
  return Array.from(raw)
    .filter((char) => allows(pattern, char))
    .join('');
}

type InputOTPVariant = 'lock' | 'plain';

const DIGITS = '0123456789';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ROW = 36;

function wheelFor(pattern: InputOTPPattern, char: string) {
  const letters = char && char === char.toLowerCase() ? LETTERS.toLowerCase() : LETTERS;
  const faces = Array.from(DIGITS + letters).filter((face) => allows(pattern, face));
  if (char && !faces.includes(char)) faces.push(char);
  return faces;
}

const LOCK =
  "[--lock-edge:color-mix(in_oklab,var(--foreground)_16%,var(--secondary))] [--lock-mark:var(--foreground)] from-card to-secondary gap-1 rounded-2xl bg-linear-to-b px-3.5 py-3 shadow-[0_0_0_1px_var(--lock-edge),0_3px_0_var(--lock-edge),0_12px_18px_-8px_rgb(0_0_0/0.16)] dark:[--lock-edge:color-mix(in_oklab,var(--foreground)_22%,var(--card))] data-[complete]:[--lock-mark:var(--success-text)] data-[invalid]:[--lock-edge:var(--destructive-text)] data-[invalid]:[--lock-mark:var(--destructive-text)] before:absolute before:start-1 before:top-1/2 before:-translate-y-1/2 before:border-y-[5px] before:border-s-[6px] before:border-y-transparent before:border-s-(--lock-mark) before:content-[''] after:absolute after:end-1 after:top-1/2 after:-translate-y-1/2 after:border-y-[5px] after:border-e-[6px] after:border-y-transparent after:border-e-(--lock-mark) after:content-['']";

const WHEEL =
  "bg-card h-24 w-10 overflow-hidden rounded-[7px] shadow-[0_0_0_1px_var(--lock-edge)] inset-shadow-none max-[360px]:w-9 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-[linear-gradient(color-mix(in_oklab,var(--card)_52%,transparent)_31%,transparent_33%_67%,color-mix(in_oklab,var(--card)_52%,transparent)_69%),linear-gradient(color-mix(in_oklab,var(--foreground)_24%,transparent),transparent_32%_68%,color-mix(in_oklab,var(--foreground)_24%,transparent))] after:content-[''] dark:after:bg-[linear-gradient(var(--background),color-mix(in_oklab,var(--card)_52%,transparent)_31%,transparent_33%_67%,color-mix(in_oklab,var(--card)_52%,transparent)_69%,var(--background))]";

type Selection = { start: number; end: number };

type InputOTPContextValue = {
  chars: string[];
  selection: Selection | null;
  invalid: boolean;
  disabled: boolean;
  variant: InputOTPVariant;
  pattern: InputOTPPattern;
};

const InputOTPContext = React.createContext<InputOTPContextValue | null>(null);

const useInputOTPContext = () => {
  const context = React.use(InputOTPContext);
  if (!context) {
    throw new Error('InputOTP parts must be used within InputOTP');
  }
  return context;
};

interface InputOTPProps extends Omit<
  React.ComponentProps<'div'>,
  'onChange' | 'defaultValue' | 'children' | 'id' | 'autoFocus'
> {
  length?: number;
  variant?: InputOTPVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  pattern?: InputOTPPattern;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  autoFocus?: boolean;
  form?: string;
  id?: string;
  inputClassName?: string;
  children?: React.ReactNode;
}

const InputOTPRoot = ({
  length = 6,
  variant = 'lock',
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onComplete,
  pattern = 'digits',
  disabled = false,
  name,
  required,
  autoFocus,
  form,
  id,
  dir = 'ltr',
  className,
  inputClassName,
  children,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputOTPProps) => {
  const [storedValue, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const value = storedValue.slice(0, length);
  const [selection, setSelection] = React.useState<Selection | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const pendingCaret = React.useRef<number | null>(null);
  const invalid = ariaInvalid === true || ariaInvalid === 'true';

  const setInputRef = useComposedRef<HTMLInputElement>(inputRef, ref);

  useFormReset(inputRef, () => setValue(defaultValue), form);

  React.useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const sync = React.useCallback(() => {
    const input = inputRef.current;
    if (!input || input.ownerDocument.activeElement !== input) {
      setSelection(null);
      return;
    }
    const filled = input.value.length;
    let start = input.selectionStart ?? filled;
    let end = input.selectionEnd ?? start;
    if (start === end) {
      if (start < filled) {
        end = start + 1;
        input.setSelectionRange(start, end);
      } else if (filled >= length && filled > 0) {
        start = filled - 1;
        end = filled;
        input.setSelectionRange(start, end);
      }
    }
    setSelection((previous) =>
      previous && previous.start === start && previous.end === end ? previous : { start, end },
    );
  }, [length]);

  const moveTo = React.useCallback(
    (index: number) => {
      const input = inputRef.current;
      if (!input) return;
      const filled = input.value.length;
      const target = Math.max(0, Math.min(index, filled));
      input.setSelectionRange(target, target);
      sync();
    },
    [sync],
  );

  React.useEffect(() => {
    const doc = inputRef.current?.ownerDocument;
    if (!doc) return;
    doc.addEventListener('selectionchange', sync);
    return () => doc.removeEventListener('selectionchange', sync);
  }, [sync]);

  React.useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || input.ownerDocument.activeElement !== input) return;
    if (pendingCaret.current !== null) {
      const caret = Math.min(pendingCaret.current, input.value.length);
      pendingCaret.current = null;
      input.setSelectionRange(caret, caret);
    }
    sync();
  }, [value, sync]);

  const commit = (next: string) => {
    if (next === value) {
      pendingCaret.current = null;
      return;
    }
    setValue(next);
    if (next.length === length) onComplete?.(next);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const raw = input.value;
    const clean = sanitize(raw, pattern).slice(0, length);
    const inputType = (event.nativeEvent as InputEvent).inputType;
    if (clean !== raw && (inputType === 'insertText' || inputType === 'insertCompositionText')) {
      input.value = value;
      if (selection) input.setSelectionRange(selection.start, selection.end);
      return;
    }
    commit(clean);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const input = event.currentTarget;
    const pasted = sanitize(event.clipboardData.getData('text/plain'), pattern);
    if (!pasted) return;
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? start;
    const next =
      pasted.length >= length
        ? pasted.slice(0, length)
        : (value.slice(0, start) + pasted + value.slice(end)).slice(0, length);
    pendingCaret.current = pasted.length >= length ? length : start + pasted.length;
    commit(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    const current = selection?.start ?? value.length;
    const rtl = resolveDirection(rootRef.current) === 'rtl';
    let target: number | null = null;
    if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = value.length;
    else if (event.key === 'ArrowLeft') target = rtl ? current + 1 : current - 1;
    else if (event.key === 'ArrowRight') target = rtl ? current - 1 : current + 1;
    if (target === null) return;
    event.preventDefault();
    moveTo(target);
  };

  const selectAfterRelease = (index: number) => {
    moveTo(index);
    setTimeout(() => {
      const input = inputRef.current;
      if (!input || input.ownerDocument.activeElement !== input) return;
      if (input.selectionStart !== Math.min(index, input.value.length)) moveTo(index);
    });
  };

  const handleClick = (event: React.MouseEvent<HTMLInputElement>) => {
    const slots = rootRef.current?.querySelectorAll<HTMLElement>('[data-slot="input-otp-slot"]');
    if (!slots || slots.length === 0) return;
    let nearest: { index: number; distance: number } | null = null;
    for (const slot of slots) {
      const rect = slot.getBoundingClientRect();
      if (rect.width === 0) continue;
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(event.clientX - center);
      const index = Number(slot.dataset.index);
      if (!nearest || distance < nearest.distance) nearest = { index, distance };
    }
    if (nearest) selectAfterRelease(nearest.index);
  };

  const chars = React.useMemo(
    () => Array.from({ length }, (_, index) => value[index] ?? ''),
    [value, length],
  );

  const context = React.useMemo<InputOTPContextValue>(
    () => ({ chars, selection, invalid, disabled, variant, pattern }),
    [chars, selection, invalid, disabled, variant, pattern],
  );

  return (
    <InputOTPContext value={context}>
      <div
        ref={rootRef}
        dir={dir}
        data-slot="input-otp"
        data-variant={variant}
        data-disabled={disabled ? '' : undefined}
        data-invalid={invalid ? '' : undefined}
        data-complete={value.length === length ? '' : undefined}
        className={cn(
          'relative flex w-fit items-center gap-2 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
          variant === 'lock' && LOCK,
          className,
        )}
        {...props}
      >
        {children ?? (
          <InputOTPGroup>
            {chars.map((_, index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        )}
        <input
          ref={setInputRef}
          id={id}
          type="text"
          name={name}
          form={form}
          value={value}
          required={required}
          disabled={disabled}
          autoComplete="one-time-code"
          autoCorrect="off"
          autoCapitalize="off"
          inputMode={pattern === 'digits' ? 'numeric' : 'text'}
          maxLength={length}
          pattern={required ? `.{${length}}` : undefined}
          spellCheck={false}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          data-slot="input-otp-input"
          onChange={handleChange}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
          onFocus={() => moveTo(value.length)}
          onBlur={() => setSelection(null)}
          onSelect={sync}
          className={cn(
            'absolute inset-0 z-10 size-full cursor-text appearance-none border-0 bg-transparent p-0 font-mono text-base tracking-[-0.5em] text-transparent caret-transparent outline-none [-webkit-text-fill-color:transparent] selection:bg-transparent selection:text-transparent disabled:cursor-not-allowed',
            inputClassName,
          )}
        />
      </div>
    </InputOTPContext>
  );
};
InputOTPRoot.displayName = 'InputOTP';

type InputOTPGroupProps = React.ComponentProps<'div'> & {};

const InputOTPGroup = ({ className, ...props }: InputOTPGroupProps) => {
  const { variant } = useInputOTPContext();
  return (
    <div
      data-slot="input-otp-group"
      className={cn('flex items-center gap-2', variant === 'lock' && 'gap-[3px]', className)}
      {...props}
    />
  );
};

type InputOTPSlotProps = React.ComponentProps<'div'> & {
  index: number;
};

const InputOTPWheel = ({ char, caret }: { char: string; caret: boolean }) => {
  const { pattern } = useInputOTPContext();
  const faces = React.useMemo(() => wheelFor(pattern, char), [pattern, char]);
  const row = char ? faces.indexOf(char) + 1 : 0;
  const rows = ['', ...faces, faces[0] ?? ''];

  return (
    <span
      data-slot="input-otp-wheel"
      style={{ transform: `translateY(${-row * ROW}px)` }}
      className="absolute inset-x-0 top-[calc(50%-18px)] flex flex-col font-semibold transition-transform duration-500 ease-[cubic-bezier(0.3,1.25,0.5,1)] motion-reduce:transition-none"
    >
      {rows.map((face, index) => (
        <span
          key={index}
          data-face={index === row ? undefined : face || '·'}
          className="grid h-9 shrink-0 place-items-center data-[face]:before:content-[attr(data-face)]"
        >
          {index === row &&
            (char || (
              <span
                className={
                  caret
                    ? 'bg-foreground h-6 w-px animate-pulse motion-reduce:animate-none'
                    : 'bg-muted-foreground size-1 rounded-full'
                }
              />
            ))}
        </span>
      ))}
    </span>
  );
};

const InputOTPSlot = ({ index, className, ...props }: InputOTPSlotProps) => {
  const { chars, selection, invalid, disabled, variant } = useInputOTPContext();
  const char = chars[index] ?? '';
  const collapsed = selection !== null && selection.start === selection.end;
  const active =
    selection !== null &&
    !disabled &&
    (collapsed ? index === selection.start : index >= selection.start && index < selection.end);

  return (
    <div
      aria-hidden="true"
      data-slot="input-otp-slot"
      data-index={index}
      data-active={active ? '' : undefined}
      data-filled={char ? '' : undefined}
      data-state={active ? 'active' : 'inactive'}
      className={cn(
        'bg-field text-foreground inset-shadow-field relative flex h-12 w-11 items-center justify-center rounded-md font-mono text-xl tabular-nums transition-shadow duration-150',
        variant === 'lock' && WHEEL,
        active && 'ring-ring ring-2',
        invalid && (variant === 'plain' || active) && 'ring-destructive ring-2',
        className,
      )}
      {...props}
    >
      {variant === 'lock' ? (
        <InputOTPWheel char={char} caret={active && collapsed} />
      ) : (
        <>
          {char}
          {active && collapsed && !char ? (
            <span className="bg-foreground h-6 w-px animate-pulse motion-reduce:animate-none" />
          ) : null}
        </>
      )}
    </div>
  );
};

type InputOTPSeparatorProps = React.ComponentProps<'div'> & {};

const InputOTPSeparator = ({ className, ...props }: InputOTPSeparatorProps) => {
  const { variant } = useInputOTPContext();
  return (
    <div
      role="separator"
      data-slot="input-otp-separator"
      className={cn(
        'bg-border-interactive h-px w-3 shrink-0',
        variant === 'lock' && 'w-0.5 bg-transparent',
        className,
      )}
      {...props}
    />
  );
};

const InputOTP = Object.assign(InputOTPRoot, {
  Group: InputOTPGroup,
  Slot: InputOTPSlot,
  Separator: InputOTPSeparator,
});

export { InputOTP };
export type {
  InputOTPGroupProps,
  InputOTPPattern,
  InputOTPProps,
  InputOTPSeparatorProps,
  InputOTPSlotProps,
  InputOTPVariant,
};
