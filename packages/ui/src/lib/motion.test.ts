// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  backdrop,
  cascade,
  collapse,
  floatingOrigin,
  floatingVariants,
  reveal,
  slideVariants,
  springs,
  still,
  surface,
  type FloatingSide,
} from './motion';

const SIDES: FloatingSide[] = ['top', 'bottom', 'left', 'right'];

describe('motion presets', () => {
  it('drives state changes with springs, never durations', () => {
    for (const preset of Object.values(springs)) {
      expect(preset).toMatchObject({ type: 'spring' });
      expect(preset).not.toHaveProperty('duration');
    }
    expect(surface.visible).toMatchObject({ transition: { type: 'spring' } });
    expect(collapse.open).toMatchObject({ transition: { height: { type: 'spring' } } });
    expect(cascade.item.visible).toMatchObject({ transition: { type: 'spring' } });
  });

  it('keeps the reduced motion fallbacks to opacity only', () => {
    for (const state of Object.values(reveal)) {
      expect(Object.keys(state).filter((key) => key !== 'transition')).toEqual(['opacity']);
    }
    for (const state of Object.values(backdrop)) {
      expect(Object.keys(state).filter((key) => key !== 'transition')).toEqual(['opacity']);
    }
    expect(still).toEqual({ duration: 0 });
  });

  it('enters floating surfaces from the side of their trigger', () => {
    expect(floatingVariants.top.hidden).toMatchObject({ y: 10 });
    expect(floatingVariants.bottom.hidden).toMatchObject({ y: -10 });
    expect(floatingVariants.left.hidden).toMatchObject({ x: 10 });
    expect(floatingVariants.right.hidden).toMatchObject({ x: -10 });

    for (const side of SIDES) {
      expect(floatingVariants[side].visible).toMatchObject({ opacity: 1, scale: 1, x: 0, y: 0 });
    }
  });

  it('grows each floating surface out of the edge that faces its trigger', () => {
    expect(floatingOrigin).toEqual({
      top: 'origin-bottom',
      bottom: 'origin-top',
      left: 'origin-right',
      right: 'origin-left',
    });
  });

  it('slides panels in from their own edge and out past it', () => {
    expect(slideVariants.top.hidden).toEqual({ y: '-100%' });
    expect(slideVariants.bottom.hidden).toEqual({ y: '100%' });
    expect(slideVariants.left.hidden).toEqual({ x: '-100%' });
    expect(slideVariants.right.hidden).toEqual({ x: '100%' });

    for (const side of SIDES) {
      expect(slideVariants[side].visible).toMatchObject({ x: 0, y: 0 });
      expect(slideVariants[side].exit).toMatchObject(
        side === 'top' || side === 'bottom'
          ? { y: side === 'top' ? '-110%' : '110%' }
          : { x: side === 'left' ? '-110%' : '110%' },
      );
    }
  });

  it('animates only transform, opacity and filter, with height for collapsibles', () => {
    const allowed = new Set(['opacity', 'scale', 'x', 'y', 'filter', 'transition']);
    const presets = [
      reveal,
      backdrop,
      surface,
      ...Object.values(floatingVariants),
      ...Object.values(slideVariants),
      cascade.item,
    ];

    for (const preset of presets) {
      for (const state of Object.values(preset)) {
        for (const key of Object.keys(state)) expect(allowed).toContain(key);
      }
    }
    for (const state of Object.values(collapse)) {
      expect(Object.keys(state).sort()).toEqual(['height', 'opacity', 'transition']);
    }
  });
});

function simulateSnappy() {
  const { stiffness, damping, mass } = springs.snappy as {
    stiffness: number;
    damping: number;
    mass: number;
  };
  const dt = 1 / 6000;
  const samples: number[] = [];
  let position = 0;
  let velocity = 0;
  let settledAt = 0;
  for (let step = 0; step < 6000; step += 1) {
    const acceleration = (-stiffness * (position - 1) - damping * velocity) / mass;
    velocity += acceleration * dt;
    position += velocity * dt;
    samples.push(position);
    if (Math.abs(position - 1) > 0.001 || Math.abs(velocity) > 0.05) settledAt = (step + 1) * dt;
  }
  const at = (seconds: number) =>
    samples[Math.min(Math.round(seconds / dt), samples.length - 1)] ?? 1;
  return { at, settledAt };
}

describe('the CSS snappy easing', () => {
  const css = readFileSync(fileURLToPath(new URL('../css/globals.css', import.meta.url)), 'utf8');
  const match = /--ease-snappy:\s*linear\(([^)]*)\)/.exec(css);
  const { at, settledAt } = simulateSnappy();
  const duration = 0.36;

  it('settles in the duration DESIGN.md pairs it with', () => {
    expect(Math.abs(settledAt - duration)).toBeLessThan(0.01);
  });

  it('follows springs.snappy at every stop', () => {
    expect(match).not.toBeNull();
    const stops = (match?.[1] ?? '').split(',').map((stop) => stop.trim().split(/\s+/));
    expect(stops.length).toBeGreaterThan(10);
    stops.forEach((stop, index) => {
      const value = Number(stop[0]);
      const percent =
        stop[1] !== undefined
          ? Number(stop[1].replace('%', ''))
          : (index / (stops.length - 1)) * 100;
      expect(Math.abs(value - at((percent / 100) * duration))).toBeLessThan(0.02);
    });
  });
});
