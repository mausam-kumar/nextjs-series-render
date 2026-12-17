/**
 * Screen tags of the meaningful-visual system (STANDARDS §9). These sit in 1920×1080 screen space and take
 * frames (`at`, `answerAt`, `until`) local to the enclosing Sequence. All hooks run at the top level.
 */
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, MONO} from '../../theme';
import {RoleIcon, mix} from './core';
import {ICON} from './tokens';

const fade = (f: number, at: number, dur = 14) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.33, 1, 0.68, 1)});
const SLATE = '#64748B';
type Corner = 'tr' | 'tl' | 'br' | 'bl';
const cornerStyle = (c: Corner, mx = 60, my = 40): React.CSSProperties =>
  ({tr: {right: mx, top: my}, tl: {left: mx, top: my}, br: {right: mx, bottom: my}, bl: {left: mx, bottom: my}})[c];

/** Open-question chip: appears when the question is planted, stays, and gets a ✓ when it is answered. */
export const OpenQuestion: React.FC<{text: string; at: number; answerAt?: number; label?: string; corner?: Corner; x?: number; y?: number; until?: number}> = ({
  text, at, answerAt, label, corner = 'tr', x, y, until,
}) => {
  const f = useCurrentFrame();
  const p = fade(f, at) * (until !== undefined ? 1 - fade(f, until, 12) : 1);
  const a = answerAt !== undefined ? fade(f, answerAt, 12) : 0;
  if (p <= 0.001) return null;
  const col = mix(C.amber, C.green, a);
  const pos: React.CSSProperties = x !== undefined && y !== undefined ? {left: x, top: y} : cornerStyle(corner);
  return (
    <div style={{position: 'absolute', ...pos, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 22px 8px 14px', borderRadius: 999, fontFamily: FONT,
      fontSize: 32, fontWeight: 650, color: C.text, background: 'rgba(10,12,20,0.85)', border: `3px solid ${col}`, opacity: p,
      transform: `translateY(${(1 - p) * -10}px)`, whiteSpace: 'nowrap', zIndex: 40}}>
      <div style={{position: 'relative', width: 34, height: 34}}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - a}}><RoleIcon d={ICON.question} size={34} color={C.amber} stroke={2.6} /></div>
        <div style={{position: 'absolute', inset: 0, opacity: a}}><RoleIcon d={ICON.check} size={34} color={C.green} stroke={3} /></div>
      </div>
      {label ? <span style={{color: col}}>{label}</span> : null}
      <span>{text}</span>
      {a > 0.01 ? <span style={{color: C.green, opacity: a}}>answered</span> : null}
    </div>
  );
};

/** "Go deeper" tag: a slate pill plus a bar down the left edge. Never announced by the voice. */
export const GoDeeper: React.FC<{at?: number; until?: number; text?: string}> = ({at = 0, until, text = 'GO DEEPER · optional'}) => {
  const f = useCurrentFrame();
  const p = fade(f, at) * (until !== undefined ? 1 - fade(f, until, 12) : 1);
  if (p <= 0.001) return null;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 12, height: 1080 * p, background: SLATE, zIndex: 40}} />
      <div style={{position: 'absolute', right: 60, top: 40, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 20px 6px 14px', borderRadius: 999,
        background: `${SLATE}55`, border: `2px solid ${SLATE}`, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: C.text, opacity: p, zIndex: 40}}>
        <RoleIcon d={ICON.deeper} size={30} color={C.text} />{text}
      </div>
    </>
  );
};

/** Tested versions, on screen within the first minute. Read the numbers from the example's node_modules. */
export const VersionBadge: React.FC<{next?: string; react?: string; at?: number; until?: number; corner?: Corner; prefix?: string}> = ({
  next = '16.5.1', react = '19.3.1', at = 0, until, corner = 'bl', prefix = 'tested on',
}) => {
  const f = useCurrentFrame();
  const p = fade(f, at) * (until !== undefined ? 1 - fade(f, until, 12) : 1);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', ...cornerStyle(corner), display: 'flex', alignItems: 'center', gap: 14, padding: '6px 20px', borderRadius: 12,
      background: 'rgba(10,12,20,0.8)', border: `2px solid ${C.faint}`, fontFamily: FONT, fontSize: 32, color: C.text, opacity: p, whiteSpace: 'nowrap', zIndex: 40}}>
      <span style={{color: C.dim}}>{prefix}</span>
      <span style={{fontFamily: MONO, fontWeight: 700}}>Next.js {next}</span>
      <span style={{color: C.dim}}>·</span>
      <span style={{fontFamily: MONO, fontWeight: 700}}>React {react}</span>
    </div>
  );
};

export type AccuracyKind = 'dev' | 'prod' | 'docs' | 'observed' | 'illustration' | 'config' | 'version' | 'source' | 'general';
const ACC: Record<AccuracyKind, {icon: string; dashed?: boolean; text: string}> = {
  dev: {icon: 'M4 20l6-6M14 4l6 6-8 8-6-6z', text: 'dev'},
  prod: {icon: 'M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7z', text: 'prod'},
  docs: {icon: ICON.doc, text: 'docs'},
  observed: {icon: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6a3 3 0 1 0 0 6', text: 'observed'},
  illustration: {icon: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', dashed: true, text: 'illustration'},
  config: {icon: 'M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7zM16 15a3 3 0 1 0 0-6a3 3 0 1 0 0 6', text: 'config'},
  version: {icon: 'M3 12l9-9h8v8l-9 9zM15.5 8.5h.01', text: 'version'},
  source: {icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6', text: 'source'},
  general: {icon: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', text: 'general web'},
};

/** Accuracy label: dev / prod · version · config on/off · docs vs observed · illustration. Neutral colours on purpose:
 *  role colours are reserved for meaning inside diagrams. Inline by default; pass x/y to place it. */
export const AccuracyLabel: React.FC<{kind: AccuracyKind; text?: string; at?: number; x?: number; y?: number; size?: number}> = ({kind, text, at = 0, x, y, size = 32}) => {
  const f = useCurrentFrame();
  const p = fade(f, at, 12);
  if (p <= 0.001) return null;
  const k = ACC[kind];
  const placed: React.CSSProperties = x !== undefined && y !== undefined ? {position: 'absolute', left: x, top: y, zIndex: 40} : {};
  return (
    <span style={{...placed, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '3px 14px 3px 10px', borderRadius: 10, fontFamily: FONT, fontSize: size,
      fontWeight: 650, color: C.text, background: 'rgba(10,12,20,0.8)', border: `2px ${k.dashed ? 'dashed' : 'solid'} ${C.dim}`, opacity: p, whiteSpace: 'nowrap'}}>
      <RoleIcon d={k.icon} size={size * 0.85} color={C.dim} />{text ?? k.text}
    </span>
  );
};
export const AccuracyRow: React.FC<{labels: {kind: AccuracyKind; text?: string}[]; at?: number; x?: number; y?: number; corner?: Corner}> = ({labels, at = 0, x, y, corner = 'br'}) => (
  <div style={{position: 'absolute', ...(x !== undefined && y !== undefined ? {left: x, top: y} : cornerStyle(corner)), display: 'flex', gap: 12, zIndex: 40}}>
    {labels.map((l, i) => <AccuracyLabel key={l.kind + i} kind={l.kind} text={l.text} at={at + i * 4} />)}
  </div>
);

/** Git checkpoint tag on each chapter's last scene; matches a steps/ snapshot. */
export const CheckpointTag: React.FC<{name: string; at?: number; corner?: Corner}> = ({name, at = 0, corner = 'br'}) => {
  const f = useCurrentFrame();
  const p = fade(f, at);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', ...cornerStyle(corner), display: 'flex', alignItems: 'center', gap: 12, padding: '6px 20px 6px 14px', borderRadius: 12,
      background: 'rgba(10,12,20,0.85)', border: `2px solid ${C.faint}`, fontFamily: FONT, fontSize: 32, color: C.text, opacity: p,
      transform: `translateY(${(1 - p) * 10}px)`, whiteSpace: 'nowrap', zIndex: 40}}>
      <RoleIcon d="M6 3v12M18 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6M6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6M18 9c0 6-12 3-12 6" size={30} color={C.dim} />
      <span style={{color: C.dim}}>checkpoint:</span>
      <span style={{fontFamily: MONO, fontWeight: 700}}>{name}</span>
    </div>
  );
};
