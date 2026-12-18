import { Skeleton } from '@nachui/ui/components/skeleton';
import { cn } from '@nachui/ui/lib/cn';
import { COPY } from '@/lib/copy';

export function PageSkeleton({ sidebarOpen = true }: { sidebarOpen?: boolean }) {
  return (
    <div role="status" aria-busy="true" className="flex min-h-dvh">
      <span className="sr-only">{COPY.loading.studio}</span>
      <div
        aria-hidden="true"
        className={cn(
          'hidden shrink-0 flex-col gap-3 py-4 md:flex',
          sidebarOpen ? 'w-64 px-4' : 'w-14 items-center px-2',
        )}
      >
        <div className="flex items-center gap-2 px-1 py-1">
          <Skeleton className="size-6 rounded-md" />
          {sidebarOpen ? <Skeleton className="h-4 w-16" /> : null}
        </div>
        {sidebarOpen ? (
          <>
            <Skeleton className="h-9 rounded-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-4 h-3 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="mt-auto h-14 rounded-md" />
          </>
        ) : (
          <>
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="size-8 rounded-md" />
            <Skeleton className="mt-auto size-8 rounded-full" />
          </>
        )}
      </div>
      <div
        aria-hidden="true"
        className="md:bg-surface-muted flex min-w-0 flex-1 flex-col md:m-2 md:rounded-lg md:shadow-xs"
      >
        <div className="border-border flex h-12 items-center gap-2 border-b px-2 md:hidden">
          <Skeleton className="size-10 rounded-md" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 pt-24 md:pt-32">
          <Skeleton className="mx-auto h-9 w-80 max-w-full" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
