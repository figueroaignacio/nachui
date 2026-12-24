'use client';

import { ToggleGroup } from '../../components/toggle-group';
import { Toolbar } from '../../components/toolbar';
import { BoldIcon } from '../../icons/bold';
import { ItalicIcon } from '../../icons/italic';
import { ShareIcon } from '../../icons/share';
import { TextAlignCenterIcon } from '../../icons/text-align-center';
import { TextAlignLeftIcon } from '../../icons/text-align-left';
import { TextAlignRightIcon } from '../../icons/text-align-right';
import { UnderlineIcon } from '../../icons/underline';

export function Default() {
  return (
    <Toolbar aria-label="Text formatting" className="w-full max-w-lg">
      <ToggleGroup type="multiple" defaultValue={['bold']} aria-label="Text style">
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
      <Toolbar.Separator />
      <ToggleGroup type="single" defaultValue="left" required aria-label="Alignment">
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
      <Toolbar.Button className="ms-auto px-2.5">
        <ShareIcon size={16} />
        Share
      </Toolbar.Button>
    </Toolbar>
  );
}
