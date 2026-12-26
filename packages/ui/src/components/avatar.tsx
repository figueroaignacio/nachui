'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';

const avatarVariants = cva('group/avatar relative flex shrink-0 overflow-hidden rounded-full', {
  variants: {
    variant: {
      cutout: 'has-data-[slot=avatar-status]:overflow-visible',
      plain: 'has-data-[slot=avatar-status]:overflow-visible',
    },
    size: {
      sm: 'size-8 text-[11px]',
      md: 'size-10 text-sm',
      lg: 'size-12 text-base',
    },
  },
  defaultVariants: {
    variant: 'cutout',
    size: 'md',
  },
});

type AvatarVariant = NonNullable<VariantProps<typeof avatarVariants>['variant']>;

interface AvatarContextValue {
  variant: AvatarVariant;
  status: 'loading' | 'loaded' | 'error';
  setStatus: (status: 'loading' | 'loaded' | 'error') => void;
}

const AvatarContext = React.createContext<AvatarContextValue | null>(null);
const AvatarGroupContext = React.createContext<AvatarVariant>('cutout');

const STATUS_CUTOUT =
  'group-has-data-[slot=avatar-status]/avatar:[mask-image:radial-gradient(circle_at_88%_88%,transparent_14.4%,black_15.2%)] rtl:group-has-data-[slot=avatar-status]/avatar:[mask-image:radial-gradient(circle_at_12%_88%,transparent_14.4%,black_15.2%)]';

function useAvatarContext() {
  const context = React.use(AvatarContext);
  if (!context) throw new Error('Avatar parts must be used within Avatar');
  return context;
}

export interface AvatarProps
  extends React.ComponentProps<'span'>, VariantProps<typeof avatarVariants> {}

const AvatarRoot = ({ className, size, variant, ...props }: AvatarProps) => {
  const groupVariant = React.use(AvatarGroupContext);
  const resolvedVariant = variant ?? groupVariant;
  const [status, setStatus] = React.useState<'loading' | 'loaded' | 'error'>('loading');
  const contextValue = React.useMemo<AvatarContextValue>(
    () => ({ variant: resolvedVariant, status, setStatus }),
    [resolvedVariant, status],
  );

  return (
    <AvatarContext value={contextValue}>
      <span
        data-slot="avatar"
        data-variant={resolvedVariant}
        data-size={size ?? 'md'}
        className={cn(avatarVariants({ size, variant: resolvedVariant }), className)}
        {...props}
      />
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
  const { variant, status, setStatus } = useAvatarContext();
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
      className={cn(
        'absolute inset-0 size-full rounded-[inherit] object-cover',
        variant === 'cutout' && STATUS_CUTOUT,
        className,
      )}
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
  const { variant, status } = useAvatarContext();
  if (status === 'loaded') return null;
  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        'bg-muted flex h-full w-full items-center justify-center rounded-full font-medium shadow-xs',
        variant === 'cutout' && STATUS_CUTOUT,
        className,
      )}
      {...props}
    />
  );
};

export interface AvatarStatusProps extends React.ComponentProps<'span'> {
  label?: string;
}

const AvatarStatus = ({ className, label = 'Online', ...props }: AvatarStatusProps) => {
  const { variant } = useAvatarContext();
  return (
    <span
      data-slot="avatar-status"
      role="img"
      aria-label={label}
      className={cn(
        'bg-success absolute end-0 bottom-0 size-[24%] rounded-full',
        variant === 'plain' && 'ring-background ring-2',
        className,
      )}
      {...props}
    />
  );
};

export interface AvatarGroupProps extends React.ComponentProps<'div'> {
  variant?: AvatarVariant;
}

const AvatarGroup = ({ className, variant = 'cutout', ...props }: AvatarGroupProps) => (
  <AvatarGroupContext value={variant}>
    <div
      data-slot="avatar-group"
      data-variant={variant}
      className={cn(
        'flex items-center -space-x-1.5',
        variant === 'cutout'
          ? '*:not-last:[mask-image:radial-gradient(circle_closest-side_at_calc(150%-6px)_50%,transparent_calc(100%+7.5px),black_calc(100%+8px))] rtl:*:not-last:[mask-image:radial-gradient(circle_closest-side_at_calc(-50%+6px)_50%,transparent_calc(100%+7.5px),black_calc(100%+8px))]'
          : '*:ring-background *:ring-2',
        className,
      )}
      {...props}
    />
  </AvatarGroupContext>
);

const Avatar = Object.assign(AvatarRoot, {
  Image: AvatarImage,
  Fallback: AvatarFallback,
  Status: AvatarStatus,
  Group: AvatarGroup,
});

export { Avatar, avatarVariants };
export type { AvatarVariant };
