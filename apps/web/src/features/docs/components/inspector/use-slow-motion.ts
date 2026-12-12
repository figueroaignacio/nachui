'use client';

import { cancelFrame, frame, frameData, MotionGlobalConfig } from 'motion/react';
import { useEffect } from 'react';

/**
 * Plays every animation on the page at `speed`: CSS transitions and
 * keyframes, the Web Animations Motion hands to the browser, and the springs
 * Motion runs itself, by moving its clock slower than the real one. Animations
 * inside `exclude` keep their pace, so the inspector itself does not crawl.
 */
export function useSlowMotion(speed: number, exclude: HTMLElement | null) {
  useEffect(() => {
    if (speed === 1) return;
    let virtual = performance.now();
    let last = virtual;
    frameData.timestamp = virtual;
    MotionGlobalConfig.useManualTiming = true;

    const tick = () => {
      const now = performance.now();
      const elapsed = Math.min(now - last, 40);
      last = now;
      virtual += elapsed * speed;
      frameData.delta = elapsed * speed;
      frameData.timestamp = virtual;
      for (const animation of document.getAnimations()) {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        if (exclude && target instanceof Node && exclude.contains(target)) continue;
        if (animation.playbackRate !== speed) animation.playbackRate = speed;
      }
    };

    frame.setup(tick, true);
    return () => {
      cancelFrame(tick);
      MotionGlobalConfig.useManualTiming = false;
      for (const animation of document.getAnimations()) {
        if (animation.playbackRate === speed) animation.playbackRate = 1;
      }
    };
  }, [speed, exclude]);
}
