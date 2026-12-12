import { describe, expect, it } from 'vitest';

import { UserError } from '../lib/errors';
import { chooseTheme, themeLabel } from './init';

describe('chooseTheme', () => {
  const themes = ['default', 'google', 'nachui'];

  it('uses the requested theme without asking', async () => {
    await expect(chooseTheme(themes, false, 'nachui')).resolves.toBe('nachui');
  });

  it('names the available themes when the requested one is missing', async () => {
    const missing = chooseTheme(themes, true, 'neon');
    await expect(missing).rejects.toThrow(UserError);
    await expect(missing).rejects.toThrow(
      'There is no theme "neon". Available: default, google, nachui.',
    );
  });

  it('falls back to default with --yes', async () => {
    await expect(chooseTheme(themes, true)).resolves.toBe('default');
  });
});

describe('themeLabel', () => {
  it('uses the names people know the themes by', () => {
    expect(themeLabel('nachui')).toBe('NachUI');
    expect(themeLabel('mr-robot')).toBe('Mr. Robot');
    expect(themeLabel('ocean-blue')).toBe('Ocean Blue');
  });
});
