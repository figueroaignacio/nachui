'use client';

import { Toggle } from '@repo/ui/components/toggle';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Toggle',
  scope: { Toggle },
  children: 'B',
  controls: {
    variant: choice(['default', 'outline'], 'default'),
    size: choice(['sm', 'default', 'lg'], 'default'),
    defaultPressed: flag(),
    disabled: flag(),
  },
  render: ({ variant, size, defaultPressed, disabled }) => (
    <Toggle
      aria-label="Bold"
      variant={variant}
      size={size}
      defaultPressed={defaultPressed}
      disabled={disabled}
      className="font-bold"
    >
      B
    </Toggle>
  ),
});
