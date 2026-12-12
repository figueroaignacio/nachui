'use client';

import { Slider } from '@repo/ui/components/slider';

import { defineSolo, flag, range } from '../define';

export default defineSolo({
  name: 'Slider',
  scope: { Slider },
  children: '…',
  controls: { step: range(1, 25, 1, 1), disabled: flag() },
  render: ({ step, disabled }) => (
    <Slider defaultValue={[40]} max={100} step={step} disabled={disabled} className="w-72">
      <Slider.Track>
        <Slider.Range />
      </Slider.Track>
      <Slider.Thumb aria-label="Volume" />
    </Slider>
  ),
});
