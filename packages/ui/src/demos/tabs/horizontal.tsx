'use client';

import { Badge } from '../../components/badge';
import { Button } from '../../components/button';
import { Tabs } from '../../components/tabs';

const summary = [
  { label: 'Build time', value: '42s' },
  { label: 'Output size', value: '218 kB' },
  { label: 'Region', value: 'iad1' },
  { label: 'Commit', value: '9fk2ax' },
];

const deployments = [
  { id: 'dpl_9fk2ax', author: 'Lucia Mendez, 12 minutes ago', status: 'Ready' },
  { id: 'dpl_7hq1mz', author: 'Tomas Rey, 1 hour ago', status: 'Ready' },
  { id: 'dpl_4bw8sd', author: 'Tomas Rey, 3 hours ago', status: 'Failed' },
];

const variables = [
  { key: 'DATABASE_URL', scope: 'Production' },
  { key: 'STRIPE_SECRET_KEY', scope: 'Production' },
  { key: 'NEXT_PUBLIC_API_URL', scope: 'All' },
];

export function Horizontal() {
  return (
    <Tabs defaultValue="overview" orientation="horizontal" className="max-w-3xl">
      <Tabs.List aria-label="storefront-api">
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="deployments">Deployments</Tabs.Trigger>
        <Tabs.Trigger value="variables">Environment variables</Tabs.Trigger>
        <Tabs.Trigger value="domains">Domains</Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="overview">
        <p className="flex items-center gap-2 font-medium">
          storefront-api
          <Badge variant="success">Ready</Badge>
        </p>
        <p className="text-muted-foreground mt-1 text-sm">Promoted to production 12 minutes ago.</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
          {summary.map((item) => (
            <div key={item.label}>
              <dt className="text-muted-foreground text-xs">{item.label}</dt>
              <dd className="font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Tabs.Content>

      <Tabs.Content value="deployments">
        <ul className="divide-border -my-3 divide-y text-sm">
          {deployments.map((deployment) => (
            <li key={deployment.id} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block font-mono text-xs font-medium">{deployment.id}</span>
                <span className="text-muted-foreground text-xs">{deployment.author}</span>
              </span>
              <Badge variant={deployment.status === 'Ready' ? 'success' : 'destructive'}>
                {deployment.status}
              </Badge>
            </li>
          ))}
        </ul>
      </Tabs.Content>

      <Tabs.Content value="variables">
        <ul className="divide-border -my-3 divide-y text-sm">
          {variables.map((variable) => (
            <li key={variable.key} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 font-mono text-xs font-medium break-all">
                {variable.key}
              </span>
              <Badge variant="outline">{variable.scope}</Badge>
            </li>
          ))}
        </ul>
      </Tabs.Content>

      <Tabs.Content value="domains">
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div>
            <p className="font-medium">No domains yet</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Add one to publish under your own name.
            </p>
          </div>
          <Button variant="outline" size="sm">
            Add domain
          </Button>
        </div>
      </Tabs.Content>
    </Tabs>
  );
}
