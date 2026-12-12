'use client';

import { Breadcrumb } from '@repo/ui/components/breadcrumb';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Breadcrumb',
  scope: { Breadcrumb },
  children: '…',
  controls: {},
  render: () => (
    <Breadcrumb>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#projects">Projects</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#storefront">storefront-api</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>Deployments</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb>
  ),
});
