'use client';

import * as React from 'react';
import { cn } from '../lib/cn';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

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

interface FileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

interface FileWithPreview {
  id: string;
  file: File | FileMetadata;
  preview?: string;
}

interface UseFileUploadOptions {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  initialFiles?: FileMetadata[];
  disabled?: boolean;
  onFilesChange?: (files: FileWithPreview[]) => void;
  onFilesAdded?: (files: FileWithPreview[]) => void;
  onError?: (errors: string[]) => void;
}

interface FileUploadInputProps {
  ref: React.RefObject<HTMLInputElement | null>;
  type: 'file';
  accept: string | undefined;
  multiple: boolean;
  disabled: boolean;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

interface FileUploadDropzoneHandlers {
  onDragEnter: (event: React.DragEvent<HTMLElement>) => void;
  onDragLeave: (event: React.DragEvent<HTMLElement>) => void;
  onDragOver: (event: React.DragEvent<HTMLElement>) => void;
  onDrop: (event: React.DragEvent<HTMLElement>) => void;
}

interface UseFileUploadReturn {
  files: FileWithPreview[];
  isDragging: boolean;
  errors: string[];
  disabled: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  addFiles: (files: FileList | File[]) => void;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  clearErrors: () => void;
  openFileDialog: () => void;
  getInputProps: () => FileUploadInputProps;
  getDropzoneProps: () => FileUploadDropzoneHandlers;
  handleDragEnter: (event: React.DragEvent<HTMLElement>) => void;
  handleDragLeave: (event: React.DragEvent<HTMLElement>) => void;
  handleDragOver: (event: React.DragEvent<HTMLElement>) => void;
  handleDrop: (event: React.DragEvent<HTMLElement>) => void;
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1);
  const value = bytes / 1024 ** exponent;
  const rounded = exponent === 0 ? value : Number(value.toFixed(decimals));
  return `${rounded} ${BYTE_UNITS[exponent]}`;
}

function isFileMetadata(file: File | FileMetadata): file is FileMetadata {
  return typeof File === 'undefined' || !(file instanceof File);
}

function getFileId(file: File | FileMetadata): string {
  if (isFileMetadata(file)) return file.id;
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function getFilePreview(file: File | FileMetadata): string | undefined {
  if (isFileMetadata(file)) return file.type.startsWith('image/') ? file.url : undefined;
  if (!file.type.startsWith('image/')) return undefined;
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return undefined;
  return URL.createObjectURL(file);
}

function revokePreview(entry: FileWithPreview) {
  if (!entry.preview || isFileMetadata(entry.file)) return;
  if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(entry.preview);
  }
}

function matchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0 || rules.includes('*') || rules.includes('*/*')) return true;

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

const TYPE_NAMES: Record<string, string> = {
  'image/*': 'images',
  'video/*': 'videos',
  'audio/*': 'audio files',
  'text/*': 'text files',
  jpeg: 'JPG',
  jpg: 'JPG',
  'svg+xml': 'SVG',
  plain: 'TXT',
  markdown: 'Markdown',
  msword: 'DOC',
  'vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'vnd.ms-excel': 'XLS',
  'vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
};

function describeAccept(accept: string): string | undefined {
  const names: string[] = [];
  for (const raw of accept.split(',')) {
    const rule = raw.trim().toLowerCase();
    const key = rule.startsWith('.')
      ? rule.slice(1)
      : rule.includes('/*')
        ? rule
        : rule.split('/')[1];
    if (!key) continue;
    const name = TYPE_NAMES[key] ?? (/^[a-z0-9]+$/.test(key) ? key.toUpperCase() : undefined);
    if (name && !names.includes(name)) names.push(name);
  }
  if (names.length === 0) return undefined;
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
}

function filesCount(count: number) {
  return count === 1 ? '1 file' : `${count} files`;
}

function limitMessage(maxFiles: number, current: number): string {
  if (current >= maxFiles) {
    return maxFiles === 1
      ? 'You can add 1 file. Remove it to add another.'
      : `You can add up to ${maxFiles} files. Remove one to add another.`;
  }
  if (current === 0) return `You can add up to ${filesCount(maxFiles)}.`;
  return `You can add ${filesCount(maxFiles - current)} more.`;
}

function validateFile(file: File, accept: string | undefined, maxSize: number): string | null {
  if (file.size > maxSize) {
    return `"${file.name}" is larger than ${formatBytes(maxSize)}. Choose a smaller file.`;
  }
  if (accept && !matchesAccept(file, accept)) {
    const types = describeAccept(accept);
    return types
      ? `"${file.name}" can't be added. Use ${types}.`
      : `"${file.name}" can't be added. Choose a different type of file.`;
  }
  return null;
}

function useFileUpload(options: UseFileUploadOptions = {}): UseFileUploadReturn {
  const {
    accept,
    multiple = false,
    maxFiles = Infinity,
    maxSize = Infinity,
    initialFiles = [],
    disabled = false,
    onFilesChange,
    onFilesAdded,
    onError,
  } = options;

  const [files, setFiles] = React.useState<FileWithPreview[]>(() =>
    initialFiles.map((file) => ({ id: file.id, file, preview: getFilePreview(file) })),
  );
  const [isDragging, setIsDragging] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepth = React.useRef(0);
  const filesRef = React.useRef(files);

  const syncInput = React.useCallback(() => {
    const input = inputRef.current;
    if (!input || typeof DataTransfer === 'undefined') return;
    try {
      const transfer = new DataTransfer();
      for (const entry of filesRef.current) {
        if (!isFileMetadata(entry.file)) transfer.items.add(entry.file);
      }
      input.files = transfer.files;
    } catch {
      return;
    }
  }, []);

  React.useEffect(() => {
    filesRef.current = files;
    syncInput();
  }, [files, syncInput]);

  React.useEffect(() => {
    return () => {
      filesRef.current.forEach(revokePreview);
    };
  }, []);

  const commit = React.useCallback(
    (next: FileWithPreview[]) => {
      setFiles(next);
      onFilesChange?.(next);
    },
    [onFilesChange],
  );

  const reportErrors = React.useCallback(
    (next: string[]) => {
      setErrors(next);
      if (next.length > 0) onError?.(next);
    },
    [onError],
  );

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      if (disabled) return;
      const candidates = Array.from(incoming);
      if (candidates.length === 0) return;

      const batch = multiple ? candidates : candidates.slice(0, 1);
      const nextErrors: string[] = [];

      if (multiple && files.length + batch.length > maxFiles) {
        reportErrors([limitMessage(maxFiles, files.length)]);
        return;
      }

      const accepted: FileWithPreview[] = [];
      for (const file of batch) {
        const id = getFileId(file);
        if (multiple && files.some((entry) => entry.id === id)) {
          nextErrors.push(`"${file.name}" is already in the list.`);
          continue;
        }
        const problem = validateFile(file, accept, maxSize);
        if (problem) {
          nextErrors.push(problem);
          continue;
        }
        accepted.push({ id, file, preview: getFilePreview(file) });
      }

      if (accepted.length > 0) {
        if (!multiple) files.forEach(revokePreview);
        const next = multiple ? [...files, ...accepted] : accepted;
        commit(next);
        onFilesAdded?.(accepted);
      }

      reportErrors(nextErrors);
    },
    [accept, commit, disabled, files, maxFiles, maxSize, multiple, onFilesAdded, reportErrors],
  );

  const removeFile = React.useCallback(
    (id: string) => {
      const target = files.find((entry) => entry.id === id);
      if (!target) return;
      revokePreview(target);
      commit(files.filter((entry) => entry.id !== id));
      setErrors([]);
    },
    [commit, files],
  );

  const clearFiles = React.useCallback(() => {
    files.forEach(revokePreview);
    if (inputRef.current) inputRef.current.value = '';
    commit([]);
    setErrors([]);
  }, [commit, files]);

  const clearErrors = React.useCallback(() => setErrors([]), []);

  const openFileDialog = React.useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  const handleDragEnter = React.useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      dragDepth.current += 1;
      if (!disabled && event.dataTransfer.items.length > 0) setIsDragging(true);
    },
    [disabled],
  );

  const handleDragLeave = React.useCallback((event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  }, []);

  const handleDragOver = React.useCallback((event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleDrop = React.useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      dragDepth.current = 0;
      setIsDragging(false);
      if (disabled) return;
      addFiles(event.dataTransfer.files);
    },
    [addFiles, disabled],
  );

  const onChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) addFiles(event.target.files);
      event.target.value = '';
      syncInput();
    },
    [addFiles, syncInput],
  );

  const getInputProps = React.useCallback(
    (): FileUploadInputProps => ({
      ref: inputRef,
      type: 'file',
      accept,
      multiple,
      disabled,
      onChange,
    }),
    [accept, disabled, multiple, onChange],
  );

  const getDropzoneProps = React.useCallback(
    (): FileUploadDropzoneHandlers => ({
      onDragEnter: handleDragEnter,
      onDragLeave: handleDragLeave,
      onDragOver: handleDragOver,
      onDrop: handleDrop,
    }),
    [handleDragEnter, handleDragLeave, handleDragOver, handleDrop],
  );

  return React.useMemo(
    () => ({
      files,
      isDragging,
      errors,
      disabled,
      inputRef,
      addFiles,
      removeFile,
      clearFiles,
      clearErrors,
      openFileDialog,
      getInputProps,
      getDropzoneProps,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
    }),
    [
      files,
      isDragging,
      errors,
      disabled,
      addFiles,
      removeFile,
      clearFiles,
      clearErrors,
      openFileDialog,
      getInputProps,
      getDropzoneProps,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
    ],
  );
}

function defaultStatusLabel(count: number) {
  if (count === 0) return 'No files selected';
  return count === 1 ? '1 file selected' : `${count} files selected`;
}

function focusFallback(root: HTMLElement) {
  const target =
    root.querySelector<HTMLElement>('[data-slot="file-upload-dropzone"]:not([aria-disabled])') ??
    root.querySelector<HTMLElement>('[data-slot="file-upload-trigger"]:not(:disabled)');
  target?.focus();
}

function holdsFocus(control: HTMLElement) {
  const active = document.activeElement;
  return active instanceof Node && control.contains(active);
}

function moveFocusFromRemove(control: HTMLElement) {
  const root = control.closest<HTMLElement>('[data-slot="file-upload"]');
  if (!root || !holdsFocus(control)) return;
  const buttons = Array.from(
    root.querySelectorAll<HTMLElement>('[data-slot="file-upload-item-remove"]:not(:disabled)'),
  );
  const index = buttons.indexOf(control);
  const next = buttons[index + 1] ?? buttons[index - 1];
  if (next) next.focus();
  else focusFallback(root);
}

function moveFocusFromClear(control: HTMLElement) {
  const root = control.closest<HTMLElement>('[data-slot="file-upload"]');
  if (root && holdsFocus(control)) focusFallback(root);
}

const FileUploadContext = React.createContext<UseFileUploadReturn | null>(null);
const FileUploadItemContext = React.createContext<FileWithPreview | null>(null);

function useFileUploadContext(): UseFileUploadReturn {
  const context = React.use(FileUploadContext);
  if (!context) throw new Error('FileUpload components must be used within FileUpload');
  return context;
}

function useFileUploadItemContext(): FileWithPreview {
  const context = React.use(FileUploadItemContext);
  if (!context) throw new Error('FileUpload item parts must be used within FileUpload.Item');
  return context;
}

interface FileUploadProps
  extends UseFileUploadOptions, Omit<React.HTMLAttributes<HTMLDivElement>, 'onError'> {
  name?: string;
  getStatusLabel?: (count: number) => string;
}

const FileUploadRoot = ({
  accept,
  multiple,
  maxFiles,
  maxSize,
  initialFiles,
  disabled,
  onFilesChange,
  onFilesAdded,
  onError,
  name,
  getStatusLabel = defaultStatusLabel,
  className,
  children,
  ref,
  ...props
}: FileUploadProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const upload = useFileUpload({
    accept,
    multiple,
    maxFiles,
    maxSize,
    initialFiles,
    disabled,
    onFilesChange,
    onFilesAdded,
    onError,
  });
  const [announced, setAnnounced] = React.useState({ files: upload.files, message: '' });

  if (announced.files !== upload.files) {
    setAnnounced({ files: upload.files, message: getStatusLabel(upload.files.length) });
  }

  return (
    <FileUploadContext value={upload}>
      <div
        ref={ref}
        data-slot="file-upload"
        data-disabled={disabled ? '' : undefined}
        className={cn('flex w-full flex-col gap-3', className)}
        {...props}
      >
        <input
          {...upload.getInputProps()}
          name={name}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
        <span role="status" aria-live="polite" className="sr-only">
          {announced.message}
        </span>
        {children}
      </div>
    </FileUploadContext>
  );
};

FileUploadRoot.displayName = 'FileUpload';

type FileUploadDropzoneProps = React.HTMLAttributes<HTMLDivElement>;

const FileUploadDropzone = ({
  className,
  onClick,
  onKeyDown,
  ref,
  ...props
}: FileUploadDropzoneProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { disabled, isDragging, openFileDialog, getDropzoneProps } = useFileUploadContext();

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      data-slot="file-upload-dropzone"
      data-dragging={isDragging ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      className={cn(
        'border-border bg-card text-muted-foreground flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm transition-colors outline-none',
        'hover:bg-muted/50 focus-visible:ring-ring ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
        'data-[dragging]:ring-primary data-[dragging]:bg-primary/5 data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[dragging]:ring-2',
        '[&_svg]:size-6',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) openFileDialog();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openFileDialog();
        }
      }}
      {...getDropzoneProps()}
      {...props}
    />
  );
};

FileUploadDropzone.displayName = 'FileUploadDropzone';

type FileUploadTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const FileUploadTrigger = ({
  className,
  onClick,
  disabled: disabledProp,
  ref,
  ...props
}: FileUploadTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const { disabled, openFileDialog } = useFileUploadContext();

  return (
    <button
      ref={ref}
      type="button"
      data-slot="file-upload-trigger"
      disabled={disabled || disabledProp}
      className={cn(
        'text-foreground hover:bg-muted focus-visible:ring-ring ring-offset-background bg-card inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap shadow-sm transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) openFileDialog();
      }}
      {...props}
    />
  );
};

FileUploadTrigger.displayName = 'FileUploadTrigger';

interface FileUploadListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children'> {
  children?: React.ReactNode | ((file: FileWithPreview) => React.ReactNode);
}

const FileUploadList = ({
  className,
  children,
  ref,
  ...props
}: FileUploadListProps & { ref?: React.Ref<HTMLUListElement> }) => {
  const { files } = useFileUploadContext();

  if (files.length === 0) return null;

  let content: React.ReactNode;
  if (typeof children === 'function') {
    content = files.map((file) => <React.Fragment key={file.id}>{children(file)}</React.Fragment>);
  } else if (children === undefined) {
    content = files.map((file) => <FileUploadItem key={file.id} file={file} />);
  } else {
    content = children;
  }

  return (
    <ul
      ref={ref}
      data-slot="file-upload-list"
      className={cn('m-0 flex list-none flex-col gap-2 p-0', className)}
      {...props}
    >
      {content}
    </ul>
  );
};

FileUploadList.displayName = 'FileUploadList';

interface FileUploadItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  file: FileWithPreview;
}

const FileUploadItem = ({
  file,
  className,
  children,
  ref,
  ...props
}: FileUploadItemProps & { ref?: React.Ref<HTMLLIElement> }) => {
  return (
    <FileUploadItemContext value={file}>
      <li
        ref={ref}
        data-slot="file-upload-item"
        className={cn('bg-card flex items-center gap-3 rounded-lg p-3 shadow-sm', className)}
        {...props}
      >
        {children ?? (
          <>
            <FileUploadItemPreview />
            <FileUploadItemInfo />
            <FileUploadItemRemove />
          </>
        )}
      </li>
    </FileUploadItemContext>
  );
};

FileUploadItem.displayName = 'FileUploadItem';

type FileUploadItemPreviewProps = React.HTMLAttributes<HTMLDivElement>;

const FileUploadItemPreview = ({
  className,
  children,
  ref,
  ...props
}: FileUploadItemPreviewProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { preview } = useFileUploadItemContext();

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="file-upload-item-preview"
      className={cn(
        'bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md [&_svg]:size-5',
        className,
      )}
      {...props}
    >
      {preview ? (
        <img src={preview} alt="" className="size-full object-cover" />
      ) : (
        (children ?? <FileIcon />)
      )}
    </div>
  );
};

FileUploadItemPreview.displayName = 'FileUploadItemPreview';

type FileUploadItemInfoProps = React.HTMLAttributes<HTMLDivElement>;

const FileUploadItemInfo = ({
  className,
  children,
  ref,
  ...props
}: FileUploadItemInfoProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { file } = useFileUploadItemContext();

  return (
    <div
      ref={ref}
      data-slot="file-upload-item-info"
      className={cn('flex min-w-0 flex-1 flex-col gap-0.5', className)}
      {...props}
    >
      <span className="text-foreground truncate text-sm font-medium">{file.name}</span>
      <span className="text-muted-foreground text-xs">{formatBytes(file.size)}</span>
      {children}
    </div>
  );
};

FileUploadItemInfo.displayName = 'FileUploadItemInfo';

interface FileUploadItemRemoveProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

const FileUploadItemRemove = ({
  label,
  className,
  onClick,
  children,
  ref,
  ...props
}: FileUploadItemRemoveProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const { removeFile, disabled } = useFileUploadContext();
  const { id, file } = useFileUploadItemContext();

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label ?? `Remove ${file.name}`}
      data-slot="file-upload-item-remove"
      disabled={disabled}
      className={cn(
        'text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring relative inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors outline-none before:absolute before:-inset-1 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        moveFocusFromRemove(event.currentTarget);
        removeFile(id);
      }}
      {...props}
    >
      {children ?? <XIcon strokeWidth={2} />}
    </button>
  );
};

FileUploadItemRemove.displayName = 'FileUploadItemRemove';

type FileUploadErrorsProps = React.HTMLAttributes<HTMLUListElement>;

const FileUploadErrors = ({
  className,
  ref,
  ...props
}: FileUploadErrorsProps & { ref?: React.Ref<HTMLUListElement> }) => {
  const { errors } = useFileUploadContext();

  if (errors.length === 0) return null;

  return (
    <ul
      ref={ref}
      role="alert"
      data-slot="file-upload-errors"
      className={cn(
        'text-destructive-text m-0 flex list-none flex-col gap-1 p-0 text-xs',
        className,
      )}
      {...props}
    >
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  );
};

FileUploadErrors.displayName = 'FileUploadErrors';

type FileUploadClearProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const FileUploadClear = ({
  className,
  onClick,
  ref,
  ...props
}: FileUploadClearProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const { files, clearFiles, disabled } = useFileUploadContext();

  if (files.length === 0) return null;

  return (
    <button
      ref={ref}
      type="button"
      data-slot="file-upload-clear"
      disabled={disabled}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring relative self-start rounded-sm text-xs underline-offset-4 transition-colors outline-none before:absolute before:-inset-x-2 before:-inset-y-2 hover:underline focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-40',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        moveFocusFromClear(event.currentTarget);
        clearFiles();
      }}
      {...props}
    />
  );
};

FileUploadClear.displayName = 'FileUploadClear';

const FileUpload = Object.assign(FileUploadRoot, {
  Dropzone: FileUploadDropzone,
  Trigger: FileUploadTrigger,
  List: FileUploadList,
  Item: FileUploadItem,
  ItemPreview: FileUploadItemPreview,
  ItemInfo: FileUploadItemInfo,
  ItemRemove: FileUploadItemRemove,
  Errors: FileUploadErrors,
  Clear: FileUploadClear,
});

export { FileUpload, formatBytes, useFileUpload, useFileUploadContext, useFileUploadItemContext };
export type {
  FileMetadata,
  FileUploadClearProps,
  FileUploadDropzoneHandlers,
  FileUploadDropzoneProps,
  FileUploadErrorsProps,
  FileUploadItemInfoProps,
  FileUploadItemPreviewProps,
  FileUploadItemProps,
  FileUploadItemRemoveProps,
  FileUploadListProps,
  FileUploadProps,
  FileUploadTriggerProps,
  FileWithPreview,
  UseFileUploadOptions,
  UseFileUploadReturn,
};
