'use client';

import { Select } from '@repo/ui/components/select';

import { defineSolo, flag, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Select',
  scope: { Select },
  children: '…',
  controls: { open: state(), disabled: flag() },
  render: ({ open, disabled }, set) => (
    <SoloFrame className="h-80 w-[30rem] items-start pt-12">
      <div className="w-64">
        <Select
          defaultValue="eu-central-1"
          disabled={disabled}
          open={open}
          onOpenChange={(next) => set('open', next)}
        >
          <Select.Trigger aria-label="Region" className="w-full" />
          <Select.Content>
            <Select.Item value="us-east-1">US East, Virginia</Select.Item>
            <Select.Item value="eu-central-1">EU Central, Frankfurt</Select.Item>
            <Select.Item value="sa-east-1">South America, São Paulo</Select.Item>
          </Select.Content>
        </Select>
      </div>
    </SoloFrame>
  ),
});
