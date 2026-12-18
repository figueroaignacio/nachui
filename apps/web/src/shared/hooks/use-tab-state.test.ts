import { describe, expect, it } from 'vitest';
import { pickTabValue, withTabParam } from './use-tab-state';

const MANAGERS = ['npm', 'pnpm', 'yarn'] as const;

describe('pickTabValue', () => {
  it('prefers the URL, then storage, then the default', () => {
    expect(pickTabValue(MANAGERS, 'npm', ['yarn', 'pnpm'])).toBe('yarn');
    expect(pickTabValue(MANAGERS, 'npm', [null, 'pnpm'])).toBe('pnpm');
    expect(pickTabValue(MANAGERS, 'npm', [null, null])).toBe('npm');
  });

  it('skips values the tab group does not know', () => {
    expect(pickTabValue(MANAGERS, 'npm', ['bun', 'pnpm'])).toBe('pnpm');
    expect(pickTabValue(MANAGERS, 'npm', ['bun', 'deno'])).toBe('npm');
  });
});

describe('withTabParam', () => {
  const href = 'https://nachui.dev/es/bricks/login?theme=dark';

  it('writes the chosen tab into the query', () => {
    expect(withTabParam(href, 'login-tab', 'code', 'preview').search).toBe(
      '?theme=dark&login-tab=code',
    );
  });

  it('removes the param when the default is chosen, keeping the rest', () => {
    const shared = `${href}&login-tab=code`;
    expect(withTabParam(shared, 'login-tab', 'preview', 'preview').search).toBe('?theme=dark');
  });
});
