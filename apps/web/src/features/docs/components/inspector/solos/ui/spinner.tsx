'use client';

import { Spinner } from '@repo/ui/components/spinner';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Spinner',
  scope: { Spinner },
  controls: {
    size: choice(['sm', 'md', 'lg', 'xl'], 'md'),
    variant: choice(['default', 'muted', 'success', 'destructive', 'warning', 'info'], 'default'),
  },
  render: ({ size, variant }) => <Spinner size={size} variant={variant} />,
});
