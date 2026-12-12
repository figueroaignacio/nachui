'use client';

import { SearchCommand, type SearchItem } from '@repo/ui/hybrids/search-command';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

const ITEMS: SearchItem[] = [
  { id: 'home', label: 'Home', group: 'Pages' },
  { id: 'docs', label: 'Documentation', group: 'Pages' },
  { id: 'button', label: 'Button', group: 'Components' },
  { id: 'dialog', label: 'Dialog', group: 'Components' },
];

export default defineSolo({
  name: 'SearchCommand',
  scope: { SearchCommand },
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="items-start pt-10">
      <div className="w-72">
        <SearchCommand
          items={ITEMS}
          hotkey={null}
          placeholder="Search docs, components…"
          open={open}
          onOpenChange={(next) => set('open', next)}
        />
      </div>
    </SoloFrame>
  ),
});
