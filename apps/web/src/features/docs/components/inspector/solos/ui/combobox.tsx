'use client';

import { Combobox } from '@repo/ui/components/combobox';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Combobox',
  scope: { Combobox },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-80 w-[30rem] items-start pt-12">
      <Combobox open={open} onOpenChange={(next) => set('open', next)}>
        <Combobox.Input aria-label="Framework" placeholder="Search frameworks…" className="w-64">
          <Combobox.Clear />
        </Combobox.Input>
        <Combobox.Content>
          <Combobox.Empty>No framework found.</Combobox.Empty>
          {['Next.js', 'React Router', 'TanStack Start', 'Astro'].map((label) => (
            <Combobox.Item key={label} value={label}>
              {label}
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox>
    </SoloFrame>
  ),
});
