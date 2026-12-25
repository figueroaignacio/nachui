import { Callout } from '@nachui/ui/components/callout';
import { ComponentSourceClient } from './component-source-client';

import { getComponentSourceCode } from '../lib/get-component-code';

interface ComponentSourceProps {
  component: string;
  className?: string;
}

export async function ComponentSource({ component, className }: ComponentSourceProps) {
  const { code, filePath, error } = await getComponentSourceCode(component);

  if (error) {
    return (
      <Callout variant="destructive" className="my-4">
        <Callout.Title>Unable to load source</Callout.Title>
        <Callout.Content>{error ?? `Error: Component "${component}" not found.`}</Callout.Content>
      </Callout>
    );
  }

  return (
    <ComponentSourceClient code={code} className={className} filePath={filePath || undefined} />
  );
}
