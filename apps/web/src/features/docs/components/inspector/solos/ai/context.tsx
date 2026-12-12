'use client';

import { Context } from '@repo/ui/ai/context';

import { defineSolo, range, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Context',
  scope: { Context },
  children: '…',
  controls: { open: state(), usedTokens: range(0, 200000, 1000, 84000) },
  render: ({ open, usedTokens }, set) => (
    <SoloFrame className="h-96 w-[30rem] items-start pt-10">
      <Context
        maxTokens={200000}
        usedTokens={usedTokens}
        open={open}
        onOpenChange={(next) => set('open', next)}
      >
        <Context.Trigger />
        <Context.Content align="center">
          <Context.Header />
          <Context.Body>
            <Context.Usage label="Input" tokens={Math.round(usedTokens * 0.72)} />
            <Context.Usage label="Output" tokens={Math.round(usedTokens * 0.18)} tone="info" />
            <Context.Usage label="Reasoning" tokens={Math.round(usedTokens * 0.1)} tone="warning" />
          </Context.Body>
        </Context.Content>
      </Context>
    </SoloFrame>
  ),
});
