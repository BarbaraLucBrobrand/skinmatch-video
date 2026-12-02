import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, Caption } from '../components/Caption';
import { DownloadIcon, ShareIcon } from '../components/Icons';
import { C, EASE, OVER, SANS, SCENES } from '../theme';

// The real card from the app (1080 × 1920), shown story-size in the middle of the frame.
const CARD_H = 780;
const CARD_W = (CARD_H * 1080) / 1920;
const CARD_TOP = 330;
const PILLS_TOP = 1150;
const SEND_TAP = 100;

const Sparkle: React.FC<{ x: number; y: number; s: number; p: number }> = ({ x, y, s, p }) => (
  <svg
    width={s}
    height={s}
    viewBox="-1 -1 2 2"
    style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: p, transform: `scale(${0.4 + p * 0.6}) rotate(${p * 45}deg)` }}
  >
    <path d="M0 -1 Q0 0 1 0 Q0 0 0 1 Q0 0 -1 0 Q0 0 0 -1Z" fill={C.deepPink} />
  </svg>
);

// 34.5–40 s: the SkinMatch card flies in, then "Save image" and "Send to friends" – with a tap on Send.
export const ShareCard: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const { fps } = useVideoConfig();
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  const cardIn = spring({ frame: f - 6, fps, config: { damping: 16, stiffness: 110, mass: 0.9 } });
  const float = Math.sin(f / 40) * 6;
  const pill = (i: number) => interpolate(f, [44 + i * 6, 60 + i * 6], [0, 1], { easing: EASE, ...clamp });
  const press = interpolate(f, [SEND_TAP - 2, SEND_TAP + 2, SEND_TAP + 10], [1, 0.94, 1], clamp);
  const ring = interpolate(f, [SEND_TAP, SEND_TAP + 24], [0, 1], { easing: EASE, ...clamp });
  const sparkle = (at: number) => interpolate(f, [at, at + 16], [0, 1], { easing: EASE, ...clamp });

  const pillStyle = (primary: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '0 40px',
    height: 92,
    borderRadius: 999,
    backgroundColor: primary ? C.pink : C.cream,
    border: primary ? 'none' : `2px solid rgba(58, 42, 37, 0.18)`,
    fontFamily: SANS,
    fontWeight: 600,
    fontSize: 36,
    color: C.espresso,
    boxShadow: '0 16px 40px rgba(58, 42, 37, 0.14)',
  });

  return (
    <Backdrop>
      <div
        style={{
          position: 'absolute',
          left: (1080 - CARD_W) / 2,
          top: CARD_TOP + float,
          width: CARD_W,
          height: CARD_H,
          opacity: Math.min(1, cardIn * 1.4),
          transform: `translateY(${(1 - cardIn) * 500}px) rotate(${(1 - cardIn) * 10 - 3}deg)`,
        }}
      >
        <Img
          src={staticFile('screens/07-card.png')}
          style={{ width: CARD_W, height: CARD_H, borderRadius: 36, boxShadow: '0 50px 90px rgba(58, 42, 37, 0.3), 0 12px 30px rgba(58, 42, 37, 0.18)' }}
        />
      </div>

      <Sparkle x={250} y={420} s={70} p={sparkle(30)} />
      <Sparkle x={850} y={560} s={50} p={sparkle(38)} />
      <Sparkle x={230} y={980} s={44} p={sparkle(46)} />

      <div style={{ position: 'absolute', top: PILLS_TOP, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24 }}>
        <div style={{ ...pillStyle(false), opacity: pill(0), transform: `translateY(${(1 - pill(0)) * 30}px)` }}>
          <DownloadIcon size={40} />
          Save image
        </div>
        <div style={{ position: 'relative', opacity: pill(1), transform: `translateY(${(1 - pill(1)) * 30}px) scale(${press})` }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 999,
              border: `4px solid ${C.deepPink}`,
              opacity: (1 - ring) * (ring > 0 ? 0.8 : 0),
              transform: `scale(${1 + ring * 0.18}, ${1 + ring * 0.5})`,
            }}
          />
          <div style={pillStyle(true)}>
            <ShareIcon size={40} />
            Send to friends
          </div>
        </div>
      </div>

      <Caption b={block('card')} frame={f} sceneFrom={SCENES.card} />
    </Backdrop>
  );
};
