import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Context } from './context';

it.each(['top-2 start-2', 'top-2 end-2', 'bottom-2 start-2', 'bottom-2 end-2'])(
  'keeps the panel on screen and outside a clipping parent at %s',
  async (corner) => {
    const screen = await render(
      <div className={`fixed ${corner} overflow-hidden`}>
        <Context usedTokens={84000} maxTokens={200000}>
          <Context.Trigger />
          <Context.Content>
            <Context.Header />
          </Context.Content>
        </Context>
      </div>,
    );
    await screen.getByRole('button').click();
    await expect.poll(() => document.querySelector('[data-slot="context-content"]')).toBeTruthy();
    const panel = document.querySelector('[data-slot="context-content"]') as HTMLElement;
    await expect
      .poll(() => {
        const box = panel.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.left >= 0 &&
          box.top >= 0 &&
          box.right <= window.innerWidth &&
          box.bottom <= window.innerHeight
        );
      })
      .toBe(true);
    expect(panel.closest('.overflow-hidden')).toBeNull();
  },
);
