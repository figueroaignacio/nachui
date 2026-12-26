import { Command } from '../../components/command';

export function Plain() {
  return (
    <div className="w-full max-w-lg">
      <Command variant="plain" command="pnpm dlx nachui list" />
    </div>
  );
}
