import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Conversation } from './conversation';

function Example({ count }: { count: number }) {
  return (
    <Conversation style={{ height: 300 }}>
      <Conversation.Content>
        {Array.from({ length: count }, (_, index) => (
          <p key={index}>Message {index + 1}</p>
        ))}
      </Conversation.Content>
    </Conversation>
  );
}

it('keeps following while messages stream in bursts', async () => {
  const screen = await render(<Example count={60} />);
  const log = screen.getByRole('log').element() as HTMLElement;
  for (let count = 80; count <= 300; count += 20) {
    await screen.rerender(<Example count={count} />);
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  await expect
    .poll(() => log.scrollHeight - log.scrollTop - log.clientHeight, { timeout: 5000 })
    .toBeLessThan(2);
});

it('stops when the reader scrolls up and follows again at the bottom', async () => {
  const screen = await render(<Example count={60} />);
  const log = screen.getByRole('log').element() as HTMLElement;
  const gap = () => log.scrollHeight - log.scrollTop - log.clientHeight;
  await expect.poll(gap, { timeout: 5000 }).toBeLessThan(2);
  const bottom = log.scrollTop;

  log.scrollTop = bottom - 200;
  await expect.poll(() => log.dataset.stuck, { timeout: 5000 }).toBe('false');
  await screen.rerender(<Example count={61} />);
  expect(log.scrollTop).toBe(bottom - 200);

  await screen.rerender(<Example count={60} />);
  log.scrollTop = bottom;
  await expect.poll(() => log.dataset.stuck, { timeout: 5000 }).toBe('true');
  await screen.rerender(<Example count={90} />);
  await expect.poll(gap, { timeout: 5000 }).toBeLessThan(2);
});
