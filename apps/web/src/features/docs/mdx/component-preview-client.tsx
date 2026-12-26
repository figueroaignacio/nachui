import { Callout } from '@nachui/ui/components/callout';
import { Frame } from '@nachui/ui/components/frame';
import { cn } from '@nachui/ui/lib/cn';
import { CodeBlock } from '@/components/mdx/codeblock';

interface ComponentPreviewClientProps {
  componentPreview: React.ReactNode;
  code: string | null;
  title: string;
  description?: string;
  className?: string;
  align?: 'center' | 'start' | 'end';
  filePath?: string;
}

export function ComponentPreviewClient({
  componentPreview,
  code,
  title,
  description,
  className = '',
  align = 'center',
  filePath,
}: ComponentPreviewClientProps) {
  const alignmentClasses = {
    center: 'justify-center',
    start: 'justify-start',
    end: 'justify-end',
  };

  return (
    <div data-no-select className={className}>
      <Frame shape="plain">
        <Frame.Panel
          className={cn(
            'bg-background flex min-h-72 items-center overflow-visible p-6 *:min-w-0 sm:p-8',
            alignmentClasses[align],
          )}
        >
          {componentPreview}
        </Frame.Panel>
        {description && (
          <Frame.Header className="py-2">
            <Frame.Description className="text-sm">{description}</Frame.Description>
          </Frame.Header>
        )}
        {code ? (
          <Frame.Panel className="p-0">
            <CodeBlock code={code} title={title} collapsible className="rounded-none" />
          </Frame.Panel>
        ) : (
          <Frame.Panel className="p-0">
            <Callout variant="destructive" className="rounded-none border-0">
              <Callout.Title>Unable to read the file</Callout.Title>
              <Callout.Content>{filePath || 'No path provided'}</Callout.Content>
            </Callout>
          </Frame.Panel>
        )}
      </Frame>
    </div>
  );
}
