'use client';

import { useTabState } from '@/hooks/use-tab-state';
import { Tabs } from '@nachui/ui/components/tabs';
import type { ComponentProps } from 'react';

type SyncedTabsProps = Omit<
  ComponentProps<typeof Tabs>,
  'value' | 'defaultValue' | 'onValueChange'
> & {
  values: string[];
  defaultValue: string;
  storageKey?: string;
  param?: string;
};

export function SyncedTabs({ values, defaultValue, storageKey, param, ...props }: SyncedTabsProps) {
  const [value, setValue] = useTabState({ values, defaultValue, storageKey, param });
  return <Tabs variant="segmented" {...props} value={value} onValueChange={setValue} />;
}
