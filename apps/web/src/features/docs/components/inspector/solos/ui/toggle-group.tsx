'use client';

import { ToggleGroup } from '@repo/ui/components/toggle-group';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'ToggleGroup',
  scope: { ToggleGroup },
  children: '…',
  controls: {
    variant: choice(['default', 'outline'], 'default'),
    size: choice(['sm', 'default', 'lg'], 'default'),
    orientation: choice(['horizontal', 'vertical'], 'horizontal'),
  },
  render: ({ variant, size, orientation }) => (
    <ToggleGroup
      type="single"
      defaultValue="left"
      aria-label="Alignment"
      variant={variant}
      size={size}
      orientation={orientation}
    >
      <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
      <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
      <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
    </ToggleGroup>
  ),
});
