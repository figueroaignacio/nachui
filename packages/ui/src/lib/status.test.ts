import { describe, expect, it } from 'vitest';
import { resolveStatus } from './status';

describe('resolveStatus', () => {
  it('maps the old names to the shared vocabulary', () => {
    expect(resolveStatus('active')).toBe('running');
    expect(resolveStatus('done')).toBe('complete');
  });

  it('keeps every other status as it is', () => {
    expect(resolveStatus('awaiting-approval')).toBe('awaiting-approval');
    expect(resolveStatus('error')).toBe('error');
  });
});
