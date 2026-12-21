'use client';

import type * as React from 'react';

import { useTranslations } from 'next-intl';

import { Accordion } from '@nachui/ui/components/accordion';
import { Tree } from '@nachui/ui/components/tree';
import { Table } from '@nachui/ui/components/table';
import { Tabs } from '@nachui/ui/components/tabs';
import { cn } from '@nachui/ui/lib/cn';

export const MdxTabs = Tabs;
export const MdxTabsContent = Tabs.Content;
export const MdxTabsList = Tabs.List;
export const MdxTabsTrigger = Tabs.Trigger;

export const MdxAccordion = Accordion;
export const MdxAccordionItem = Accordion.Item;
export const MdxAccordionTrigger = Accordion.Trigger;
export const MdxAccordionContent = Accordion.Content;

export function MdxTable({ className, label, ...props }: React.ComponentProps<typeof Table>) {
  const t = useTranslations('components.tableWrapper');
  return (
    <Table
      label={label ?? t('region')}
      className={cn('text-sm [&_code]:whitespace-nowrap!', className)}
      {...props}
    />
  );
}
export const MdxTableHeader = Table.Header;
export const MdxTableBody = Table.Body;
export const MdxTableRow = Table.Row;
export const MdxTableHead = Table.Head;
export const MdxTableCell = Table.Cell;

export const MdxTree = Tree;
export const MdxTreeItem = Tree.Item;
