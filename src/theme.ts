import { Easing } from 'remotion';
import { loadFont as loadFraunces } from '@remotion/google-fonts/Fraunces';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

export const C = {
  cream: '#F7F1E8',
  pink: '#F4C2C2',
  deepPink: '#D9849A',
  tint: '#FCE8EC',
  espresso: '#3A2A25',
};

const subsets = ['latin', 'latin-ext'] as ('latin' | 'latin-ext')[];
export const SERIF = loadFraunces('normal', { weights: ['500', '600'], subsets }).fontFamily;
export const SANS = loadInter('normal', { weights: ['400', '500', '600', '700'], subsets }).fontFamily;

export const W = 1080;
export const H = 1350;
export const FPS = 30;
export const SAFE = 80;

/** Frames each transition overlaps the scene before it. */
export const OVER = 9;

/** Nominal start of each scene (frames). Each scene's Sequence starts OVER frames earlier. */
export const SCENES = {
  hook: 0,
  logo: 90,
  quiz: 180,
  profile: 360,
  routine: 510,
  benefits: 720,
  chat: 870,
  card: 1035,
  cta: 1200,
} as const;
export const TOTAL = 1335;

/** Smooth "expo out" used for zooms, pans and text. */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
/** Ease in-out for long pans. */
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
