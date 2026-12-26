import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { SwipeItem } from './swipe-item';

function Row({
  onArchive,
  variant = 'plain',
}: {
  onArchive: () => void;
  variant?: 'peel' | 'plain';
}) {
  return (
    <div style={{ width: 320, padding: 40 }}>
      <SwipeItem variant={variant}>
        <SwipeItem.Action side="start" label="Archive" onAction={onArchive} />
        <SwipeItem.Content>
          <p style={{ margin: 0, padding: 16 }}>Budget for March</p>
        </SwipeItem.Content>
      </SwipeItem>
    </div>
  );
}

function touch(type: string, target: EventTarget, x: number, y = 60) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 7,
      pointerType: 'touch',
      isPrimary: true,
      clientX: x,
      clientY: y,
    }),
  );
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

describe('SwipeItem in a real browser', () => {
  it('follows the finger 1:1 after the slop and commits past half the width', async () => {
    const onArchive = vi.fn();
    const screen = await render(<Row onArchive={onArchive} />);
    const content = screen.container.querySelector('[data-slot="swipe-item-content"]')!;

    touch('pointerdown', content, 100);
    touch('pointermove', content, 105);
    await frame();
    expect((content as HTMLElement).style.transform).toBe('');

    touch('pointermove', content, 200);
    await expect
      .poll(() => (content as HTMLElement).style.transform, { timeout: 5000 })
      .toBe('translateX(100px)');

    touch('pointermove', content, 300);
    touch('pointerup', content, 300);
    await expect.poll(() => onArchive.mock.calls.length, { timeout: 2000 }).toBe(1);
  });

  it('leaves a vertical move to the page', async () => {
    const onArchive = vi.fn();
    const screen = await render(<Row onArchive={onArchive} />);
    const content = screen.container.querySelector('[data-slot="swipe-item-content"]')!;

    touch('pointerdown', content, 100, 60);
    touch('pointermove', content, 104, 90);
    touch('pointermove', content, 300, 200);
    await frame();
    expect((content as HTMLElement).style.transform).toBe('');
    touch('pointerup', content, 300, 200);
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(onArchive).not.toHaveBeenCalled();
  });

  it('peels the label from the finger side without moving it', async () => {
    const onArchive = vi.fn();
    const screen = await render(<Row onArchive={onArchive} variant="peel" />);
    const content = screen.container.querySelector<HTMLElement>(
      '[data-slot="swipe-item-content"]',
    )!;
    const curl = () =>
      screen.container
        .querySelector<HTMLElement>('[data-slot="swipe-item-curl"]')!
        .getBoundingClientRect();
    const left = content.getBoundingClientRect().left;

    touch('pointerdown', content, 100);
    touch('pointermove', content, 200);
    await expect
      .poll(() => getComputedStyle(content).clipPath, { timeout: 5000 })
      .toBe('inset(0px 0px 0px 100px)');
    expect(content.getBoundingClientRect().left).toBe(left);
    expect(curl().left - left).toBe(99);
    expect(curl().width).toBeCloseTo(34, 0);

    touch('pointermove', content, 300);
    touch('pointerup', content, 300);
    await expect.poll(() => onArchive.mock.calls.length, { timeout: 2000 }).toBe(1);
  });
});
