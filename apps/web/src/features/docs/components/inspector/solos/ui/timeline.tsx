'use client';

import { Timeline } from '@repo/ui/components/timeline';

import { defineSolo, choice, flag, range } from '../define';

export default defineSolo({
  name: 'Timeline',
  scope: { Timeline },
  children: '…',
  controls: {
    orientation: choice(['vertical', 'horizontal'], 'vertical'),
    alternate: flag(),
    value: range(1, 3, 1, 2),
  },
  render: ({ orientation, alternate, value }) => (
    <Timeline orientation={orientation} alternate={alternate} value={value} className="max-w-md">
      {[
        ['Order placed', 'Dec 9'],
        ['Shipped', 'Dec 11'],
        ['Delivered', 'Dec 13'],
      ].map(([title, date], index) => (
        <Timeline.Item key={title} step={index + 1}>
          <Timeline.Header>
            <Timeline.Separator />
            <Timeline.Indicator />
            <Timeline.Date>{date}</Timeline.Date>
            <Timeline.Title>{title}</Timeline.Title>
          </Timeline.Header>
          <Timeline.Content />
        </Timeline.Item>
      ))}
    </Timeline>
  ),
});
