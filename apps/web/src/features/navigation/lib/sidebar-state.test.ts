import { describe, expect, it } from 'vitest';
import { COLLAPSED, SIDEBAR_STATE_KEY, SIDEBAR_STATE_SCRIPT } from './sidebar-state';

function run(stored: string | null, storageThrows = false) {
  const dataset: Record<string, string> = {};
  const localStorage = {
    getItem(key: string) {
      if (storageThrows) throw new Error('blocked');
      return key === SIDEBAR_STATE_KEY ? stored : null;
    },
  };
  new Function('localStorage', 'document', SIDEBAR_STATE_SCRIPT)(localStorage, {
    documentElement: { dataset },
  });
  return dataset;
}

describe('SIDEBAR_STATE_SCRIPT', () => {
  it('collapses the sidebar before paint when the choice was stored', () => {
    expect(run(COLLAPSED)).toEqual({ docsSidebar: COLLAPSED });
  });

  it('leaves the sidebar open otherwise', () => {
    expect(run(null)).toEqual({});
    expect(run('open')).toEqual({});
  });

  it('does not throw when storage is blocked', () => {
    expect(run(null, true)).toEqual({});
  });
});
