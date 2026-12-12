'use client';

import { Rating } from '@repo/ui/components/rating';

import { defineSolo, choice, flag, range } from '../define';

export default defineSolo({
  name: 'Rating',
  scope: { Rating },
  controls: {
    defaultValue: range(0, 5, 1, 3),
    size: choice(['sm', 'default', 'lg'], 'default'),
    readOnly: flag(),
    disabled: flag(),
  },
  render: ({ defaultValue, size, readOnly, disabled }) => (
    <Rating
      label="Rating"
      defaultValue={defaultValue}
      size={size}
      readOnly={readOnly}
      disabled={disabled}
    />
  ),
});
