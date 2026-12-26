'use client';

import { Badge } from '../../components/badge';
import { Card } from '../../components/card';
import { Tabs } from '../../components/tabs';

const channels = [
  {
    value: 'email',
    label: 'Email',
    alerts: [
      { title: 'Deploy failures', detail: 'Right away', enabled: true },
      { title: 'Weekly usage report', detail: 'Mondays at 9:00', enabled: true },
    ],
  },
  {
    value: 'slack',
    label: 'Slack',
    alerts: [
      { title: 'Deploy failures', detail: '#alerts', enabled: true },
      { title: 'Comment mentions', detail: 'Direct message', enabled: false },
    ],
  },
  {
    value: 'phone',
    label: 'Phone',
    alerts: [{ title: 'Deploy failures', detail: 'Right away', enabled: false }],
  },
];

export function InCard() {
  return (
    <Card className="w-full max-w-lg">
      <Card.Header>
        <Card.Title>Notifications</Card.Title>
        <Card.Description>What we send you, and where.</Card.Description>
      </Card.Header>
      <Card.Content>
        <Tabs
          defaultValue="email"
          orientation="horizontal"
          size="sm"
          className="[--folder-sheet:var(--background)]"
        >
          <Tabs.List aria-label="Notification channel">
            {channels.map((channel) => (
              <Tabs.Trigger key={channel.value} value={channel.value}>
                {channel.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {channels.map((channel) => (
            <Tabs.Content key={channel.value} value={channel.value}>
              <ul className="divide-border -my-3 divide-y text-sm">
                {channel.alerts.map((alert) => (
                  <li key={alert.title} className="flex items-center justify-between gap-3 py-3">
                    <span>
                      <span className="block font-medium">{alert.title}</span>
                      <span className="text-muted-foreground text-xs">{alert.detail}</span>
                    </span>
                    <Badge variant={alert.enabled ? 'success' : 'secondary'}>
                      {alert.enabled ? 'On' : 'Off'}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Tabs.Content>
          ))}
        </Tabs>
      </Card.Content>
    </Card>
  );
}
