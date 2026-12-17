/**
 * Shared building blocks for the DG diagram components.
 *
 * Step model (every diagram):
 *   - `step`  : the diagram's current step (decimals allowed: 1.5 = the script's "1b").
 *   - `stepAt`: frame (local to the enclosing Sequence) where `step` began; parts of that step animate in from here.
 *   - `beats` : instead of step/stepAt, a map {step: frame} (or an array, beats[i] = frame of step i+1) so one
 *               mounted diagram steps through several states in a scene.
 * Parts carry the step they appear at. A part shows once the current step >= its step and never disappears on
 * its own; later steps only add parts or change a part's state. A part whose step is undefined never shows;
 * step 0 = always shown. All hooks live in useGrow (top level).
 */
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {C, FONT, MONO} from '../../theme';
import {ICON, ROLES, Role, roleColor} from './tokens';

export type StepProps = {step?: number; stepAt?: number; beats?: Record<number, number> | number[]};
export type FrameProps = {x?: number; y?: number; w?: number; h?: number};

/** Default frame: below a title band, down to the lower third. */
export const DEF = {x: 120, y: 150, w: 1680, h: 860};
const ease = Easing.bezier(0.33, 1, 0.68, 1);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type Grow = {
  f: number;
  cur: number;
  /** 0→1 progress of a part introduced at step k (delay in frames for cause → effect order). */
  p: (k: number | undefined, delay?: number, dur?: number) => number;
  has: (k: number | undefined) => boolean;
  /** Visible from step a until step b (state switches, e.g. a label that is replaced by a later label). */
  span: (a: number | undefined, b: number | undefined, delay?: number) => number;
  /** Frames since step k began (or -1 before it). */
  since: (k: number | undefined) => number;
};

export const useGrow = ({step, stepAt, beats}: StepProps): Grow => {
  const f = useCurrentFrame();
  let list: [number, number][] | null = null;
  if (beats) {
    list = Array.isArray(beats)
      ? beats.map((fr, i): [number, number] => [i + 1, fr])
      : Object.entries(beats).map(([k, fr]): [number, number] => [parseFloat(k), fr]);
    list.sort((a, b) => a[0] - b[0]);
  }
  const cur = list ? list.filter(([, fr]) => f >= fr).reduce((m, [k]) => Math.max(m, k), 0) : step ?? 99;
  const start = (k: number | undefined): number => {
    if (k === undefined) return Infinity; // a part with no step is not used in this scene
    if (k <= 0) return -1e9;
    if (list) {
      const hit = list.find(([s]) => s >= k - 1e-6);
      return hit ? hit[1] : Infinity;
    }
    if (k < cur - 1e-6) return -1e9;
    if (Math.abs(k - cur) < 1e-6) return stepAt ?? 0;
    return Infinity;
  };
  const p = (k: number | undefined, delay = 0, dur = 16) => {
    const s = start(k);
    if (s === Infinity) return 0;
    if (s < -1e8) return 1;
    return ease(clamp01((f - s - delay) / dur));
  };
  return {
    f,
    cur,
    p,
    has: (k) => start(k) <= f,
    span: (a, b, delay = 0) => p(a, delay) * (b === undefined ? 1 : 1 - p(b)),
    since: (k) => {
      const s = start(k);
      return s === Infinity || s > f ? -1 : s < -1e8 ? 1e6 : f - s;
    },
  };
};

/* ------------------------------------------------------------------ frame */
const DCtx = React.createContext({dw: 1680, dh: 860});

/** Positions a fixed design canvas (dw×dh) inside x/y/w/h, scaled to fit and centred.
 *  Text in the canvas is ≥ 32 px, so keep the scale ≥ 1 for 1080p (w ≥ dw or h ≥ dh). */
export const DiagramFrame: React.FC<FrameProps & {dw?: number; dh?: number; children: React.ReactNode}> = ({
  x = DEF.x, y = DEF.y, w = DEF.w, h = DEF.h, dw = 1680, dh = 860, children,
}) => {
  const s = Math.min(w / dw, h / dh);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: (w - dw * s) / 2, top: (h - dh * s) / 2, width: dw, height: dh,
        transform: `scale(${s})`, transformOrigin: '0 0', fontFamily: FONT, color: C.text}}>
        <DCtx.Provider value={{dw, dh}}>{children}</DCtx.Provider>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ helpers */
export const mix = (a: string, b: string, t: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b), u = clamp01(t);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
};
/** Mono glyph width for JetBrains Mono. */
export const cw = (size: number) => size * 0.6;
export const monoW = (text: string, size: number) => text.length * cw(size);

export const RoleIcon: React.FC<{d: string; size?: number; color?: string; stroke?: number}> = ({d, size = 30, color = C.text, stroke = 2.2}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0}}>
    <path d={d} />
  </svg>
);

/** Pill with icon + text: the role's meaning without relying on colour. */
export const RoleTag: React.FC<{role: Role; text?: string; size?: number; style?: React.CSSProperties; o?: number}> = ({role, text, size = 32, style, o = 1}) => {
  const r = ROLES[role];
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '4px 16px 4px 12px', borderRadius: 999, fontSize: size, fontWeight: 650,
      lineHeight: 1.25, color: r.color === C.text ? C.text : mix(r.color, '#ffffff', 0.25), background: `${r.color}26`, border: `2px solid ${r.color}aa`,
      whiteSpace: 'nowrap', opacity: o, ...style}}>
      {r.icon ? <RoleIcon d={r.icon} size={size * 0.85} color={r.color} /> : null}
      {text ?? r.label}
    </div>
  );
};

/** Absolutely placed element that fades and rises in with progress p. */
export const At: React.FC<{x: number; y: number; p?: number; w?: number; h?: number; dy?: number; style?: React.CSSProperties; children?: React.ReactNode; center?: boolean}> = ({
  x, y, p = 1, w, h, dy = 14, style, children, center,
}) => (p <= 0.001 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: p, transform: `translateY(${(1 - p) * dy}px)`,
    ...(center ? {display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'} : {}), ...style}}>{children}</div>
));

/** A bordered box coloured by role, with an optional role tag. */
export const Box: React.FC<{
  x: number; y: number; w: number; h: number; p?: number; role?: Role; color?: string; dashed?: boolean; fillO?: number;
  tag?: {role: Role; text?: string; p?: number}; tagPos?: 'tr' | 'br' | 'tl-out' | 'below'; children?: React.ReactNode; style?: React.CSSProperties; radius?: number; center?: boolean;
}> = ({x, y, w, h, p = 1, role, color, dashed, fillO = 0.12, tag, tagPos = 'tr', children, style, radius = 18, center = true}) => {
  if (p <= 0.001) return null;
  const col = color ?? roleColor(role);
  const fill = Math.round(fillO * 255).toString(16).padStart(2, '0');
  const tagStyle: React.CSSProperties =
    tagPos === 'tr' ? {position: 'absolute', right: 14, top: 12} : tagPos === 'br' ? {position: 'absolute', right: 14, bottom: 12}
      : tagPos === 'below' ? {position: 'absolute', left: 0, top: h + 12} : {position: 'absolute', left: 0, top: -54};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: p, transform: `scale(${0.97 + 0.03 * p})`, transformOrigin: 'center',
      borderRadius: radius, border: `3px ${dashed ? 'dashed' : 'solid'} ${col}`, background: `${col}${fill}`, boxSizing: 'border-box',
      ...(center ? {display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'} : {}), ...style}}>
      {children}
      {tag && (tag.p ?? 1) > 0.001 ? <RoleTag role={tag.role} text={tag.text} o={tag.p ?? 1} style={tagStyle} /> : null}
    </div>
  );
};

/** Text that fades in. */
export const Txt: React.FC<{x: number; y: number; p?: number; size?: number; color?: string; mono?: boolean; weight?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode; style?: React.CSSProperties}> = ({
  x, y, p = 1, size = 34, color = C.text, mono, weight = 600, w, align = 'left', children, style,
}) => (p <= 0.001 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontSize: Math.max(32, size), fontWeight: weight, color, opacity: p,
    fontFamily: mono ? MONO : FONT, lineHeight: 1.2, whiteSpace: w ? 'normal' : 'nowrap', transform: `translateY(${(1 - p) * 10}px)`, ...style}}>{children}</div>
));

/* ------------------------------------------------------------------ arrows */
type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Arrow drawn from (x1,y1) to (x2,y2) as progress p goes 0→1. `bend` curves it (px, perpendicular). */
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; p?: number; color?: string; role?: Role; dashed?: boolean; bend?: number;
  width?: number; head?: boolean; label?: React.ReactNode; labelAt?: number; labelDy?: number; labelColor?: string}> = ({
  x1, y1, x2, y2, p = 1, color, role, dashed, bend = 0, width = 4, head = true, label, labelAt = 0.5, labelDy = -48, labelColor,
}) => {
  const {dw, dh} = React.useContext(DCtx);
  if (p <= 0.001) return null;
  const col = color ?? roleColor(role);
  const a: Pt = [x1, y1], b: Pt = [x2, y2];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const c: Pt = [(x1 + x2) / 2 - ((y2 - y1) / len) * bend, (y1 + y2) / 2 + ((x2 - x1) / len) * bend];
  // de Casteljau split of the quadratic at t = p
  const q0 = lerp(a, c, p), q1 = lerp(c, b, p), end = lerp(q0, q1, p);
  const dir = [q1[0] - q0[0], q1[1] - q0[1]];
  const dl = Math.hypot(dir[0], dir[1]) || 1;
  const ux = dir[0] / dl, uy = dir[1] / dl, hs = 8 + width * 2;
  const mid = (() => { const m0 = lerp(a, c, labelAt), m1 = lerp(c, b, labelAt); return lerp(m0, m1, labelAt); })();
  return (
    <>
      <svg width={dw} height={dh} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M${x1} ${y1} Q${q0[0]} ${q0[1]} ${end[0]} ${end[1]}`} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round"
          strokeDasharray={dashed ? `${width * 3} ${width * 3}` : undefined} />
        {head && p > 0.9 && (
          <path d={`M${end[0]} ${end[1]} L${end[0] - ux * hs - uy * hs * 0.6} ${end[1] - uy * hs + ux * hs * 0.6} L${end[0] - ux * hs + uy * hs * 0.6} ${end[1] - uy * hs - ux * hs * 0.6} Z`}
            fill={col} opacity={(p - 0.9) * 10} />
        )}
      </svg>
      {label && p > 0.6 ? (
        <div style={{position: 'absolute', left: mid[0], top: mid[1] + labelDy, transform: 'translateX(-50%)', fontSize: 32, fontWeight: 650,
          color: labelColor ?? (col === C.text ? C.text : mix(col, '#ffffff', 0.3)), whiteSpace: 'nowrap', opacity: (p - 0.6) * 2.5}}>{label}</div>
      ) : null}
    </>
  );
};

/** A tick or cross mark with a word, used where a state is confirmed. */
export const Mark: React.FC<{x: number; y: number; p?: number; ok?: boolean; text?: string; color?: string; size?: number}> = ({x, y, p = 1, ok = true, text, color, size = 34}) => {
  if (p <= 0.001) return null;
  const col = color ?? (ok ? C.green : '#EF4444');
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, opacity: p, fontSize: size, fontWeight: 700, color: col, whiteSpace: 'nowrap'}}>
      <RoleIcon d={ok ? ICON.check : ICON.cross} size={size} color={col} stroke={3} />
      {text}
    </div>
  );
};
