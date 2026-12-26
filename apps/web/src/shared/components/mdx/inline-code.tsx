import { cn } from '@nachui/ui/lib/cn';
import { Highlight, type PrismTheme } from 'prism-react-renderer';
import * as React from 'react';

import { codeTokenStyle } from './code-theme';

const PLAIN_THEME: PrismTheme = { plain: { color: 'var(--code-plain)' }, styles: [] };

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
    <Highlight code={content} language={language} theme={PLAIN_THEME}>
      {({ style, tokens }) => (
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
          {tokens[0]?.map((token, i) => (
            <span key={i} style={codeTokenStyle(token.types)}>
              {token.content}
            </span>
          ))}
        </code>
      )}
    </Highlight>
  );
}
