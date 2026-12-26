import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Bubble } from './bubble';

const joint = (element: Element) => (element as HTMLElement).style.getPropertyValue('--joint');

function Chat({ messages, last = 'default' }: { messages: string[]; last?: 'default' | 'muted' }) {
  return (
    <Bubble.Group align="end" style={{ width: 360 }}>
      {messages.map((message, index) => (
        <Bubble
          key={message}
          align="end"
          variant={index === messages.length - 1 ? last : 'default'}
        >
          <Bubble.Content>{message}</Bubble.Content>
        </Bubble>
      ))}
    </Bubble.Group>
  );
}

it('joins each bubble to the one above, and new ones when they arrive', async () => {
  const screen = await render(<Chat messages={['Yes', 'Pull main and run it again']} />);
  const bubbles = () => [...screen.container.querySelectorAll('[data-slot="bubble"]')];
  await expect.poll(() => joint(bubbles()[1]!)).toContain('path(');
  expect(joint(bubbles()[0]!)).toBe('');
  expect(getComputedStyle(bubbles()[1]!, '::before').clipPath).toContain('path(');

  await screen.rerender(<Chat messages={['Yes', 'Pull main and run it again', 'Merging']} />);
  await expect.poll(() => joint(bubbles()[2]!)).toContain('path(');
});

it('keeps bubbles of another variant apart', async () => {
  const screen = await render(<Chat messages={['Yes', 'Sent']} last="muted" />);
  const bubbles = [...screen.container.querySelectorAll('[data-slot="bubble"]')];
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(joint(bubbles[1]!)).toBe('');
});
