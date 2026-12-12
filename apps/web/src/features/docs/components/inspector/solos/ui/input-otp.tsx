'use client';

import { InputOTP } from '@repo/ui/components/input-otp';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'InputOTP',
  scope: { InputOTP },
  children: '…',
  controls: { disabled: flag() },
  render: ({ disabled }) => (
    <InputOTP aria-label="Verification code" disabled={disabled}>
      <InputOTP.Group>
        <InputOTP.Slot index={0} />
        <InputOTP.Slot index={1} />
        <InputOTP.Slot index={2} />
      </InputOTP.Group>
      <InputOTP.Separator />
      <InputOTP.Group>
        <InputOTP.Slot index={3} />
        <InputOTP.Slot index={4} />
        <InputOTP.Slot index={5} />
      </InputOTP.Group>
    </InputOTP>
  ),
});
