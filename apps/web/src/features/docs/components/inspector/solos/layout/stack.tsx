'use client';

import { Stack } from '@repo/ui/layout/stack';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Stack',
  scope: { Stack },
  children: '…',
  controls: {
    direction: choice(['column', 'row'], 'column'),
    gap: choice(['0', '1', '2', '3', '4', '6', '8', '12'], '3'),
  },
  render: ({ direction, gap }) => (
    <Stack
      direction={direction}
      gap={gap}
      className="bg-background outline-border w-72 rounded-lg p-3 outline-1 outline-dashed"
    >
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
    </Stack>
  ),
});
