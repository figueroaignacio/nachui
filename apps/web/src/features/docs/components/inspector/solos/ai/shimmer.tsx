'use client';

import { Shimmer } from '@repo/ui/ai/shimmer';

import { defineSolo, range } from '../define';

export default defineSolo({
  name: 'Shimmer',
  scope: { Shimmer },
  children: 'Reading the registry…',
  controls: { duration: range(0.5, 6, 0.5, 2), spread: range(1, 6, 1, 2) },
  render: ({ duration, spread }) => (
    <Shimmer duration={duration} spread={spread} className="text-sm">
      Reading the registry…
    </Shimmer>
  ),
});
