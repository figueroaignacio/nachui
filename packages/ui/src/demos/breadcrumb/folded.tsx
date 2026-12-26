import { Breadcrumb } from '../../components/breadcrumb';

export function Folded() {
  return (
    <Breadcrumb>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#northwind">Northwind</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Fold label="Show Projects, storefront-api and Deployments">
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#projects">Projects</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#storefront-api">storefront-api</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#deployments">Deployments</Breadcrumb.Link>
          </Breadcrumb.Item>
        </Breadcrumb.Fold>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#dpl-9fk2ax">dpl_9fk2ax</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Breadcrumb.Page>Build logs</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb>
  );
}
