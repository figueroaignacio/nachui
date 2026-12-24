import { describe, expect, it } from 'vitest';

import { centeredProgress, splitRows } from './name-rows';

describe('name rows', () => {
  it('deals every name into one row', () => {
    const rows = splitRows([1, 2, 3, 4, 5], 2);
    expect(rows).toEqual([
      [1, 3, 5],
      [2, 4],
    ]);
  });

  it('finds how far a row has to travel to center a name', () => {
    expect(centeredProgress(1500, 1000, 4000)).toBe(0.25);
    expect(centeredProgress(200, 1000, 4000)).toBe(0);
    expect(centeredProgress(9000, 1000, 4000)).toBe(1);
    expect(centeredProgress(100, 1000, 0)).toBe(0);
  });
});
