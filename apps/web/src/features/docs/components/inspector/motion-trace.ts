export type TraceChannel = 'scale' | 'x' | 'y' | 'opacity';

export interface MotionTrace {
  duration: number;
  channels: { key: TraceChannel; from: string; peak: string | null; to: string; points: string }[];
}

type Sample = Record<TraceChannel, number> & { t: number };

const EPSILON: Record<TraceChannel, number> = { scale: 0.002, x: 0.5, y: 0.5, opacity: 0.01 };
const CHANNELS = Object.keys(EPSILON) as TraceChannel[];
const QUIET_BEFORE_NEW = 600;
const TAIL = 250;
const MAX_SAMPLES = 900;
const MIN_SAMPLES = 5;

export const TRACE_WIDTH = 288;
export const TRACE_HEIGHT = 96;
const PAD = 8;

function format(key: TraceChannel, value: number) {
  if (key === 'scale' || key === 'opacity') return value.toFixed(2);
  return `${Math.round(value)}px`;
}

function read(
  element: HTMLElement,
  origin: DOMRect,
  zoom: number,
  root: HTMLElement,
  t: number,
): Sample {
  const rect = element.getBoundingClientRect();
  let opacity = 1;
  for (let node: HTMLElement | null = element; node && node !== root; node = node.parentElement) {
    opacity *= Number(getComputedStyle(node).opacity) || 0;
  }
  return {
    t,
    scale: element.offsetWidth > 0 ? rect.width / zoom / element.offsetWidth : 1,
    x: (rect.left + rect.width / 2 - origin.left) / zoom,
    y: (rect.top + rect.height / 2 - origin.top) / zoom,
    opacity,
  };
}

function build(samples: Sample[], end: number): MotionTrace | null {
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (!first || !last || samples.length < MIN_SAMPLES) return null;
  const span = Math.max(1, last.t - first.t);
  const channels = CHANNELS.flatMap((key) => {
    const values = samples.map((sample) => sample[key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    if (max - min <= EPSILON[key]) return [];
    const points = samples
      .map((sample) => {
        const x = ((sample.t - first.t) / span) * TRACE_WIDTH;
        const y =
          TRACE_HEIGHT - PAD - ((sample[key] - min) / (max - min)) * (TRACE_HEIGHT - PAD * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const extreme = values.reduce((best, value) =>
      Math.abs(value - first[key]) > Math.abs(best - first[key]) ? value : best,
    );
    const peak =
      Math.abs(extreme - last[key]) > EPSILON[key] && Math.abs(extreme - first[key]) > EPSILON[key]
        ? format(key, extreme)
        : null;
    return [{ key, from: format(key, first[key]), peak, to: format(key, last[key]), points }];
  });
  return channels.length ? { duration: end - first.t, channels } : null;
}

/**
 * Remembers how the inspected element last moved: its scale, position and
 * opacity as it is drawn, so it catches a spring on any ancestor too. A move
 * after a quiet moment starts a new recording; the last one stays on screen.
 */
export function createMotionTrace() {
  let target: HTMLElement | null = null;
  let samples: Sample[] = [];
  let previous: Sample | null = null;
  let lastChange = Number.NEGATIVE_INFINITY;

  return (
    element: HTMLElement | null,
    origin: DOMRect,
    zoom: number,
    root: HTMLElement,
    now: number,
  ) => {
    if (!element) return null;
    const current = read(element, origin, zoom, root, now);
    if (element !== target || !previous) {
      target = element;
      samples = [];
      previous = current;
      lastChange = Number.NEGATIVE_INFINITY;
      return null;
    }
    const before = previous;
    const moved = CHANNELS.some((key) => Math.abs(current[key] - before[key]) > EPSILON[key]);
    if (moved) {
      if (now - lastChange > QUIET_BEFORE_NEW) samples = [{ ...before, t: now - 16 }];
      samples.push(current);
      lastChange = now;
      previous = current;
    } else if (now - lastChange < TAIL && samples.length > 0) {
      samples.push(current);
    }
    if (samples.length > MAX_SAMPLES) samples = samples.slice(-MAX_SAMPLES);
    return build(samples, lastChange);
  };
}
