'use client';

import { Button } from '@repo/ui/components/button';
import { PlusIcon } from '@repo/ui/icons/plus';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Button',
  scope: { Button, PlusIcon },
  children: 'Save changes',
  controls: {
    variant: choice(['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'], 'default'),
    size: choice(['default', 'sm', 'lg', 'icon'], 'default'),
    disabled: flag(),
    loading: flag(),
  },
  render: ({ variant, size, disabled, loading }) => (
    <Button
      variant={variant}
      size={size}
      disabled={disabled}
      loading={loading}
      aria-label={size === 'icon' ? 'Add' : undefined}
    >
      {size === 'icon' ? <PlusIcon size={16} /> : 'Save changes'}
    </Button>
  ),
});
