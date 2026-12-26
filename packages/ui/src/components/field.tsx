'use client';

import * as React from 'react';
import { cn } from '../lib/cn';
import { Label } from './label';

type FieldVariant = 'tray' | 'plain';
type FieldOrientation = 'vertical' | 'horizontal' | 'responsive';

const TRAY =
  'isolate [--tray-fill:color-mix(in_oklab,var(--foreground)_4%,var(--secondary))] [--tray-edge:color-mix(in_oklab,var(--foreground)_16%,var(--secondary))] data-[invalid]:[--tray-edge:color-mix(in_oklab,var(--destructive-text)_36%,var(--destructive-surface))] data-[invalid]:[--tray-fill:var(--destructive-surface)] has-[>[data-slot=input-wrapper],>[data-slot=textarea-wrapper],>[data-slot=select],>[data-slot=combobox],>[data-slot=number-field],>[data-slot=date-picker]]:[--tray:1] [&>[data-slot=field-description]]:w-auto [&>[data-slot=field-error]]:w-auto [&>[data-slot=field-label]:not(.sr-only)]:w-fit';

const TRAY_PART =
  'relative -z-1 bg-[color-mix(in_oklab,var(--tray-fill)_calc(var(--tray,0)*100%),transparent)] shadow-[0_0_0_calc(var(--tray,0)*1px)_var(--tray-edge)] px-[calc(var(--tray,0)*12px)]';

const TRAY_TAB =
  'has-[+[data-slot=field-description]]:[--tray:0] ms-[calc(var(--tray,0)*10px)] mb-[calc(var(--tray,0)*-15px)] pt-[calc(var(--tray,0)*7px)] pb-[calc(var(--tray,0)*14px)] rounded-t-[calc(var(--tray,0)*9px)]';

const TRAY_LIP =
  '[[data-slot=field-label]+&]:[--tray:0] first:[--tray:0] mx-[calc(var(--tray,0)*10px)] mt-[calc(var(--tray,0)*-17px)] pt-[calc(var(--tray,0)*16px)] pb-[calc(var(--tray,0)*8px)] not-has-[+[data-slot=field-error],+[data-slot=field-description]]:rounded-b-[calc(var(--tray,0)*10px)]';

const TRAY_NEXT_LIP =
  'has-[+[data-slot=field-error]]:[clip-path:inset(-2px_-2px_0)] has-[+[data-slot=field-description]]:[clip-path:inset(-2px_-2px_0)] [[data-slot=field-description]+&]:[clip-path:inset(0_-2px_-2px)] [[data-slot=field-error]+&]:[clip-path:inset(0_-2px_-2px)] [[data-slot=field-description]+&]:mt-[calc(var(--tray,0)*-9px)] [[data-slot=field-description]+&]:pt-[calc(var(--tray,0)*3px)] [[data-slot=field-error]+&]:mt-[calc(var(--tray,0)*-9px)] [[data-slot=field-error]+&]:pt-[calc(var(--tray,0)*3px)]';

interface FieldContextValue {
  tray: boolean;
  id: string;
  controlId: string;
  setControlId: (id: string | undefined) => void;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  disabled: boolean;
  hasDescription: boolean;
  hasError: boolean;
  setHasDescription: (present: boolean) => void;
  setHasError: (present: boolean) => void;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

function useFieldContext(): FieldContextValue | null {
  return React.use(FieldContext);
}

interface FieldControlProps {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': boolean | undefined;
  disabled: boolean | undefined;
}

function useField(): FieldControlProps {
  const field = React.use(FieldContext);
  if (!field) throw new Error('useField must be used within Field');

  const describedBy =
    [
      field.hasDescription ? field.descriptionId : undefined,
      field.hasError ? field.errorId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  return {
    id: field.id,
    'aria-describedby': describedBy,
    'aria-invalid': field.invalid || undefined,
    disabled: field.disabled || undefined,
  };
}

interface FieldProps extends React.ComponentProps<'div'> {
  variant?: FieldVariant;
  orientation?: FieldOrientation;
  invalid?: boolean;
  disabled?: boolean;
  name?: string;
}

const FieldRoot = ({
  variant = 'tray',
  orientation = 'vertical',
  invalid = false,
  disabled = false,
  name,
  id,
  className,
  ref,
  ...props
}: FieldProps) => {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const [hasDescription, setHasDescription] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);
  const [customControlId, setControlId] = React.useState<string | undefined>(undefined);
  const tray = variant === 'tray' && orientation === 'vertical';
  const labelled = Boolean(props['aria-label'] || props['aria-labelledby']);

  const context = React.useMemo(
    () => ({
      tray,
      id: fieldId,
      controlId: customControlId ?? fieldId,
      setControlId,
      descriptionId: `${fieldId}-description`,
      errorId: `${fieldId}-error`,
      invalid,
      disabled,
      hasDescription,
      hasError,
      setHasDescription,
      setHasError,
    }),
    [tray, fieldId, customControlId, invalid, disabled, hasDescription, hasError],
  );

  return (
    <FieldContext value={context}>
      <div
        ref={ref}
        role={labelled ? 'group' : undefined}
        data-slot="field"
        data-name={name}
        data-variant={variant}
        data-orientation={orientation}
        data-invalid={invalid ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        className={cn(
          'group/field data-[invalid]:text-destructive-text flex w-full gap-2',
          orientation === 'vertical' && 'flex-col [&>*]:w-full',
          tray && TRAY,
          orientation === 'horizontal' &&
            'flex-row items-center [&>[data-slot=field-content]]:flex-1 [&>[data-slot=field-label]]:flex-auto',
          orientation === 'responsive' &&
            'flex-col @md/field-group:flex-row @md/field-group:items-center [&>*]:w-full @md/field-group:[&>*]:w-auto [&>.sr-only]:w-auto @md/field-group:[&>[data-slot=field-content]]:flex-1 @md/field-group:[&>[data-slot=field-label]]:flex-auto',
          className,
        )}
        {...props}
      />
    </FieldContext>
  );
};
FieldRoot.displayName = 'Field';

interface FieldControlSlotProps {
  children: React.ReactElement<Record<string, unknown>>;
}

const FieldControl = ({ children }: FieldControlSlotProps) => {
  const control = useField();
  const childProps = children.props;
  const ownId = childProps.id as string | undefined;
  const setControlId = React.use(FieldContext)?.setControlId;

  React.useLayoutEffect(() => {
    setControlId?.(ownId);
    return () => setControlId?.(undefined);
  }, [setControlId, ownId]);
  const describedBy =
    [control['aria-describedby'], childProps['aria-describedby'] as string | undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  const injected: Record<string, unknown> = { id: childProps.id ?? control.id };
  if (describedBy) injected['aria-describedby'] = describedBy;
  if (childProps['aria-invalid'] === undefined && control['aria-invalid']) {
    injected['aria-invalid'] = true;
  }
  if (childProps.disabled === undefined && control.disabled) injected.disabled = true;

  return React.cloneElement(children, injected);
};

type FieldLabelProps = Omit<React.ComponentProps<typeof Label>, 'variant'>;

const FieldLabel = ({ className, htmlFor, ...props }: FieldLabelProps) => {
  const field = useFieldContext();

  return (
    <Label
      variant="plain"
      data-slot="field-label"
      htmlFor={htmlFor ?? field?.controlId}
      className={cn(
        'group-data-[invalid]/field:text-destructive-text group-data-[disabled]/field:opacity-50',
        field?.tray && [TRAY_PART, TRAY_TAB],
        className,
      )}
      {...props}
    />
  );
};

const FieldDescription = ({ className, id, ref, ...props }: React.ComponentProps<'p'>) => {
  const field = useFieldContext();
  const setHasDescription = field?.setHasDescription;

  React.useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);

  return (
    <p
      ref={ref}
      id={id ?? field?.descriptionId}
      data-slot="field-description"
      className={cn(
        'text-muted-foreground [&>a:hover]:text-foreground text-sm leading-normal font-normal group-data-[disabled]/field:opacity-50 [&>a]:underline [&>a]:underline-offset-4',
        field?.tray && [
          TRAY_PART,
          TRAY_LIP,
          TRAY_NEXT_LIP,
          'group-data-[invalid]/field:text-[color-mix(in_oklab,var(--destructive-text)_calc(var(--tray,0)*100%),var(--muted-foreground))]',
        ],
        className,
      )}
      {...props}
    />
  );
};

type FieldErrorMessage = string | { message?: string } | undefined | null;

interface FieldErrorProps extends React.ComponentProps<'div'> {
  errors?: FieldErrorMessage[];
}

function errorMessages(errors: FieldErrorMessage[] | undefined): string[] {
  if (!errors) return [];
  const messages = errors
    .map((error) => (typeof error === 'string' ? error : error?.message))
    .filter((message): message is string => Boolean(message));
  return [...new Set(messages)];
}

const FieldError = ({ errors, children, className, id, ref, ...props }: FieldErrorProps) => {
  const field = useFieldContext();
  const messages = errorMessages(errors);
  const hasContent = Boolean(children) || messages.length > 0;
  const setHasError = field?.setHasError;

  React.useEffect(() => {
    setHasError?.(hasContent);
    return () => setHasError?.(false);
  }, [setHasError, hasContent]);

  if (!hasContent) return null;

  let content: React.ReactNode = children;
  if (!content && messages.length === 1) content = messages[0];
  if (!content && messages.length > 1) {
    content = (
      <ul className="ms-4 flex list-disc flex-col gap-1">
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    );
  }

  return (
    <div
      ref={ref}
      id={id ?? field?.errorId}
      role="alert"
      data-slot="field-error"
      className={cn(
        'text-destructive-text text-sm font-normal',
        field?.tray && [
          TRAY_PART,
          TRAY_LIP,
          TRAY_NEXT_LIP,
          'transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none starting:-translate-y-2 starting:opacity-0',
        ],
        className,
      )}
      {...props}
    >
      {content}
    </div>
  );
};

const FieldContent = ({ className, ref, ...props }: React.ComponentProps<'div'>) => (
  <div
    ref={ref}
    data-slot="field-content"
    className={cn('group/field-content flex flex-1 flex-col gap-1 leading-snug', className)}
    {...props}
  />
);

const FieldTitle = ({ className, ref, ...props }: React.ComponentProps<'div'>) => (
  <div
    ref={ref}
    data-slot="field-title"
    className={cn('flex w-fit items-center gap-2 text-sm leading-snug font-medium', className)}
    {...props}
  />
);

const FieldSet = ({ className, ref, ...props }: React.ComponentProps<'fieldset'> & {}) => (
  <fieldset
    ref={ref}
    data-slot="field-set"
    className={cn(
      'flex min-w-0 flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
      className,
    )}
    {...props}
  />
);

interface FieldLegendProps extends React.ComponentProps<'legend'> {
  variant?: 'legend' | 'label';
}

const FieldLegend = ({ variant = 'legend', className, ref, ...props }: FieldLegendProps) => (
  <legend
    ref={ref}
    data-slot="field-legend"
    data-variant={variant}
    className={cn('mb-3 font-medium', variant === 'legend' ? 'text-base' : 'text-sm', className)}
    {...props}
  />
);

const FieldGroup = ({ className, ref, ...props }: React.ComponentProps<'div'>) => (
  <div
    ref={ref}
    data-slot="field-group"
    className={cn(
      'group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4',
      className,
    )}
    {...props}
  />
);

const FieldSeparator = ({ children, className, ref, ...props }: React.ComponentProps<'div'>) => (
  <div
    ref={ref}
    data-slot="field-separator"
    data-content={children ? '' : undefined}
    className={cn('relative -my-2 h-5 text-sm', className)}
    {...props}
  >
    <div aria-hidden="true" className="bg-border absolute inset-x-0 top-1/2 h-px" />
    {children && (
      <span className="bg-background text-muted-foreground relative mx-auto block w-fit px-2">
        {children}
      </span>
    )}
  </div>
);

const Field = Object.assign(FieldRoot, {
  Control: FieldControl,
  Label: FieldLabel,
  Description: FieldDescription,
  Error: FieldError,
  Content: FieldContent,
  Title: FieldTitle,
  Set: FieldSet,
  Legend: FieldLegend,
  Group: FieldGroup,
  Separator: FieldSeparator,
});

export { Field, useField, useFieldContext };
export type {
  FieldProps,
  FieldVariant,
  FieldOrientation,
  FieldErrorProps,
  FieldErrorMessage,
  FieldLegendProps,
  FieldControlProps,
};
