'use client';

import { Command } from '@repo/ui/components/command';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Command',
  scope: { Command },
  controls: {},
  render: () => <Command command="pnpm dlx nachui add button" className="w-96" />,
});
