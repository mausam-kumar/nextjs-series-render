/** Shared beat-driven helpers for V01 scenes (chapters 3–7 build on these). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, MONO} from '../../theme';
import {useOn, useSents} from '../../edu/kit';

/** Beat timing: at(i) = start frame of beat i (from the real voice), cur = current beat index. */
export const useB = (n: number) => {
  const s = useSents(n);
  const f = useCurrentFrame();
  const at = (i: number) => s[Math.max(0, Math.min(i, s.length - 1))] ?? 0;
  const cur = s.filter((x) => f >= x).length - 1;
  return {at, cur, f};
};
export const Show: React.FC<{from: number; to?: number; children: React.ReactNode}> = ({from, to, children}) => {
  const o = useOn(from, 14) * (1 - useOn(to ?? 1e9, 12));
  if (o < 0.001) return null;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
export const Pos: React.FC<{x: number; y: number; at: number; children: React.ReactNode}> = ({x, y, at, children}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>{children}</div>;
};
export const InPos: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const p = useOn(at);
  return <div style={{position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 14}px)`}}>{children}</div>;
};
export const Chip: React.FC<{children: React.ReactNode; accent?: string; size?: number; mono?: boolean}> = ({children, accent = C.blue, size = 30, mono}) => (
  <span style={{display: 'inline-block', padding: '10px 22px', borderRadius: 999, fontSize: size, fontWeight: 650, fontFamily: mono ? MONO : undefined,
    background: `${accent}22`, border: `1px solid ${accent}88`, whiteSpace: 'nowrap'}}>{children}</span>
);
export const Spinner: React.FC<{size?: number}> = ({size = 60}) => {
  const f = useCurrentFrame();
  return <div style={{width: size, height: size, borderRadius: size, border: `${size / 9}px solid #D5D9E3`, borderTopColor: C.rose, transform: `rotate(${f * 12}deg)`}} />;
};
