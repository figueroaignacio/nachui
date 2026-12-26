import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Drawer } from './drawer';

const SIDES = ['bottom', 'top', 'left', 'right'] as const;

for (const side of SIDES) {
  it(`sticks to the ${side} edge with its tab outside, and closes from it`, async () => {
    const screen = await render(
      <Drawer defaultOpen>
        <Drawer.Content side={side}>
          <Drawer.Title>Activity</Drawer.Title>
          <p style={{ height: 160 }}>Body</p>
        </Drawer.Content>
      </Drawer>,
    );
    const panel = () => screen.getByRole('dialog').element().getBoundingClientRect();
    const gap = () => {
      const box = panel();
      if (side === 'bottom') return window.innerHeight - box.bottom;
      if (side === 'right') return window.innerWidth - box.right;
      return side === 'top' ? box.top : box.left;
    };
    await expect.poll(() => Math.abs(gap()), { timeout: 3000 }).toBeLessThan(0.5);

    const tab = screen.getByRole('button', { name: 'Close' });
    const box = tab.element().getBoundingClientRect();
    const outside = {
      bottom: panel().top - box.bottom,
      top: box.top - panel().bottom,
      left: box.left - panel().right,
      right: panel().left - box.right,
    }[side];
    expect(Math.abs(outside)).toBeLessThan(1);
    expect(box.top).toBeGreaterThanOrEqual(0);
    expect(box.left).toBeGreaterThanOrEqual(0);

    await userEvent.click(tab);
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
  });
}
