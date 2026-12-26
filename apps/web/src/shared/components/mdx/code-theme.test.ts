import { describe, expect, it } from 'vitest';

import { codeToken } from './code-theme';

describe('codeToken', () => {
  it('paints the quotes of an attribute like its value', () => {
    expect(codeToken(['tag', 'attr-value'])).toBe('string');
    expect(codeToken(['tag', 'attr-value', 'punctuation'])).toBe('string');
    expect(codeToken(['tag', 'attr-value', 'punctuation', 'attr-equals'])).toBe('punctuation');
  });

  it('gives a component the same color in an import and in JSX', () => {
    expect(codeToken(['imports', 'maybe-class-name'])).toBe('tag');
    expect(codeToken(['tag', 'class-name'])).toBe('tag');
    expect(codeToken(['tag'])).toBe('tag');
  });

  it('leaves an expression inside a tag plain', () => {
    expect(codeToken(['tag', 'script', 'language-javascript'])).toBeUndefined();
    expect(codeToken(['plain'])).toBeUndefined();
  });
});
