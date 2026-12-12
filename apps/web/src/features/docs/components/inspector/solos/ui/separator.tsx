'use client';

import { Separator } from '@repo/ui/components/separator';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Separator',
  scope: { Separator },
  controls: { orientation: choice(['horizontal', 'vertical'], 'horizontal') },
  render: ({ orientation }) => (
    <div
      className={
        orientation === 'vertical'
          ? 'flex h-5 items-center gap-3 text-sm'
          : 'flex w-64 flex-col gap-3 text-sm'
      }
    >
      <span>Blog</span>
      <Separator orientation={orientation} />
      <span>Docs</span>
    </div>
  ),
});
