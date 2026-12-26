import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button } from './button';

it('centers the label of a full width button', async () => {
  const screen = await render(
    <div style={{ width: 320 }}>
      <Button className="w-full">
        <b data-label="">Create account</b>
      </Button>
    </div>,
  );
  const box = screen.getByRole('button').element().getBoundingClientRect();
  const content = screen.getByText('Create account').element().getBoundingClientRect();
  expect(Math.abs(content.left - box.left - (box.right - content.right))).toBeLessThan(2);
});

it('pushes both ends apart with justify-between, and spaces an icon passed as a child', async () => {
  const screen = await render(
    <div style={{ width: 320 }}>
      <Button className="w-full justify-between">
        <b data-start="">Production</b>
        <b data-end="">Open</b>
      </Button>
      <Button size="sm">
        <b data-icon="">+</b>
        <b data-text="">Attach</b>
      </Button>
    </div>,
  );
  const box = (name: string) =>
    screen.container.querySelector(`[data-${name}]`)!.getBoundingClientRect();
  expect(box('end').left - box('start').right).toBeGreaterThan(100);
  expect(box('text').left - box('icon').right).toBeGreaterThanOrEqual(6);
});

it('still clicks when the key is pressed at its very top edge', async () => {
  const onClick = vi.fn();
  const screen = await render(<Button onClick={onClick}>Save</Button>);
  const button = screen.getByRole('button');
  await button.click({ position: { x: 20, y: 0 } });
  expect(onClick).toHaveBeenCalledTimes(1);
});
