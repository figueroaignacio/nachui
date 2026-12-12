'use client';

import { Sources } from '@repo/ui/ai/sources';

import { defineSolo, flag } from '../define';

const ITEMS = [
  { href: 'https://react.dev/reference/react/use', title: 'use – React' },
  {
    href: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/',
    title: 'Disclosure pattern – APG',
  },
];

export default defineSolo({
  name: 'Sources',
  scope: { Sources },
  children: '…',
  controls: { defaultOpen: flag(true) },
  render: ({ defaultOpen }) => (
    <Sources count={ITEMS.length} defaultOpen={defaultOpen} className="w-96">
      <Sources.Trigger />
      <Sources.Content>
        {ITEMS.map((item) => (
          <Sources.Item key={item.href} href={item.href} title={item.title} />
        ))}
      </Sources.Content>
    </Sources>
  ),
});
