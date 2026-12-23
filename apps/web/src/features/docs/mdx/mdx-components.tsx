import { IconCatalog } from '@/features/icons/components/icon-catalog';
import { DocsFaq } from '../components/docs-faq';
import { Callout } from '@nachui/ui/components/callout';
import { Steps } from '@nachui/ui/components/steps';
import { AlertTriangleIcon } from '@nachui/ui/icons/alert-triangle';
import { cn } from '@nachui/ui/lib/cn';
import { Command } from '@nachui/ui/components/command';
import { isValidElement } from 'react';
import { CodeBlockWrapper } from './code-block-wrapper';
import { CodeBlock } from '@/components/mdx/codeblock';
import { ComponentInstallTabs } from './component-install-tabs';
import { ComponentPreview } from './component-preview';
import { ComponentSource } from './component-source';
import { ComponentsList } from './components-list';
import {
  MdxAccordion,
  MdxAccordionContent,
  MdxAccordionItem,
  MdxAccordionTrigger,
  MdxTree,
  MdxTreeItem,
  MdxTable,
  MdxTableBody,
  MdxTableCell,
  MdxTableHead,
  MdxTableHeader,
  MdxTableRow,
  MdxTabs,
  MdxTabsContent,
  MdxTabsList,
  MdxTabsTrigger,
} from './compound-components';
import { InlineCode } from '@/components/mdx/inline-code';
import { PackageManagerTabs } from './package-manager-tabs';
import { SyncedTabs } from './synced-tabs';
import { SkillsList } from './skills-list';
import { foundationsComponents } from '@/features/docs-content/foundations';
import { guidelinesComponents } from '@/features/docs-content/guidelines';

const headingStyles = {
  h1: 'font-heading mt-2 scroll-m-20 text-[1.625rem] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground lg:text-[1.75rem]',
  h2: 'font-heading mt-12 mb-2 scroll-m-20 text-[17px] leading-snug font-medium tracking-[-0.02em] first:mt-0 text-foreground',
  h3: 'font-heading mt-8 mb-2 scroll-m-20 text-base font-medium tracking-[-0.015em] text-foreground',
  h4: 'font-heading mt-8 mb-2 scroll-m-20 text-[15px] font-medium tracking-[-0.01em] text-foreground',
  h5: 'font-heading mt-6 scroll-m-20 text-[15px] font-medium text-foreground/90',
  h6: 'font-heading mt-6 scroll-m-20 text-xs font-medium text-muted-foreground',
} as const;

function createHeading(Tag: keyof typeof headingStyles) {
  return ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <Tag className={cn(headingStyles[Tag], className)} {...props} />
  );
}

const H1 = createHeading('h1');
const H2 = createHeading('h2');
const H3 = createHeading('h3');
const H4 = createHeading('h4');
const H5 = createHeading('h5');
const H6 = createHeading('h6');

function Paragraph({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'text-foreground/80 max-w-[36rem] font-serif text-[15px] leading-[1.65]',
        'not-first:mt-4 [:is(h2,h3,h4)+&]:mt-2',
        className,
      )}
      {...props}
    />
  );
}

function Link({ className, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={cn(
        'text-brand-text decoration-brand-line font-medium underline decoration-2 underline-offset-[5px]',
        'hover:decoration-brand transition-all duration-200',
        'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}

function UnorderedList({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      className={cn(
        'marker:text-muted-foreground/60 my-4 ml-5 max-w-[34.75rem] list-disc space-y-1',
        className,
      )}
      {...props}
    />
  );
}

function OrderedList({ className, ...props }: React.HTMLAttributes<HTMLOListElement>) {
  return (
    <ol
      className={cn(
        'marker:text-muted-foreground/70 my-4 ml-5 max-w-[34.75rem] list-decimal space-y-1 marker:font-medium',
        className,
      )}
      {...props}
    />
  );
}

function ListItem({ className, ...props }: React.HTMLAttributes<HTMLLIElement>) {
  return (
    <li
      className={cn(
        'text-foreground/80 pl-1 font-serif text-[15px] leading-[1.65]',
        '[&>ol]:my-1.5 [&>ul]:my-1.5',
        className,
      )}
      {...props}
    />
  );
}

function Strong({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <strong className={cn('text-foreground font-semibold', className)} {...props} />;
}

function HorizontalRule({ className, ...props }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn('border-border/50 my-10', className)} {...props} />;
}

const PLAIN_TEXT_FENCES = new Set(['tree', 'txt', 'text', 'plaintext']);

interface PreProps {
  children: React.ReactNode;
  'data-title'?: string;
  collapsible?: boolean;
}

export function Pre({ children, 'data-title': title, collapsible }: PreProps) {
  if (!isValidElement(children)) {
    return <pre className="overflow-x-auto">{children}</pre>;
  }

  const childProps = children.props as {
    className?: string;
    children?: React.ReactNode;
  };
  const language = childProps.className?.replace('language-', '') || 'tsx';

  const extractCode = (node: unknown): string => {
    if (!node) return '';
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractCode).join('');
    if (isValidElement(node)) {
      return extractCode((node.props as { children?: React.ReactNode }).children);
    }
    return '';
  };
  const code = extractCode(childProps.children).trim();

  const isPlainText = PLAIN_TEXT_FENCES.has(language);

  return (
    <figure data-code-figure="">
      {title && <figcaption data-code-title="">{title}</figcaption>}
      <div className="w-full overflow-x-auto">
        <CodeBlock
          code={code}
          language={language}
          showLineNumbers={!isPlainText}
          collapsible={collapsible}
          className="min-w-0 shadow-sm"
        />
      </div>
    </figure>
  );
}

function Blockquote({ className, children, ...props }: React.HTMLAttributes<HTMLQuoteElement>) {
  return (
    <blockquote
      className={cn(
        'bg-primary/5 relative my-6 flex items-start gap-3 rounded-lg p-4',
        'text-foreground/90 hover:bg-primary/10 transition-colors',
        className,
      )}
      {...props}
    >
      <div className="bg-background mt-0.5 shrink-0 rounded-md p-1.5">
        <AlertTriangleIcon className="stroke-warning-text size-4" />
      </div>
      <div className="text-[15px] leading-[1.65] [&>div]:mt-0 [&>p]:mt-0">{children}</div>
    </blockquote>
  );
}

function Image({ className, alt, src, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  if (!src) return null;
  return (
    <img
      src={src}
      className={cn('my-6 rounded-lg', className)}
      alt={alt || ''}
      sizes="100vw"
      style={{ width: '100%', height: 'auto' }}
      {...props}
    />
  );
}

export const mdxComponents = {
  IconCatalog,
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  a: Link,
  p: Paragraph,
  strong: Strong,
  ul: UnorderedList,
  ol: OrderedList,
  li: ListItem,
  code: InlineCode,
  pre: Pre,
  hr: HorizontalRule,
  blockquote: Blockquote,
  img: Image,
  table: MdxTable,
  thead: MdxTableHeader,
  tbody: MdxTableBody,
  tr: MdxTableRow,
  th: MdxTableHead,
  td: MdxTableCell,
  CodeBlockWrapper,
  Tabs: MdxTabs,
  TabsContent: MdxTabsContent,
  TabsTrigger: MdxTabsTrigger,
  TabsList: MdxTabsList,
  ComponentInstallTabs,
  ComponentPreview,
  ComponentsList,
  ComponentSource,
  PackageManagerTabs,
  SyncedTabs,
  SkillsList,
  ...foundationsComponents,
  ...guidelinesComponents,
  Accordion: MdxAccordion,
  AccordionContent: MdxAccordionContent,
  AccordionItem: MdxAccordionItem,
  AccordionTrigger: MdxAccordionTrigger,
  Callout,
  Tree: MdxTree,
  TreeItem: MdxTreeItem,
  Steps,
  DocsFaq,
  Command,
};
