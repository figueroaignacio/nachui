'use client';

import { Input } from '@repo/ui/components/input';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Input',
  scope: { Input },
  controls: {
    size: choice(['sm', 'default', 'lg'], 'default'),
    disabled: flag(),
    error: flag(false, 'Enter a valid email.'),
  },
  render: ({ size, disabled, error }) => (
    <Input
      aria-label="Email"
      size={size}
      disabled={disabled}
      error={error ? 'Enter a valid email.' : undefined}
      placeholder="you@company.com"
      className="w-72"
    />
  ),
});
