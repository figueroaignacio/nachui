'use client';

import { cva } from 'class-variance-authority';
import * as React from 'react';
import { Attachment, formatFileSize as formatSize } from '../components/attachment';
import { cn } from '../lib/cn';
import { ARRIVE, Arrivals, useArrival } from '../lib/arrival';

interface AttachmentData {
  id: string;
  filename?: string;
  mediaType?: string;
  url?: string;
  size?: number;
}

function isImage(data: AttachmentData): boolean {
  return Boolean(data.mediaType?.startsWith('image/'));
}

function attachmentLabel(data: AttachmentData): string {
  return data.filename ?? data.url?.split('/').pop() ?? 'Attachment';
}

type AttachmentsVariant = 'row' | 'card' | 'chip';
type LegacyAttachmentsVariant = 'grid' | 'inline' | 'list';

const LEGACY_VARIANTS: Record<LegacyAttachmentsVariant, AttachmentsVariant> = {
  grid: 'card',
  inline: 'chip',
  list: 'row',
};

function resolveVariant(
  variant: AttachmentsVariant | LegacyAttachmentsVariant,
): AttachmentsVariant {
  return LEGACY_VARIANTS[variant as LegacyAttachmentsVariant] ?? (variant as AttachmentsVariant);
}

const attachmentsVariants = cva('flex w-full min-w-0', {
  variants: {
    variant: {
      row: 'flex-col gap-2',
      card: 'flex-wrap gap-3',
      chip: 'hide-scrollbar items-center gap-1.5 overflow-x-auto',
    },
  },
  defaultVariants: {
    variant: 'row',
  },
});

interface AttachmentsContextValue {
  variant: AttachmentsVariant;
}

interface AttachmentItemContextValue {
  data: AttachmentData;
  onRemove?: () => void;
  hasInfo: boolean;
  registerInfo: () => () => void;
}

const AttachmentsContext = React.createContext<AttachmentsContextValue>({ variant: 'row' });
const AttachmentItemContext = React.createContext<AttachmentItemContextValue | null>(null);

const useAttachment = (): AttachmentItemContextValue => {
  const context = React.use(AttachmentItemContext);
  if (!context) {
    throw new Error('Attachments.Preview, .Info and .Remove must be used within Attachments.Item');
  }
  return context;
};

interface AttachmentsProps extends React.ComponentProps<'div'> {
  variant?: AttachmentsVariant | LegacyAttachmentsVariant;
}

interface AttachmentItemProps extends React.ComponentProps<'div'> {
  data: AttachmentData;
  onRemove?: () => void;
}

interface AttachmentPreviewProps extends React.ComponentProps<'div'> {
  fallbackIcon?: React.ReactNode;
}

interface AttachmentInfoProps extends React.ComponentProps<'div'> {
  showMediaType?: boolean;
}

interface AttachmentRemoveProps extends React.ComponentProps<'button'> {
  label?: string | ((name: string) => string);
}

type AttachmentEmptyProps = React.ComponentProps<'div'>;

const AttachmentsRoot = ({
  className,
  variant = 'row',
  children,
  ref,
  ...props
}: AttachmentsProps) => {
  const resolved = resolveVariant(variant);
  const value = React.useMemo<AttachmentsContextValue>(() => ({ variant: resolved }), [resolved]);

  return (
    <AttachmentsContext value={value}>
      <Arrivals>
        <div
          data-slot="attachments"
          ref={ref}
          data-attachments=""
          data-variant={resolved}
          className={cn(attachmentsVariants({ variant: resolved }), className)}
          {...props}
        >
          {children}
        </div>
      </Arrivals>
    </AttachmentsContext>
  );
};

AttachmentsRoot.displayName = 'Attachments';

const AttachmentItem = ({
  className,
  data,
  onRemove,
  children,
  ref,
  ...props
}: AttachmentItemProps) => {
  const { variant } = React.use(AttachmentsContext);
  const [infoCount, setInfoCount] = React.useState(0);

  const registerInfo = React.useCallback(() => {
    setInfoCount((count) => count + 1);
    return () => setInfoCount((count) => count - 1);
  }, []);

  const hasInfo = infoCount > 0;

  const value = React.useMemo<AttachmentItemContextValue>(
    () => ({ data, onRemove, hasInfo, registerInfo }),
    [data, onRemove, hasInfo, registerInfo],
  );

  const arrived = useArrival();
  return (
    <AttachmentItemContext value={value}>
      <Attachment
        ref={ref}
        variant={variant}
        className={cn(variant === 'chip' && 'shrink-0', arrived && ARRIVE, className)}
        {...props}
      >
        {children}
      </Attachment>
    </AttachmentItemContext>
  );
};

const AttachmentPreview = ({ fallbackIcon, children, ref, ...props }: AttachmentPreviewProps) => {
  const { data, hasInfo } = useAttachment();
  const src = isImage(data) ? data.url : undefined;

  return (
    <Attachment.Preview
      ref={ref}
      src={src}
      type={data.mediaType}
      name={attachmentLabel(data)}
      alt={hasInfo ? '' : attachmentLabel(data)}
      {...props}
    >
      {children ?? (src ? undefined : fallbackIcon)}
    </Attachment.Preview>
  );
};

const AttachmentInfo = ({
  className,
  showMediaType = false,
  children,
  ref,
  ...props
}: AttachmentInfoProps) => {
  const { data, registerInfo } = useAttachment();

  React.useEffect(() => registerInfo(), [registerInfo]);

  const meta = [
    showMediaType ? data.mediaType : undefined,
    data.size === undefined ? undefined : formatSize(data.size),
  ].filter(Boolean);

  return (
    <Attachment.Content ref={ref} className={className} {...props}>
      {children ?? (
        <>
          <Attachment.Name>{attachmentLabel(data)}</Attachment.Name>
          {meta.length > 0 && <Attachment.Meta>{meta.join(' · ')}</Attachment.Meta>}
        </>
      )}
    </Attachment.Content>
  );
};

const AttachmentRemove = ({
  className,
  label = 'Remove',
  children,
  onClick,
  ref,
  ...props
}: AttachmentRemoveProps) => {
  const { data, onRemove } = useAttachment();
  const name = attachmentLabel(data);
  const accessibleName =
    typeof label === 'function' ? label(name) : label.includes(name) ? label : `${label} ${name}`;

  const removeAndRefocus = (button: HTMLButtonElement) => {
    const container = button.closest<HTMLElement>('[data-attachments]');
    const buttons = Array.from(
      container?.querySelectorAll<HTMLButtonElement>('[data-attachment-remove]') ?? [],
    );
    const index = buttons.indexOf(button);
    const next = buttons[index + 1] ?? buttons[index - 1];
    onRemove?.();
    if (!onRemove) return;
    if (next) {
      next.focus();
    } else if (container) {
      if (!container.hasAttribute('tabindex')) container.tabIndex = -1;
      container.focus();
    }
  };

  return (
    <Attachment.Actions>
      <Attachment.Remove
        ref={ref}
        label={accessibleName}
        data-attachment-remove=""
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (event.currentTarget === document.activeElement) removeAndRefocus(event.currentTarget);
          else onRemove?.();
        }}
        className={className}
        {...props}
      >
        {children}
      </Attachment.Remove>
    </Attachment.Actions>
  );
};

const AttachmentEmpty = ({ className, children, ref, ...props }: AttachmentEmptyProps) => {
  return (
    <div
      data-slot="attachment-empty"
      ref={ref}
      className={cn(
        'border-border text-muted-foreground flex w-full items-center justify-center rounded-md border border-dashed px-4 py-6 text-xs',
        className,
      )}
      {...props}
    >
      {children ?? 'No attachments yet'}
    </div>
  );
};

const Attachments = Object.assign(AttachmentsRoot, {
  Item: AttachmentItem,
  Preview: AttachmentPreview,
  Info: AttachmentInfo,
  Remove: AttachmentRemove,
  Empty: AttachmentEmpty,
});

export { Attachments, attachmentLabel, attachmentsVariants, formatSize, useAttachment };
export type {
  AttachmentData,
  AttachmentEmptyProps,
  AttachmentInfoProps,
  AttachmentItemProps,
  AttachmentPreviewProps,
  AttachmentRemoveProps,
  AttachmentsProps,
  AttachmentsVariant,
};
