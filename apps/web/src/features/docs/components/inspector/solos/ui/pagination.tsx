'use client';

import { Pagination } from '@repo/ui/components/pagination';

import { defineSolo, range } from '../define';

export default defineSolo({
  name: 'Pagination',
  scope: { Pagination },
  children: '…',
  controls: { page: range(1, 5, 1, 2) },
  render: ({ page }) => (
    <Pagination>
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous href="#previous" />
        </Pagination.Item>
        {[1, 2, 3, 4, 5].map((item) => (
          <Pagination.Item key={item}>
            <Pagination.Link href={`#page-${item}`} isActive={item === page}>
              {item}
            </Pagination.Link>
          </Pagination.Item>
        ))}
        <Pagination.Item>
          <Pagination.Next href="#next" />
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  ),
});
