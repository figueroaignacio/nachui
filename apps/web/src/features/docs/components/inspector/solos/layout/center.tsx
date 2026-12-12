'use client';

import { Center } from '@repo/ui/layout/center';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Center',
  scope: { Center },
  children: '…',
  controls: { axis: choice(['both', 'horizontal', 'vertical'], 'both'), text: flag() },
  render: ({ axis, text }) => (
    <Center
      axis={axis}
      text={text}
      className="bg-background outline-border h-48 w-80 rounded-lg outline-1 outline-dashed"
    >
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
    </Center>
  ),
});
