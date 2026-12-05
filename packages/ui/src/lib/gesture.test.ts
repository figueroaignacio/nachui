import { afterEach, describe, expect, it, vi } from 'vitest';
import { buzz, FLING_DISTANCE, isFinger, shouldCommit } from './gesture';

describe('gesture', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lets only a finger or a pen drag', () => {
    expect(isFinger({ pointerType: 'touch' })).toBe(true);
    expect(isFinger({ pointerType: 'pen' })).toBe(true);
    expect(isFinger({ pointerType: 'mouse' })).toBe(false);
  });

  it('commits past the share of the size', () => {
    expect(shouldCommit({ offset: 151, velocity: 0, size: 300, share: 0.5 })).toBe(true);
    expect(shouldCommit({ offset: 149, velocity: 0, size: 300, share: 0.5 })).toBe(false);
    expect(shouldCommit({ offset: 76, velocity: 0, size: 300, share: 0.25 })).toBe(true);
  });

  it('commits on a fling only past the minimum distance', () => {
    expect(shouldCommit({ offset: FLING_DISTANCE + 1, velocity: 0.5, size: 300, share: 0.5 })).toBe(
      true,
    );
    expect(shouldCommit({ offset: FLING_DISTANCE - 1, velocity: 2, size: 300, share: 0.5 })).toBe(
      false,
    );
    expect(shouldCommit({ offset: 100, velocity: 0.3, size: 300, share: 0.5 })).toBe(false);
  });

  it('vibrates for 10ms where the browser can', () => {
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });
    buzz();
    expect(vibrate).toHaveBeenCalledWith(10);
  });

  it('does nothing where the browser cannot vibrate', () => {
    vi.stubGlobal('navigator', {});
    expect(() => buzz()).not.toThrow();
  });
});
