import { describe, expect, it } from 'vitest';
import { count, generationsLeft, limitTitle, relativeTime, toolLabel } from './copy';

describe('count', () => {
  it('uses the plural rules', () => {
    expect(count(1, 'line', 'lines')).toBe('1 line');
    expect(count(0, 'line', 'lines')).toBe('0 lines');
    expect(count(1200, 'line', 'lines')).toBe('1,200 lines');
    expect(generationsLeft(1)).toBe('1 generation left today');
  });

  it('names the daily limit', () => {
    expect(limitTitle(20)).toBe("You've used all 20 generations for today");
    expect(limitTitle(1)).toBe("You've used your generation for today");
    expect(limitTitle(undefined)).toBe("You've used all your generations for today");
  });
});

describe('relativeTime', () => {
  const now = Date.parse('2026-12-12T12:00:00Z');
  const ago = (ms: number) => new Date(now - ms).toISOString();

  it('says how long ago in words', () => {
    expect(relativeTime(ago(10_000), now)).toBe('now');
    expect(relativeTime(ago(60_000), now)).toBe('1 minute ago');
    expect(relativeTime(ago(3 * 3_600_000), now)).toBe('3 hours ago');
    expect(relativeTime(ago(86_400_000), now)).toBe('yesterday');
    expect(relativeTime(ago(3 * 86_400_000), now)).toBe('3 days ago');
    expect(relativeTime(ago(30 * 86_400_000), now)).toBe('Nov 12');
  });
});

describe('toolLabel', () => {
  it('maps tool names to plain labels', () => {
    expect(toolLabel('writeFile')).toBe('Write file');
    expect(toolLabel('getComponentCode')).toBe('Read component');
    expect(toolLabel('searchKnowledgeBase')).toBe('Search docs');
    expect(toolLabel('somethingNew')).toBe('Something new');
  });
});
