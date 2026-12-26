import { Skeleton } from '../../components/skeleton';

const rows = ['first', 'second'];

export function Plain() {
  return (
    <div className="bg-card w-full max-w-lg rounded-lg p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium">Members</p>
        <Skeleton variant="plain" className="h-4 w-16" />
      </div>
      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <div key={row} className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Skeleton variant="plain" className="h-10 w-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton variant="plain" className="h-3.5 w-full max-w-32" />
                <Skeleton variant="plain" className="h-3 w-full max-w-44" />
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Skeleton variant="plain" className="h-5 w-14 rounded-sm" />
              <Skeleton variant="plain" className="hidden h-8 w-20 rounded-md sm:block" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
