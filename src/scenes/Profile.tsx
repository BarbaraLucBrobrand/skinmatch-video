import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, Caption } from '../components/Caption';
import { layout, Phone } from '../components/Phone';
import { OVER, SCENES } from '../theme';

// 12–17 s: result screen, push in on the dark skin-profile card.
export const Profile: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const card = layout.result.profileCard;

  return (
    <Backdrop>
      <Phone
        f={f}
        shots={[{ src: '03-result-top.png' }]}
        cameraKeys={[{ at: 14, dur: 40, s: 1.75, x: card.x + card.width / 2, y: card.y + card.height / 2 }]}
      />
      <Caption b={block('step2')} frame={f} sceneFrom={SCENES.profile} />
    </Backdrop>
  );
};
