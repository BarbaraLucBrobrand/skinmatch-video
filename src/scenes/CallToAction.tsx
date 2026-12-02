import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { MarkTile, Wordmark } from '../components/Logo';
import { APP_URL, displayUrl, PROMO_IMAGE, USE_PROMO_IMAGE } from '../config';
import { C, EASE, OVER, SAFE, SANS } from '../theme';

const CREDITS = ['Barbara Łuć · Maja Kowalska', 'Barbara Kwiatkowska · Hanna Orzechowska'];

/** Same wording as DISCLAIMER.short in the app (content.js). */
const DISCLAIMER = "SkinMatch gives cosmetic guidance, not medical advice, and doesn't replace a dermatologist. Patch-test new products.";

// 40–44.5 s: logo, "Find your match" button, link, credits and the disclaimer.
export const CallToAction: React.FC = () => {
  const f = useCurrentFrame() - OVER;
  const { fps } = useVideoConfig();
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  const rise = (at: number) => {
    const p = interpolate(f, [at, at + 14], [0, 1], { easing: EASE, ...clamp });
    return { opacity: p, transform: `translateY(${(1 - p) * 20}px)` };
  };
  const tile = spring({ frame: f + 8, fps, config: { damping: 15, stiffness: 120 } });
  const button = spring({ frame: f - 6, fps, config: { damping: 14, stiffness: 140 } });
  // Tap on the button at frame 38: a short press, then a soft ring.
  const press = interpolate(f, [36, 40, 48], [1, 0.95, 1], clamp);
  const ring = interpolate(f, [38, 62], [0, 1], { easing: EASE, ...clamp });

  return (
    <Backdrop dark>
      {USE_PROMO_IMAGE ? (
        <AbsoluteFill>
          <Img src={staticFile(PROMO_IMAGE)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px)', transform: 'scale(1.1)' }} />
          <AbsoluteFill style={{ backgroundColor: C.espresso, opacity: 0.78 }} />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill style={{ padding: SAFE, alignItems: 'center' }}>
        <div style={{ marginTop: 70, opacity: tile, transform: `scale(${0.85 + tile * 0.15})` }}>
          <MarkTile size={150} />
        </div>
        <div style={{ marginTop: 36, ...rise(-2) }}>
          <Wordmark fontSize={104} color={C.cream} />
        </div>

        <div style={{ position: 'relative', marginTop: 64, opacity: Math.min(1, button * 1.4), transform: `scale(${(0.8 + button * 0.2) * press})` }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 999,
              border: `4px solid ${C.pink}`,
              opacity: (1 - ring) * (ring > 0 ? 0.8 : 0),
              transform: `scale(${1 + ring * 0.22}, ${1 + ring * 0.6})`,
            }}
          />
          <div
            style={{
              backgroundColor: C.pink,
              color: C.espresso,
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 44,
              padding: '30px 76px',
              borderRadius: 999,
            }}
          >
            Find your match
          </div>
        </div>

        <div style={{ marginTop: 68, textAlign: 'center', ...rise(14) }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.cream }}>Try SkinMatch:</div>
          <div
            style={{
              marginTop: 12,
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: 34,
              color: C.pink,
              textDecoration: 'underline',
              textUnderlineOffset: 8,
              textDecorationThickness: 2,
            }}
          >
            {displayUrl(APP_URL)}
          </div>
        </div>

        <div style={{ position: 'absolute', left: SAFE, right: SAFE, bottom: SAFE, textAlign: 'center', ...rise(24) }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: '0.14em', color: C.pink, textTransform: 'uppercase' }}>Made by</div>
          {CREDITS.map((line) => (
            <div key={line} style={{ marginTop: 8, fontFamily: SANS, fontWeight: 500, fontSize: 32, lineHeight: 1.35, color: C.cream }}>
              {line}
            </div>
          ))}
          <div style={{ marginTop: 30, fontFamily: SANS, fontWeight: 400, fontSize: 24, lineHeight: 1.45, color: C.cream, opacity: 0.8 }}>
            {DISCLAIMER}
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
