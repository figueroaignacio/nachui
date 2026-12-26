'use client';

import * as React from 'react';
import { formatBytes } from '../lib/accept';
import { cn } from '../lib/cn';
import { joinIds } from '../lib/slot';
import { type LegacyRunStatus, resolveStatus } from '../lib/status';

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
type AttachmentShape = 'sheet' | 'plain';
type AttachmentStatus = 'idle' | 'uploading' | 'complete' | 'error';

interface AttachmentContextValue {
  shape: AttachmentShape;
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

interface AttachmentProps extends React.ComponentProps<'div'> {
  shape?: AttachmentShape;
  variant?: AttachmentVariant;
  status?: AttachmentStatus | LegacyRunStatus;
  statusLabels?: Partial<AttachmentStatusLabels>;
}

const SHEET_CLIP =
  '[clip-path:polygon(0_0,calc(100%-var(--fold))_0,100%_var(--fold),100%_100%,0_100%)] rtl:[clip-path:polygon(var(--fold)_0,100%_0,100%_100%,0_100%,0_var(--fold))]';

const SHEET =
  'bg-clip-text transition-colors [--fold:18px] [--sheet-edge:color-mix(in_oklab,var(--foreground)_18%,var(--card))] [filter:drop-shadow(0_0_0.6px_var(--sheet-edge))_drop-shadow(0_0_0.6px_var(--sheet-edge))_drop-shadow(0_2px_3px_rgb(0_0_0/0.08))] before:absolute before:inset-0 before:-z-2 before:bg-inherit before:transition-[clip-path] before:duration-200 before:[clip-path:polygon(0_0,calc(100%-var(--fold))_0,100%_var(--fold),100%_100%,0_100%)] after:pointer-events-none after:absolute after:end-0 after:top-0 after:size-(--fold) after:rounded-es-[5px] after:bg-(--sheet-edge) after:transition-[width,height] after:duration-200 after:[clip-path:polygon(0_0,100%_100%,0_100%)] hover:[--fold:24px] data-[status=error]:[--sheet-edge:var(--destructive)] motion-reduce:before:transition-none motion-reduce:after:transition-none rtl:before:-scale-x-100 rtl:after:-scale-x-100';

function extensionOf(name: string | undefined) {
  const extension = /\.([a-z0-9]{1,4})$/i.exec(name ?? '')?.[1];
  return extension?.toUpperCase();
}

const AttachmentRoot = ({
  shape = 'sheet',
  variant = 'row',
  status: statusProp = 'idle',
  statusLabels,
  className,
  children,
  ref,
  ...props
}: AttachmentProps) => {
  const status = resolveStatus<AttachmentStatus>(statusProp);
  const [nameId, setNameId] = React.useState<string | undefined>(undefined);

  const registerName = React.useCallback((id: string) => {
    setNameId(id);
    return () => setNameId((current) => (current === id ? undefined : current));
  }, []);

  const context = React.useMemo(
    () => ({ shape, variant, status, nameId, registerName }),
    [shape, variant, status, nameId, registerName],
  );

  const labels = { ...DEFAULT_STATUS_LABELS, ...statusLabels };
  const statusText =
    status === 'uploading' ? labels.uploading : status === 'error' ? labels.error : '';

  return (
    <AttachmentContext value={context}>
      <div
        ref={ref}
        data-slot="attachment"
        data-shape={shape}
        data-variant={variant}
        data-status={status}
        aria-busy={status === 'uploading' || undefined}
        className={cn(
          'group/attachment bg-card text-card-foreground data-[status=uploading]:text-muted-foreground relative overflow-hidden',
          shape === 'sheet'
            ? SHEET
            : 'data-[status=error]:ring-destructive/60 shadow-sm transition-colors data-[status=error]:ring-2',
          variant === 'row' && 'flex items-center gap-3 rounded-lg p-2.5 pe-2',
          variant === 'card' && 'flex w-40 flex-col rounded-lg',
          variant === 'chip' &&
            'inline-flex h-8 max-w-60 items-center gap-1.5 rounded-full py-1 ps-1.5 pe-1',
          shape === 'sheet' && variant === 'row' && 'pe-5',
          shape === 'sheet' &&
            variant === 'chip' &&
            'rounded-sm pe-2.5 [--fold:9px] after:rounded-es-[3px] hover:[--fold:12px]',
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

interface AttachmentPreviewProps extends React.ComponentProps<'div'> {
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
}: AttachmentPreviewProps) => {
  const { shape, variant } = useAttachmentContext();
  const isImage = Boolean(src);
  const extension = shape === 'sheet' && variant !== 'chip' ? extensionOf(name) : undefined;
  const showsExtension = !children && !isImage && extension !== undefined;

  return (
    <div
      ref={ref}
      data-slot="attachment-preview"
      data-kind={isImage ? 'image' : showsExtension ? 'extension' : 'icon'}
      className={cn(
        'bg-muted text-muted-foreground flex shrink-0 items-center justify-center overflow-hidden',
        variant === 'row' && 'size-10 rounded-md [&_svg]:size-5',
        variant === 'card' && 'aspect-square w-full [&_svg]:size-8',
        variant === 'chip' && 'size-6 rounded-full [&_svg]:size-3.5',
        shape === 'sheet' && variant === 'chip' && 'rounded-xs bg-transparent',
        shape === 'sheet' && variant === 'card' && SHEET_CLIP,
        showsExtension && 'font-heading group-data-[status=error]/attachment:text-destructive-text',
        showsExtension && variant === 'row' && 'w-12 bg-transparent text-sm font-semibold',
        showsExtension && variant === 'card' && 'text-3xl font-semibold',
        className,
      )}
      {...props}
    >
      {children ??
        (isImage ? (
          <img src={src} alt={alt ?? name ?? ''} className="size-full object-cover" />
        ) : showsExtension ? (
          <span aria-hidden="true">{extension}</span>
        ) : (
          <AttachmentTypeIcon type={type} name={name} />
        ))}
    </div>
  );
};

const AttachmentContent = ({ className, ref, ...props }: React.ComponentProps<'div'>) => {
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

const AttachmentName = ({ className, id, ref, ...props }: React.ComponentProps<'p'>) => {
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

const AttachmentMeta = ({ className, ref, ...props }: React.ComponentProps<'p'>) => (
  <p
    ref={ref}
    data-slot="attachment-meta"
    className={cn('text-muted-foreground truncate text-xs', className)}
    {...props}
  />
);

interface AttachmentSizeProps extends React.ComponentProps<'span'> {
  bytes: number;
  decimals?: number;
}

const AttachmentSize = ({ bytes, decimals, className, ref, ...props }: AttachmentSizeProps) => (
  <span
    ref={ref}
    data-slot="attachment-size"
    className={cn('text-muted-foreground text-xs tabular-nums', className)}
    {...props}
  >
    {formatBytes(bytes, decimals)}
  </span>
);

const AttachmentActions = ({ className, ref, ...props }: React.ComponentProps<'div'>) => {
  const { shape, variant } = useAttachmentContext();

  return (
    <div
      ref={ref}
      data-slot="attachment-actions"
      className={cn(
        'flex shrink-0 items-center gap-0.5',
        variant === 'card' &&
          'absolute end-1.5 top-1.5 transition-opacity group-focus-within/attachment:opacity-100 group-hover/attachment:opacity-100 [@media(hover:hover)]:opacity-0',
        shape === 'sheet' && variant === 'card' && 'end-7',
        className,
      )}
      {...props}
    />
  );
};

const actionClassName =
  'text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 pointer-coarse:before:absolute';

interface AttachmentRemoveProps extends React.ComponentProps<'button'> {
  label?: string;
}

const AttachmentRemove = ({
  label = 'Remove attachment',
  className,
  children,
  'aria-describedby': describedBy,
  ref,
  ...props
}: AttachmentRemoveProps) => {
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

interface AttachmentDownloadProps extends React.ComponentProps<'a'> {
  label?: string;
}

const AttachmentDownload = ({
  label = 'Download attachment',
  className,
  children,
  'aria-describedby': describedBy,
  ref,
  ...props
}: AttachmentDownloadProps) => {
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

interface AttachmentProgressProps extends React.ComponentProps<'div'> {
  value: number;
}

const AttachmentProgress = ({
  value,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ref,
  ...props
}: AttachmentProgressProps) => {
  const context = React.use(AttachmentContext);
  const nameId = context?.nameId;
  const fillsSheet = context?.shape === 'sheet' && context.variant !== 'card';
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
      className={cn(
        fillsSheet
          ? cn('absolute inset-0 -z-1', SHEET_CLIP)
          : 'bg-muted absolute inset-x-0 bottom-0 h-0.5',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'h-full transition-[width] duration-300',
          fillsSheet ? 'bg-secondary' : 'bg-primary',
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};

interface AttachmentListProps extends React.ComponentProps<'ul'> {
  layout?: 'stack' | 'grid' | 'inline';
}

const AttachmentList = ({ layout = 'stack', className, ref, ...props }: AttachmentListProps) => (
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

const AttachmentItem = ({ className, ref, ...props }: React.ComponentProps<'li'>) => (
  <li ref={ref} data-slot="attachment-item" className={cn('min-w-0', className)} {...props} />
);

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

export { Attachment, formatBytes as formatFileSize, useAttachmentContext };
export type {
  AttachmentProps,
  AttachmentShape,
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
