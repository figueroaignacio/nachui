'use client';

import { Sprite } from '@repo/ui/components/sprite';

import { defineSolo, choice, range } from '../define';

export default defineSolo({
  name: 'Sprite',
  scope: { Sprite },
  controls: {
    state: choice(['bust', 'idle', 'walk', 'work', 'loop'], 'idle'),
    size: range(32, 160, 8, 72),
  },
  render: ({ state, size }) => <Sprite seed="nachui" state={state} size={size} />,
});
