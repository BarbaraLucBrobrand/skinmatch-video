import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { C, EASE, SAFE, SANS, SERIF } from '../theme';
import captions from '../captions.json';

export type Line = { text: string; style: keyof typeof STYLES; highlight?: string; delay?: number };
export type Block = {
  id: string;
  from: number;
  to: number;
  lines: Line[];
  card?: boolean;
  anim?: 'word' | 'line';
  fadeOut?: boolean;
  srt?: string;
};

export const block = (id: string) => {
  const b = (captions.blocks as Block[]).find((x) => x.id === id);
  if (!b) throw new Error(`No caption block "${id}"`);
  return b;
};

const STYLES = {
  hook: { fontFamily: SERIF, fontWeight: 600, fontSize: 104, lineHeight: 1.08, color: C.cream, letterSpacing: '-0.01em' },
  hookSub: { fontFamily: SERIF, fontWeight: 500, fontSize: 76, lineHeight: 1.2, color: C.pink, marginTop: 36 },
  tagline: { fontFamily: SERIF, fontWeight: 500, fontSize: 52, lineHeight: 1.2, color: C.espresso },
  title: { fontFamily: SERIF, fontWeight: 600, fontSize: 64, lineHeight: 1.1, color: C.espresso },
  head: { fontFamily: SERIF, fontWeight: 600, fontSize: 54, lineHeight: 1.14, color: C.espresso, letterSpacing: '-0.005em' },
  sub: { fontFamily: SANS, fontWeight: 500, fontSize: 38, lineHeight: 1.3, color: C.espresso, marginTop: 14 },
} satisfies Record<string, React.CSSProperties>;

const WORD_STAGGER = 3;
const LINE_GAP = 5;

/** Splits a line into words and marks the words of the highlighted phrase. */
function tokens(line: Line) {
  const words = line.text.split(' ');
  const hl = line.highlight?.split(' ') ?? [];
  let start = -1;
  if (hl.length) {
    start = words.findIndex((_, i) => hl.every((h, j) => words[i + j]?.replace(/[.,!?]$/, '') === h));
  }
  return words.map((w, i) => ({ w, marked: start >= 0 && i >= start && i < start + hl.length }));
}

/**
 * Caption block: words (or whole lines) slide up 20 px and fade in, staggered.
 * `t` is the frame relative to the block's start.
 */
export const CaptionText: React.FC<{ b: Block; t: number; align?: 'center' | 'left' }> = ({ b, t, align = 'center' }) => {
  const { fps } = useVideoConfig();
  let cursor = 0;

  const lines = b.lines.map((line, li) => {
    const lineStart = line.delay ?? cursor;
    const toks = tokens(line);
    cursor = lineStart + (b.anim === 'line' ? 9 : toks.length * WORD_STAGGER) + LINE_GAP;

    const appear = (i: number) => {
      const at = lineStart + (b.anim === 'line' ? 0 : i * WORD_STAGGER);
      return interpolate(t, [at, at + 14], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    };

    const style = STYLES[line.style];
    const lineIn = b.anim === 'line' ? spring({ frame: t - lineStart, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } }) : 1;
    const word = (tok: { w: string }, i: number) => {
      const p = appear(i);
      return (
        <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
          {tok.w}
        </span>
      );
    };

    // Group the highlighted words so one marker sits behind the whole phrase.
    const parts: React.ReactNode[] = [];
    let i = 0;
    while (i < toks.length) {
      if (toks[i].marked) {
        const first = i;
        const group: React.ReactNode[] = [];
        while (i < toks.length && toks[i].marked) {
          if (group.length) group.push(' ');
          group.push(word(toks[i], i));
          i += 1;
        }
        const markAt = lineStart + (b.anim === 'line' ? 6 : (i - 1) * WORD_STAGGER + 6);
        const m = interpolate(t, [markAt, markAt + 12], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        parts.push(
          <span key={`m${first}`} style={{ position: 'relative', display: 'inline-block', isolation: 'isolate' }}>
            <span
              style={{
                position: 'absolute',
                left: '-0.1em',
                right: '-0.1em',
                top: '0.42em',
                bottom: '0.02em',
                backgroundColor: C.pink,
                borderRadius: '0.12em',
                transform: `scaleX(${m})`,
                transformOrigin: 'left center',
                zIndex: -1,
              }}
            />
            {group}
          </span>,
        );
      } else {
        parts.push(word(toks[i], i));
        i += 1;
      }
      if (i < toks.length) parts.push(' ');
    }

    return (
      <div
        key={li}
        style={{
          ...style,
          opacity: b.anim === 'line' ? Math.min(1, lineIn * 1.4) : 1,
          transform: b.anim === 'line' ? `translateY(${(1 - lineIn) * 30}px) scale(${0.94 + lineIn * 0.06})` : undefined,
          textAlign: align,
        }}
      >
        {parts}
      </div>
    );
  });

  return <>{lines}</>;
};

/** Caption at the top of the frame, inside the safe margins; on a cream card when it sits over a phone. */
export const Caption: React.FC<{ b: Block; frame: number; sceneFrom: number; top?: number }> = ({ b, frame, sceneFrom, top = SAFE }) => {
  const t = frame - (b.from - sceneFrom);
  if (t < -2) return null;
  const end = b.to - b.from;
  const cardIn = interpolate(t, [0, 12], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const out = b.fadeOut ? interpolate(t, [end - 8, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: SAFE,
        right: SAFE,
        display: 'flex',
        justifyContent: 'center',
        opacity: out,
      }}
    >
      <div
        style={
          b.card
            ? {
                backgroundColor: C.cream,
                borderRadius: 40,
                padding: '34px 48px 38px',
                boxShadow: '0 24px 60px rgba(58, 42, 37, 0.16), 0 0 0 1.5px rgba(58, 42, 37, 0.07)',
                opacity: cardIn,
                transform: `translateY(${(1 - cardIn) * 20}px)`,
                maxWidth: '100%',
              }
            : { maxWidth: '100%' }
        }
      >
        <CaptionText b={b} t={t} />
      </div>
    </div>
  );
};
