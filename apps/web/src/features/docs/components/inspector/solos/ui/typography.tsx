'use client';

import { Typography } from '@repo/ui/components/typography';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Typography',
  scope: { Typography },
  children: 'The quiet layer',
  controls: {
    variant: choice(
      [
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'blockquote',
        'lead',
        'large',
        'small',
        'muted',
        'code',
      ],
      'h2',
    ),
  },
  render: ({ variant }) => <Typography variant={variant}>The quiet layer</Typography>,
});
