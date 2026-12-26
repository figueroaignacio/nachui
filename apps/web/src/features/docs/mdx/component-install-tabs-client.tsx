'use client';

import { useTabState } from '@/hooks/use-tab-state';
import { Tabs } from '@nachui/ui/components/tabs';
import { useTranslations } from 'next-intl';
import { Command } from '@nachui/ui/components/command';
import type { ReactNode } from 'react';

interface ComponentInstallTabsClientProps {
  component: string;
  manualContent: ReactNode;
}

const CLI_COMMANDS = {
  pnpm: (slug: string) => `pnpm dlx nachui add ${slug}`,
  npm: (slug: string) => `npx nachui add ${slug}`,
  yarn: (slug: string) => `yarn dlx nachui add ${slug}`,
  bun: (slug: string) => `bunx nachui add ${slug}`,
} as const;

type Manager = keyof typeof CLI_COMMANDS;
const MANAGERS: Manager[] = ['pnpm', 'npm', 'yarn', 'bun'];

const CLI_ENABLED = false;

type Method = 'cli' | 'manual';
const METHODS: Method[] = CLI_ENABLED ? ['cli', 'manual'] : ['manual'];

export function ComponentInstallTabsClient({
  component,
  manualContent,
}: ComponentInstallTabsClientProps) {
  const [method, setMethod] = useTabState({
    values: METHODS,
    defaultValue: CLI_ENABLED ? 'cli' : 'manual',
    storageKey: 'install-method',
  });
  const [manager, setManager] = useTabState({
    values: MANAGERS,
    defaultValue: 'pnpm',
    storageKey: 'package-manager',
  });
  const tCode = useTranslations('components.codeblockWrapper');

  return (
    <Tabs
      variant="underline"
      value={method}
      onValueChange={setMethod}
      className="mt-5 w-full"
      size="sm"
    >
      <Tabs.List variant="unstyled">
        <Tabs.Trigger value="cli" disabled={!CLI_ENABLED}>
          CLI
        </Tabs.Trigger>
        <Tabs.Trigger value="manual">Manual</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="cli" className="mt-4">
        <Tabs
          variant="segmented"
          value={manager}
          onValueChange={setManager}
          className="w-full"
          size="sm"
        >
          <Tabs.List>
            {MANAGERS.map((m) => (
              <Tabs.Trigger key={m} value={m}>
                {m}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {MANAGERS.map((m) => (
            <Tabs.Content key={m} value={m} className="mt-5">
              <Command
                command={CLI_COMMANDS[m](component)}
                labels={{
                  copy: tCode('copyCommand'),
                  copyHint: tCode('copyHint'),
                  copied: tCode('copied'),
                  failed: tCode('copyFailed'),
                }}
              />
            </Tabs.Content>
          ))}
        </Tabs>
      </Tabs.Content>
      <Tabs.Content value="manual" className="mt-4">
        {manualContent}
      </Tabs.Content>
    </Tabs>
  );
}
