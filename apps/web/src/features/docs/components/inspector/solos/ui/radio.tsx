'use client';

import { Radio } from '@repo/ui/components/radio';
import { Label } from '@repo/ui/components/label';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Radio',
  scope: { Radio, Label },
  controls: { disabled: flag() },
  render: ({ disabled }) => (
    <div role="radiogroup" aria-label="Billing" className="flex flex-col gap-2">
      {['Monthly', 'Yearly'].map((cycle, index) => (
        <div key={cycle} className="flex items-center gap-2">
          <Radio
            id={`solo-radio-${cycle}`}
            name="solo-billing"
            value={cycle}
            defaultChecked={index === 0}
            disabled={disabled}
          />
          <Label htmlFor={`solo-radio-${cycle}`}>{cycle}</Label>
        </div>
      ))}
    </div>
  ),
});
