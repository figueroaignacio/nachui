import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  readScrollEdges,
  scrollFadeStyle,
  scrollShadowClassName,
  useScrollEdges,
} from './scroll-hint';

function box({ client, total, offset }: { client: number; total: number; offset: number }) {
  const element = document.createElement('div');
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: client },
    scrollWidth: { configurable: true, value: total },
    scrollLeft: { configurable: true, writable: true, value: offset },
    clientHeight: { configurable: true, value: client },
    scrollHeight: { configurable: true, value: total },
    scrollTop: { configurable: true, writable: true, value: offset },
  });
  return element;
}

describe('readScrollEdges', () => {
  it('shows nothing when the content fits', () => {
    expect(readScrollEdges(box({ client: 300, total: 300, offset: 0 }), 'x')).toEqual({
      start: false,
      end: false,
    });
  });

  it('marks only the end at the start of the content', () => {
    expect(readScrollEdges(box({ client: 300, total: 900, offset: 0 }), 'x')).toEqual({
      start: false,
      end: true,
    });
  });

  it('marks both edges in the middle and only the start at the end', () => {
    expect(readScrollEdges(box({ client: 300, total: 900, offset: 200 }), 'y')).toEqual({
      start: true,
      end: true,
    });
    expect(readScrollEdges(box({ client: 300, total: 900, offset: 600 }), 'y')).toEqual({
      start: true,
      end: false,
    });
  });

  it('reads right to left offsets, which are negative', () => {
    expect(readScrollEdges(box({ client: 300, total: 900, offset: -600 }), 'x')).toEqual({
      start: true,
      end: false,
    });
  });
});

describe('scrollFadeStyle', () => {
  it('sizes only the bands that have more content', () => {
    const style = scrollFadeStyle('x', { start: false, end: true }) as Record<string, string>;
    expect(style['--scroll-fade-start']).toBe('0px');
    expect(style['--scroll-fade-end']).toBe('2.5rem');
    expect(style.mask).toContain('to right');
  });

  it('flips the gradient in right to left content and runs down for a column', () => {
    expect(scrollFadeStyle('x', { start: true, end: true }, 'rtl').mask).toContain('to left');
    expect(scrollFadeStyle('y', { start: true, end: true }).mask).toContain('to bottom');
  });
});

describe('scrollShadowClassName', () => {
  it('shows the shadow only where there is more content', () => {
    expect(scrollShadowClassName('top', true)).toContain('opacity-100');
    expect(scrollShadowClassName('bottom', false)).toContain('opacity-0');
  });
});

function Probe() {
  const { track, edges } = useScrollEdges<HTMLDivElement>('y');
  return (
    <div
      data-testid="scroller"
      data-start={edges.start}
      data-end={edges.end}
      ref={(node) => {
        if (node) {
          Object.defineProperties(node, {
            clientHeight: { configurable: true, value: 100 },
            scrollHeight: { configurable: true, value: 400 },
            scrollTop: { configurable: true, writable: true, value: 0 },
          });
        }
        track(node);
      }}
    />
  );
}

describe('useScrollEdges', () => {
  it('follows the scroll position', async () => {
    render(<Probe />);
    const scroller = screen.getByTestId('scroller');
    expect(scroller).toHaveAttribute('data-end', 'true');
    expect(scroller).toHaveAttribute('data-start', 'false');

    await act(async () => {
      scroller.scrollTop = 300;
      scroller.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(scroller).toHaveAttribute('data-start', 'true');
    expect(scroller).toHaveAttribute('data-end', 'false');
  });
});
