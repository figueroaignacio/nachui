import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './card';

describe('Card', () => {
  it('renders all structural components', () => {
    render(
      <Card>
        <Card.Header>
          <Card.Title>Title</Card.Title>
          <Card.Description>Description</Card.Description>
        </Card.Header>
        <Card.Content>Content</Card.Content>
        <Card.Footer>Footer</Card.Footer>
      </Card>,
    );

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('renders correctly with outline variant', () => {
    render(
      <Card variant="outline" data-testid="card-root">
        Content
      </Card>,
    );
    const card = screen.getByTestId('card-root');
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass('bg-card', 'shadow-sm');
  });

  it('puts the secondary variant on a gray fill', () => {
    render(
      <Card variant="secondary" data-testid="card-root">
        Content
      </Card>,
    );
    expect(screen.getByTestId('card-root')).toHaveClass('bg-secondary', 'shadow-xs');
  });

  it('renders correctly with ghost variant', () => {
    render(
      <Card variant="ghost" data-testid="card-root">
        Content
      </Card>,
    );
    const card = screen.getByTestId('card-root');
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass('bg-transparent');
  });

  it('is a ticket by default, and never when ghost or plain', () => {
    const { rerender } = render(<Card data-testid="card">Body</Card>);
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('data-shape', 'ticket');
    rerender(
      <Card variant="ghost" data-testid="card">
        Body
      </Card>,
    );
    expect(card).toHaveAttribute('data-shape', 'plain');
    rerender(
      <Card shape="plain" data-testid="card">
        Body
      </Card>,
    );
    expect(card).toHaveAttribute('data-shape', 'plain');
  });
});
