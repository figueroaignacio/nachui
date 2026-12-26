import * as React from 'react';
import { cn } from '../lib/cn';

type LabelVariant = 'tape' | 'plain';

const TAPE =
  'relative z-1 ms-[calc(var(--tape,0)*8px)] mb-[calc(var(--tape,0)*-14px)] max-w-[calc(100%-var(--tape,0)*16px)] has-[+:is([data-slot=input-control],[data-slot=input-wrapper],[data-slot=textarea],[data-slot=textarea-wrapper],[data-slot=select],[data-slot=combobox],[data-slot=number-field],[data-slot=date-picker])]:w-fit has-[+:is([data-slot=input-control],[data-slot=input-wrapper],[data-slot=textarea],[data-slot=textarea-wrapper],[data-slot=select],[data-slot=combobox],[data-slot=number-field],[data-slot=date-picker])]:[--tape:1] [:has(+:is([data-slot=input-control],[data-slot=input-wrapper],[data-slot=textarea],[data-slot=textarea-wrapper],[data-slot=select],[data-slot=combobox],[data-slot=number-field],[data-slot=date-picker])):not(:has(input))>&]:[--tape:1]';

const STRIP =
  'relative isolate px-[calc(var(--tape,0)*13px)] py-[calc(var(--tape,0)*3px)] leading-[calc(1em+var(--tape,0)*6px)] [--cut:calc(var(--tape,0)*4px)] before:absolute before:inset-0 before:rotate-[calc(var(--tape,0)*-0.8deg)] before:transition-[rotate] before:duration-200 before:-z-1 before:bg-[color-mix(in_oklab,color-mix(in_oklab,var(--foreground)_13%,var(--background))_calc(var(--tape,0)*100%),transparent)] before:[clip-path:polygon(0_0,var(--cut)_12%,0_25%,var(--cut)_37%,0_50%,var(--cut)_62%,0_75%,var(--cut)_87%,0_100%,calc(100%-var(--cut))_100%,100%_87%,calc(100%-var(--cut))_75%,100%_62%,calc(100%-var(--cut))_50%,100%_37%,calc(100%-var(--cut))_25%,100%_12%,calc(100%-var(--cut))_0)] dark:before:bg-[color-mix(in_oklab,color-mix(in_oklab,var(--foreground)_27%,var(--background))_calc(var(--tape,0)*100%),transparent)] motion-reduce:before:transition-none [:has(+*:focus-within)>&]:before:rotate-0 [&:has(+*:focus-within)]:before:rotate-0';

type LabelProps = React.ComponentProps<'label'> & {
  ref?: React.Ref<HTMLLabelElement>;
  required?: boolean;
  optional?: boolean;
  variant?: LabelVariant;
  description?: string;
  descriptionId?: string;
};

function Label({
  className,
  required,
  optional,
  variant = 'tape',
  description,
  descriptionId,
  children,
  ref,
  ...props
}: LabelProps) {
  const tape = variant === 'tape' && !description;
  const mark = required && (
    <span aria-hidden="true" className="text-destructive-text text-sm">
      *
    </span>
  );
  const label = (
    <label
      ref={ref}
      data-slot="label"
      data-variant={tape ? 'tape' : 'plain'}
      className={cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        tape && TAPE,
        tape && (optional ? 'gap-[calc(8px-var(--tape,0)*3px)]' : STRIP),
        className,
      )}
      {...props}
    >
      {tape && optional ? (
        <span className={cn('flex items-center gap-2', STRIP)}>
          {children}
          {mark}
        </span>
      ) : (
        <>
          {children}
          {mark}
        </>
      )}
      {optional && (
        <span
          className={cn(
            'text-muted-foreground text-xs font-normal',
            tape && STRIP,
            tape && 'before:rotate-[calc(var(--tape,0)*1.4deg)]',
          )}
        >
          (optional)
        </span>
      )}
    </label>
  );

  if (!description) return label;

  const hintId =
    descriptionId ?? (props.htmlFor ? `${props.htmlFor}-label-description` : undefined);

  return (
    <div className="flex flex-col gap-1">
      {label}
      <span id={hintId} data-slot="label-description" className="text-muted-foreground text-xs">
        {description}
      </span>
    </div>
  );
}

export { Label };
export type { LabelProps, LabelVariant };
