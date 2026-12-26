import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { ContextMenu } from './context-menu';

const CORNERS = [
  { name: 'top left', x: 40, y: 40, right: false, bottom: false },
  { name: 'top right', x: -40, y: 40, right: true, bottom: false },
  { name: 'bottom left', x: 40, y: -40, right: false, bottom: true },
  { name: 'bottom right', x: -40, y: -40, right: true, bottom: true },
];

for (const corner of CORNERS) {
  it(`points at a click near the ${corner.name} corner of the window`, async () => {
    const screen = await render(
      <ContextMenu>
        <ContextMenu.Trigger>
          <div style={{ position: 'fixed', inset: 0 }}>Area</div>
        </ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item>Copy</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item>Delete</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu>,
    );
    const x = corner.x > 0 ? corner.x : window.innerWidth + corner.x;
    const y = corner.y > 0 ? corner.y : window.innerHeight + corner.y;
    await userEvent.click(screen.getByText('Area'), { button: 'right', position: { x, y } });

    const beak = () => document.querySelector('[data-slot="context-menu-beak"]');
    await expect.poll(beak).not.toBeNull();
    const tip = () => {
      const box = beak()!.getBoundingClientRect();
      return [corner.right ? box.right : box.left, corner.bottom ? box.bottom : box.top];
    };
    await expect.poll(() => Math.abs(tip()[0]! - x)).toBeLessThan(2);
    await expect.poll(() => Math.abs(tip()[1]! - y)).toBeLessThan(2);
    await expect.element(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
  });
}
