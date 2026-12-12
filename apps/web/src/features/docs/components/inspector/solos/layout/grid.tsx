'use client';

import { Grid } from '@repo/ui/layout/grid';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Grid',
  scope: { Grid },
  children: '…',
  controls: {
    columns: choice(['1', '2', '3', '4', '6'], '3'),
    gap: choice(['0', '1', '2', '3', '4', '6', '8'], '3'),
  },
  render: ({ columns, gap }) => (
    <Grid
      columns={columns}
      gap={gap}
      className="bg-background outline-border w-96 rounded-lg p-3 outline-1 outline-dashed"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="bg-foreground/12 h-12 rounded-sm" />
      ))}
    </Grid>
  ),
});
