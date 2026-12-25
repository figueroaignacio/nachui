export type RunStatus = 'pending' | 'running' | 'complete' | 'error';

export type LegacyRunStatus = 'active' | 'done';

export const RUN_LABELS: Record<RunStatus, string> = {
  pending: 'Pending',
  running: 'Running',
  complete: 'Done',
  error: 'Failed',
};

export const RUN_TONES: Record<RunStatus, string> = {
  pending: 'text-muted-foreground',
  running: 'text-foreground',
  complete: 'text-success-text',
  error: 'text-destructive-text',
};

const LEGACY: Record<LegacyRunStatus, RunStatus> = {
  active: 'running',
  done: 'complete',
};

export function resolveStatus<T extends string>(status: T | LegacyRunStatus): T {
  return (LEGACY[status as LegacyRunStatus] ?? status) as T;
}
