import { describe, expect, it } from 'vitest';
import { describeAccept, matchesAccept } from './accept';

const file = (name: string, type: string) => new File(['x'], name, { type });

describe('matchesAccept', () => {
  it('takes anything without rules or with a wildcard', () => {
    for (const accept of [undefined, '', ' , ', '*', '*/*']) {
      expect(matchesAccept(file('a.bin', 'application/x'), accept)).toBe(true);
    }
  });

  it('matches extensions, type families and exact types, ignoring case', () => {
    expect(matchesAccept(file('Photo.PNG', 'image/png'), '.png')).toBe(true);
    expect(matchesAccept(file('photo.png', 'image/png'), 'IMAGE/*')).toBe(true);
    expect(matchesAccept(file('doc.pdf', 'application/pdf'), 'application/pdf')).toBe(true);
    expect(matchesAccept(file('doc.pdf', 'application/pdf'), 'image/*,.txt')).toBe(false);
  });
});

describe('describeAccept', () => {
  it('names the types in plain words, each one once', () => {
    expect(describeAccept('.jpg,image/jpeg,.pdf')).toBe('JPG or PDF');
    expect(describeAccept('image/*,.md,video/*')).toBe('images, MD or videos');
    expect(describeAccept('image/*')).toBe('images');
    expect(describeAccept('')).toBeUndefined();
  });
});
