import { describe, expect, it, vi } from 'vitest';
import { mergeSlotProps } from './slot';

describe('mergeSlotProps', () => {
  it('runs the child handler first, then its own', () => {
    const calls: string[] = [];
    const merged = mergeSlotProps(
      { onClick: () => calls.push('own') },
      { onClick: () => calls.push('child') },
    );
    (merged.onClick as () => void)();
    expect(calls).toEqual(['child', 'own']);
  });

  it('joins classes and styles, and lets the child win elsewhere', () => {
    const onFocus = vi.fn();
    expect(
      mergeSlotProps(
        { id: 'own', className: 'p-2 flex', style: { color: 'red', top: 0 }, onFocus },
        { id: 'child', className: 'p-4', style: { color: 'blue' } },
      ),
    ).toEqual({
      id: 'child',
      className: 'flex p-4',
      style: { color: 'blue', top: 0 },
      onFocus,
    });
  });
});
