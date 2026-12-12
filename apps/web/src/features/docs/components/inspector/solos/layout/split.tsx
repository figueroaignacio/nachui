'use client';

import { Split } from '@repo/ui/layout/split';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Split',
  scope: { Split },
  children: '…',
  controls: {
    ratio: choice(['1/2', '1/3', '2/3', '1/4', '3/4'], '1/3'),
    gap: choice(['0', '2', '3', '4', '6', '8'], '4'),
    collapse: choice(['none', 'sm', 'md', 'lg'], 'none'),
  },
  render: ({ ratio, gap, collapse }) => (
    <Split
      ratio={ratio}
      gap={gap}
      collapse={collapse}
      className="bg-background outline-border w-[30rem] rounded-lg p-3 outline-1 outline-dashed"
    >
      <span className="bg-foreground/12 h-24 rounded-sm" />
      <span className="bg-foreground/12 h-24 rounded-sm" />
    </Split>
  ),
});
