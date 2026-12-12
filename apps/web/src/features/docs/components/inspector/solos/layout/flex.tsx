'use client';

import { Flex } from '@repo/ui/layout/flex';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Flex',
  scope: { Flex },
  children: '…',
  controls: {
    direction: choice(['row', 'column', 'row-reverse', 'column-reverse'], 'row'),
    align: choice(['start', 'center', 'end', 'baseline', 'stretch'], 'center'),
    justify: choice(['start', 'center', 'end', 'between', 'around', 'evenly'], 'start'),
    gap: choice(['0', '1', '2', '3', '4', '6', '8', '12'], '3'),
  },
  render: ({ direction, align, justify, gap }) => (
    <Flex
      direction={direction}
      align={align}
      justify={justify}
      gap={gap}
      className="bg-background outline-border min-h-40 w-96 rounded-lg p-3 outline-1 outline-dashed"
    >
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
      <span className="bg-foreground/12 h-16 w-14 rounded-sm" />
      <span className="bg-foreground/12 h-8 w-14 rounded-sm" />
    </Flex>
  ),
});
