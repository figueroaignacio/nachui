'use client';

import { Accordion } from '@repo/ui/components/accordion';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Accordion',
  scope: { Accordion },
  children: '…',
  controls: { type: choice(['single', 'multiple'], 'single') },
  render: ({ type }) => (
    <Accordion
      key={type}
      type={type}
      defaultValue={type === 'single' ? 'seats' : ['seats']}
      className="w-80"
    >
      {[
        [
          'seats',
          'How are seats billed?',
          'Every teammate you invite takes a seat, prorated for the days left.',
        ],
        [
          'plans',
          'Can I switch plans mid cycle?',
          'Upgrades apply right away. Downgrades wait for the renewal date.',
        ],
        ['invoices', 'Where are past invoices?', 'In Settings, under Billing, as PDFs.'],
      ].map(([value, question, answer]) => (
        <Accordion.Item key={value} value={value!}>
          <Accordion.Trigger value={value!}>{question}</Accordion.Trigger>
          <Accordion.Content value={value!} className="text-muted-foreground text-sm">
            {answer}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  ),
});
