import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Message } from './message';

describe('Message', () => {
  it('renders its parts', () => {
    render(
      <Message>
        <Message.Avatar data-testid="avatar">A</Message.Avatar>
        <Message.Content>
          <Message.Header>Ana</Message.Header>
          <div>Message body</div>
          <Message.Footer>10:24</Message.Footer>
        </Message.Content>
      </Message>,
    );
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Message body')).toBeInTheDocument();
    expect(screen.getByText('10:24')).toBeInTheDocument();
  });

  it('aligns to the start by default', () => {
    render(<Message data-testid="message">Hi</Message>);
    const message = screen.getByTestId('message');
    expect(message).toHaveAttribute('data-align', 'start');
    expect(message).not.toHaveClass('flex-row-reverse');
  });

  it('reverses layout when aligned to the end', () => {
    render(
      <Message variant="plain" align="end" data-testid="message">
        Hi
      </Message>,
    );
    const message = screen.getByTestId('message');
    expect(message).toHaveAttribute('data-align', 'end');
    expect(message).toHaveClass('flex-row-reverse');
  });

  it('renders a group wrapper', () => {
    render(
      <Message.Group data-testid="group">
        <Message>One</Message>
        <Message>Two</Message>
      </Message.Group>,
    );
    expect(screen.getByTestId('group')).toHaveClass('flex-col');
  });

  it('sets the avatar into the bubble by default, and keeps plain as a row', () => {
    const { rerender } = render(<Message data-testid="message">Hi</Message>);
    expect(screen.getByTestId('message')).toHaveAttribute('data-variant', 'inset');
    expect(screen.getByTestId('message')).toHaveClass('grid');
    rerender(
      <Message variant="plain" data-testid="message">
        Hi
      </Message>,
    );
    expect(screen.getByTestId('message')).toHaveClass('flex', 'items-end');
  });

  it('keeps the footer out of the body, wherever the rest goes', () => {
    render(
      <Message>
        <Message.Content data-testid="content">
          <Message.Header>Ana</Message.Header>
          <p>One</p>
          <p>Two</p>
          <Message.Footer>10:24</Message.Footer>
        </Message.Content>
      </Message>,
    );
    const [body, footer] = Array.from(screen.getByTestId('content').children);
    expect(body).toHaveTextContent('AnaOneTwo');
    expect(footer).toHaveTextContent('10:24');
  });
});
