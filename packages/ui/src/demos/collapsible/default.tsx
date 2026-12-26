'use client';

import { Collapsible } from '../../components/collapsible';

const advanced = [
  { label: 'Build command', value: 'pnpm build' },
  { label: 'Output directory', value: 'dist' },
  { label: 'Install command', value: 'pnpm install --frozen-lockfile' },
  { label: 'Node version', value: '22.x' },
];

export function Default() {
  return (
    <div className="w-full max-w-lg">
      <Collapsible>
        <Collapsible.Trigger>
          <span className="text-sm font-medium">Advanced options</span>
        </Collapsible.Trigger>
        <Collapsible.Content>
          <dl className="divide-border divide-y">
            {advanced.map((setting) => (
              <div key={setting.label} className="flex items-center justify-between gap-3 py-2">
                <dt className="text-muted-foreground text-xs">{setting.label}</dt>
                <dd className="bg-muted rounded px-2 py-1 font-mono text-xs">{setting.value}</dd>
              </div>
            ))}
          </dl>
        </Collapsible.Content>
      </Collapsible>
    </div>
  );
}
