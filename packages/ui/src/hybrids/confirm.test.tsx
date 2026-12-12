import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test-utils/axe';
import { Confirm, ConfirmProvider, useConfirm } from './confirm';

vi.mock('motion/react');

const CONFIRM = 'Archive project';

function Deferred() {
  let resolve!: () => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('Confirm', () => {
  it('opens an alertdialog from its trigger', async () => {
    render(
      <Confirm
        title="Delete project?"
        description="This cannot be undone."
        confirmText="Delete project"
      >
        <Confirm.Trigger>Delete</Confirm.Trigger>
      </Confirm>,
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveAccessibleName('Delete project?');
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
  });

  it('cancels, closes and calls onCancel', async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirms, calls onConfirm and closes', async () => {
    const onConfirm = vi.fn();
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onConfirm={onConfirm}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('blocks both buttons while an async onConfirm is pending', async () => {
    const deferred = Deferred();
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onConfirm={() => deferred.promise}
      />,
    );
    const action = screen.getByRole('button', { name: CONFIRM });
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    await userEvent.click(action);
    expect(action).toHaveAttribute('aria-disabled', 'true');
    expect(action).toHaveAttribute('aria-busy', 'true');
    expect(action).toHaveFocus();
    expect(cancel).toBeDisabled();
    await act(async () => {
      deferred.resolve();
      await deferred.promise;
    });
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('stays open and re-enables when onConfirm rejects', async () => {
    const deferred = Deferred();
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onConfirm={() => deferred.promise}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));
    await act(async () => {
      deferred.reject(new Error('The project is locked by another export.'));
      await deferred.promise.catch(() => undefined);
    });
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: CONFIRM })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    expect(screen.getByRole('alert')).toHaveTextContent('The project is locked by another export.');
  });

  it('falls back to the default error when the rejection has no message', async () => {
    const deferred = Deferred();
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onConfirm={() => deferred.promise}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));
    await act(async () => {
      deferred.reject(undefined);
      await deferred.promise.catch(() => undefined);
    });
    expect(screen.getByRole('alert')).toHaveTextContent(
      "That didn't go through. Nothing changed, so you can try again.",
    );
  });

  it('keeps the alert region mounted and clears the error on retry', async () => {
    let attempt = 0;
    const onConfirm = () => {
      attempt += 1;
      return attempt === 1 ? Promise.reject(new Error('nope')) : new Promise<void>(() => {});
    };
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onConfirm={onConfirm}
        labels={{ error: 'Could not delete' }}
      />,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toBeEmptyDOMElement();
    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));
    await waitFor(() => expect(alert).toHaveTextContent('Could not delete'));
    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));
    expect(screen.getByRole('alert')).toBe(alert);
    expect(alert).toBeEmptyDOMElement();
  });

  it('focuses the confirmation input when requireText is set', async () => {
    render(
      <Confirm
        title="Delete acme?"
        confirmText="Delete acme"
        defaultOpen
        variant="destructive"
        requireText="acme"
      />,
    );
    const input = screen.getByLabelText('Type "acme" to confirm');
    await waitFor(() => expect(input).toHaveFocus());
  });

  it('has no axe violations', async () => {
    render(
      <Confirm
        title="Delete acme?"
        confirmText="Delete acme"
        description="This is permanent."
        defaultOpen
        requireText="acme"
      />,
    );
    await expectNoAxeViolations(document.body);
  });

  it('gates the confirm button behind requireText', async () => {
    const onConfirm = vi.fn();
    render(
      <Confirm
        title="Delete acme?"
        confirmText="Delete acme"
        defaultOpen
        requireText="acme"
        onConfirm={onConfirm}
      />,
    );
    const action = screen.getByRole('button', { name: 'Delete acme' });
    expect(action).toBeDisabled();
    const input = screen.getByLabelText('Type "acme" to confirm');
    await userEvent.type(input, 'acm');
    expect(action).toBeDisabled();
    await userEvent.type(input, 'e');
    expect(action).toBeEnabled();
    await userEvent.click(action);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('uses the destructive variant on the action', () => {
    render(
      <Confirm
        title="Delete project?"
        defaultOpen
        variant="destructive"
        confirmText="Delete project"
      />,
    );
    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-variant', 'destructive');
    expect(screen.getByRole('button', { name: 'Delete project' })).toHaveClass('bg-destructive');
  });
});

function Consumer({ onResult }: { onResult: (value: boolean) => void }) {
  const confirm = useConfirm();
  return (
    <button
      type="button"
      onClick={() => {
        void confirm({ title: 'Archive it?', confirmText: 'Archive' }).then(onResult);
      }}
    >
      Ask
    </button>
  );
}

describe('useConfirm', () => {
  it('resolves true on confirm', async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Consumer onResult={onResult} />
      </ConfirmProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Archive' }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith(true));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('resolves false on cancel', async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Consumer onResult={onResult} />
      </ConfirmProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith(false));
  });

  it('stays open when the backdrop is clicked, like any alert dialog', async () => {
    const onOpenChange = vi.fn();
    render(
      <Confirm
        title="Archive project?"
        confirmText="Archive project"
        defaultOpen
        onOpenChange={onOpenChange}
      />,
    );
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]');
    expect(overlay).not.toBeNull();
    await userEvent.click(overlay as Element);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
