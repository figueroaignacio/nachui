'use client';

import { Accordion } from '../../components/accordion';

const filters = [
  {
    value: 'status',
    title: 'Status',
    content: 'Choose which orders to show: paid, pending or refunded.',
  },
  {
    value: 'date',
    title: 'Date',
    content: 'Limit the list to the last 7, 30 or 90 days.',
  },
  {
    value: 'customer',
    title: 'Customer',
    content: 'Search by name, email or order number.',
  },
];

export function Plain() {
  return (
    <Accordion variant="plain" type="multiple" className="w-full max-w-lg" defaultValue="status">
      {filters.map((item) => (
        <Accordion.Item key={item.value} value={item.value}>
          <Accordion.Trigger>{item.title}</Accordion.Trigger>
          <Accordion.Content>{item.content}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
