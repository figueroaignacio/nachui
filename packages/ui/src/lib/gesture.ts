'use client';

import * as React from 'react';

export const GESTURE_SLOP = 8;
export const GESTURE_EDGE = 24;
export const FLING_VELOCITY = 0.4;
export const FLING_DISTANCE = 48;
export const GESTURE_RESIST = 0.15;

const VELOCITY_WINDOW = 100;

export type SwipeSign = 1 | -1;

export function isFinger(event: { pointerType: string }) {
  return event.pointerType !== 'mouse';
}

export function shouldCommit({
  offset,
  velocity,
  size,
  share,
}: {
  offset: number;
  velocity: number;
  size: number;
  share: number;
}) {
  return offset > size * share || (velocity > FLING_VELOCITY && offset > FLING_DISTANCE);
}

export function buzz() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(10);
}

function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
    return true;
  } catch {
    return false;
  }
}

interface Gesture {
  pointerId: number;
  x: number;
  y: number;
  axis: 'x' | 'y' | null;
  size: number;
  moves: [number, number][];
}

interface UseSwipeOptions {
  share?: number;
  disabled?: boolean;
  canSwipe: (sign: SwipeSign) => boolean;
  onCommit: (sign: SwipeSign, size: number) => void;
}

export function useSwipe({ share = 0.5, disabled, canSwipe, onCommit }: UseSwipeOptions) {
  const [offset, setOffset] = React.useState(0);
  const [swiping, setSwiping] = React.useState(false);
  const gesture = React.useRef<Gesture | null>(null);
  const swallowClick = React.useRef(false);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    swallowClick.current = false;
    if (disabled || !isFinger(event)) return;
    if (event.clientX < GESTURE_EDGE || event.clientX > window.innerWidth - GESTURE_EDGE) return;
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      axis: null,
      size: event.currentTarget.offsetWidth,
      moves: [[event.timeStamp, event.clientX]],
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (!current || event.pointerId !== current.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < GESTURE_SLOP) return;
      current.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (current.axis === 'y') {
        gesture.current = null;
        return;
      }
      capturePointer(event.currentTarget, event.pointerId);
      setSwiping(true);
    }
    current.moves.push([event.timeStamp, event.clientX]);
    current.moves = current.moves.filter(([time]) => event.timeStamp - time <= VELOCITY_WINDOW);
    const sign: SwipeSign = dx > 0 ? 1 : -1;
    setOffset(canSwipe(sign) ? dx : dx * GESTURE_RESIST);
  };

  const finish = (event: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
    const current = gesture.current;
    gesture.current = null;
    if (!current || current.axis !== 'x') return;
    swallowClick.current = true;
    setSwiping(false);
    const dx = event.clientX - current.x;
    const sign: SwipeSign = dx > 0 ? 1 : -1;
    const [start] = current.moves;
    const elapsed = start ? Math.max(1, event.timeStamp - start[0]) : 1;
    const velocity = start ? ((event.clientX - start[1]) * sign) / elapsed : 0;
    const commit =
      !cancelled &&
      canSwipe(sign) &&
      shouldCommit({ offset: dx * sign, velocity, size: current.size, share });
    if (!commit) {
      setOffset(0);
      return;
    }
    buzz();
    setOffset(sign * current.size);
    onCommit(sign, current.size);
  };

  const onClickCapture = (event: React.MouseEvent<HTMLElement>) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    offset,
    swiping,
    reset: () => setOffset(0),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: React.PointerEvent<HTMLElement>) => finish(event, false),
      onPointerCancel: (event: React.PointerEvent<HTMLElement>) => finish(event, true),
      onClickCapture,
    },
  };
}
