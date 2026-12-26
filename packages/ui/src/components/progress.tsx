'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { springs, still } from '../lib/motion';

const INDETERMINATE_ANIMATE = { x: ['-100%', '300%'] };
const INDETERMINATE_TRANSITION = { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } as const;
const DETERMINATE_INITIAL = { x: '-100%' } as const;

const TICKS = Array.from({ length: 48 }, (_, index) => index);
const WAVE_SECONDS = 1.6;
const PROGRESS_CSS =
  '@keyframes nachui-progress-wave{0%,30%,100%{transform:scaleY(.5);background-color:var(--tick)}12%{transform:none;background-color:var(--primary)}}@keyframes nachui-progress-glow{0%,60%,100%{background-color:var(--tick)}30%{background-color:var(--primary)}}';

export type ProgressVariant = 'ticks' | 'plain';

export interface ProgressProps extends React.ComponentProps<'div'> {
  variant?: ProgressVariant;
  value?: number | null;
  max?: number;
  label?: string;
}

function filledTicks(ratio: number) {
  if (ratio <= 0) return 0;
  if (ratio >= 1) return TICKS.length;
  return Math.min(Math.max(Math.round(ratio * TICKS.length), 1), TICKS.length - 1);
}

function Ticks({ ratio }: { ratio: number | undefined }) {
  const filled = ratio === undefined ? 0 : filledTicks(ratio);

  return (
    <>
      {ratio === undefined && (
        <style href="nachui-progress" precedence="default">
          {PROGRESS_CSS}
        </style>
      )}
      {TICKS.map((tick) => {
        const state =
          ratio === undefined
            ? 'waiting'
            : tick === filled - 1 && filled < TICKS.length
              ? 'current'
              : tick < filled
                ? 'filled'
                : 'empty';
        return (
          <span
            key={tick}
            data-slot="progress-tick"
            data-state={state}
            style={
              state === 'waiting'
                ? {
                    animationDelay: `${((tick / TICKS.length - 1) * WAVE_SECONDS).toFixed(2)}s`,
                  }
                : undefined
            }
            className="data-[state=current]:bg-primary data-[state=filled]:bg-primary ease-snappy h-full w-[0.95%] max-w-[3px] min-w-px shrink-0 origin-bottom scale-y-50 rounded-full bg-(--tick) transition-[scale,background-color] duration-200 data-[state=current]:scale-y-100 data-[state=filled]:scale-y-[0.64] data-[state=waiting]:scale-y-100 data-[state=waiting]:transform-[scaleY(.5)] motion-safe:data-[state=waiting]:animate-[nachui-progress-wave_1.6s_ease-in-out_infinite] motion-reduce:transition-none motion-reduce:data-[state=waiting]:animate-[nachui-progress-glow_4s_linear_infinite]"
          />
        );
      })}
    </>
  );
}

function Progress({
  className,
  value,
  max = 100,
  label,
  variant = 'ticks',
  ref,
  ...props
}: ProgressProps) {
  const shouldReduceMotion = useReducedMotion();
  const safeMax = max > 0 ? max : 100;
  const clampedValue =
    value === null || value === undefined ? undefined : Math.min(Math.max(value, 0), safeMax);

  return (
    <div
      data-slot="progress"
      data-variant={variant}
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clampedValue}
      className={cn(
        variant === 'ticks'
          ? 'relative flex h-[22px] w-full justify-between [--tick:color-mix(in_oklab,var(--foreground)_18%,var(--secondary))]'
          : 'bg-well dark:bg-border relative h-1 w-full overflow-hidden rounded-none inset-shadow-sm dark:inset-shadow-none',
        className,
      )}
      {...props}
    >
      {variant === 'ticks' ? (
        <Ticks ratio={clampedValue === undefined ? undefined : clampedValue / safeMax} />
      ) : clampedValue === undefined ? (
        <motion.div
          className={cn(
            'bg-primary absolute inset-y-0 rounded-full',
            shouldReduceMotion ? 'inset-x-0' : 'start-0 w-1/3',
          )}
          animate={shouldReduceMotion ? undefined : INDETERMINATE_ANIMATE}
          transition={shouldReduceMotion ? still : INDETERMINATE_TRANSITION}
        />
      ) : (
        <motion.div
          className="bg-primary h-full w-full flex-1"
          initial={DETERMINATE_INITIAL}
          animate={{ x: `-${100 - (clampedValue / safeMax) * 100}%` }}
          transition={shouldReduceMotion ? still : springs.gentle}
        />
      )}
    </div>
  );
}
export { Progress };
