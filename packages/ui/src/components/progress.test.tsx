import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test-utils/axe';
import { Progress } from './progress';

describe('Progress', () => {
  it('renders correctly', () => {
    render(<Progress data-testid="progress" value={50} />);
    expect(screen.getByTestId('progress')).toBeInTheDocument();
  });

  it('sets aria attributes correctly with value', () => {
    render(<Progress data-testid="progress" value={50} max={100} />);
    const progress = screen.getByTestId('progress');
    expect(progress).toHaveAttribute('aria-valuenow', '50');
    expect(progress).toHaveAttribute('aria-valuemax', '100');
    expect(progress).toHaveAttribute('aria-valuemin', '0');
  });

  it('omits aria-valuenow when indeterminate (value is null/undefined)', () => {
    render(<Progress data-testid="progress" />);
    const progress = screen.getByTestId('progress');
    expect(progress).not.toHaveAttribute('aria-valuenow');
  });

  it('takes its accessible name from label', async () => {
    const { container } = render(<Progress value={40} label="Upload" />);
    expect(screen.getByRole('progressbar', { name: 'Upload' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('lets aria-label override label', () => {
    render(<Progress value={40} label="Upload" aria-label="Avatar upload" />);
    expect(screen.getByRole('progressbar', { name: 'Avatar upload' })).toBeInTheDocument();
  });

  it('fills whole ticks and marks the last one until it is done', () => {
    const { container, rerender } = render(<Progress value={50} label="Upload" />);
    const ticks = (state: string) =>
      container.querySelectorAll(`[data-slot="progress-tick"][data-state="${state}"]`).length;
    expect([ticks('filled'), ticks('current'), ticks('empty')]).toEqual([23, 1, 24]);
    rerender(<Progress value={0.2} label="Upload" />);
    expect([ticks('filled'), ticks('current')]).toEqual([0, 1]);
    rerender(<Progress value={99.9} label="Upload" />);
    expect([ticks('filled'), ticks('current'), ticks('empty')]).toEqual([46, 1, 1]);
    rerender(<Progress value={100} label="Upload" />);
    expect([ticks('filled'), ticks('current')]).toEqual([48, 0]);
    rerender(<Progress label="Upload" />);
    expect(ticks('waiting')).toBe(48);
  });

  it('keeps the plain bar', () => {
    const { container } = render(<Progress variant="plain" value={40} label="Upload" />);
    expect(container.querySelector('[data-slot="progress-tick"]')).toBeNull();
    expect(screen.getByRole('progressbar')).toHaveClass('h-1', 'overflow-hidden');
  });
});
