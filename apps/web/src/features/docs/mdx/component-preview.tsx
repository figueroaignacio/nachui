import { CodeBlock } from '@/components/mdx/codeblock';
import { Callout } from '@nachui/ui/components/callout';
import { getTranslations } from 'next-intl/server';
import { DocDemo } from '../components/doc-demo';
import { StagePreview } from '../components/demo-stage';
import { getDemoCode } from '../lib/get-component-code';
import { ComponentPreviewClient } from './component-preview-client';

interface ComponentPreviewProps {
  component: string;
  demo?: string;
  description?: string;
  className?: string;
  align?: 'center' | 'start' | 'end';
}

export async function ComponentPreview({
  component,
  demo = 'default',
  description,
  className = '',
  align = 'center',
}: ComponentPreviewProps) {
  const { code, filePath, error } = await getDemoCode(component, demo);
  const t = await getTranslations('docs.preview');

  if (error) {
    return (
      <Callout variant="destructive" className="my-4">
        <Callout.Title>{t('loadError')}</Callout.Title>
        <Callout.Content>{error}</Callout.Content>
      </Callout>
    );
  }

  const componentPreview = <DocDemo component={component} demo={demo} />;
  const title = `${component}-${demo === 'default' ? 'demo' : demo}.tsx`;

  return (
    <StagePreview
      demoKey={`${component}/${demo}`}
      demo={componentPreview}
      code={code ? <CodeBlock code={code} title={title} collapsible /> : null}
      fullCode={code ? <CodeBlock code={code} title={title} fill /> : null}
      fallback={
        <ComponentPreviewClient
          componentPreview={componentPreview}
          code={code}
          title={title}
          description={description}
          className={className}
          align={align}
          filePath={filePath || undefined}
        />
      }
    />
  );
}
