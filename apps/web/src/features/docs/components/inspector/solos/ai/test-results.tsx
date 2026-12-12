'use client';

import { Default } from '@repo/ui/src/demos/test-results/default';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'TestResults',
  children: '…',
  controls: {},
  render: () => <Default />,
});
