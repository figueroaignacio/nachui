import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test-utils/axe';
import { SwipeItem } from './swipe-item';

function Row({
  onArchive = vi.fn(),
  onDelete,
  onOpen = vi.fn(),
  dir,
}: {
  onArchive?: () => void;
  onDelete?: () => void;
  onOpen?: () => void;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <SwipeItem dir={dir} data-testid="row">
      <SwipeItem.Action
        side="start"
        label="Archive"
        releaseLabel="Release to archive"
        onAction={onArchive}
      />
      {onDelete && (
        <SwipeItem.Action side="end" tone="destructive" label="Delete" onAction={onDelete} />
      )}
      <SwipeItem.Content data-testid="content">
        <button type="button" onClick={onOpen}>
          Budget for March
        </button>
      </SwipeItem.Content>
    </SwipeItem>
  );
}

const point = (x: number, pointerType = 'touch') => ({
  pointerId: 1,
  isPrimary: true,
  button: 0,
  pointerType,
  clientX: x,
  clientY: 200,
});

function swipe(distance: number, pointerType = 'touch') {
  const content = screen.getByTestId('content');
  Object.defineProperty(content, 'offsetWidth', { configurable: true, value: 300 });
  const target = screen.getByRole('button', { name: 'Budget for March' });
  fireEvent.pointerDown(target, point(500, pointerType));
  fireEvent.pointerMove(target, point(500 + distance / 2, pointerType));
  fireEvent.pointerMove(target, point(500 + distance, pointerType));
  fireEvent.pointerUp(target, point(500 + distance, pointerType));
  fireEvent.click(target);
}

describe('SwipeItem', () => {
  it('runs the start action when a finger swipes past half the row', async () => {
    const onArchive = vi.fn();
    const onOpen = vi.fn();
    render(<Row onArchive={onArchive} onOpen={onOpen} />);
    swipe(200);
    await waitFor(() => expect(onArchive).toHaveBeenCalledTimes(1));
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('runs the end action on a swipe the other way', async () => {
    const onArchive = vi.fn();
    const onDelete = vi.fn();
    render(<Row onArchive={onArchive} onDelete={onDelete} />);
    swipe(-200);
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
    expect(onArchive).not.toHaveBeenCalled();
  });

  it('springs back from a short move and keeps the tap', async () => {
    const onArchive = vi.fn();
    const onOpen = vi.fn();
    render(<Row onArchive={onArchive} onOpen={onOpen} />);
    swipe(4);
    expect(onOpen).toHaveBeenCalledTimes(1);
    swipe(40);
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(onArchive).not.toHaveBeenCalled();
    expect(screen.getByTestId('content').style.transform).toBe('');
  });

  it('ignores the mouse', async () => {
    const onArchive = vi.fn();
    const onOpen = vi.fn();
    render(<Row onArchive={onArchive} onOpen={onOpen} />);
    swipe(200, 'mouse');
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(onArchive).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('does nothing toward a side without an action', async () => {
    const onArchive = vi.fn();
    render(<Row onArchive={onArchive} />);
    swipe(-200);
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(onArchive).not.toHaveBeenCalled();
  });

  it('maps start to the right edge in RTL', async () => {
    const onArchive = vi.fn();
    render(<Row dir="rtl" onArchive={onArchive} />);
    swipe(-200);
    await waitFor(() => expect(onArchive).toHaveBeenCalledTimes(1));
  });

  it('shows the action and its release label while swiping', () => {
    render(<Row />);
    const content = screen.getByTestId('content');
    Object.defineProperty(screen.getByTestId('row'), 'offsetWidth', {
      configurable: true,
      value: 300,
    });
    fireEvent.pointerDown(content, point(500));
    fireEvent.pointerMove(content, point(560));
    expect(screen.getByTestId('row')).toHaveAttribute('data-state', 'swiping');
    const action = document.querySelector('[data-slot="swipe-item-action"][data-side="start"]');
    expect(action).toHaveAttribute('data-state', 'active');
    expect(action).toHaveTextContent('Archive');
    expect(action).toHaveAttribute('aria-hidden', 'true');
    fireEvent.pointerMove(content, point(680));
    expect(action).toHaveAttribute('data-armed');
    expect(action).toHaveTextContent('Release to archive');
  });

  it('leaves touches at the screen edge to the system', async () => {
    const onArchive = vi.fn();
    render(<Row onArchive={onArchive} />);
    const content = screen.getByTestId('content');
    fireEvent.pointerDown(content, point(10));
    fireEvent.pointerMove(content, point(250));
    fireEvent.pointerUp(content, point(250));
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(onArchive).not.toHaveBeenCalled();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Row onDelete={vi.fn()} />);
    await expectNoAxeViolations(container);
  });
});
