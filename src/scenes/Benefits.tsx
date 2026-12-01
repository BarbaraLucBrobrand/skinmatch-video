import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, Caption } from '../components/Caption';
import { DropIcon, LeafIcon, WalletIcon } from '../components/Icons';
import { layout, Phone } from '../components/Phone';
import { C, EASE, OVER, SAFE, SCENES, SERIF } from '../theme';

const BENEFITS = [
  { Icon: DropIcon, text: 'Your skin type' },
  { Icon: WalletIcon, text: 'Your budget' },
  { Icon: LeafIcon, text: '50 products, 10 brands' },
];

const CARD_H = 200;
const CARD_GAP = 40;
const CARDS_TOP = 440;
const PHONE_IN = 74;

// 24–29 s: three benefit cards fly in, then the Home checklist with a tick on the first step.
export const Benefits: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const { fps } = useVideoConfig();
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  const phoneIn = interpolate(f, [PHONE_IN, PHONE_IN + 22], [0, 1], { easing: EASE, ...clamp });
  const { checkbox, ticked } = layout.home;

  return (
    <Backdrop>
      {BENEFITS.map(({ Icon, text }, i) => {
        const p = spring({ frame: f + 4 - i * 8, fps, config: { damping: 18, stiffness: 120, mass: 0.8 } });
        const out = interpolate(f, [66 + i * 3, 80 + i * 3], [0, 1], { easing: EASE, ...clamp });
        return (
          <div
            key={text}
            style={{
              position: 'absolute',
              left: SAFE,
              right: SAFE,
              top: CARDS_TOP + i * (CARD_H + CARD_GAP),
              height: CARD_H,
              display: 'flex',
              alignItems: 'center',
              gap: 40,
              padding: '0 48px',
              backgroundColor: C.tint,
              borderRadius: 40,
              boxShadow: '0 20px 50px rgba(58, 42, 37, 0.12)',
              opacity: Math.min(1, p * 1.5) * (1 - out),
              transform: `translateX(${(1 - p) * 700 - out * 260}px) rotate(${(1 - p) * 4}deg)`,
            }}
          >
            <div
              style={{
                width: 112,
                height: 112,
                flexShrink: 0,
                borderRadius: '50%',
                backgroundColor: C.pink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon size={64} />
            </div>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 54, lineHeight: 1.1, color: C.espresso }}>{text}</div>
          </div>
        );
      })}

      {f >= PHONE_IN ? (
        <AbsoluteFill style={{ opacity: phoneIn, transform: `translateY(${(1 - phoneIn) * 420}px)` }}>
          <Phone
            f={f}
            shots={[
              { src: '05a-home-unticked.png' },
              { src: '05-home-checklist.png', at: 104, fade: 4 },
            ]}
            taps={[{ at: 101, x: checkbox.x + checkbox.width / 2, y: checkbox.y + checkbox.height / 2 }]}
            cameraKeys={[{ at: 84, dur: 40, s: 1.75, x: ticked.x + ticked.width / 2, y: ticked.y + ticked.height / 2 }]}
          />
        </AbsoluteFill>
      ) : null}

      <Caption b={block('benefits')} frame={f} sceneFrom={SCENES.benefits} />
      <Caption b={block('track')} frame={f} sceneFrom={SCENES.benefits} />
    </Backdrop>
  );
};
