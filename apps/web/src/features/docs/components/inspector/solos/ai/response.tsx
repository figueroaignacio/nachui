'use client';

import { Response } from '@repo/ui/ai/response';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Response',
  scope: { Response },
  children: '…',
  controls: { isStreaming: flag() },
  render: ({ isStreaming }) => (
    <div className="w-[30rem]">
      <Response isStreaming={isStreaming}>
        <p>The total was rounded before the discount. Three changes fix it:</p>
        <ul>
          <li>Apply the discount to the raw subtotal.</li>
          <li>Add tax to the discounted amount.</li>
          <li>Round once, when the total is displayed.</li>
        </ul>
      </Response>
    </div>
  ),
});
