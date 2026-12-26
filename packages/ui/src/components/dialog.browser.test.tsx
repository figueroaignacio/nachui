import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Dialog } from './dialog';

function Invite() {
  return (
    <div style={{ height: 3000 }}>
      <Dialog>
        <Dialog.Trigger>Invite</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Invite a teammate</Dialog.Title>
          <Dialog.Description>They get an email with a join link.</Dialog.Description>
          <input aria-label="Email" />
          <button type="button">Send</button>
        </Dialog.Content>
      </Dialog>
    </div>
  );
}

describe('Dialog in a real browser', () => {
  it('keeps Tab and Shift+Tab inside and returns focus on close', async () => {
    const screen = await render(<Invite />);
    const trigger = screen.getByRole('button', { name: 'Invite' });
    await userEvent.click(trigger);

    const email = screen.getByRole('textbox', { name: 'Email' });
    await expect.element(email).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Send' })).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.tab();
    await expect.element(email).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(screen.getByRole('button', { name: 'Close' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('stops the page from scrolling while open and restores it after', async () => {
    const screen = await render(<Invite />);
    await userEvent.click(screen.getByRole('button', { name: 'Invite' }));
    await expect.element(screen.getByRole('dialog')).toBeVisible();

    expect(getComputedStyle(document.body).overflow).toBe('hidden');
    expect(document.documentElement.dataset.scrollLocked).toBe('1');

    await userEvent.keyboard('{Escape}');
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    expect(getComputedStyle(document.body).overflow).not.toBe('hidden');
    expect(document.documentElement.dataset.scrollLocked).toBeUndefined();
  });

  it('keeps the pocket on the bottom edge while a long form scrolls behind it', async () => {
    const screen = await render(
      <Dialog defaultOpen>
        <Dialog.Content>
          <Dialog.Title>Long</Dialog.Title>
          <form className="p-2">
            <div style={{ height: 1600 }}>Body</div>
            <Dialog.Footer>
              <button type="button">Send</button>
            </Dialog.Footer>
          </form>
        </Dialog.Content>
      </Dialog>,
    );
    const content = screen.getByRole('dialog').element() as HTMLElement;
    const footer = content.querySelector<HTMLElement>('[data-slot="dialog-footer"]')!;
    const edge = () => {
      const pad = parseFloat(footer.style.getPropertyValue('--pocket-bottom'));
      return Math.abs(
        footer.getBoundingClientRect().bottom + pad - content.getBoundingClientRect().bottom,
      );
    };
    await expect.poll(edge, { timeout: 3000 }).toBeLessThan(0.5);
    expect(content.getBoundingClientRect().height).toBeCloseTo(content.offsetHeight, 0);
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
    expect(edge()).toBeLessThan(1.5);
    content.scrollTop = 300;
    expect(edge()).toBeLessThan(1.5);
    content.scrollTop = content.scrollHeight;
    expect(edge()).toBeLessThan(1.5);
  });

  it('lifts the sheet out of the pocket without moving the pocket', async () => {
    const screen = await render(
      <Dialog>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Invite</Dialog.Title>
          <div style={{ height: 240 }}>Body</div>
          <Dialog.Footer>
            <button type="button">Send</button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const title = screen.getByRole('heading', { name: 'Invite' }).element();
    const send = screen.getByRole('button', { name: 'Send' }).element();
    const from = {
      title: title.getBoundingClientRect().top,
      send: send.getBoundingClientRect().top,
    };
    await new Promise((resolve) => setTimeout(resolve, 1200));
    expect(from.title - title.getBoundingClientRect().top).toBeGreaterThan(60);
    expect(Math.abs(from.send - send.getBoundingClientRect().top)).toBeLessThan(24);
  });
});
