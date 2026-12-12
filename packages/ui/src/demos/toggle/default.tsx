import { Toggle } from '../../components/toggle';
import { BoldIcon } from '../../icons/bold';

export function Default() {
  return (
    <Toggle aria-label="Toggle bold">
      <BoldIcon size={16} />
    </Toggle>
  );
}
