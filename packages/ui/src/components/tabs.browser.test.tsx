import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Tabs } from './tabs';

function Settings({ dir }: { dir: 'ltr' | 'rtl' }) {
  return (
    <div dir={dir}>
      <Tabs defaultValue="account" variant="segmented">
        <Tabs.List aria-label="Settings">
          <Tabs.Trigger value="account">Account</Tabs.Trigger>
          <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
          <Tabs.Trigger value="team">Team</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="account">Account panel</Tabs.Content>
        <Tabs.Content value="billing">Billing panel</Tabs.Content>
        <Tabs.Content value="team">Team panel</Tabs.Content>
      </Tabs>
    </div>
  );
}

describe('Tabs keyboard direction in a real browser', () => {
  it('moves right with ArrowRight in ltr', async () => {
    const screen = await render(<Settings dir="ltr" />);
    await userEvent.click(screen.getByRole('tab', { name: 'Account' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(screen.getByRole('tab', { name: 'Billing' })).toHaveFocus();
  });

  it('reverses the arrows in rtl', async () => {
    const screen = await render(<Settings dir="rtl" />);
    await userEvent.click(screen.getByRole('tab', { name: 'Account' }));
    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(screen.getByRole('tab', { name: 'Billing' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(screen.getByRole('tab', { name: 'Account' })).toHaveFocus();
  });
});

const names = Array.from({ length: 12 }, (_, index) => `Folder number ${index + 1}`);

function Folders({
  width,
  orientation,
  dir = 'ltr',
}: {
  width: number;
  orientation: 'horizontal' | 'vertical';
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <div dir={dir} style={{ width }}>
      <Tabs defaultValue={names[0]} orientation={orientation}>
        <Tabs.List aria-label="Folders">
          {names.map((name) => (
            <Tabs.Trigger key={name} value={name}>
              {name}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {names.map((name) => (
          <Tabs.Content key={name} value={name}>
            <div style={{ height: 700 }}>{name} sheet</div>
          </Tabs.Content>
        ))}
      </Tabs>
    </div>
  );
}

const rect = (element: Element) => element.getBoundingClientRect();

describe('Tabs as folders in a real browser', () => {
  it.each(['ltr', 'rtl'] as const)('piles every folder inside the row in %s', async (dir) => {
    await page.viewport(800, 900);
    const screen = await render(<Folders width={400} orientation="horizontal" dir={dir} />);
    const list = screen.getByRole('tablist').element();
    const inside = () =>
      Array.from(list.querySelectorAll('[role="tab"]')).every((tab) => {
        const box = rect(tab);
        return box.left >= rect(list).left + 19 && box.right <= rect(list).right - 19;
      });
    expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await expect.poll(inside).toBe(true);

    const seventh = screen.getByRole('tab', { name: 'Folder number 7' });
    (seventh.element() as HTMLElement).click();
    const offCenter = () => {
      const tab = rect(seventh.element());
      const row = rect(list);
      return Math.abs(tab.left + tab.width / 2 - (row.left + row.width / 2));
    };
    await expect.poll(offCenter, { timeout: 5000 }).toBeLessThan(4);
    await expect.poll(inside).toBe(true);
  });

  it('puts the sheet beside the folders when it fits', async () => {
    await page.viewport(1000, 900);
    const screen = await render(<Folders width={800} orientation="vertical" />);
    const tab = rect(screen.getByRole('tab', { name: 'Folder number 1', exact: true }).element());
    const sheet = rect(screen.getByRole('tabpanel').element());
    expect(sheet.left).toBeGreaterThan(tab.left + 200);
    expect(tab.right).toBeGreaterThanOrEqual(sheet.left);
  });

  it('opens the sheet right under its folder in a narrow space', async () => {
    await page.viewport(400, 700);
    const screen = await render(<Folders width={360} orientation="vertical" />);
    const third = screen.getByRole('tab', { name: 'Folder number 3' });
    const fourth = screen.getByRole('tab', { name: 'Folder number 4' });
    (third.element() as HTMLElement).click();
    await expect
      .poll(() =>
        Math.abs(rect(screen.getByRole('tabpanel').element()).top - rect(third.element()).bottom),
      )
      .toBeLessThan(1);
    await expect
      .poll(() => rect(fourth.element()).top - rect(screen.getByRole('tabpanel').element()).bottom)
      .toBeLessThan(1);
    await expect
      .poll(() => rect(fourth.element()).top - rect(third.element()).top)
      .toBeGreaterThan(700);
  });

  it('keeps the pressed folder in view when a tall sheet above it closes', async () => {
    await page.viewport(400, 700);
    const screen = await render(<Folders width={360} orientation="vertical" />);
    const last = screen.getByRole('tab', { name: 'Folder number 12' });
    last.element().scrollIntoView({ block: 'center', behavior: 'instant' });
    (last.element() as HTMLElement).click();
    await expect.element(last).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => rect(last.element()).top).toBeGreaterThanOrEqual(0);
    await expect.poll(() => rect(last.element()).bottom).toBeLessThanOrEqual(700);
  });
});
