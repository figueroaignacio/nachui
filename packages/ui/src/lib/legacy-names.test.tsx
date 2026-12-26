import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChainOfThought } from '../ai/chain-of-thought';
import { Confirmation } from '../ai/confirmation';
import { Plan } from '../ai/plan';
import { Task } from '../ai/task';
import { Terminal } from '../ai/terminal';
import { Attachment } from '../components/attachment';
import { Banner } from '../components/banner';
import { Callout } from '../components/callout';

describe('names from before the shared vocabulary', () => {
  it('keeps danger on Callout and Banner', () => {
    render(
      <>
        <Callout variant="danger" data-testid="callout">
          Gone
        </Callout>
        <Banner variant="danger" data-testid="banner">
          Down
        </Banner>
      </>,
    );
    expect(screen.getByTestId('callout')).toHaveAttribute('data-variant', 'danger');
    expect(
      screen.getByTestId('callout').querySelector('[data-slot="callout-ribbon"] > :last-child'),
    ).toHaveClass('bg-destructive');
    expect(screen.getByTestId('banner')).toHaveClass('bg-destructive');
  });

  it('reads active as running, with its old label', () => {
    render(
      <>
        <Plan>
          <Plan.Header title="Plan" />
          <Plan.Content>
            <Plan.Step status="active" statusLabels={{ active: 'En curso' }}>
              Test
            </Plan.Step>
          </Plan.Content>
        </Plan>
        <Task>
          <Task.Trigger title="Build" status="active" />
        </Task>
        <ChainOfThought defaultOpen>
          <ChainOfThought.Content>
            <ChainOfThought.Step data-testid="thought" label="Search" status="active" />
          </ChainOfThought.Content>
        </ChainOfThought>
      </>,
    );
    expect(screen.getByText(', En curso')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Build, Running' })).toBeInTheDocument();
    expect(screen.getByTestId('thought')).toHaveAttribute('data-status', 'running');
  });

  it('reads done as complete on Attachment', () => {
    render(<Attachment status="done" data-testid="attachment" />);
    expect(screen.getByTestId('attachment')).toHaveAttribute('data-status', 'complete');
  });

  it('keeps state and onStateChange on Confirmation', () => {
    const onStateChange = vi.fn();
    render(
      <Confirmation defaultState="pending" onStateChange={onStateChange}>
        <Confirmation.Title>Send?</Confirmation.Title>
        <Confirmation.Actions>
          <Confirmation.Approve />
        </Confirmation.Actions>
      </Confirmation>,
    );
    screen.getByRole('button', { name: 'Approve' }).click();
    expect(onStateChange).toHaveBeenCalledWith('approved');
  });
});

describe('error status', () => {
  it('shows a failed terminal without an exit code', () => {
    render(
      <Terminal command="pnpm test" status="error">
        <Terminal.Header />
      </Terminal>,
    );
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('shows a failed thought', () => {
    render(
      <ChainOfThought defaultOpen>
        <ChainOfThought.Content>
          <ChainOfThought.Step label="Search" status="error" />
        </ChainOfThought.Content>
      </ChainOfThought>,
    );
    expect(screen.getByText(', Failed')).toBeInTheDocument();
  });
});
