import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C } from '../theme';

type Circle = { x: number; y: number; r: number; color: string; opacity: number; speed: number; phase: number };

const LIGHT: Circle[] = [
  { x: 880, y: 300, r: 340, color: C.pink, opacity: 0.55, speed: 1, phase: 0 },
  { x: 140, y: 1050, r: 400, color: C.tint, opacity: 1, speed: 0.8, phase: 2 },
  { x: 180, y: 380, r: 170, color: C.pink, opacity: 0.35, speed: 1.3, phase: 4 },
  { x: 960, y: 1180, r: 220, color: C.pink, opacity: 0.4, speed: 1.1, phase: 1 },
];

const DARK: Circle[] = [
  { x: 900, y: 260, r: 360, color: C.deepPink, opacity: 0.16, speed: 1, phase: 0 },
  { x: 120, y: 1100, r: 420, color: C.deepPink, opacity: 0.12, speed: 0.8, phase: 2 },
  { x: 160, y: 300, r: 150, color: C.pink, opacity: 0.1, speed: 1.3, phase: 4 },
];

/** Solid background with large soft circles drifting slowly, so no frame looks frozen. */
export const Backdrop: React.FC<{ dark?: boolean; children?: React.ReactNode }> = ({ dark, children }) => {
  const frame = useCurrentFrame();
  const circles = dark ? DARK : LIGHT;
  return (
    <AbsoluteFill style={{ backgroundColor: dark ? C.espresso : C.cream, overflow: 'hidden' }}>
      {circles.map((c, i) => {
        const t = (frame / 30) * 0.35 * c.speed + c.phase;
        const dx = Math.sin(t) * 40;
        const dy = Math.cos(t * 0.8) * 30;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: c.x - c.r,
              top: c.y - c.r,
              width: c.r * 2,
              height: c.r * 2,
              borderRadius: '50%',
              backgroundColor: c.color,
              opacity: c.opacity,
              filter: 'blur(6px)',
              transform: `translate(${dx}px, ${dy}px)`,
            }}
          />
        );
      })}
      {children}
    </AbsoluteFill>
  );
};
