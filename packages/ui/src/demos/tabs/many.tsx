'use client';

import { Tabs } from '../../components/tabs';

const sections = [
  { value: 'general', label: 'General', detail: 'Project name, framework and root directory.' },
  { value: 'members', label: 'Members', detail: 'Who can deploy, review and invite.' },
  { value: 'variables', label: 'Environment variables', detail: 'Keys shared by every build.' },
  {
    value: 'domains',
    label: 'Custom domains and permanent redirects',
    detail: 'Where the project is published and which old addresses still work.',
  },
  { value: 'functions', label: 'Scheduled functions', detail: 'What runs, and how often.' },
  { value: 'logs', label: 'Log retention', detail: 'How long each environment keeps its logs.' },
  { value: 'integrations', label: 'Integrations', detail: 'Connected services and their access.' },
  { value: 'billing', label: 'Billing', detail: 'Plan, invoices and payment method.' },
  { value: 'audit', label: 'Audit log', detail: 'Available on the Enterprise plan.', locked: true },
  { value: 'advanced', label: 'Advanced', detail: 'Transfer or delete this project.' },
];

export function Many() {
  return (
    <Tabs defaultValue="domains" orientation="horizontal" className="max-w-3xl">
      <Tabs.List aria-label="Project settings">
        {sections.map((section) => (
          <Tabs.Trigger key={section.value} value={section.value} disabled={section.locked}>
            {section.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {sections.map((section) => (
        <Tabs.Content key={section.value} value={section.value}>
          <p className="font-medium">{section.label}</p>
          <p className="text-muted-foreground mt-1 text-sm">{section.detail}</p>
        </Tabs.Content>
      ))}
    </Tabs>
  );
}
