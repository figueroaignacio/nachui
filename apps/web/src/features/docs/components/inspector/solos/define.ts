import type * as React from 'react';

export type SoloControl =
  | { type: 'choice'; options: readonly string[]; default: string }
  | { type: 'flag'; default: boolean; code?: string; state?: boolean }
  | { type: 'range'; min: number; max: number; step: number; default: number };

export type SoloValue = string | boolean | number;

type ValueOf<C> = C extends { type: 'choice'; options: readonly (infer O)[] }
  ? O
  : C extends { type: 'flag' }
    ? boolean
    : number;

export type SoloValues<C extends Record<string, SoloControl>> = { [K in keyof C]: ValueOf<C[K]> };

/** Lets a solo write back a control, as when an overlay closes itself. */
export type SoloSet = (key: string, value: SoloValue) => void;

/**
 * A component on its own, without the scene its demo puts around it: what to
 * draw, which of its props the inspector can change, and the JSX that shows.
 */
export interface SoloDefinition {
  /** The JSX name shown in the code line. */
  name: string;
  controls: Record<string, SoloControl>;
  /** What goes between the tags in the code line. Compound components show `…`. */
  children?: string;
  /** The components the solo draws, by the name a page imports them with, so its JSX can be written out. */
  scope?: Record<string, unknown>;
  render: (values: Record<string, SoloValue>, set: SoloSet) => React.ReactNode;
}

export function choice<const O extends readonly string[]>(options: O, initial: O[number]) {
  return { type: 'choice' as const, options, default: initial };
}

/** `code` is the value the prop takes when the flag is on, for props that are not booleans. */
export function flag(initial = false, code?: string) {
  return { type: 'flag' as const, default: initial, code };
}

/**
 * Whether an overlay is open: a control on the panel, but not a prop the
 * code line shows, since a page opens it from its trigger.
 */
export function state(initial = true) {
  return { type: 'flag' as const, default: initial, state: true };
}

export function range(min: number, max: number, step: number, initial: number) {
  return { type: 'range' as const, min, max, step, default: initial };
}

export function defineSolo<C extends Record<string, SoloControl>>(solo: {
  name: string;
  controls: C;
  children?: string;
  scope?: Record<string, unknown>;
  render: (values: SoloValues<C>, set: SoloSet) => React.ReactNode;
}): SoloDefinition {
  return solo as unknown as SoloDefinition;
}

export function initialValues(solo: SoloDefinition) {
  return Object.fromEntries(
    Object.entries(solo.controls).map(([key, control]) => [key, control.default]),
  ) as Record<string, SoloValue>;
}

/** The JSX of the component as the controls leave it, with only the props that differ from their default. */
export function soloCode(solo: SoloDefinition, values: Record<string, SoloValue>) {
  const props = Object.entries(solo.controls).flatMap(([key, control]) => {
    const value = values[key] ?? control.default;
    if (value === control.default) return [];
    if (control.type === 'flag' && control.state) return [];
    if (control.type === 'flag') {
      if (!value) return [`${key}={false}`];
      return [control.code ? `${key}="${control.code}"` : key];
    }
    if (control.type === 'range') return [`${key}={${value}}`];
    return [`${key}="${value}"`];
  });
  const open = [solo.name, ...props].join(' ');
  return solo.children === undefined ? `<${open} />` : `<${open}>${solo.children}</${solo.name}>`;
}
