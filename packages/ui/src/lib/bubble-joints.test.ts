import { describe, expect, it } from 'vitest';
import { jointPath } from './bubble-joints';

describe('jointPath', () => {
  it('starts at the narrow bubble and ends at the wide one when they are close', () => {
    expect(jointPath(100, 110, false)).toBe('M0 0L100 0C100 17 110 17 110 34L0 34Z');
  });

  it('flips upside down when the wide bubble is above', () => {
    expect(jointPath(110, 100, false)).toBe('M0 34L100 34C100 17 110 17 110 0L0 0Z');
  });

  it('mirrors from the end side', () => {
    expect(jointPath(100, 110, true)).toBe('M110 0L10 0C10 17 0 17 0 34L110 34Z');
  });

  it('rounds only the inner corner when the widths are far apart', () => {
    expect(jointPath(100, 200, false)).toContain('Q100 17 108 17');
  });
});
