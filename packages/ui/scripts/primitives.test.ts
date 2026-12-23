import { describe, expect, it } from 'vitest';

import primitives from '../tokens/themes/nachui/primitives.tokens.json';
import {
  applyPrimitives,
  flatten,
  PRIMITIVE_KEY,
  type Token,
  type TokenGroup,
} from '../tokens/lib/format.ts';

const scales = primitives as unknown as TokenGroup;

function theme(step: string, alpha?: number) {
  const token = {
    $type: 'color',
    $extensions: { [PRIMITIVE_KEY]: step },
    $value: { colorSpace: 'srgb', components: [0, 0, 0], alpha },
  } as Token;
  return { tree: { color: { surface: { overlay: token } } } as TokenGroup, token };
}

describe('applyPrimitives', () => {
  it('copies the step and keeps the alpha of the token', () => {
    const { tree, token } = theme('ivory.100', 0.5);
    expect(applyPrimitives(tree, scales)).toBe(true);
    expect(token.$value).toMatchObject({
      colorSpace: 'oklch',
      components: [0.976, 0.007, 82],
      alpha: 0.5,
    });
    expect(applyPrimitives(tree, scales)).toBe(false);
  });

  it('stops on a step that does not exist', () => {
    expect(() => applyPrimitives(theme('ivory.7').tree, scales)).toThrow('ivory.7');
  });
});

describe('nachui scales', () => {
  it.each(flatten(scales))('$group keeps one hue and moves in one direction', ({ tokens }) => {
    const colors = tokens.map(({ token }) =>
      token.$type === 'color' ? token.$value.components : [0, 0, 0],
    );
    expect(new Set(colors.map(([, , hue]) => hue)).size).toBe(1);
    const lightness = colors.map(([l]) => l ?? 0);
    expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
  });
});
