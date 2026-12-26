'use client';

import { Accordion } from '../../components/accordion';

const incidents = [
  {
    value: 'checkout',
    title: 'Checkout returned 502 for 11 minutes',
    content:
      'A deploy removed the payment secret from production. We rolled back at 14:32 and added a check that blocks a deploy with a missing secret.',
  },
  {
    value: 'images',
    title: 'Product images loaded slowly',
    content:
      'The image cache was cleared by mistake. Response times went back to normal once it filled up again.',
  },
  {
    value: 'emails',
    title: 'Order emails arrived late',
    content:
      'Our provider had a queue of 40 minutes. Every email was delivered, and nobody has to resend anything.',
  },
];

export function Slot() {
  return (
    <Accordion variant="slot" type="single" className="w-full max-w-lg" defaultValue="checkout">
      {incidents.map((item) => (
        <Accordion.Item key={item.value} value={item.value}>
          <Accordion.Trigger>{item.title}</Accordion.Trigger>
          <Accordion.Content>{item.content}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
