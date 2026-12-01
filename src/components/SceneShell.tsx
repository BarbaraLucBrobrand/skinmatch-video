import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { EASE, OVER, W } from '../theme';

export type Enter = 'none' | 'fade' | 'whip';

/**
 * Wraps a scene. The scene's Sequence starts OVER frames before its nominal start, so the
 * incoming scene covers the previous one: a crossfade with a slight scale (0.96 → 1), or a
 * whip slide in from the right. With `exitWhip`, the scene drifts left while the next one whips in.
 */
export const SceneShell: React.FC<{ enter: Enter; duration: number; exitWhip?: boolean; children: React.ReactNode }> = ({
  enter,
  duration,
  exitWhip,
  children,
}) => {
  const frame = useCurrentFrame();
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const p = interpolate(frame, [0, OVER], [0, 1], { easing: EASE, ...clamp });

  let opacity = 1;
  let transform = '';
  if (enter === 'fade') {
    opacity = interpolate(frame, [0, OVER], [0, 1], clamp);
    transform = `scale(${0.96 + 0.04 * p})`;
  } else if (enter === 'whip') {
    transform = `translateX(${(1 - p) * W}px)`;
  }
  if (exitWhip) {
    const q = interpolate(frame, [duration - OVER, duration], [0, 1], { easing: EASE, ...clamp });
    transform += ` translateX(${-q * 360}px)`;
  }

  return <AbsoluteFill style={{ opacity, transform }}>{children}</AbsoluteFill>;
};
