'use client';

import { ToggleGroup } from '../../components/toggle-group';
import { TextAlignCenterIcon } from '../../icons/text-align-center';
import { TextAlignLeftIcon } from '../../icons/text-align-left';
import { TextAlignRightIcon } from '../../icons/text-align-right';

export function Default() {
  return (
    <ToggleGroup type="single" defaultValue="left" required aria-label="Text alignment">
      <ToggleGroup.Item value="left" aria-label="Align left">
        <TextAlignLeftIcon size={16} />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="center" aria-label="Align center">
        <TextAlignCenterIcon size={16} />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="right" aria-label="Align right">
        <TextAlignRightIcon size={16} />
      </ToggleGroup.Item>
    </ToggleGroup>
  );
}
