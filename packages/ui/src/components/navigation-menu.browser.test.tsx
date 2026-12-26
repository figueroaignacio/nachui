import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { NavigationMenu } from './navigation-menu';

function Nav({ width, dir }: { width: number; dir?: 'ltr' | 'rtl' }) {
  return (
    <div dir={dir} style={{ width, minHeight: 320 }}>
      <NavigationMenu className="px-4">
        {['Products', 'Resources'].map((name) => (
          <NavigationMenu.Item key={name}>
            <NavigationMenu.Trigger>{name}</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <NavigationMenu.Link href="#one" title={`${name} one`} description="First" />
              <NavigationMenu.Link href="#two" title={`${name} two`} description="Second" />
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        ))}
      </NavigationMenu>
    </div>
  );
}

const box = (slot: string) =>
  document.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect();

for (const dir of ['ltr', 'rtl'] as const) {
  it(`draws the panel from the line under the menu (${dir})`, async () => {
    const screen = await render(<Nav width={600} dir={dir} />);
    for (const name of ['Products', 'Resources']) {
      const trigger = screen.getByRole('button', { name });
      await userEvent.click(trigger);
      await expect.element(screen.getByRole('link', { name: `${name} one` })).toBeVisible();
      await expect
        .poll(() => document.querySelectorAll('[data-slot="navigation-menu-content"]').length)
        .toBe(1);
      const nav = box('navigation-menu');
      const panel = box('navigation-menu-content');
      const side = dir === 'ltr' ? 'left' : 'right';
      expect(panel[side]).toBeCloseTo(trigger.element().getBoundingClientRect()[side], 0);
      expect(panel.top).toBeCloseTo(nav.bottom - 1, 0);
    }
  });
}

it('closes the outline itself when the panel is wider than the menu', async () => {
  const screen = await render(<Nav width={260} />);
  await userEvent.click(screen.getByRole('button', { name: 'Products' }));
  await expect.poll(() => box('navigation-menu-content').height).toBeGreaterThan(100);
  const trace = document.querySelector('[data-slot="navigation-menu-trace"]')!;
  const end = trace.lastElementChild!;
  expect(getComputedStyle(end).borderTopWidth).toBe('1px');
  expect(end.getBoundingClientRect().left).toBeCloseTo(box('navigation-menu').right, 0);
  expect(end.getBoundingClientRect().right).toBeCloseTo(box('navigation-menu-content').right, 0);
});
