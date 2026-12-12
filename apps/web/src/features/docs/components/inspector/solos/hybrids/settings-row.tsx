'use client';

import { SettingsRow } from '@repo/ui/hybrids/settings-row';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'SettingsRow',
  scope: { SettingsRow },
  children: '…',
  controls: { disabled: flag() },
  render: ({ disabled }) => (
    <div className="w-[32rem]">
      <SettingsRow
        label="Email alerts"
        description="One email for every event."
        disabled={disabled}
      >
        <SettingsRow.Switch defaultChecked />
      </SettingsRow>
    </div>
  ),
});
