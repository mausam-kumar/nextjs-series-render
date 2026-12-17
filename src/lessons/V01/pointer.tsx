/** An animated mouse pointer that glides to each target when the voice says "look at this", with a click ripple. */
import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {C} from '../../theme';

export type PointStop = {at: number; x: number; y: number};
export const Pointer: React.FC<{stops: PointStop[]; until?: number}> = ({stops, until}) => {
  const f = useCurrentFrame();
  if (!stops.length || f < stops[0].at - 12 || (until !== undefined && f > until)) return null;
  let x = stops[0].x + 160, y = stops[0].y + 120;
  let ripple = 0;
  for (let i = 0; i < stops.length; i++) {
    const s = stops[i];
    const px = i === 0 ? s.x + 160 : stops[i - 1].x, py = i === 0 ? s.y + 120 : stops[i - 1].y;
    if (f >= s.at - 12) {
      const t = interpolate(f, [s.at - 12, s.at + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
      x = px + (s.x - px) * t; y = py + (s.y - py) * t;
      ripple = interpolate(f, [s.at + 6, s.at + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    }
  }
  const fadeIn = interpolate(f, [stops[0].at - 12, stops[0].at - 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = until !== undefined ? interpolate(f, [until - 10, until], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: fadeIn * fadeOut, zIndex: 50}}>
      {ripple > 0 && ripple < 1 && <div style={{position: 'absolute', left: x - 40 * ripple, top: y - 40 * ripple, width: 80 * ripple, height: 80 * ripple,
        borderRadius: '50%', border: `4px solid ${C.amber}`, opacity: 1 - ripple}} />}
      <svg width={46} height={56} viewBox="0 0 23 28" style={{position: 'absolute', left: x - 4, top: y - 2, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))'}}>
        <path d="M2 1 L2 22 L7.5 17 L11 26 L14.5 24.5 L11 15.8 L18.5 15.8 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
