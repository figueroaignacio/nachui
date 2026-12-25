import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Reasoning } from '../ai/reasoning';
import { Sources } from '../ai/sources';
import { Accordion } from '../components/accordion';
import { Avatar } from '../components/avatar';
import { Collapsible } from '../components/collapsible';
import { Dialog } from '../components/dialog';
import { Dock } from '../components/dock';
import { Drawer } from '../components/drawer';
import { DropdownMenu } from '../components/dropdown-menu';
import { HoverCard } from '../components/hover-card';
import { NavigationMenu } from '../components/navigation-menu';
import { Select } from '../components/select';
import { Sheet } from '../components/sheet';
import { Tooltip } from '../components/tooltip';

type TriggerProps = {
  asChild?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children?: React.ReactNode;
};

const triggers: [string, (props: TriggerProps) => React.ReactElement][] = [
  [
    'Dialog',
    (props) => (
      <Dialog>
        <Dialog.Trigger {...props} />
        <Dialog.Content>
          <Dialog.Title>Opened</Dialog.Title>
        </Dialog.Content>
      </Dialog>
    ),
  ],
  [
    'Sheet',
    (props) => (
      <Sheet>
        <Sheet.Trigger {...props} />
        <Sheet.Content>
          <Sheet.Title>Opened</Sheet.Title>
        </Sheet.Content>
      </Sheet>
    ),
  ],
  [
    'Drawer',
    (props) => (
      <Drawer>
        <Drawer.Trigger {...props} />
        <Drawer.Content>
          <Drawer.Title>Opened</Drawer.Title>
        </Drawer.Content>
      </Drawer>
    ),
  ],
  [
    'DropdownMenu',
    (props) => (
      <DropdownMenu>
        <DropdownMenu.Trigger {...props} />
        <DropdownMenu.Content>
          <DropdownMenu.Item>Opened</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu>
    ),
  ],
  [
    'Collapsible',
    (props) => (
      <Collapsible>
        <Collapsible.Trigger {...props} />
        <Collapsible.Content>Opened</Collapsible.Content>
      </Collapsible>
    ),
  ],
];

describe('triggers', () => {
  it.each(triggers)(
    '%s stays closed when the click handler prevents the default',
    async (_name, Example) => {
      const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
      render(Example({ onClick, children: 'Open' }));
      await userEvent.click(screen.getByRole('button', { name: 'Open' }));
      expect(onClick).toHaveBeenCalledOnce();
      expect(screen.queryByText('Opened')).not.toBeInTheDocument();
    },
  );

  const slotted = triggers.filter(([name]) => name !== 'Drawer');

  it.each(slotted)(
    '%s keeps the ref, class, data and handler of its child',
    async (_name, Example) => {
      const ref = React.createRef<HTMLButtonElement>();
      const onClick = vi.fn();
      render(
        Example({
          asChild: true,
          children: (
            <button ref={ref} className="mine" data-track="open" onClick={onClick}>
              Open
            </button>
          ),
        }),
      );
      const button = screen.getByRole('button', { name: 'Open' });
      expect(ref.current).toBe(button);
      expect(button).toHaveClass('mine');
      expect(button).toHaveAttribute('data-track', 'open');
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledOnce();
      expect(await screen.findByText('Opened')).toBeInTheDocument();
    },
  );
});

describe('AI triggers', () => {
  it('stay as they are when the click handler prevents the default', async () => {
    const prevent = (event: React.MouseEvent) => event.preventDefault();
    render(
      <>
        <Reasoning defaultOpen={false}>
          <Reasoning.Trigger data-testid="reasoning" onClick={prevent} />
          <Reasoning.Content>Because</Reasoning.Content>
        </Reasoning>
        <Sources>
          <Sources.Trigger data-testid="sources" onClick={prevent} />
          <Sources.Content>Links</Sources.Content>
        </Sources>
      </>,
    );
    for (const id of ['reasoning', 'sources']) {
      const trigger = screen.getByTestId(id);
      await userEvent.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    }
  });
});

describe('asChild links', () => {
  it('keeps the ref and class of a navigation link', async () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenu.Item>
          <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <NavigationMenu.Link asChild title="Billing">
              <a ref={ref} href="/billing" className="mine" data-track="billing">
                Billing
              </a>
            </NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Products' }));
    const link = screen.getByRole('link', { name: /Billing/ });
    expect(ref.current).toBe(link);
    expect(link).toHaveClass('mine');
    expect(link).toHaveAttribute('data-track', 'billing');
  });

  it('keeps the ref and class of a dock item', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <Dock floating={false} label="Site">
        <Dock.Item asChild label="Home">
          <a ref={ref} href="/" className="mine">
            Home
          </a>
        </Dock.Item>
      </Dock>,
    );
    const link = screen.getByRole('link', { name: 'Home' });
    expect(ref.current).toBe(link);
    expect(link).toHaveClass('mine');
  });
});

describe('parts', () => {
  it('pass props and ref down in a dropdown menu', async () => {
    const ref = React.createRef<HTMLDivElement>();
    const onClick = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenu.Trigger data-testid="trigger">Open</DropdownMenu.Trigger>
        <DropdownMenu.Content data-testid="content">
          <DropdownMenu.Label id="label">Account</DropdownMenu.Label>
          <DropdownMenu.Item ref={ref} data-testid="item" onClick={onClick}>
            Profile
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu>,
    );
    await userEvent.click(screen.getByTestId('trigger'));
    expect(screen.getByTestId('content')).toHaveAttribute('role', 'menu');
    expect(screen.getByText('Account')).toHaveAttribute('id', 'label');
    const item = screen.getByTestId('item');
    expect(ref.current).toBe(item);
    act(() => item.focus());
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    expect(onClick.mock.calls[0]?.[0]).toHaveProperty('type', 'click');
  });

  it('pass props down in a select', async () => {
    render(
      <Select>
        <Select.Trigger data-testid="trigger" placeholder="Pick" />
        <Select.Content data-testid="content">
          <Select.Item value="a" data-testid="item">
            A
          </Select.Item>
        </Select.Content>
      </Select>,
    );
    await userEvent.click(screen.getByTestId('trigger'));
    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(screen.getByTestId('item')).toHaveAttribute('role', 'option');
  });

  it('pass props down in an accordion and respect preventDefault', async () => {
    render(
      <Accordion data-testid="root">
        <Accordion.Item value="a">
          <Accordion.Trigger
            value="a"
            data-testid="trigger"
            onClick={(event) => event.preventDefault()}
          >
            Open
          </Accordion.Trigger>
          <Accordion.Content value="a">Opened</Accordion.Content>
        </Accordion.Item>
      </Accordion>,
    );
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'accordion');
    await userEvent.click(screen.getByTestId('trigger'));
    expect(screen.queryByText('Opened')).not.toBeInTheDocument();
  });

  it('share their own ref with yours', async () => {
    const image = React.createRef<HTMLImageElement>();
    const card = React.createRef<HTMLDivElement>();
    const tip = React.createRef<HTMLDivElement>();
    render(
      <>
        <Avatar>
          <Avatar.Image ref={image} src="/me.png" />
        </Avatar>
        <HoverCard defaultOpen>
          <HoverCard.Trigger>Card</HoverCard.Trigger>
          <HoverCard.Content ref={card}>Card body</HoverCard.Content>
        </HoverCard>
        <Tooltip defaultOpen>
          <Tooltip.Trigger>Tip</Tooltip.Trigger>
          <Tooltip.Content ref={tip}>Tip body</Tooltip.Content>
        </Tooltip>
      </>,
    );
    expect(image.current).toBeInstanceOf(HTMLImageElement);
    await waitFor(() => expect(card.current).toHaveTextContent('Card body'));
    expect(tip.current).toHaveTextContent('Tip body');
    await userEvent.click(screen.getByText('Card body'));
    expect(screen.getByText('Card body')).toBeInTheDocument();
  });
});
