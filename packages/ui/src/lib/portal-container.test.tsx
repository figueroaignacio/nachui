import { render, screen } from '@testing-library/react';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from '../components/dialog';
import { Popover } from '../components/popover';
import { containsFixed, PortalContainer } from './overlay';

vi.mock('motion/react');

function Frame({ children }: { children: React.ReactNode }) {
  const [frame, setFrame] = React.useState<HTMLDivElement | null>(null);
  return (
    <div ref={setFrame} data-testid="frame" style={{ contain: 'layout paint' }}>
      {frame && <PortalContainer container={frame}>{children}</PortalContainer>}
    </div>
  );
}

describe('PortalContainer', () => {
  it('renders a dialog inside the container instead of the body', () => {
    render(
      <Frame>
        <Dialog defaultOpen>
          <Dialog.Content>
            <Dialog.Title>Invite</Dialog.Title>
          </Dialog.Content>
        </Dialog>
      </Frame>,
    );

    expect(screen.getByTestId('frame')).toContainElement(screen.getByRole('dialog'));
  });

  it('renders floating content inside the container', () => {
    render(
      <Frame>
        <Popover defaultOpen>
          <Popover.Trigger>Rename</Popover.Trigger>
          <Popover.Content aria-label="Rename project">Name</Popover.Content>
        </Popover>
      </Frame>,
    );

    expect(screen.getByTestId('frame')).toContainElement(screen.getByText('Name'));
  });

  it('keeps portals on the body without a container', () => {
    render(
      <Dialog defaultOpen>
        <Dialog.Content>
          <Dialog.Title>Invite</Dialog.Title>
        </Dialog.Content>
      </Dialog>,
    );

    expect(screen.getByRole('dialog').closest('body')).toBe(document.body);
  });
});

describe('containsFixed', () => {
  it('is true for a transformed or contained element', () => {
    const transformed = document.createElement('div');
    transformed.style.transform = 'scale(2)';
    const contained = document.createElement('div');
    contained.style.contain = 'paint';
    document.body.append(transformed, contained);

    expect(containsFixed(transformed)).toBe(true);
    expect(containsFixed(contained)).toBe(true);
    transformed.remove();
    contained.remove();
  });

  it('is false for a plain element', () => {
    const plain = document.createElement('div');
    document.body.append(plain);

    expect(containsFixed(plain)).toBe(false);
    plain.remove();
  });
});
