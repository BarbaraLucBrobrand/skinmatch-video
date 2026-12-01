import React from 'react';
import { C, SERIF } from '../theme';

/**
 * The SkinMatch mark: two overlapping outlined circles (left deep pink, right espresso).
 * `spread` 0 = logo position, 1 = circles pulled apart.
 */
export const Mark: React.FC<{ size: number; spread?: number; right?: string }> = ({ size, spread = 0, right = C.espresso }) => {
  const shift = spread * 150;
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" style={{ overflow: 'visible' }}>
      <circle cx={212 - shift} cy={256} r={118} fill="none" stroke={C.deepPink} strokeWidth={30} />
      <circle cx={300 + shift} cy={256} r={118} fill="none" stroke={right} strokeWidth={30} />
    </svg>
  );
};

/** Mark on a cream rounded tile, for dark backgrounds (same as the app icon). */
export const MarkTile: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.22,
      backgroundColor: C.cream,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Mark size={size * 0.9} />
  </div>
);

/** "SkinMatch" wordmark, typed in letter by letter (`chars` letters visible, caret while typing). */
export const Wordmark: React.FC<{ fontSize: number; color?: string; chars?: number; caret?: number }> = ({
  fontSize,
  color = C.espresso,
  chars = 9,
  caret = 0,
}) => {
  const text = 'SkinMatch';
  return (
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize, color, letterSpacing: '-0.01em', lineHeight: 1, position: 'relative' }}>
      {text.split('').map((ch, i) => (
        <span key={i} style={{ opacity: i < chars ? 1 : 0 }}>
          {ch}
          {i === Math.max(0, Math.ceil(chars) - 1) && caret > 0 ? (
            <span
              style={{
                position: 'absolute',
                width: fontSize * 0.06,
                height: fontSize * 0.9,
                marginLeft: fontSize * 0.04,
                marginTop: fontSize * 0.06,
                backgroundColor: C.deepPink,
                opacity: caret,
              }}
            />
          ) : null}
        </span>
      ))}
    </div>
  );
};
