import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Input } from './input';

for (const dir of ['ltr', 'rtl'] as const) {
  it(`runs the ink under the text and stops with it (${dir})`, async () => {
    const screen = await render(
      <div dir={dir} style={{ width: 240 }}>
        <Input aria-label="City" />
      </div>,
    );
    const input = screen.getByRole('textbox');
    const ink = screen.container.querySelector<HTMLElement>('[data-slot="input-ink"]')!;
    const line = ink.firstElementChild!;
    const width = () => line.getBoundingClientRect().width;
    expect(getComputedStyle(ink).opacity).toBe('0');

    await userEvent.fill(input, 'Rosario');
    await expect.poll(() => getComputedStyle(ink).opacity).toBe('1');
    await expect.poll(width).toBeGreaterThan(30);
    const short = width();
    const field = input.element().getBoundingClientRect();
    const start = line.getBoundingClientRect();
    expect(dir === 'ltr' ? start.left - field.left : field.right - start.right).toBeCloseTo(12, 0);

    await userEvent.fill(input, 'Rosario, Santa Fe');
    await expect.poll(width).toBeGreaterThan(short + 20);
    await userEvent.fill(input, 'Rosario, Santa Fe, a very long address that does not fit');
    await expect.poll(width).toBeCloseTo(field.width - 24, 0);
  });
}

it('shows a wavy line while the value is invalid', async () => {
  const screen = await render(<Input label="Email" defaultValue="ada@" error="Add the domain." />);
  const ink = screen.container.querySelector<HTMLElement>('[data-slot="input-ink"]')!;
  await expect.poll(() => getComputedStyle(ink).opacity).toBe('1');
  expect(getComputedStyle(ink.querySelector('svg')!).display).toBe('block');
});
