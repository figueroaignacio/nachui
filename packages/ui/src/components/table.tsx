import * as React from 'react';
import { cn } from '../lib/cn';

interface TableProps extends React.ComponentProps<'table'> {
  label?: string;
}

const TableRoot = ({ className, label, ref, ...props }: TableProps) => (
  <div
    role={label ? 'region' : undefined}
    aria-label={label}
    tabIndex={label ? 0 : undefined}
    data-slot="table-container"
    className="bg-card focus-visible:ring-ring ring-offset-background scroll-shadow-x relative w-full overflow-auto rounded-md shadow-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
  >
    <table
      data-slot="table"
      ref={ref}
      className={cn('w-full shrink-0 text-xs', className)}
      {...props}
    />
  </div>
);
TableRoot.displayName = 'Table';

const TableHeader = ({ className, ref, ...props }: React.ComponentProps<'tbody'> & {}) => (
  <thead
    data-slot="table-header"
    ref={ref}
    className={cn('bg-card [&_tr]:border-b', className)}
    {...props}
  />
);

const TableBody = ({ className, ref, ...props }: React.ComponentProps<'tbody'> & {}) => (
  <tbody
    data-slot="table-body"
    ref={ref}
    className={cn('[&_tr:last-child]:border-0', className)}
    {...props}
  />
);

const TableFooter = ({ className, ref, ...props }: React.ComponentProps<'tbody'> & {}) => (
  <tfoot
    data-slot="table-footer"
    ref={ref}
    className={cn('border-t font-medium [&>tr]:last:border-b-0', className)}
    {...props}
  />
);

const TableRow = ({ className, ref, ...props }: React.ComponentProps<'tr'>) => (
  <tr
    data-slot="table-row"
    ref={ref}
    className={cn(
      'hover:bg-hover data-[state=selected]:bg-selected border-b transition-colors',
      className,
    )}
    {...props}
  />
);

const TableHead = ({ className, scope = 'col', ref, ...props }: React.ComponentProps<'th'>) => (
  <th
    data-slot="table-head"
    ref={ref}
    scope={scope}
    className={cn(
      'text-muted-foreground h-10 px-3 py-4 text-start align-middle font-medium [&:has([role=checkbox])]:pr-0',
      className,
    )}
    {...props}
  />
);

const TableCell = ({ className, ref, ...props }: React.ComponentProps<'td'>) => (
  <td
    data-slot="table-cell"
    ref={ref}
    className={cn('px-3 py-4 align-middle [&:has([role=checkbox])]:pr-0', className)}
    {...props}
  />
);

const TableCaption = ({ className, ref, ...props }: React.ComponentProps<'caption'> & {}) => (
  <caption
    data-slot="table-caption"
    ref={ref}
    className={cn('text-muted-foreground mt-4 text-sm', className)}
    {...props}
  />
);

const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Body: TableBody,
  Footer: TableFooter,
  Row: TableRow,
  Head: TableHead,
  Cell: TableCell,
  Caption: TableCaption,
});

export { Table };
export type { TableProps };
