import type { Variants } from 'motion/react';
import { springs, still } from './motion';

export type ListboxName = { 'aria-labelledby': string } | { 'aria-label': string };

export function listboxNameFor(
  control: HTMLButtonElement | HTMLInputElement | null,
  fallbackId: string,
): ListboxName {
  if (!control) return { 'aria-labelledby': fallbackId };
  const labelledBy = control.getAttribute('aria-labelledby');
  if (labelledBy) return { 'aria-labelledby': labelledBy };
  const label = control.getAttribute('aria-label') ?? control.labels?.[0]?.textContent?.trim();
  if (label) return { 'aria-label': label };
  return { 'aria-labelledby': control.id || fallbackId };
}

export const LISTBOX_STYLE = { willChange: 'opacity, transform' } as const;

const listbox = (y: number): Variants => ({
  open: {
    opacity: 1,
    scale: 1,
    y: 0,
    visibility: 'visible',
    transition: { ...springs.smooth, opacity: { duration: 0.15 } },
  },
  closed: {
    opacity: 0,
    scale: 0.97,
    y,
    transition: { duration: 0.15 },
    transitionEnd: { visibility: 'hidden' },
  },
});

export const listboxVariants = { bottom: listbox(-4), top: listbox(4) };

export const listboxStill: Variants = {
  open: { opacity: 1, scale: 1, y: 0, visibility: 'visible', transition: still },
  closed: {
    opacity: 0,
    scale: 1,
    y: 0,
    transition: still,
    transitionEnd: { visibility: 'hidden' },
  },
};
