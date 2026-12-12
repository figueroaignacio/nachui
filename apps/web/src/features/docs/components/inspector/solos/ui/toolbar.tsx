'use client';

import { Toolbar } from '@repo/ui/components/toolbar';
import { ToggleGroup } from '@repo/ui/components/toggle-group';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Toolbar',
  scope: { Toolbar, ToggleGroup },
  children: '…',
  controls: { orientation: choice(['horizontal', 'vertical'], 'horizontal') },
  render: ({ orientation }) => (
    <Toolbar aria-label="Formatting" orientation={orientation}>
      <ToggleGroup type="multiple" defaultValue={['bold']} aria-label="Text style">
        <ToggleGroup.Item value="bold" aria-label="Bold" className="font-bold">
          B
        </ToggleGroup.Item>
        <ToggleGroup.Item value="italic" aria-label="Italic" className="italic">
          I
        </ToggleGroup.Item>
      </ToggleGroup>
      <Toolbar.Separator />
      <Toolbar.Button>Share</Toolbar.Button>
    </Toolbar>
  ),
});
