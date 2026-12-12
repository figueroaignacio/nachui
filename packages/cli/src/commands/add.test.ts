import { describe, expect, it } from 'vitest';

import { addOutro } from './add';

describe('addOutro', () => {
  const summary = (written: string[], skipped: string[], unchanged: string[] = []) => ({
    written,
    skipped,
    unchanged,
  });

  it('only says added when a file was written', () => {
    expect(addOutro('button', 1, summary(['src/components/button.tsx'], []))).toBe('Added button.');
    expect(addOutro('button', 1, summary([], ['src/components/button.tsx']))).toBe(
      'Nothing was added. Your files were kept.',
    );
    expect(addOutro('button and dialog', 2, summary([], [], ['a', 'b']))).toBe(
      'button and dialog are already in your project and up to date.',
    );
  });
});
