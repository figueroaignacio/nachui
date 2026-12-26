'use client';

import { Avatar } from '../../components/avatar';
import { Button } from '../../components/button';
import { HoverCard } from '../../components/hover-card';

export function Default() {
  return (
    <HoverCard>
      <HoverCard.Trigger asChild>
        <Button variant="link">@figueroaignacio</Button>
      </HoverCard.Trigger>
      <HoverCard.Content>
        <div className="flex items-center gap-3">
          <Avatar>
            <Avatar.Image src="https://github.com/figueroaignacio.png" alt="" />
            <Avatar.Fallback>IF</Avatar.Fallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">Ignacio Figueroa</p>
            <p className="text-muted-foreground truncate text-xs">@figueroaignacio</p>
          </div>
        </div>
        <p className="mt-3 leading-relaxed">
          Building NachUI, a copy-paste component library with zero dependencies.
        </p>
        <p className="text-muted-foreground mt-3 text-xs">Joined March 2024</p>
      </HoverCard.Content>
    </HoverCard>
  );
}
