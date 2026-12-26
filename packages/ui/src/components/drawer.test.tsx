import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Drawer } from './drawer';

vi.mock('motion/react');

describe('Drawer', () => {
  it('opens and closes appropriately', async () => {
    render(
      <Drawer>
        <Drawer.Trigger>Open Drawer</Drawer.Trigger>
        <Drawer.Content side="right">
          <Drawer.Header>
            <Drawer.Title>Drawer Title</Drawer.Title>
            <Drawer.Description>Drawer Description</Drawer.Description>
          </Drawer.Header>
          <div>Drawer Content Body</div>
          <Drawer.Close>Close Custom</Drawer.Close>
        </Drawer.Content>
      </Drawer>,
    );

    const trigger = screen.getByRole('button', { name: 'Open Drawer' });

    expect(screen.queryByText('Drawer Title')).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(() => {
      expect(screen.getByText('Drawer Title')).toBeInTheDocument();
      expect(screen.getByText('Drawer Description')).toBeInTheDocument();
      expect(screen.getByText('Drawer Content Body')).toBeInTheDocument();
    });

    const closeBtn = screen.getByRole('button', { name: 'Close Custom' });
    await userEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByText('Drawer Title')).not.toBeInTheDocument();
    });
  });
});

function Example({
  variant,
  ...props
}: Partial<React.ComponentProps<typeof Drawer.Content>> & { variant?: 'tab' | 'plain' }) {
  return (
    <Drawer variant={variant}>
      <Drawer.Trigger>Share</Drawer.Trigger>
      <Drawer.Content {...props}>
        <Drawer.Title>Share link</Drawer.Title>
        <input aria-label="Email" />
        <button type="button">Send</button>
      </Drawer.Content>
    </Drawer>
  );
}

describe('Drawer keyboard and focus', () => {
  it('focuses the first control, traps Tab and locks page scroll', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole('button', { name: 'Share' }));
    const close = await screen.findByRole('button', { name: 'Close' });
    await waitFor(() => expect(close).toHaveFocus());
    expect(document.body.style.overflow).toBe('hidden');

    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Send' })).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Send' })).toHaveFocus();
  });

  it('closes on Escape, restores focus and releases the scroll lock', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Share' });
    await user.click(trigger);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus());

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('can hide or rename the close button', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Example closeLabel="Cerrar" />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByRole('button', { name: 'Cerrar' })).toBeInTheDocument();
    unmount();

    render(<Example showClose={false} />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus());
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });
});

describe('Drawer safe areas', () => {
  it.each([
    ['bottom', 'bottom-[max(0.75rem,env(safe-area-inset-bottom))]'],
    ['top', 'top-[max(0.75rem,env(safe-area-inset-top))]'],
    ['left', 'top-[max(0.75rem,env(safe-area-inset-top))]'],
    ['right', 'bottom-[max(0.75rem,env(safe-area-inset-bottom))]'],
  ] as const)('keeps the %s drawer clear of the device insets', async (side, inset) => {
    const user = userEvent.setup();
    render(<Example variant="plain" side={side} />);
    await user.click(screen.getByRole('button', { name: 'Share' }));

    const dialog = await screen.findByRole('dialog', { name: 'Share link' });
    expect(dialog).toHaveClass(inset);
    expect(dialog).not.toHaveClass('top-3');
    expect(dialog).not.toHaveClass('bottom-3');
  });
});

describe('Drawer on a phone', () => {
  it('switches between its two heights from the handle, out of the Tab order', async () => {
    const user = userEvent.setup();
    render(<Example variant="plain" handleLabel="Cambiar altura" />);
    await user.click(screen.getByRole('button', { name: 'Share' }));

    const dialog = await screen.findByRole('dialog', { name: 'Share link' });
    const handle = screen.getByRole('button', { name: 'Cambiar altura' });
    expect(handle).toHaveAttribute('tabindex', '-1');
    expect(handle).toHaveAttribute('aria-expanded', 'false');
    expect(dialog.className).not.toMatch(/(^|\s)h-\[calc/);

    await user.click(handle);
    expect(handle).toHaveAttribute('aria-expanded', 'true');
    expect(dialog.className).toMatch(/(^|\s)h-\[calc\(100dvh/);
  });

  it('gives a side drawer no handle', async () => {
    const user = userEvent.setup();
    render(<Example side="right" />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    expect(screen.queryByRole('button', { name: 'Expand drawer' })).not.toBeInTheDocument();
  });

  it('dims the page without blurring it', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    const overlay = document.querySelector('.bg-overlay');
    expect(overlay).not.toBeNull();
    expect(overlay?.className).not.toMatch(/backdrop-blur/);
  });

  it('sets the page in Drawer.Indent back while a bottom drawer is open', async () => {
    const user = userEvent.setup();
    render(
      <Drawer.Indent data-testid="app">
        <Example />
      </Drawer.Indent>,
    );
    const app = screen.getByTestId('app');
    expect(app).not.toHaveAttribute('data-active');

    await user.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    await waitFor(() => expect(app).toHaveAttribute('data-active'));

    await user.keyboard('{Escape}');
    await waitFor(() => expect(app).not.toHaveAttribute('data-active'));
  });

  it('leaves the page in place for a side drawer', async () => {
    const user = userEvent.setup();
    render(
      <Drawer.Indent data-testid="app">
        <Example side="right" />
      </Drawer.Indent>,
    );
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    expect(screen.getByTestId('app')).not.toHaveAttribute('data-active');
  });

  it('keeps its footer at the foot of the drawer', async () => {
    render(
      <Drawer defaultOpen>
        <Drawer.Content>
          <Drawer.Title>Edit</Drawer.Title>
          <Drawer.Footer>
            <button type="button">Save</button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>,
    );
    const save = await screen.findByRole('button', { name: 'Save' });
    expect(save.parentElement).toHaveClass('sticky', 'bottom-0');
  });

  it('shades the edges of a long body only where more content remains', async () => {
    render(
      <Drawer defaultOpen>
        <Drawer.Content>
          <Drawer.Title>Sections</Drawer.Title>
          <p>Long list</p>
          <Drawer.Footer>
            <button type="button">Done</button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>,
    );
    await screen.findByRole('dialog');
    const body = document.querySelector<HTMLElement>('[data-drawer-body]')!;
    const footer = document.querySelector<HTMLElement>('[data-slot="drawer-footer"]')!;
    const topShadow = body.parentElement!.querySelector<HTMLElement>(
      ':scope > [aria-hidden="true"]',
    )!;
    const footerShadow = footer.querySelector<HTMLElement>(':scope > [aria-hidden="true"]')!;
    Object.defineProperties(body, {
      clientHeight: { configurable: true, value: 200 },
      scrollHeight: { configurable: true, value: 800 },
      scrollTop: { configurable: true, writable: true, value: 0 },
    });
    const scrollTo = async (offset: number) => {
      await act(async () => {
        body.scrollTop = offset;
        fireEvent.scroll(body);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      });
    };

    await scrollTo(0);
    expect(topShadow).toHaveClass('opacity-0');
    expect(footerShadow).toHaveClass('opacity-100');

    await scrollTo(600);
    expect(topShadow).toHaveClass('opacity-100');
    expect(footerShadow).toHaveClass('opacity-0');
  });

  it('closes from the pull tab, which is the close button', async () => {
    const user = userEvent.setup();
    render(<Example side="right" closeLabel="Cerrar" />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    const tab = screen.getByRole('button', { name: 'Cerrar' });
    expect(tab).toHaveAttribute('data-slot', 'drawer-tab');
    await user.click(tab);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('turns the tab into the height handle without a close button', async () => {
    const user = userEvent.setup();
    render(<Example showClose={false} />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    const dialog = await screen.findByRole('dialog');
    const handle = screen.getByRole('button', { name: 'Expand drawer' });
    expect(handle).toHaveAttribute('tabindex', '-1');
    await user.click(handle);
    expect(handle).toHaveAttribute('aria-expanded', 'true');
    expect(dialog.className).toMatch(/(^|\s)h-\[calc\(100dvh/);
  });
});
