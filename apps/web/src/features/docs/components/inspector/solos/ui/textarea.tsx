'use client';

import { Textarea } from '@repo/ui/components/textarea';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Textarea',
  scope: { Textarea },
  controls: {
    size: choice(['sm', 'default', 'lg'], 'default'),
    resize: choice(['none', 'vertical', 'both'], 'vertical'),
    disabled: flag(),
  },
  render: ({ size, resize, disabled }) => (
    <Textarea
      aria-label="What happened?"
      size={size}
      resize={resize}
      disabled={disabled}
      placeholder="Tell us what happened"
      className="w-80"
    />
  ),
});
