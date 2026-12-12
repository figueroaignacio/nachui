'use client';

import { Progress } from '@repo/ui/components/progress';

import { defineSolo, range } from '../define';

export default defineSolo({
  name: 'Progress',
  scope: { Progress },
  controls: { value: range(0, 100, 1, 64) },
  render: ({ value }) => <Progress value={value} label="Storage used" className="w-72" />,
});
