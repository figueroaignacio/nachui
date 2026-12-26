import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Accordion, type AccordionVariant } from './accordion';

const names = ['First', 'Second', 'Third', 'Fourth'];

function Questions({ variant, open }: { variant: AccordionVariant; open?: string }) {
  return (
    <div style={{ width: 360 }}>
      <Accordion variant={variant} defaultValue={open}>
        {names.map((name) => (
          <Accordion.Item key={name} value={name}>
            <Accordion.Trigger>{name}</Accordion.Trigger>
            <Accordion.Content>
              <div style={{ height: 120 }}>{name} answer</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  );
}

const rect = (element: Element) => element.getBoundingClientRect();
const itemOf = (element: Element) => element.closest('[data-slot="accordion-item"]') as Element;

describe('Accordion shapes in a real browser', () => {
  it('folds the bellows and flattens the open item', async () => {
    await page.viewport(800, 900);
    const screen = await render(<Questions variant="bellows" open="Second" />);
    const inset = (name: string, side: string) =>
      getComputedStyle(itemOf(screen.getByRole('button', { name }).element()))
        .getPropertyValue(`--pleat-${side}`)
        .trim();
    await expect.poll(() => inset('First', 'bottom')).toBe('0.875rem');
    expect(inset('Second', 'top')).toBe('0.875rem');
    expect(inset('Second', 'bottom')).toBe('0px');
    expect(inset('Third', 'top')).toBe('0px');
  });

  it('separates the open item of a split from its neighbours', async () => {
    await page.viewport(800, 900);
    const screen = await render(<Questions variant="split" />);
    const second = screen.getByRole('button', { name: 'Second' });
    const gaps = () => {
      const [first, middle, third] = ['First', 'Second', 'Third'].map((name) =>
        rect(itemOf(screen.getByRole('button', { name }).element())),
      );
      if (!first || !middle || !third) return [];
      return [Math.round(middle.top - first.bottom), Math.round(third.top - middle.bottom)];
    };
    expect(gaps()).toEqual([1, 1]);
    (second.element() as HTMLElement).click();
    await expect.poll(gaps).toEqual([12, 12]);
  });

  it.each(['bellows', 'split', 'slot'] as const)(
    'keeps %s triggers at least 44px tall and as wide as the root',
    async (variant) => {
      await page.viewport(800, 900);
      const screen = await render(<Questions variant={variant} />);
      const trigger = rect(screen.getByRole('button', { name: 'First' }).element());
      expect(trigger.height).toBeGreaterThanOrEqual(44);
      expect(trigger.width).toBeGreaterThanOrEqual(358);
    },
  );
});
