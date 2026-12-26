'use client';

import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { useFormStatus } from 'react-dom';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';
import { Button, type ButtonProps } from './button';
import { Field, type FieldProps, useFieldContext } from './field';

type FormErrors = Record<string, string[]>;
type FormErrorsInput = Record<string, string | readonly string[] | null | undefined>;
type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>;
type FormVariant = 'flags' | 'plain';
type FormValidationMode = 'onSubmit' | 'onBlur' | 'onChange';

interface FormSchemaIssue {
  path: readonly PropertyKey[];
  message: string;
}

type FormSchemaResult<T> =
  | { success: true; data: T }
  | { success: false; error: { issues: readonly FormSchemaIssue[] } };

interface FormSchema<T> {
  safeParse: (data: unknown) => FormSchemaResult<T>;
}

interface FormContextValue {
  errors: FormErrors;
  submitted: boolean;
  submitting: boolean;
  getErrors: (name: string) => string[];
  focusField: (name: string) => void;
  validate: () => boolean;
}

interface FormInternalValue extends FormContextValue {
  variant: FormVariant;
  flagLabel: string;
  showSummary: boolean;
  summary: Array<{ name: string; message: string; id: string | undefined }>;
  register: (name: string, controlId: string) => () => void;
}

const FormContext = React.createContext<FormInternalValue | null>(null);

function useFormInternal(): FormInternalValue {
  const context = React.use(FormContext);
  if (!context) throw new Error('Form parts must be used within Form');
  return context;
}

function useFormContext(): FormContextValue {
  const { errors, submitted, submitting, getErrors, focusField, validate } = useFormInternal();
  return { errors, submitted, submitting, getErrors, focusField, validate };
}

function useFormField(name: string) {
  const { getErrors } = useFormInternal();
  const errors = getErrors(name);
  return { name, errors, invalid: errors.length > 0 };
}

const EMPTY: string[] = [];

function normalizeErrors(input: FormErrorsInput | null | undefined): FormErrors {
  const result: FormErrors = {};
  if (!input) return result;
  for (const [name, value] of Object.entries(input)) {
    const messages = (typeof value === 'string' ? [value] : (value ?? [])).filter(Boolean);
    if (messages.length > 0) result[name] = [...messages];
  }
  return result;
}

function mergeErrors(...sources: FormErrors[]): FormErrors {
  const result: FormErrors = {};
  for (const source of sources) {
    for (const [name, messages] of Object.entries(source)) {
      result[name] = [...new Set([...(result[name] ?? []), ...messages])];
    }
  }
  return result;
}

function readValues(form: HTMLFormElement): FormValues {
  const values: FormValues = {};
  for (const [key, value] of new FormData(form)) {
    const current = values[key];
    if (current === undefined) values[key] = value;
    else values[key] = Array.isArray(current) ? [...current, value] : [current, value];
  }
  return values;
}

type ValidatableElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function isValidatable(element: Element): element is ValidatableElement {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

function labelSource(element: ValidatableElement): HTMLElement | null {
  const label = element.labels?.[0];
  if (label) return label;
  const labelledBy = element.getAttribute('aria-labelledby')?.split(/\s+/)[0];
  return labelledBy ? element.ownerDocument.getElementById(labelledBy) : null;
}

function labelText(element: ValidatableElement) {
  const source = labelSource(element);
  let text = element.getAttribute('aria-label') ?? '';
  if (source) {
    const copy = source.cloneNode(true) as HTMLElement;
    for (const hidden of Array.from(copy.querySelectorAll('[aria-hidden="true"]'))) hidden.remove();
    text = copy.textContent ?? '';
  }
  text = text
    .replace(/\(optional\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s:?.*]+$/, '');
  if (!text || text.length > 40) return undefined;
  const second = text.charAt(1);
  const acronym = second !== second.toLowerCase();
  return acronym ? text : text.charAt(0).toLowerCase() + text.slice(1);
}

function controlType(element: ValidatableElement) {
  if (element instanceof HTMLSelectElement) return 'select';
  if (element instanceof HTMLTextAreaElement) return 'textarea';
  return element.type;
}

const DATE_TYPES = new Set(['date', 'month', 'week', 'datetime-local']);

function missingMessage(element: ValidatableElement, type: string) {
  const label = labelText(element);
  if (type === 'checkbox') return 'Select this option to continue.';
  if (type === 'radio') return 'Select an option.';
  if (type === 'file') return 'Choose a file.';
  if (type === 'select') return label ? `Select ${label}.` : 'Select an option.';
  return label ? `Enter ${label}.` : 'Fill in this field.';
}

function typeMismatchMessage(type: string) {
  if (type === 'email') return 'Enter an email address, like name@example.com';
  if (type === 'url') return 'Enter a full URL, like https://example.com';
  return 'Check the format of this value.';
}

function rangeMessage(type: string, edge: 'min' | 'max', limit: string | null) {
  const atLeast = edge === 'min';
  if (DATE_TYPES.has(type)) {
    return atLeast ? `Enter a date on or after ${limit}.` : `Enter a date on or before ${limit}.`;
  }
  if (type === 'time') {
    return atLeast ? `Enter a time at or after ${limit}.` : `Enter a time at or before ${limit}.`;
  }
  return atLeast ? `Enter a number of at least ${limit}.` : `Enter a number up to ${limit}.`;
}

function stepMessage(element: ValidatableElement, type: string) {
  const step = element.getAttribute('step');
  if (type !== 'number' && type !== 'range') return 'Choose one of the allowed values.';
  if (!step || step === '1') return 'Enter a whole number.';
  return `Enter a number in steps of ${step}.`;
}

function patternMessage(element: ValidatableElement) {
  const hint = element.getAttribute('title')?.trim();
  if (hint) return hint;
  if (element.getAttribute('aria-describedby')) return 'Use the format shown below.';
  return 'Check the format of this value.';
}

function fallbackMessage(element: ValidatableElement) {
  const validity = element.validity;
  const type = controlType(element);
  if (validity.valueMissing) return missingMessage(element, type);
  if (validity.typeMismatch) return typeMismatchMessage(type);
  if (validity.badInput) {
    return type === 'number' ? 'Enter a number.' : 'Check the format of this value.';
  }
  if (validity.tooShort) return `Use at least ${element.getAttribute('minlength')} characters.`;
  if (validity.tooLong) return `Use at most ${element.getAttribute('maxlength')} characters.`;
  if (validity.rangeUnderflow) return rangeMessage(type, 'min', element.getAttribute('min'));
  if (validity.rangeOverflow) return rangeMessage(type, 'max', element.getAttribute('max'));
  if (validity.stepMismatch) return stepMessage(element, type);
  if (validity.patternMismatch) return patternMessage(element);
  return 'Check this value.';
}

type FormMessageGetter = (element: ValidatableElement) => string | undefined;

function nativeErrors(form: HTMLFormElement, getMessage?: FormMessageGetter): FormErrors {
  const errors: FormErrors = {};
  for (const element of Array.from(form.elements)) {
    if (!isValidatable(element) || !element.name || !element.willValidate) continue;
    if (element.validity.valid || errors[element.name]) continue;
    const custom = element.validity.customError ? element.validationMessage : undefined;
    errors[element.name] = [custom || getMessage?.(element) || fallbackMessage(element)];
  }
  return errors;
}

function schemaErrors<T>(schema: FormSchema<T>, values: FormValues) {
  const result = schema.safeParse(values);
  if (result.success) return { errors: {} as FormErrors, data: result.data };
  const errors: FormErrors = {};
  for (const issue of result.error.issues) {
    const name = issue.path.map(String).join('.');
    errors[name] = [...new Set([...(errors[name] ?? []), issue.message])];
  }
  return { errors, data: undefined };
}

function fieldNameOf(target: EventTarget | null) {
  if (!(target instanceof Element)) return undefined;
  if (isValidatable(target) && target.name) return target.name;
  return target.closest<HTMLElement>('[data-slot="field"][data-name]')?.dataset.name;
}

function hasEntries(errors: FormErrors) {
  return Object.keys(errors).length > 0;
}

interface FormProps<T = FormValues> extends Omit<
  React.ComponentProps<'form'>,
  'onSubmit' | 'action'
> {
  variant?: FormVariant;
  flagLabel?: string;
  schema?: FormSchema<T>;
  action?: string | ((formData: FormData) => void | Promise<void>);
  errors?: FormErrorsInput | null;
  onSubmit?: (data: T, event: React.FormEvent<HTMLFormElement>) => void | Promise<unknown>;
  validationMode?: FormValidationMode;
  getValidationMessage?: FormMessageGetter;
}

function FormRoot<T = FormValues>({
  variant = 'flags',
  flagLabel = 'Fix',
  schema,
  action,
  errors: serverErrorsProp,
  onSubmit,
  validationMode = 'onSubmit',
  getValidationMessage,
  onReset,
  onBlur,
  onChange,
  className,
  children,
  ref,
  ...props
}: FormProps<T>) {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [clientErrors, setClientErrors] = React.useState<FormErrors>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [controls, setControls] = React.useState<ReadonlyMap<string, string>>(() => new Map());
  const [dismissed, setDismissed] = React.useState<{
    source: FormErrorsInput | null | undefined;
    names: ReadonlySet<string> | 'all';
  }>({ source: undefined, names: new Set() });
  const committedServerRef = React.useRef(serverErrorsProp);
  const focusRequestRef = React.useRef(false);
  const pointerDownRef = React.useRef(false);
  const resetCountRef = React.useRef(0);

  const serverErrors = React.useMemo(() => {
    const normalized = normalizeErrors(serverErrorsProp);
    if (dismissed.source !== serverErrorsProp) return normalized;
    if (dismissed.names === 'all') return {};
    const names = dismissed.names;
    return Object.fromEntries(Object.entries(normalized).filter(([name]) => !names.has(name)));
  }, [serverErrorsProp, dismissed]);

  const errors = React.useMemo(
    () => mergeErrors(clientErrors, serverErrors),
    [clientErrors, serverErrors],
  );

  const setRefs = useComposedRef<HTMLFormElement>(formRef, ref);

  const register = React.useCallback((name: string, controlId: string) => {
    setControls((previous) => {
      if (previous.get(name) === controlId) return previous;
      const next = new Map(previous);
      next.set(name, controlId);
      return next;
    });
    return () => {
      setControls((previous) => {
        if (previous.get(name) !== controlId) return previous;
        const next = new Map(previous);
        next.delete(name);
        return next;
      });
    };
  }, []);

  const elementFor = React.useCallback(
    (name: string): HTMLElement | null => {
      const form = formRef.current;
      if (!form) return null;
      const id = controls.get(name);
      const byId = id ? form.ownerDocument.getElementById(id) : null;
      if (byId) return byId;
      const named = Array.from(form.elements).filter(
        (element): element is ValidatableElement => isValidatable(element) && element.name === name,
      );
      return named.find((element) => element.type !== 'hidden') ?? null;
    },
    [controls],
  );

  const focusField = React.useCallback(
    (name: string) => {
      const element = elementFor(name);
      if (!element) return;
      element.focus();
      element.scrollIntoView?.({ block: 'center' });
    },
    [elementFor],
  );

  const focusFirstInvalid = React.useCallback(
    (names: string[]) => {
      const elements = names
        .map((name) => elementFor(name))
        .filter((element): element is HTMLElement => element !== null);
      elements.sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
      const first = elements[0];
      if (!first) return;
      first.focus();
      first.scrollIntoView?.({ block: 'center' });
    },
    [elementFor],
  );

  const collect = React.useCallback(() => {
    const form = formRef.current;
    if (!form) return { errors: {} as FormErrors, data: undefined as T | undefined };
    const values = readValues(form);
    const native = nativeErrors(form, getValidationMessage);
    if (!schema) return { errors: native, data: values as T };
    const fromSchema = schemaErrors(schema, values);
    return { errors: { ...native, ...fromSchema.errors }, data: fromSchema.data };
  }, [schema, getValidationMessage]);

  const revalidate = React.useCallback(
    (name: string) => {
      const next = collect().errors[name];
      setClientErrors((previous) => {
        if (!next && !previous[name]) return previous;
        const updated = { ...previous };
        if (next) updated[name] = next;
        else delete updated[name];
        return updated;
      });
    },
    [collect],
  );

  const validate = React.useCallback(() => {
    const result = collect();
    setClientErrors(result.errors);
    return !hasEntries(result.errors);
  }, [collect]);

  const dismissServer = React.useCallback((names: string[] | 'all') => {
    setDismissed((previous) => {
      const source = committedServerRef.current;
      if (names === 'all') return { source, names: 'all' };
      const kept = previous.source === source ? previous.names : new Set<string>();
      if (kept === 'all') return previous;
      if (names.every((name) => kept.has(name))) return previous;
      return { source, names: new Set([...kept, ...names]) };
    });
  }, []);

  React.useLayoutEffect(() => {
    committedServerRef.current = serverErrorsProp;
  }, [serverErrorsProp]);

  React.useEffect(() => {
    if (!focusRequestRef.current) return;
    focusRequestRef.current = false;
    focusFirstInvalid(Object.keys(clientErrors));
  }, [clientErrors, focusFirstInvalid]);

  const focusFirstInvalidRef = React.useRef(focusFirstInvalid);

  React.useLayoutEffect(() => {
    focusFirstInvalidRef.current = focusFirstInvalid;
  }, [focusFirstInvalid]);

  React.useEffect(() => {
    const names = Object.keys(normalizeErrors(serverErrorsProp));
    if (names.length > 0) focusFirstInvalidRef.current(names);
  }, [serverErrorsProp]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const result = collect();
    if (hasEntries(result.errors)) {
      event.preventDefault();
      focusRequestRef.current = true;
      setClientErrors(result.errors);
      setSubmitted(true);
      return;
    }
    setClientErrors({});
    setSubmitted(false);
    dismissServer('all');
    if (!onSubmit) return;
    if (action === undefined) event.preventDefault();
    const outcome = onSubmit(result.data as T, event);
    if (outcome && typeof (outcome as Promise<unknown>).then === 'function') {
      setSubmitting(true);
      Promise.resolve(outcome).finally(() => setSubmitting(false));
    }
  };

  const handleReset = (event: React.FormEvent<HTMLFormElement>) => {
    onReset?.(event);
    resetCountRef.current += 1;
    setClientErrors({});
    setSubmitted(false);
    dismissServer('all');
  };

  React.useEffect(() => {
    const doc = formRef.current?.ownerDocument ?? document;
    const down = () => {
      pointerDownRef.current = true;
    };
    const up = () => {
      pointerDownRef.current = false;
    };
    doc.addEventListener('pointerdown', down, true);
    doc.addEventListener('pointerup', up, true);
    doc.addEventListener('pointercancel', up, true);
    return () => {
      doc.removeEventListener('pointerdown', down, true);
      doc.removeEventListener('pointerup', up, true);
      doc.removeEventListener('pointercancel', up, true);
    };
  }, []);

  const revalidateAfterPointer = (name: string) => {
    const doc = formRef.current?.ownerDocument;
    if (!doc || !pointerDownRef.current) {
      revalidate(name);
      return;
    }
    const resets = resetCountRef.current;
    const release = () => {
      doc.removeEventListener('pointerup', release, true);
      doc.removeEventListener('pointercancel', release, true);
      setTimeout(() => {
        if (resetCountRef.current === resets) revalidate(name);
      }, 0);
    };
    doc.addEventListener('pointerup', release, true);
    doc.addEventListener('pointercancel', release, true);
  };

  const handleBlur = (event: React.FocusEvent<HTMLFormElement>) => {
    onBlur?.(event);
    if (validationMode === 'onSubmit' && !submitted) return;
    const name = fieldNameOf(event.target);
    if (name) revalidateAfterPointer(name);
  };

  const handleChange = (event: React.ChangeEvent<HTMLFormElement>) => {
    onChange?.(event);
    const name = fieldNameOf(event.target);
    if (!name) return;
    if (serverErrors[name]) dismissServer([name]);
    const target = event.target as EventTarget as HTMLInputElement;
    const discrete =
      target instanceof HTMLSelectElement || target.type === 'checkbox' || target.type === 'radio';
    if (validationMode === 'onChange' || (discrete && (submitted || validationMode === 'onBlur'))) {
      revalidate(name);
    }
  };

  const getErrors = React.useCallback((name: string) => errors[name] ?? EMPTY, [errors]);

  const summary = React.useMemo(() => {
    const order = [...controls.keys()];
    const names = Object.keys(errors).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
    });
    return names.map((name) => ({
      name,
      message: errors[name]?.[0] ?? '',
      id: controls.get(name),
    }));
  }, [errors, controls]);

  const showSummary = (submitted || hasEntries(serverErrors)) && hasEntries(errors);

  const context = React.useMemo<FormInternalValue>(
    () => ({
      variant,
      flagLabel,
      errors,
      submitted,
      submitting,
      getErrors,
      focusField,
      validate,
      showSummary,
      summary,
      register,
    }),
    [
      variant,
      flagLabel,
      errors,
      submitted,
      submitting,
      getErrors,
      focusField,
      validate,
      showSummary,
      summary,
      register,
    ],
  );

  return (
    <FormContext value={context}>
      <form
        ref={setRefs}
        noValidate
        action={action}
        data-slot="form"
        data-variant={variant}
        data-submitted={submitted ? '' : undefined}
        onSubmit={handleSubmit}
        onReset={handleReset}
        onBlur={handleBlur}
        onChange={handleChange}
        className={cn(
          'flex flex-col gap-6',
          variant === 'flags' &&
            'bg-card text-card-foreground rounded-md rounded-ee-2xl p-6 shadow-md',
          className,
        )}
        {...props}
      >
        {children}
      </form>
    </FormContext>
  );
}

function FormRegistration({ name }: { name: string }) {
  const field = useFieldContext();
  const { register } = useFormInternal();
  const controlId = field?.controlId;

  React.useEffect(() => {
    if (!controlId) return;
    return register(name, controlId);
  }, [name, controlId, register]);

  return null;
}

const FLAG_OVERHANG = 14;
const FLAG_REACH = 56;

function flagOffset(flag: HTMLElement) {
  const field = flag.closest<HTMLElement>('[data-slot="field"]');
  const form = flag.closest<HTMLElement>('[data-slot="form"]');
  if (!field || !form) return 0;
  const rtl = getComputedStyle(form).direction === 'rtl';
  const edge = (element: Element) => {
    const box = element.getBoundingClientRect();
    return rtl ? -box.left : box.right;
  };
  const sheet = edge(form);
  const inset = sheet - edge(field);
  if (inset < 0 || inset > FLAG_REACH) return 0;
  const root = form.ownerDocument.documentElement;
  let room = (rtl ? 0 : root.clientWidth) - sheet;
  for (let node = form.parentElement; node && node !== root; node = node.parentElement) {
    if (getComputedStyle(node).overflowX !== 'visible') room = Math.min(room, edge(node) - sheet);
  }
  return inset + Math.max(0, Math.min(FLAG_OVERHANG, room));
}

function FormFlag({ name, compact }: { name: string; compact: boolean }) {
  const { flagLabel, focusField } = useFormInternal();
  const ref = React.useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = React.useState(0);

  React.useLayoutEffect(() => {
    const form = ref.current?.closest('[data-slot="form"]');
    if (!form) return;
    const measure = () => {
      if (ref.current) setOffset(flagOffset(ref.current));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  if (compact && offset === 0) return <span ref={ref} hidden />;

  return (
    <motion.button
      ref={ref}
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      data-slot="form-flag"
      onClick={() => focusField(name)}
      initial={{ opacity: 0, scaleX: 0.4 }}
      animate={{ opacity: 1, scaleX: 1 }}
      exit={{ opacity: 0, scaleX: 0.4, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
      style={{ width: compact ? offset - 4 : 'auto', insetInlineEnd: -offset }}
      className={cn(
        'absolute z-1 flex h-11 origin-right cursor-pointer items-center drop-shadow-sm select-none rtl:origin-left',
        compact ? 'inset-y-0 my-auto' : '-top-3',
      )}
    >
      <span
        className={cn(
          'bg-destructive text-destructive-foreground flex h-6 w-full items-center text-xs font-semibold whitespace-nowrap [clip-path:polygon(10px_0,100%_0,100%_100%,10px_100%,0_50%)] rtl:[clip-path:polygon(0_0,calc(100%-10px)_0,100%_50%,calc(100%-10px)_100%,0_100%)]',
          !compact && 'ps-5 pe-6',
        )}
      >
        {!compact && flagLabel}
      </span>
    </motion.button>
  );
}

type ElementWithProps = React.ReactElement<
  Record<string, unknown> & { children?: React.ReactNode }
>;

function hasNamedElement(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some((child) => {
    if (!React.isValidElement(child)) return false;
    const props = (child as ElementWithProps).props;
    return typeof props.name === 'string' || hasNamedElement(props.children);
  });
}

interface ConnectOptions {
  name: string;
  errors: string[];
  nameControl: boolean;
  controlId: string;
}

function connectChildren(children: React.ReactNode, options: ConnectOptions): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    const element = child as ElementWithProps;
    if (element.type === Field.Error) {
      return element.props.errors === undefined
        ? React.cloneElement(element, { errors: options.errors })
        : element;
    }
    if (element.type === Field.Control) {
      const control = element.props.children;
      if (!React.isValidElement(control)) return element;
      const controlProps = (control as ElementWithProps).props;
      const injected: Record<string, unknown> = {};
      if (controlProps.id === undefined) injected.id = options.controlId;
      if (options.nameControl) injected.name = options.name;
      return React.cloneElement(element, {
        children: React.cloneElement(control as ElementWithProps, injected),
      });
    }
    if (element.props.children === undefined) return element;
    return React.cloneElement(element, {
      children: connectChildren(element.props.children, options),
    });
  });
}

interface FormFieldProps extends FieldProps {
  name: string;
}

const FormField = ({
  name,
  id,
  invalid,
  orientation = 'vertical',
  className,
  children,
  ref,
  ...props
}: FormFieldProps) => {
  const { errors } = useFormField(name);
  const flags = useFormInternal().variant === 'flags';
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const connected = connectChildren(children, {
    name,
    errors,
    nameControl: !hasNamedElement(children),
    controlId: `${fieldId}-control`,
  });

  return (
    <Field
      ref={ref}
      id={fieldId}
      name={name}
      invalid={invalid || errors.length > 0}
      orientation={orientation}
      className={cn(flags && 'relative', className)}
      {...props}
    >
      <FormRegistration name={name} />
      {connected}
      {flags && (
        <AnimatePresence initial={false}>
          {errors.length > 0 && (
            <FormFlag key="flag" name={name} compact={orientation !== 'vertical'} />
          )}
        </AnimatePresence>
      )}
    </Field>
  );
};

function fieldLabel(id: string | undefined) {
  const field = id ? document.getElementById(id)?.closest('[data-slot="field"]') : null;
  const source = field?.querySelector('[data-slot="field-label"]');
  if (!source || !field?.querySelector('[data-slot="field-error"]')) return '';
  const label = source.cloneNode(true) as HTMLElement;
  for (const hidden of Array.from(label.querySelectorAll('[aria-hidden="true"]'))) hidden.remove();
  return (label.textContent ?? '').trim();
}

const noSubscription = () => () => {};

function FormSummaryText({ id, message }: { id: string | undefined; message: string }) {
  const label = React.useSyncExternalStore(
    noSubscription,
    () => fieldLabel(id),
    () => '',
  );
  return label || message;
}

interface FormErrorSummaryProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  title?: React.ReactNode;
}

const FormErrorSummary = ({
  title = 'Check these fields',
  className,
  ref,
  ...props
}: FormErrorSummaryProps) => {
  const { variant, showSummary, summary, focusField } = useFormInternal();
  const flags = variant === 'flags';
  const titleId = React.useId();
  if (!showSummary || summary.length === 0) return null;

  return (
    <div
      ref={ref}
      role="alert"
      aria-labelledby={titleId}
      data-slot="form-error-summary"
      className={cn(
        'text-destructive-text text-sm',
        !flags && 'bg-destructive-surface rounded-md p-4',
        className,
      )}
      {...props}
    >
      <p id={titleId} className="font-medium">
        {title}
      </p>
      <ul
        className={cn(
          'flex',
          flags ? 'mt-1.5 flex-wrap gap-x-4 gap-y-1.5' : 'ms-4 mt-2 list-disc flex-col gap-1',
        )}
      >
        {summary.map((item) =>
          item.name ? (
            <li key={item.name}>
              <a
                href={item.id ? `#${item.id}` : '#'}
                data-slot="form-error-summary-link"
                onClick={(event) => {
                  event.preventDefault();
                  focusField(item.name);
                }}
                className="focus-visible:ring-ring ring-offset-background rounded-sm underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                {flags ? <FormSummaryText id={item.id} message={item.message} /> : item.message}
              </a>
            </li>
          ) : (
            <li key="form">{item.message}</li>
          ),
        )}
      </ul>
    </div>
  );
};

const FormSubmit = ({ loading, ...props }: ButtonProps) => {
  const { pending } = useFormStatus();
  const { submitting } = useFormInternal();

  return (
    <Button
      type="submit"
      data-slot="form-submit"
      loading={pending || submitting || loading}
      {...props}
    />
  );
};
FormRoot.displayName = 'Form';

const Form = Object.assign(FormRoot, {
  Field: FormField,
  ErrorSummary: FormErrorSummary,
  Submit: FormSubmit,
});

export { Form, useFormContext, useFormField };
export type {
  FormContextValue,
  FormErrors,
  FormErrorsInput,
  FormErrorSummaryProps,
  FormFieldProps,
  FormMessageGetter,
  FormProps,
  FormSchema,
  FormSchemaIssue,
  FormSchemaResult,
  FormValidationMode,
  FormValues,
  FormVariant,
};
