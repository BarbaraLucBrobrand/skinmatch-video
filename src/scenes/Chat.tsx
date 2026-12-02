import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, Caption } from '../components/Caption';
import { layout, Phone } from '../components/Phone';
import { OVER, SCENES } from '../theme';

const center = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

// 29–34.5 s: Ask SkinMatch with its suggested questions, a tap on "How do I use my serum?", then push in on the answer.
export const Chat: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const chip = center(layout.chat.chip);
  const answer = center(layout.chat.answer);

  return (
    <Backdrop>
      <Phone
        f={f}
        shots={[
          { src: '06a-chat.png' },
          { src: '06-chat-answer.png', at: 64, fade: 6 },
        ]}
        taps={[{ at: 58, ...chip }]}
        cameraKeys={[
          { at: 8, dur: 36, s: 1.45, x: 195, y: chip.y + 20 },
          { at: 72, dur: 40, s: 1.55, ...answer },
        ]}
      />
      <Caption b={block('chat')} frame={f} sceneFrom={SCENES.chat} />
    </Backdrop>
  );
};
