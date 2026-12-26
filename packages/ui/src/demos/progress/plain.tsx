import { Progress } from '../../components/progress';

export function Plain() {
  return (
    <div className="bg-card w-full max-w-sm rounded-lg p-5 shadow-sm">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-medium">Storage</p>
        <p className="text-muted-foreground text-xs">6.4 GB of 10 GB</p>
      </div>
      <Progress variant="plain" value={64} label="Storage used" className="mt-3" />
      <p className="text-muted-foreground mt-3 text-xs">
        Backups and build artifacts count toward this limit.
      </p>
    </div>
  );
}
