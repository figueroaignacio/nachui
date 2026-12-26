import { Input } from '../../components/input';
import { Label } from '../../components/label';

export function Plain() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Label variant="plain" htmlFor="plain-workspace-name">
        Workspace name
      </Label>
      <Input id="plain-workspace-name" defaultValue="Northwind Labs" />
    </div>
  );
}
