'use client';

import { ToggleGroup } from '../../components/toggle-group';
import { BoldIcon } from '../../icons/bold';
import { ItalicIcon } from '../../icons/italic';
import { UnderlineIcon } from '../../icons/underline';

export function Multiple() {
  return (
    <ToggleGroup type="multiple" defaultValue={['bold']} aria-label="Text formatting">
      <ToggleGroup.Item value="bold" aria-label="Bold">
        <BoldIcon size={16} />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="italic" aria-label="Italic">
        <ItalicIcon size={16} />
      </ToggleGroup.Item>
      <ToggleGroup.Item value="underline" aria-label="Underline">
        <UnderlineIcon size={16} />
      </ToggleGroup.Item>
    </ToggleGroup>
  );
}
