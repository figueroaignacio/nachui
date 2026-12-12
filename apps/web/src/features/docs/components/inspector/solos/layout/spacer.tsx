'use client';

import { Flex } from '@repo/ui/layout/flex';
import { Spacer } from '@repo/ui/layout/spacer';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Spacer',
  scope: { Flex, Spacer },
  controls: {},
  render: () => (
    <Flex
      align="center"
      gap="2"
      className="bg-background outline-border w-96 rounded-lg p-3 outline-1 outline-dashed"
    >
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
      <Spacer />
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
      <span className="bg-foreground/12 h-10 w-14 rounded-sm" />
    </Flex>
  ),
});
