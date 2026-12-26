'use client';

import { Accordion } from '../../components/accordion';

const settings = [
  {
    value: 'domains',
    title: 'Domains',
    content:
      'storefront.acme.dev points to production. Add another domain to publish the same project under a second name.',
  },
  {
    value: 'protection',
    title: 'Deployment protection',
    content:
      'Preview links ask for a team login. Production stays public until you turn on a password for it.',
  },
  {
    value: 'regions',
    title: 'Regions',
    content:
      'Functions run in Virginia, next to your database. Moving them changes the response time for every visitor.',
  },
  {
    value: 'transfer',
    title: 'Transfer project',
    content:
      'The project keeps its domains and variables. The new team starts paying for it on the next invoice.',
  },
];

export function Split() {
  return (
    <Accordion variant="split" type="single" className="w-full max-w-lg" defaultValue="protection">
      {settings.map((item) => (
        <Accordion.Item key={item.value} value={item.value}>
          <Accordion.Trigger>{item.title}</Accordion.Trigger>
          <Accordion.Content>{item.content}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
