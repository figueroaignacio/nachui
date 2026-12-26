import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Popover } from './popover';

function Panel({ side }: { side: 'top' | 'bottom' }) {
  return (
    <div style={{ position: 'fixed', top: 320, left: 320 }}>
      <Popover>
        <Popover.Trigger>Share</Popover.Trigger>
        <Popover.Content side={side} aria-label="Share">
          <div style={{ height: 160 }}>
            <button type="button">Invite</button>
          </div>
        </Popover.Content>
      </Popover>
    </div>
  );
}

const flap = () => document.querySelector<HTMLElement>('[data-slot="popover-flap"]');

describe('Popover in a real browser', () => {
  it.each(['bottom', 'top'] as const)('unfolds the %s panel and leaves it whole', async (side) => {
    const screen = await render(<Panel side={side} />);
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await expect.poll(flap, { timeout: 3000 }).toBeNull();

    const dialog = screen.getByRole('dialog').element() as HTMLElement;
    expect(dialog.style.clipPath).toBe('');
    const panel = dialog.getBoundingClientRect();
    const trigger = screen.getByRole('button', { name: 'Share' }).element().getBoundingClientRect();
    if (side === 'bottom') expect(panel.top).toBeGreaterThanOrEqual(trigger.bottom);
    else expect(panel.bottom).toBeLessThanOrEqual(trigger.top);
  });
});
