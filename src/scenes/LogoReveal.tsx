import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, CaptionText } from '../components/Caption';
import { Mark, Wordmark } from '../components/Logo';
import { EASE, OVER, SAFE, SCENES } from '../theme';

// 3–6 s: the two circles slide together into the logo, "SkinMatch" types in, tagline below.
export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  const spread = interpolate(f, [-4, 22], [1, 0], { easing: EASE, ...clamp });
  const markIn = interpolate(f, [-6, 8], [0, 1], { easing: EASE, ...clamp });
  const bump = interpolate(f, [16, 22, 34], [1, 1.05, 1], { easing: EASE, ...clamp });
  const chars = interpolate(f, [22, 44], [0, 9], clamp);
  const caret = f < 22 ? 0 : f < 44 ? (Math.floor(f / 4) % 2 === 0 ? 1 : 0.35) : interpolate(f, [44, 54], [1, 0], clamp);

  const b = block('tagline');
  return (
    <Backdrop>
      <AbsoluteFill style={{ padding: SAFE, justifyContent: 'center', alignItems: 'center', gap: 0 }}>
        <div style={{ opacity: markIn, transform: `scale(${(0.9 + markIn * 0.1) * bump})` }}>
          <Mark size={300} spread={spread} />
        </div>
        <div style={{ marginTop: 40 }}>
          <Wordmark fontSize={132} chars={chars} caret={caret} />
        </div>
        <div style={{ marginTop: 56, minHeight: 64 }}>
          <CaptionText b={b} t={f - (b.from - SCENES.logo)} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
