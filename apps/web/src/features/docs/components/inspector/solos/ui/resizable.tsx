'use client';

import { Resizable } from '@repo/ui/components/resizable';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Resizable',
  scope: { Resizable },
  children: '…',
  controls: { direction: choice(['horizontal', 'vertical'], 'horizontal') },
  render: ({ direction }) => (
    <Resizable direction={direction} className="bg-card h-48 w-96 rounded-lg shadow-sm">
      <Resizable.Panel defaultSize={35} minSize={20}>
        <div className="text-muted-foreground p-4 text-sm">Files</div>
      </Resizable.Panel>
      <Resizable.Handle withHandle />
      <Resizable.Panel minSize={30}>
        <div className="text-muted-foreground p-4 text-sm">Editor</div>
      </Resizable.Panel>
    </Resizable>
  ),
});
