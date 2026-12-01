import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { C, EASE, H } from '../theme';
import layout from '../../public/screens/layout.json';

// Screenshots are 390 × 844 CSS px (× 3). The phone screen is drawn 400 px wide.
export const VIEW_W = layout.viewport.width;
export const VIEW_H = layout.viewport.height;
export const SCREEN_W = 400;
export const K = SCREEN_W / VIEW_W;
export const SCREEN_H = VIEW_H * K;
const BORDER = 14;
const OUTER_W = SCREEN_W + BORDER * 2;
const OUTER_H = SCREEN_H + BORDER * 2;
export const PHONE_X = (1080 - OUTER_W) / 2;
export const PHONE_Y = H - 80 - OUTER_H;

/** Where zoom targets end up on the canvas: the middle of the area under the caption card. */
const FOCUS = { x: 540, y: 840 };

/** A point on the screenshot (CSS px, relative to the visible screen) → canvas px at rest. */
const toCanvas = (x: number, y: number) => ({ x: PHONE_X + BORDER + x * K, y: PHONE_Y + BORDER + y * K });

export type Shot = { src: string; at?: number; fade?: number };
/** Camera move: from frame `at`, over `dur` frames, zoom to `s` around screen point (x, y). s = 1 returns to rest. */
export type CameraKey = { at: number; dur: number; s: number; x: number; y: number; fy?: number };
export type Tap = { at: number; x: number; y: number };

/** Camera transform at frame f. Keeps the current target moving in a straight line while the scale eases. */
export function camera(f: number, keys: CameraKey[]) {
  let S = 1;
  let ox = 0;
  let oy = 0;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.at) break;
    const until = i + 1 < keys.length ? Math.min(f, keys[i + 1].at) : f;
    const p = interpolate(until, [k.at, k.at + k.dur], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const T = toCanvas(k.x, k.y);
    const from = { x: S * T.x + ox, y: S * T.y + oy };
    const to = k.s === 1 ? T : { x: FOCUS.x, y: k.fy ?? FOCUS.y };
    const s = S + (k.s - S) * p;
    const fx = from.x + (to.x - from.x) * p;
    const fy = from.y + (to.y - from.y) * p;
    ox = fx - s * T.x;
    oy = fy - s * T.y;
    S = s;
  }
  return { S, ox, oy };
}

const TapRing: React.FC<{ f: number; tap: Tap }> = ({ f, tap }) => {
  const t = f - tap.at;
  if (t < 0 || t > 22) return null;
  const ring = interpolate(t, [0, 22], [12, 52], { easing: EASE });
  const ringOpacity = interpolate(t, [0, 4, 22], [0, 0.7, 0], { extrapolateRight: 'clamp' });
  const dot = interpolate(t, [0, 6, 14], [0, 1, 0], { extrapolateRight: 'clamp' });
  const at = (r: number): React.CSSProperties => ({
    position: 'absolute',
    left: tap.x * K - r,
    top: tap.y * K - r,
    width: r * 2,
    height: r * 2,
    borderRadius: '50%',
  });
  return (
    <>
      <div style={{ ...at(ring), border: `4px solid ${C.deepPink}`, opacity: ringOpacity }} />
      <div style={{ ...at(18), backgroundColor: C.deepPink, opacity: dot * 0.55, transform: `scale(${0.7 + dot * 0.3})` }} />
    </>
  );
};

/**
 * Phone frame with real app screenshots, a camera that pushes in on parts of the screen,
 * optional scrolling (for the full-page result shot) and tap indicators.
 */
export const Phone: React.FC<{
  f: number;
  shots: Shot[];
  cameraKeys?: CameraKey[];
  scroll?: number;
  taps?: Tap[];
  style?: React.CSSProperties;
}> = ({ f, shots, cameraKeys = [], scroll = 0, taps = [], style }) => {
  const { S, ox, oy } = camera(f, cameraKeys);
  const float = Math.sin(f / 45) * 5;

  return (
    <AbsoluteFill style={{ transform: `translate(${ox}px, ${oy + float}px) scale(${S})`, transformOrigin: '0 0', ...style }}>
      <div
        style={{
          position: 'absolute',
          left: PHONE_X,
          top: PHONE_Y,
          width: OUTER_W,
          height: OUTER_H,
          borderRadius: 66,
          backgroundColor: C.espresso,
          boxShadow: '0 50px 90px rgba(58, 42, 37, 0.28), 0 12px 30px rgba(58, 42, 37, 0.18)',
          padding: BORDER,
        }}
      >
        <div style={{ position: 'relative', width: SCREEN_W, height: SCREEN_H, borderRadius: 52, overflow: 'hidden', backgroundColor: C.cream }}>
          {shots.map((shot, i) => {
            const opacity = i === 0 ? 1 : interpolate(f, [shot.at ?? 0, (shot.at ?? 0) + (shot.fade ?? 6)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            if (opacity === 0) return null;
            return (
              <Img
                key={shot.src}
                src={staticFile(`screens/${shot.src}`)}
                style={{ position: 'absolute', left: 0, top: 0, width: SCREEN_W, transform: `translateY(${-scroll * K}px)`, opacity }}
              />
            );
          })}
          {taps.map((tap) => (
            <TapRing key={tap.at} f={f} tap={tap} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export { layout };
