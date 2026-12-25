'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';

const avatarVariants = cva('relative flex shrink-0 overflow-hidden rounded-full', {
  variants: {
    size: {
      sm: 'size-8 text-[11px]',
      md: 'size-10 text-sm',
      lg: 'size-12 text-base',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

interface AvatarContextValue {
  status: 'loading' | 'loaded' | 'error';
  setStatus: (status: 'loading' | 'loaded' | 'error') => void;
}

const AvatarContext = React.createContext<AvatarContextValue | null>(null);

function useAvatarContext() {
  const context = React.use(AvatarContext);
  if (!context) throw new Error('Avatar parts must be used within Avatar');
  return context;
}

export interface AvatarProps
  extends React.ComponentProps<'span'>, VariantProps<typeof avatarVariants> {}

const AvatarRoot = ({ className, size, ...props }: AvatarProps) => {
  const [status, setStatus] = React.useState<'loading' | 'loaded' | 'error'>('loading');
  const contextValue = React.useMemo<AvatarContextValue>(() => ({ status, setStatus }), [status]);

  return (
    <AvatarContext value={contextValue}>
      <span data-slot="avatar" className={cn(avatarVariants({ size }), className)} {...props} />
    </AvatarContext>
  );
};
AvatarRoot.displayName = 'Avatar';

export interface AvatarImageProps extends React.ComponentProps<'img'> {
  onLoadingStatusChange?: (status: 'loaded' | 'error') => void;
}

const AvatarImage = ({
  className,
  src,
  onLoad,
  onError,
  onLoadingStatusChange,
  ref,
  ...props
}: AvatarImageProps) => {
  const { status, setStatus } = useAvatarContext();
  const imgRef = React.useRef<HTMLImageElement>(null);
  const setImage = useComposedRef<HTMLImageElement>(imgRef, ref);
  const onLoadingStatusChangeRef = React.useRef(onLoadingStatusChange);

  React.useEffect(() => {
    onLoadingStatusChangeRef.current = onLoadingStatusChange;
  });

  React.useEffect(() => {
    if (!src) {
      setStatus('error');
      return;
    }
    const img = imgRef.current;
    if (img?.complete) {
      const next = img.naturalWidth > 0 ? 'loaded' : 'error';
      setStatus(next);
      onLoadingStatusChangeRef.current?.(next);
      return;
    }
    setStatus('loading');
  }, [src, setStatus]);

  if (status === 'error') return null;

  return (
    <img
      data-slot="avatar-image"
      ref={setImage}
      src={src}
      alt=""
      data-status={status}
      className={cn('absolute inset-0 size-full object-cover', className)}
      onLoad={(e) => {
        setStatus('loaded');
        onLoadingStatusChange?.('loaded');
        onLoad?.(e);
      }}
      onError={(e) => {
        setStatus('error');
        onLoadingStatusChange?.('error');
        onError?.(e);
      }}
      {...props}
    />
  );
};

const AvatarFallback = ({ className, ...props }: React.ComponentProps<'span'>) => {
  const { status } = useAvatarContext();
  if (status === 'loaded') return null;
  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        'bg-muted flex h-full w-full items-center justify-center rounded-full font-medium shadow-xs',
        className,
      )}
      {...props}
    />
  );
};

const AvatarGroup = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    data-slot="avatar-group"
    className={cn('*:ring-background flex items-center -space-x-1.5 *:ring-2', className)}
    {...props}
  />
);

const Avatar = Object.assign(AvatarRoot, {
  Image: AvatarImage,
  Fallback: AvatarFallback,
  Group: AvatarGroup,
});

export { Avatar, avatarVariants };
