'use client';

import { Skeleton } from '@repo/ui/components/skeleton';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Skeleton',
  scope: { Skeleton },
  controls: {},
  render: () => (
    <div className="flex w-72 items-center gap-3">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  ),
});
