'use client';

import { Badge } from '@repo/ui/components/badge';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Badge',
  scope: { Badge },
  children: 'Pro',
  controls: {
    variant: choice(
      ['default', 'secondary', 'destructive', 'success', 'warning', 'info', 'outline'],
      'default',
    ),
  },
  render: ({ variant }) => <Badge variant={variant}>Pro</Badge>,
});
