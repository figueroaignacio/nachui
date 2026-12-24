import { cn } from '@nachui/ui/lib/cn';
import { Highlight } from 'prism-react-renderer';
import * as React from 'react';

import { codeTheme } from './code-theme';

interface InlineCodeProps extends React.HTMLAttributes<HTMLElement> {
  language?: string;
  children?: React.ReactNode;
}

export function InlineCode({ className, children, language = 'tsx', ...props }: InlineCodeProps) {
  const extractText = (node: React.ReactNode): string => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (React.isValidElement(node)) {
      const props = node.props as { children?: React.ReactNode };
      return extractText(props.children);
    }
    return '';
  };

  const content = extractText(children).trim();

  return (
    <Highlight code={content} language={language} theme={codeTheme}>
      {({ style, tokens, getTokenProps }) => (
        <code
          className={cn(
            'bg-muted/60 text-foreground rounded-lg px-[.35rem] py-[.15rem] font-mono text-[0.875em] [overflow-wrap:anywhere]',
            className,
          )}
          style={{
            ...style,
            backgroundColor: 'transparent',
            whiteSpace: 'normal',
          }}
          {...props}
        >
          {tokens[0].map((token, i) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { key: _key, ...tokenProps } = getTokenProps({ token });
            return <span key={i} {...tokenProps} />;
          })}
        </code>
      )}
    </Highlight>
  );
}
