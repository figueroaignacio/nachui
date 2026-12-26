import { IconTile } from '../../components/icon-tile';
import { BellIcon } from '../../icons/bell';
import { CreditCardIcon } from '../../icons/credit-card';
import { FolderIcon } from '../../icons/folder';
import { ShieldIcon } from '../../icons/shield';

export function Plain() {
  return (
    <div className="flex items-center gap-3">
      <IconTile shape="plain">
        <FolderIcon />
      </IconTile>
      <IconTile shape="plain" variant="elevated">
        <BellIcon />
      </IconTile>
      <IconTile shape="plain" variant="frame">
        <CreditCardIcon />
      </IconTile>
      <IconTile shape="plain" variant="solid" tone="primary">
        <ShieldIcon />
      </IconTile>
    </div>
  );
}
