'use client';

import { Avatar } from '../../components/avatar';
import { Bubble } from '../../components/bubble';
import { Message } from '../../components/message';

export function Plain() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Message variant="plain" align="start">
        <Message.Avatar>
          <Avatar size="sm">
            <Avatar.Fallback>LR</Avatar.Fallback>
          </Avatar>
        </Message.Avatar>
        <Message.Content>
          <Message.Header>
            <span className="text-foreground font-medium">Lucia</span>
            <span>10:24</span>
          </Message.Header>
          <Bubble shape="plain" variant="secondary">
            <Bubble.Content>The staging deploy is up.</Bubble.Content>
          </Bubble>
        </Message.Content>
      </Message>
      <Message variant="plain" align="end">
        <Message.Avatar>
          <Avatar size="sm">
            <Avatar.Fallback>NA</Avatar.Fallback>
          </Avatar>
        </Message.Avatar>
        <Message.Content>
          <Bubble shape="plain" align="end">
            <Bubble.Content>Looks good, ship it.</Bubble.Content>
          </Bubble>
          <Message.Footer>
            <span>10:26</span>
            <span aria-hidden="true">·</span>
            <span>Read</span>
          </Message.Footer>
        </Message.Content>
      </Message>
    </div>
  );
}
