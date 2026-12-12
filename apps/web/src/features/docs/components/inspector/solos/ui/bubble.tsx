'use client';

import { Bubble } from '@repo/ui/components/bubble';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Bubble',
  scope: { Bubble },
  children: '…',
  controls: {
    variant: choice(
      ['default', 'secondary', 'muted', 'tinted', 'outline', 'ghost', 'destructive'],
      'default',
    ),
    align: choice(['start', 'end'], 'start'),
  },
  render: ({ variant, align }) => (
    <Bubble variant={variant} align={align}>
      <Bubble.Content>Just pushed the fix, pull and rerun it.</Bubble.Content>
    </Bubble>
  ),
});
