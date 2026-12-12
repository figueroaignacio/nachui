'use client';

import { AspectRatio } from '@repo/ui/layout/aspect-ratio';

import { choice, defineSolo } from '../define';

const RATIOS = { '16/9': 16 / 9, '4/3': 4 / 3, '1/1': 1, '3/4': 3 / 4 } as const;

export default defineSolo({
  name: 'AspectRatio',
  scope: { AspectRatio },
  children: '…',
  controls: { ratio: choice(['16/9', '4/3', '1/1', '3/4'], '16/9') },
  render: ({ ratio }) => (
    <div className="w-72">
      <AspectRatio ratio={RATIOS[ratio]} className="bg-foreground/12 rounded-lg">
        <div className="text-muted-foreground flex size-full items-center justify-center text-sm">
          {ratio}
        </div>
      </AspectRatio>
    </div>
  ),
});
