'use client';

import { Table } from '@repo/ui/components/table';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Table',
  scope: { Table },
  children: '…',
  controls: {},
  render: () => (
    <Table className="w-96">
      <Table.Header>
        <Table.Row>
          <Table.Head>Invoice</Table.Head>
          <Table.Head>Status</Table.Head>
          <Table.Head className="text-right">Amount</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {[
          ['INV-001', 'Paid', '$250.00'],
          ['INV-002', 'Pending', '$150.00'],
          ['INV-003', 'Paid', '$350.00'],
        ].map(([id, status, amount]) => (
          <Table.Row key={id}>
            <Table.Cell className="font-medium">{id}</Table.Cell>
            <Table.Cell>{status}</Table.Cell>
            <Table.Cell className="text-right tabular-nums">{amount}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
});
