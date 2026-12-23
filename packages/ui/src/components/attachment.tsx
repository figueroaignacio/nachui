'use client';

import * as React from 'react';
import { cn } from '../lib/cn';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function ArchiveIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="4" width="17" height="5" rx="2.5" />
      <path d="M5 9v7.5a3.5 3.5 0 0 0 3.5 3.5h7a3.5 3.5 0 0 0 3.5-3.5V9" />
      <path d="M10 13h4" />
    </svg>
  );
}

function DownloadIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 4.5v10" />
      <path d="M8 11l4 4 4-4" />
      <path d="M5 19.5h14" />
    </svg>
  );
}

function FileIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M13 3H9a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V9Z" />
      <path d="M13 3v3.5a2.5 2.5 0 0 0 2.5 2.5H19" />
    </svg>
  );
}

function FileTextIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M13 3H9a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V9Z" />
      <path d="M13 3v3.5a2.5 2.5 0 0 0 2.5 2.5H19" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

function ImageIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="4.5" width="17" height="15" rx="4.5" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M4 16.5l3.6-3a2 2 0 0 1 2.6 0l5.3 4.8" />
    </svg>
  );
}

function MusicIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="17" cy="16" r="2.5" />
      <path d="M8.5 18V7.7a2 2 0 0 1 1.5-1.9l7-1.9a2 2 0 0 1 2.5 1.9V16" />
    </svg>
  );
}

function VideoIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="6" width="12" height="12" rx="3" />
      <path d="M15 10.5l4.4-2.7a1 1 0 0 1 1.6.8v6.8a1 1 0 0 1-1.6.8L15 13.5" />
    </svg>
  );
}

function XIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 6.5l11 11" />
      <path d="M17.5 6.5l-11 11" />
    </svg>
  );
}

type AttachmentVariant = 'row' | 'card' | 'chip';
type AttachmentStatus = 'idle' | 'uploading' | 'done' | 'error';

interface AttachmentContextValue {
  variant: AttachmentVariant;
  status: AttachmentStatus;
  nameId: string | undefined;
  registerName: (id: string) => () => void;
}

const AttachmentContext = React.createContext<AttachmentContextValue | null>(null);

function useAttachmentContext(): AttachmentContextValue {
  const context = React.use(AttachmentContext);
  if (!context) throw new Error('Attachment parts must be used within Attachment');
  return context;
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

function formatFileSize(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const exponent = Math.min(
    Math.max(0, Math.floor(Math.log(bytes) / Math.log(1024))),
    SIZE_UNITS.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const rounded = exponent === 0 ? value : Number(value.toFixed(decimals));
  return `${rounded} ${SIZE_UNITS[exponent]}`;
}

const TYPE_ICONS = {
  image: ImageIcon,
  video: VideoIcon,
  audio: MusicIcon,
  document: FileTextIcon,
  archive: ArchiveIcon,
  file: FileIcon,
} satisfies Record<string, React.ComponentType<IconProps>>;

function kindForType(type: string | undefined, name: string | undefined): keyof typeof TYPE_ICONS {
  const mime = (type ?? '').toLowerCase();
  const extension = (name ?? '').toLowerCase().split('.').pop() ?? '';

  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime === 'application/pdf' || extension === 'pdf') return 'document';
  if (
    mime.includes('zip') ||
    mime.includes('compressed') ||
    ['zip', 'rar', '7z', 'gz', 'tar'].includes(extension)
  ) {
    return 'archive';
  }
  return 'file';
}

function AttachmentTypeIcon({ type, name }: { type?: string; name?: string }) {
  const Icon = TYPE_ICONS[kindForType(type, name)];
  return <Icon aria-hidden="true" />;
}

interface AttachmentStatusLabels {
  uploading: string;
  error: string;
}

const DEFAULT_STATUS_LABELS: AttachmentStatusLabels = {
  uploading: 'Uploading…',
  error: "Couldn't upload. Try again.",
};

interface AttachmentProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AttachmentVariant;
  status?: AttachmentStatus;
  statusLabels?: Partial<AttachmentStatusLabels>;
}

const AttachmentRoot = ({
  variant = 'row',
  status = 'idle',
  statusLabels,
  className,
  children,
  ref,
  ...props
}: AttachmentProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const [nameId, setNameId] = React.useState<string | undefined>(undefined);

  const registerName = React.useCallback((id: string) => {
    setNameId(id);
    return () => setNameId((current) => (current === id ? undefined : current));
  }, []);

  const context = React.useMemo(
    () => ({ variant, status, nameId, registerName }),
    [variant, status, nameId, registerName],
  );

  const labels = { ...DEFAULT_STATUS_LABELS, ...statusLabels };
  const statusText =
    status === 'uploading' ? labels.uploading : status === 'error' ? labels.error : '';

  return (
    <AttachmentContext value={context}>
      <div
        ref={ref}
        data-slot="attachment"
        data-variant={variant}
        data-status={status}
        aria-busy={status === 'uploading' || undefined}
        className={cn(
          'group/attachment bg-card text-card-foreground relative overflow-hidden shadow-sm transition-colors',
          'data-[status=error]:ring-destructive/60 data-[status=uploading]:text-muted-foreground data-[status=error]:ring-2',
          variant === 'row' && 'flex items-center gap-3 rounded-lg p-2.5 pe-2',
          variant === 'card' && 'flex w-40 flex-col rounded-lg',
          variant === 'chip' &&
            'inline-flex h-8 max-w-60 items-center gap-1.5 rounded-full py-1 ps-1.5 pe-1',
          className,
        )}
        {...props}
      >
        {children}
        <span role="status" className="sr-only">
          {statusText}
        </span>
      </div>
    </AttachmentContext>
  );
};
AttachmentRoot.displayName = 'Attachment';

interface AttachmentPreviewProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  type?: string;
  name?: string;
  alt?: string;
}

const AttachmentPreview = ({
  src,
  type,
  name,
  alt,
  className,
  children,
  ref,
  ...props
}: AttachmentPreviewProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { variant } = useAttachmentContext();
  const isImage = Boolean(src);

  return (
    <div
      ref={ref}
      data-slot="attachment-preview"
      data-kind={isImage ? 'image' : 'icon'}
      className={cn(
        'bg-muted text-muted-foreground flex shrink-0 items-center justify-center overflow-hidden',
        variant === 'row' && 'size-10 rounded-md [&_svg]:size-5',
        variant === 'card' && 'aspect-square w-full [&_svg]:size-8',
        variant === 'chip' && 'size-6 rounded-full [&_svg]:size-3.5',
        className,
      )}
      {...props}
    >
      {children ??
        (isImage ? (
          <img src={src} alt={alt ?? name ?? ''} className="size-full object-cover" />
        ) : (
          <AttachmentTypeIcon type={type} name={name} />
        ))}
    </div>
  );
};
AttachmentPreview.displayName = 'AttachmentPreview';

const AttachmentContent = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
  const { variant } = useAttachmentContext();

  return (
    <div
      ref={ref}
      data-slot="attachment-content"
      className={cn(
        'flex min-w-0 flex-1 flex-col',
        variant === 'row' && 'gap-0.5',
        variant === 'card' && 'gap-0.5 p-2.5',
        variant === 'chip' && 'flex-row items-baseline gap-1',
        className,
      )}
      {...props}
    />
  );
};
AttachmentContent.displayName = 'AttachmentContent';

const AttachmentName = ({
  className,
  id,
  ref,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement> & { ref?: React.Ref<HTMLParagraphElement> }) => {
  const { variant, registerName } = useAttachmentContext();
  const generatedId = React.useId();
  const nameId = id ?? generatedId;

  React.useEffect(() => registerName(nameId), [nameId, registerName]);

  return (
    <p
      ref={ref}
      id={nameId}
      data-slot="attachment-name"
      className={cn('truncate font-medium', variant === 'chip' ? 'text-xs' : 'text-sm', className)}
      {...props}
    />
  );
};
AttachmentName.displayName = 'AttachmentName';

const AttachmentMeta = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <p
    ref={ref}
    data-slot="attachment-meta"
    className={cn('text-muted-foreground truncate text-xs', className)}
    {...props}
  />
);
AttachmentMeta.displayName = 'AttachmentMeta';

interface AttachmentSizeProps extends React.HTMLAttributes<HTMLSpanElement> {
  bytes: number;
  decimals?: number;
}

const AttachmentSize = ({
  bytes,
  decimals,
  className,
  ref,
  ...props
}: AttachmentSizeProps & { ref?: React.Ref<HTMLSpanElement> }) => (
  <span
    ref={ref}
    data-slot="attachment-size"
    className={cn('text-muted-foreground text-xs tabular-nums', className)}
    {...props}
  >
    {formatFileSize(bytes, decimals)}
  </span>
);
AttachmentSize.displayName = 'AttachmentSize';

const AttachmentActions = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => {
  const { variant } = useAttachmentContext();

  return (
    <div
      ref={ref}
      data-slot="attachment-actions"
      className={cn(
        'flex shrink-0 items-center gap-0.5',
        variant === 'card' &&
          'absolute end-1.5 top-1.5 transition-opacity group-focus-within/attachment:opacity-100 group-hover/attachment:opacity-100 [@media(hover:hover)]:opacity-0',
        className,
      )}
      {...props}
    />
  );
};
AttachmentActions.displayName = 'AttachmentActions';

function joinIds(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined;
}

const actionClassName =
  'text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 pointer-coarse:before:absolute';

interface AttachmentRemoveProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

const AttachmentRemove = ({
  label = 'Remove attachment',
  className,
  children,
  'aria-describedby': describedBy,
  ref,
  ...props
}: AttachmentRemoveProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const { variant, nameId } = useAttachmentContext();

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-describedby={joinIds(nameId, describedBy)}
      data-slot="attachment-remove"
      className={cn(
        actionClassName,
        variant === 'chip'
          ? 'size-6 pointer-coarse:before:-inset-1.5 [&_svg]:size-3'
          : 'size-7 pointer-coarse:before:-inset-0.5 [&_svg]:size-3.5',
        variant === 'card' && 'bg-background/80 hover:bg-hover-layer backdrop-blur-sm',
        className,
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </button>
  );
};
AttachmentRemove.displayName = 'AttachmentRemove';

interface AttachmentDownloadProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  label?: string;
}

const AttachmentDownload = ({
  label = 'Download attachment',
  className,
  children,
  'aria-describedby': describedBy,
  ref,
  ...props
}: AttachmentDownloadProps & { ref?: React.Ref<HTMLAnchorElement> }) => {
  const { variant, nameId } = useAttachmentContext();

  return (
    <a
      ref={ref}
      download
      aria-label={label}
      aria-describedby={joinIds(nameId, describedBy)}
      data-slot="attachment-download"
      className={cn(
        actionClassName,
        variant === 'chip'
          ? 'size-6 pointer-coarse:before:-inset-1.5 [&_svg]:size-3'
          : 'size-7 pointer-coarse:before:-inset-0.5 [&_svg]:size-3.5',
        variant === 'card' && 'bg-background/80 hover:bg-hover-layer backdrop-blur-sm',
        className,
      )}
      {...props}
    >
      {children ?? <DownloadIcon aria-hidden="true" />}
    </a>
  );
};
AttachmentDownload.displayName = 'AttachmentDownload';

interface AttachmentProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
}

const AttachmentProgress = ({
  value,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ref,
  ...props
}: AttachmentProgressProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const nameId = React.use(AttachmentContext)?.nameId;
  const clamped = Math.min(Math.max(value, 0), 100);
  const labelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : nameId);

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={labelledBy ? ariaLabel : (ariaLabel ?? 'Upload progress')}
      aria-labelledby={labelledBy}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      data-slot="attachment-progress"
      className={cn('bg-muted absolute inset-x-0 bottom-0 h-0.5', className)}
      {...props}
    >
      <div
        className="bg-primary h-full transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
AttachmentProgress.displayName = 'AttachmentProgress';

interface AttachmentListProps extends React.HTMLAttributes<HTMLUListElement> {
  layout?: 'stack' | 'grid' | 'inline';
}

const AttachmentList = ({
  layout = 'stack',
  className,
  ref,
  ...props
}: AttachmentListProps & { ref?: React.Ref<HTMLUListElement> }) => (
  <ul
    ref={ref}
    data-slot="attachment-list"
    data-layout={layout}
    className={cn(
      'm-0 list-none p-0',
      layout === 'stack' && 'flex flex-col gap-2',
      layout === 'grid' && 'flex flex-wrap gap-3',
      layout === 'inline' && 'flex flex-wrap items-center gap-1.5',
      className,
    )}
    {...props}
  />
);
AttachmentList.displayName = 'AttachmentList';

const AttachmentItem = ({
  className,
  ref,
  ...props
}: React.LiHTMLAttributes<HTMLLIElement> & { ref?: React.Ref<HTMLLIElement> }) => (
  <li ref={ref} data-slot="attachment-item" className={cn('min-w-0', className)} {...props} />
);
AttachmentItem.displayName = 'AttachmentItem';

const Attachment = Object.assign(AttachmentRoot, {
  Preview: AttachmentPreview,
  Content: AttachmentContent,
  Name: AttachmentName,
  Meta: AttachmentMeta,
  Size: AttachmentSize,
  Actions: AttachmentActions,
  Remove: AttachmentRemove,
  Download: AttachmentDownload,
  Progress: AttachmentProgress,
  List: AttachmentList,
  Item: AttachmentItem,
});

export { Attachment, formatFileSize, useAttachmentContext };
export type {
  AttachmentProps,
  AttachmentStatusLabels,
  AttachmentVariant,
  AttachmentStatus,
  AttachmentPreviewProps,
  AttachmentSizeProps,
  AttachmentProgressProps,
  AttachmentListProps,
  AttachmentRemoveProps,
  AttachmentDownloadProps,
};
