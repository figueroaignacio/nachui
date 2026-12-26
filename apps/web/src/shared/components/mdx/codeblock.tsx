import { ScrollFade } from '@/components/scroll-fade';
import { fontCode } from '@/lib/font';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';
import { normalizeTokens, Prism } from 'prism-react-renderer';
import { CodeBlockCollapse } from './code-block-collapse';
import { CopyButton } from './copy-button';
import { codeTokenStyle } from './code-theme';

const COLLAPSED_LINES = 8;

interface Segment {
  content: string;
  style?: React.CSSProperties;
}

function highlightLines(code: string, language: string): Segment[][] {
  const lang = language.toLowerCase();
  const grammar = Prism.languages[lang];
  let lines = normalizeTokens([code]);

  if (grammar) {
    const env = { code, grammar, language: lang, tokens: [] as (string | Prism.Token)[] };
    Prism.hooks.run('before-tokenize', env);
    env.tokens = Prism.tokenize(code, grammar);
    Prism.hooks.run('after-tokenize', env);
    lines = normalizeTokens(env.tokens);
  }

  return lines.map((line) => {
    const segments: Segment[] = [];
    for (const token of line) {
      const style = codeTokenStyle(token.types);
      const previous = segments.at(-1);
      if (
        previous &&
        previous.style?.color === style?.color &&
        previous.style?.fontStyle === style?.fontStyle
      ) {
        previous.content += token.content;
      } else if (token.content) {
        segments.push({ content: token.content, style });
      }
    }
    return segments;
  });
}

interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
  showLineNumbers?: boolean;
  collapsible?: boolean;
  fill?: boolean;
  title?: string;
}

export function CodeBlock({
  code,
  language = 'tsx',
  className,
  showLineNumbers = true,
  collapsible = false,
  fill = false,
  title,
}: CodeBlockProps) {
  const t = useTranslations('components.codeblockWrapper');

  const codeString = code.trim();
  const lines = highlightLines(codeString, language);
  const compact = lines.length === 1 && !title;

  const highlighted = (
    <ScrollFade
      tabIndex={0}
      role="region"
      aria-label={title ? t('regionOf', { title }) : t('region')}
      fadeStart={!showLineNumbers}
      className="hide-scrollbar focus-visible:ring-ring overflow-x-auto focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
    >
      <pre
        className={cn(
          'w-fit min-w-full py-3 text-[13px] leading-[22px] text-(--code-plain)',
          !showLineNumbers && 'ps-3.5',
          compact && 'pe-10',
          fontCode.className,
        )}
      >
        {lines.map((line, i) => (
          <div key={i} className="table-row">
            {showLineNumbers && (
              <span
                aria-hidden="true"
                className="bg-code sticky left-0 table-cell w-11 min-w-11 pr-4 text-right text-(--code-comment) tabular-nums select-none"
              >
                {i + 1}
              </span>
            )}
            <span className="table-cell pr-5">
              {line.length === 1 && line[0]?.content === '\n' ? (
                <span className="inline-block">{'\n'}</span>
              ) : (
                line.map((segment, key) =>
                  segment.style ? (
                    <span key={key} style={segment.style}>
                      {segment.content}
                    </span>
                  ) : (
                    segment.content
                  ),
                )
              )}
            </span>
          </div>
        ))}
      </pre>
    </ScrollFade>
  );

  return (
    <div
      data-code-block
      className={cn(
        'bg-code relative min-w-0 overflow-hidden rounded-md shadow-xs',
        fill && 'flex min-h-0 flex-1 flex-col',
        className,
      )}
    >
      {compact ? (
        <div className="bg-code absolute end-1.5 top-1/2 z-10 -translate-y-1/2 rounded-md">
          <CopyButton value={codeString} />
        </div>
      ) : (
        <div className="border-rule bg-hover/50 flex h-10 shrink-0 items-center justify-between gap-3 border-b ps-3.5 pe-1.5 pointer-coarse:h-11">
          <span className="text-muted-foreground min-w-0 truncate font-mono text-xs">
            {title ?? language}
          </span>
          <CopyButton value={codeString} label={t('copyShort')} />
        </div>
      )}
      {collapsible && lines.length > COLLAPSED_LINES + 2 ? (
        <CodeBlockCollapse
          expandLabel={t('expand', { count: lines.length })}
          collapseLabel={t('collapse')}
        >
          {highlighted}
        </CodeBlockCollapse>
      ) : (
        <div className={cn('overflow-y-auto', fill ? 'min-h-0 flex-1' : 'max-h-128')}>
          {highlighted}
        </div>
      )}
    </div>
  );
}
