import * as React from 'react';
import { cn } from './cn';
import { assignRef } from './overlay';

export type SlotProps = Record<string, unknown> & {
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
};

export function mergeSlotProps(own: Record<string, unknown>, child: SlotProps): SlotProps {
  const slot = own as SlotProps;
  const merged: SlotProps = { ...slot, ...child };

  for (const [key, ownValue] of Object.entries(slot)) {
    const childValue = child[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof ownValue === 'function' &&
      typeof childValue === 'function'
    ) {
      merged[key] = (...args: unknown[]) => {
        childValue(...args);
        ownValue(...args);
      };
    }
  }

  if (slot.className || child.className) merged.className = cn(slot.className, child.className);
  if (slot.style || child.style) merged.style = { ...slot.style, ...child.style };
  return merged;
}

export function useComposedRef<T extends HTMLElement>(
  first: React.Ref<T> | undefined,
  second: React.Ref<T> | React.Ref<HTMLElement> | undefined,
) {
  return React.useCallback(
    (node: T | null) => {
      assignRef(first, node);
      assignRef(second as React.Ref<T> | undefined, node);
    },
    [first, second],
  );
}

export function chain<E extends React.SyntheticEvent>(
  theirs: ((event: E) => void) | undefined,
  ours: (event: E) => void,
) {
  return (event: E) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };
}

export function joinIds(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined;
}
