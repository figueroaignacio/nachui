import { Command } from '../../components/command';

export function Default() {
  return (
    <div className="w-full max-w-lg">
      <Command command="pnpm dlx nachui list" />
    </div>
  );
}
