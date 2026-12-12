'use client';

import { Kbd } from '@repo/ui/components/kbd';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Kbd',
  scope: { Kbd },
  children: '⌘K',
  controls: {
    size: choice(['sm', 'default', 'lg'], 'default'),
    variant: choice(['default', 'outline'], 'default'),
  },
  render: ({ size, variant }) => (
    <Kbd size={size} variant={variant}>
      ⌘K
    </Kbd>
  ),
});
