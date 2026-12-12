'use client';

import { Badge } from '@repo/ui/components/badge';
import { DataTable, type DataTableColumn } from '@repo/ui/hybrids/data-table';

import { defineSolo, flag } from '../define';

interface Invoice {
  id: string;
  customer: string;
  status: 'paid' | 'pending';
}

const ROWS: Invoice[] = [
  { id: 'INV-001', customer: 'Vela Studio', status: 'paid' },
  { id: 'INV-002', customer: 'Northwind Labs', status: 'pending' },
  { id: 'INV-003', customer: 'Harbor Freight', status: 'paid' },
];

const COLUMNS: DataTableColumn<Invoice>[] = [
  {
    id: 'id',
    header: 'Invoice',
    cell: (row) => row.id,
    sortable: true,
    sortValue: (row) => row.id,
  },
  {
    id: 'customer',
    header: 'Customer',
    cell: (row) => row.customer,
    filterValue: (row) => row.customer,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge variant={row.status === 'paid' ? 'success' : 'warning'}>{row.status}</Badge>
    ),
  },
];

export default defineSolo({
  name: 'DataTable',
  scope: { Badge, DataTable },
  controls: { selectable: flag(true), loading: flag() },
  render: ({ selectable, loading }) => (
    <div className="w-[36rem]">
      <DataTable
        data={ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        selectable={selectable}
        loading={loading}
        filterPlaceholder="Filter invoices…"
      />
    </div>
  ),
});
