import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, Caption } from '../components/Caption';
import { layout, Phone, VIEW_W } from '../components/Phone';
import { EASE_IN_OUT, OVER, SCENES } from '../theme';

// 17–24 s: pan down the routine cards on the full result page, then push in on the total.
export const Routine: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const { morning, total, budgetNote, routineScroll } = layout.result;

  // Start with "Morning" near the top of the screen, end where the total sits near the bottom.
  const from = Math.max(0, morning.y - 30);
  const scroll = interpolate(f, [14, 104], [from, routineScroll], { easing: EASE_IN_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const totalY = (total.y + budgetNote.y + budgetNote.height) / 2 - routineScroll;

  return (
    <Backdrop>
      <Phone
        f={f}
        shots={[{ src: '04b-result-full.png' }]}
        scroll={scroll}
        cameraKeys={[
          { at: 4, dur: 30, s: 1.3, x: VIEW_W / 2, y: 422 },
          { at: 112, dur: 40, s: 1.9, x: VIEW_W / 2, y: totalY, fy: 960 },
        ]}
      />
      <Caption b={block('step3')} frame={f} sceneFrom={SCENES.routine} />
    </Backdrop>
  );
};
