'use client';

import { Confirmation } from '@repo/ui/ai/confirmation';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Confirmation',
  scope: { Confirmation },
  children: '…',
  controls: { state: choice(['pending', 'approved', 'denied'], 'pending') },
  render: ({ state }, set) => (
    <div className="w-96">
      <Confirmation state={state} onStateChange={(next) => set('state', next)}>
        <Confirmation.Title>Send the weekly report to the whole team?</Confirmation.Title>
        <Confirmation.Description>
          It goes to 14 people from reports@northwind.io.
        </Confirmation.Description>
        <Confirmation.Actions>
          <Confirmation.Deny />
          <Confirmation.Approve>Send report</Confirmation.Approve>
        </Confirmation.Actions>
      </Confirmation>
    </div>
  ),
});
