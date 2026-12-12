'use client';

import { Calendar } from '@repo/ui/components/calendar';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Calendar',
  scope: { Calendar },
  controls: {},
  render: () => <Calendar className="bg-card rounded-lg shadow-sm" />,
});
