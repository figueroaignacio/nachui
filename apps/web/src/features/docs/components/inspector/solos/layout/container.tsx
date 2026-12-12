'use client';

import { Container } from '@repo/ui/layout/container';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Container',
  scope: { Container },
  children: '…',
  controls: {
    size: choice(['sm', 'md', 'lg', 'xl', '2xl', 'fluid'], 'sm'),
    align: choice(['start', 'center', 'end'], 'center'),
  },
  render: ({ size, align }) => (
    <div className="bg-background outline-border w-[48rem] rounded-lg py-6 outline-1 outline-dashed">
      <Container size={size} align={align}>
        <div className="bg-card rounded-lg p-4 text-sm shadow-sm">
          Content keeps a readable measure.
        </div>
      </Container>
    </div>
  ),
});
