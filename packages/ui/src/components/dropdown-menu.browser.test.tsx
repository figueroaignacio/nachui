import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button } from './button';
import { DropdownMenu } from './dropdown-menu';

const PLACES = [
  { name: 'top left', style: { left: 20, top: 20 }, align: 'start', seam: 'bottom' },
  { name: 'top right', style: { right: 20, top: 20 }, align: 'end', seam: 'bottom' },
  { name: 'bottom left', style: { left: 20, bottom: 20 }, align: 'start', seam: 'top' },
] as const;

for (const place of PLACES) {
  it(`shares an edge with a trigger at the ${place.name}`, async () => {
    const screen = await render(
      <div style={{ position: 'fixed', ...place.style }}>
        <DropdownMenu>
          <DropdownMenu.Trigger asChild>
            <Button variant="outline">Account</Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align={place.align} className="w-64">
            <DropdownMenu.Item>Profile</DropdownMenu.Item>
            <DropdownMenu.Item>Settings</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu>
      </div>,
    );
    const trigger = screen.getByRole('button', { name: 'Account' });
    await userEvent.click(trigger);
    await expect.element(screen.getByRole('menuitem', { name: 'Profile' })).toBeVisible();
    await expect.element(trigger).toHaveAttribute('data-joined', place.seam);
    await new Promise((resolve) => setTimeout(resolve, 400));

    const button = trigger.element().getBoundingClientRect();
    const menu = screen.getByRole('menu').element().getBoundingClientRect();
    const seam = place.seam === 'bottom' ? menu.top - button.bottom : button.top - menu.bottom;
    const side = place.align === 'start' ? menu.left - button.left : menu.right - button.right;
    expect(Math.abs(seam)).toBeLessThan(1);
    expect(Math.abs(side)).toBeLessThan(1);
    expect(document.querySelectorAll('[data-slot="dropdown-menu-shoulder"]')).toHaveLength(1);
  });
}
