import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { block, Caption } from '../components/Caption';
import { layout, Phone } from '../components/Phone';
import { OVER, SCENES } from '../theme';

const center = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

// 6–12 s: start screen, tap Start, question 1, push in on the answers, tap "Shiny on forehead and nose".
export const Quiz: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const start = center(layout.start.button);
  const answers = center(layout.quiz.answers);
  const selected = center(layout.quiz.selected);

  return (
    <Backdrop>
      <Phone
        f={f}
        shots={[
          { src: '01-start.png' },
          { src: '02a-quiz-q1.png', at: 40, fade: 7 },
          { src: '02-quiz-q1-selected.png', at: 112, fade: 4 },
        ]}
        taps={[
          { at: 26, ...start },
          { at: 108, ...selected },
        ]}
        cameraKeys={[{ at: 52, dur: 40, s: 1.65, ...answers }]}
      />
      <Caption b={block('step1')} frame={f} sceneFrom={SCENES.quiz} />
    </Backdrop>
  );
};
