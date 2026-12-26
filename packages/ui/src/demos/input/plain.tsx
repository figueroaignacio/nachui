import { Input } from '../../components/input';

export function Plain() {
  return (
    <div className="w-full max-w-sm">
      <Input variant="plain" aria-label="Workspace name" placeholder="Northwind Labs" />
    </div>
  );
}
