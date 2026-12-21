import * as p from '@clack/prompts';
import kleur from 'kleur';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@nachui/registry-client';

import { CancelledError, reportError, UserError } from './errors';

vi.mock('@clack/prompts', () => ({ cancel: vi.fn(), log: { error: vi.fn() } }));

kleur.enabled = false;
const plain = (text: unknown) => String(text);

afterEach(() => {
  vi.clearAllMocks();
  process.exitCode = undefined;
});

describe('reportError', () => {
  it('says what a cancelled command already saved', () => {
    reportError(new CancelledError(), []);
    expect(p.cancel).toHaveBeenLastCalledWith('Cancelled. Nothing was changed.');

    reportError(new CancelledError(), ['nachui.json']);
    expect(p.cancel).toHaveBeenLastCalledWith('Cancelled. nachui.json was already saved.');

    reportError(new CancelledError(['src/lib/cn.ts']), ['nachui.json']);
    expect(p.cancel).toHaveBeenLastCalledWith(
      'Cancelled. 2 files were already saved: nachui.json and src/lib/cn.ts.',
    );
    expect(process.exitCode).toBe(1);
  });

  it('prints expected failures as they are', () => {
    reportError(new UserError('There is no theme "neon".'));
    reportError(new ApiError('Could not reach the NachUI registry.'));
    const calls = vi.mocked(p.log.error).mock.calls.map(([text]) => plain(text));
    expect(calls).toEqual(['There is no theme "neon".', 'Could not reach the NachUI registry.']);
  });

  it('explains permission errors', () => {
    reportError(Object.assign(new Error('EACCES'), { code: 'EACCES', path: '/app/src/x.tsx' }));
    expect(plain(vi.mocked(p.log.error).mock.calls[0]?.[0])).toBe(
      "NachUI doesn't have permission to write to /app/src/x.tsx. Check the folder's permissions, or run the command from a project you own.",
    );
  });

  it('points unexpected errors to the issue tracker', () => {
    reportError(new Error('boom'));
    const text = plain(vi.mocked(p.log.error).mock.calls[0]?.[0]);
    expect(text).toContain('boom');
    expect(text).toContain('https://github.com/figueroaignacio/nachui/issues');
    expect(text).not.toContain('Unexpected error');
  });
});
