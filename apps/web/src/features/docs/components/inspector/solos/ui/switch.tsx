'use client';

import { Switch } from '@repo/ui/components/switch';
import { Label } from '@repo/ui/components/label';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Switch',
  scope: { Switch, Label },
  controls: { defaultChecked: flag(true), disabled: flag() },
  render: ({ defaultChecked, disabled }) => (
    <div className="flex items-center gap-2">
      <Switch id="solo-switch" defaultChecked={defaultChecked} disabled={disabled} />
      <Label htmlFor="solo-switch">Airplane mode</Label>
    </div>
  ),
});
