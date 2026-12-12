'use client';

import { Checkbox } from '@repo/ui/components/checkbox';
import { Label } from '@repo/ui/components/label';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Checkbox',
  scope: { Checkbox, Label },
  controls: { defaultChecked: flag(true), indeterminate: flag(), disabled: flag() },
  render: ({ defaultChecked, indeterminate, disabled }) => (
    <div className="flex items-center gap-2">
      <Checkbox
        id="solo-checkbox"
        defaultChecked={defaultChecked}
        indeterminate={indeterminate}
        disabled={disabled}
      />
      <Label htmlFor="solo-checkbox">Email me product updates</Label>
    </div>
  ),
});
