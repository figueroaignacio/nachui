'use client';

import { CodeBlock } from '@repo/ui/ai/code-block';

import { defineSolo, flag } from '../define';

const CODE = `export function Snippet() {
  return (
    <CodeBlock code={source} language="tsx">
      <CodeBlock.Content />
    </CodeBlock>
  );
}`;

export default defineSolo({
  name: 'CodeBlock',
  scope: { CodeBlock },
  children: '…',
  controls: { showLineNumbers: flag(true), collapsible: flag() },
  render: ({ showLineNumbers, collapsible }) => (
    <div className="w-[30rem]">
      <CodeBlock
        code={CODE}
        language="tsx"
        showLineNumbers={showLineNumbers}
        collapsible={collapsible}
      >
        <CodeBlock.CopyButton />
        <CodeBlock.Content />
      </CodeBlock>
    </div>
  ),
});
