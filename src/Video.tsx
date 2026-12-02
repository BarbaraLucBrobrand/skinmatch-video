import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { Enter, SceneShell } from './components/SceneShell';
import { Hook } from './scenes/Hook';
import { LogoReveal } from './scenes/LogoReveal';
import { Quiz } from './scenes/Quiz';
import { Profile } from './scenes/Profile';
import { Routine } from './scenes/Routine';
import { Benefits } from './scenes/Benefits';
import { Chat } from './scenes/Chat';
import { ShareCard } from './scenes/ShareCard';
import { CallToAction } from './scenes/CallToAction';
import { C, OVER, SCENES, TOTAL } from './theme';

const ORDER: { key: keyof typeof SCENES; Scene: React.FC; enter: Enter; exitWhip?: boolean }[] = [
  { key: 'hook', Scene: Hook, enter: 'none' },
  { key: 'logo', Scene: LogoReveal, enter: 'fade' },
  { key: 'quiz', Scene: Quiz, enter: 'fade', exitWhip: true },
  { key: 'profile', Scene: Profile, enter: 'whip', exitWhip: true },
  { key: 'routine', Scene: Routine, enter: 'whip' },
  { key: 'benefits', Scene: Benefits, enter: 'fade' },
  { key: 'chat', Scene: Chat, enter: 'fade' },
  { key: 'card', Scene: ShareCard, enter: 'fade' },
  { key: 'cta', Scene: CallToAction, enter: 'fade' },
];

export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.cream }}>
    {ORDER.map(({ key, Scene, enter, exitWhip }, i) => {
      // Every scene after the first starts OVER frames early, so it can cover the one before it.
      const from = i === 0 ? 0 : SCENES[key] - OVER;
      const next = ORDER[i + 1];
      const duration = (next ? SCENES[next.key] : TOTAL) - from;
      return (
        <Sequence key={key} name={key} from={from} durationInFrames={duration}>
          <SceneShell enter={enter} duration={duration} exitWhip={exitWhip}>
            <Scene />
          </SceneShell>
        </Sequence>
      );
    })}
    {/* Music + voiceover, mixed by scripts/make-audio.py. */}
    <Audio src={staticFile('audio/soundtrack.wav')} />
  </AbsoluteFill>
);
