import { expect, it } from 'vitest';
import type * as React from 'react';
import { render } from 'vitest-browser-react';
import { Avatar } from './avatar';
import { Bubble } from './bubble';
import { Message } from './message';

const box = (slot: string) => {
  const found = document.querySelectorAll(`[data-slot="${slot}"]`);
  return found[found.length - 1]!.getBoundingClientRect();
};

function Row({
  size,
  footer,
  ...props
}: React.ComponentProps<typeof Message> & {
  size?: 'sm' | 'md' | 'lg';
  footer?: React.ReactNode;
}) {
  return (
    <Message {...props}>
      <Message.Avatar>
        <Avatar size={size}>
          <Avatar.Fallback>LR</Avatar.Fallback>
        </Avatar>
      </Message.Avatar>
      <Message.Content>
        <Bubble align={props.align}>
          <Bubble.Content>First message, which stays whole.</Bubble.Content>
        </Bubble>
        <Bubble align={props.align}>
          <Bubble.Content>Second message.</Bubble.Content>
        </Bubble>
        {footer}
      </Message.Content>
    </Message>
  );
}

for (const align of ['start', 'end'] as const) {
  for (const dir of ['ltr', 'rtl'] as const) {
    for (const size of ['sm', 'lg'] as const) {
      it(`centres the avatar on the corner of the last bubble (${align} ${dir} ${size})`, async () => {
        await render(
          <div dir={dir} style={{ width: 400 }}>
            <Row
              align={align}
              size={size}
              footer={<Message.Footer className="h-10">10:24</Message.Footer>}
            />
          </div>,
        );
        const avatar = box('avatar');
        const bubble = box('bubble');
        const left = (align === 'start') === (dir === 'ltr');
        expect(avatar.left + avatar.width / 2).toBeCloseTo(left ? bubble.left : bubble.right, 0);
        expect(avatar.top + avatar.height / 2).toBeCloseTo(bubble.bottom, 0);
        const text = document.createRange();
        const contents = document.querySelectorAll('[data-slot="bubble-content"]');
        text.selectNodeContents(contents[contents.length - 1]!);
        const words = text.getBoundingClientRect();
        expect(left ? words.left - avatar.right : avatar.left - words.right).toBeGreaterThan(-4);
      });
    }
  }
}

it('keeps the avatar inside the row when there is no footer', async () => {
  await render(
    <div style={{ width: 400 }}>
      <Row />
    </div>,
  );
  expect(box('avatar').bottom).toBeLessThanOrEqual(box('message').bottom + 0.5);
});

it('leaves the avatar beside anything that is not a bubble', async () => {
  await render(
    <Message>
      <Message.Avatar>
        <Avatar size="sm">
          <Avatar.Fallback>LR</Avatar.Fallback>
        </Avatar>
      </Message.Avatar>
      <Message.Content>
        <p data-slot="note">A card of your own</p>
      </Message.Content>
    </Message>,
  );
  expect(box('note').left - box('avatar').right).toBeCloseTo(8, 0);
});
