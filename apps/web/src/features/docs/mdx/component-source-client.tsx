import { Callout } from '@nachui/ui/components/callout';
import { CodeBlock } from '@/components/mdx/codeblock';

interface ComponentSourceClientProps {
  code: string | null;
  className?: string;
  filePath?: string;
}

export function ComponentSourceClient({
  code,
  className = '',
  filePath,
}: ComponentSourceClientProps) {
  return (
    <div className={className}>
      {code ? (
        <CodeBlock code={code} title={filePath?.split('/').pop()} collapsible />
      ) : (
        <Callout variant="destructive">
          <Callout.Title>Unable to read the file</Callout.Title>
          <Callout.Content>{filePath || 'No path provided'}</Callout.Content>
        </Callout>
      )}
    </div>
  );
}
