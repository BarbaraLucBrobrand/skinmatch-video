import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, CaptionText } from '../components/Caption';
import { SAFE, SCENES } from '../theme';

// 0–3 s: espresso background, large headline pops in line by line.
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const b = block('hook');
  return (
    <Backdrop dark>
      <AbsoluteFill style={{ padding: SAFE, justifyContent: 'center', alignItems: 'center' }}>
        <div>
          <CaptionText b={b} t={f - (b.from - SCENES.hook)} />
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
