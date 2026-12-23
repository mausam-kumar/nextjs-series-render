/**
 * V01N rework (2026-12-23): the two new full-screen diagrams (FORMAT-CODEALONG.md §5; E6D was dropped in review r1), in the same white look as the kit's DiagramScreen (M5). Each part appears on the frame the voice names it
 * (frames come from the caller's clock: at / mid on script beats). Text is at least 30 px.
 *   H4D · the layout wraps every page ({children})
 *   P1D · development vs production
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#6B7785';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const Chip: React.FC<{x: number; y: number; w: number; text: string; f: number; at: number; mono?: boolean; dashed?: boolean; h?: number; size?: number}> = ({x, y, w, text, f, at, mono = true, dashed, h = 92, size = 44}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px ${dashed ? 'dashed' : 'solid'} ${INK}`, borderRadius: 16,
    background: dashed ? '#FFFFFF' : SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono ? MONO : FONT, fontSize: size,
    fontWeight: mono ? 500 : 700, fontVariantLigatures: 'none', ...built(f, at)}}>{text}</div>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number}> = ({x1, y1, x2, y2, f, at}) => {
  const t = prog(f, at, at + 18);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 30 * Math.cos(a - 0.5)} ${y2 - 30 * Math.sin(a - 0.5)} L ${x2 - 30 * Math.cos(a + 0.5)} ${y2 - 30 * Math.sin(a + 0.5)} z`} fill={INK} /> : null}
    </svg>
  );
};
/** H4D: the layout frame, its header, the {children} slot, then the two pages filling it in turn. */
export const LayoutFrameDiagram: React.FC<{f: number; t: {show: number; frame: number; header: number; slot: number; home: number; events: number; hide: number}}> = ({f, t}) => {
  const page = f >= t.events ? {file: 'app/events/page.tsx', url: '/events', at: t.events} : {file: 'app/page.tsx', url: '/', at: t.home};
  const pg = f >= t.home ? fade(f, page.at, 12) : 0;
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 380, top: 110, width: 1160, height: 790, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26, ...built(f, t.frame)}}>
        <div style={{position: 'absolute', left: 36, top: -34, padding: '0 18px', background: '#FFFFFF', fontFamily: MONO, fontSize: 44, fontVariantLigatures: 'none'}}>app/layout.tsx</div>
        <div style={{position: 'absolute', left: 48, top: 56, fontFamily: MONO, fontSize: 38, color: DIM, fontVariantLigatures: 'none', ...built(f, t.header)}}>{'<html>  <body>'}</div>
        <div style={{position: 'absolute', left: 48, right: 48, top: 130, height: 110, borderRadius: 14, background: SOFT, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 56, padding: '0 40px', fontSize: 46, fontWeight: 700, ...built(f, t.header)}}>
          <span>Home</span>
          <span>Events</span>
          <span style={{marginLeft: 'auto', fontSize: 32, fontWeight: 500, color: DIM}}>header</span>
        </div>
        <div style={{position: 'absolute', left: 48, right: 48, top: 290, height: 430, borderRadius: 18, border: `4px dashed ${INK}`, ...built(f, t.slot)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: MONO, fontSize: 40, color: DIM, fontVariantLigatures: 'none', opacity: 1 - pg * 0.35}}>{'{children}'}</div>
          {f >= t.home ? (
            <div style={{position: 'absolute', left: 40, right: 40, top: 90, bottom: 40, borderRadius: 14, background: SOFT, border: `4px solid ${K.focusBar}`, opacity: pg,
              transform: `translateY(${(1 - pg) * 30}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
              <div style={{fontFamily: MONO, fontSize: 48, fontVariantLigatures: 'none'}}>{page.file}</div>
              <div style={{fontSize: 38, color: DIM}}>at {page.url}</div>
            </div>
          ) : null}
        </div>
      </div>
    </Screen>
  );
};

/** P1D: two lanes, development (top) and production (bottom). */
export const DevProdDiagram: React.FC<{f: number; t: {show: number; lanes: number; dev: number; build: number; start: number; hide: number}}> = ({f, t}) => {
  const lane = (y: number, title: string) => (
    <div style={{position: 'absolute', left: 90, top: y, fontSize: 48, fontWeight: 700, width: 380, ...built(f, t.lanes)}}>{title}</div>
  );
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {lane(150, 'Development')}
      <Chip x={90} y={240} w={300} text="save" f={f} at={t.dev} mono={false} size={42} />
      <Arrow x1={410} y1={286} x2={560} y2={286} f={f} at={t.dev + 10} />
      <Chip x={580} y={240} w={560} text="rebuild what changed" f={f} at={t.dev + 18} mono={false} size={42} />
      <Arrow x1={1160} y1={286} x2={1310} y2={286} f={f} at={t.dev + 28} />
      <Chip x={1330} y={240} w={480} text="page updates" f={f} at={t.dev + 36} mono={false} size={42} />
      {f >= t.dev + 46 ? (
        <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0, opacity: prog(f, t.dev + 46, t.dev + 60)}}>
          <path d="M 1570 342 C 1570 430, 240 430, 240 350" fill="none" stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
          <path d="M 240 340 l -18 30 l 36 0 z" fill={INK} />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: 60, right: 60, top: 500, height: 4, background: '#D3D8DE', ...built(f, t.lanes)}} />
      {lane(560, 'Production')}
      <Chip x={90} y={650} w={420} text="npm run build" f={f} at={t.build} />
      <Arrow x1={530} y1={696} x2={660} y2={696} f={f} at={t.build + 10} />
      <Chip x={680} y={650} w={300} text=".next" f={f} at={t.build + 18} />
      <div style={{position: 'absolute', left: 680, top: 752, width: 300, textAlign: 'center', fontSize: 32, color: DIM, ...built(f, t.build + 22)}}>the ready app</div>
      <Arrow x1={1000} y1={696} x2={1110} y2={696} f={f} at={t.start} />
      <Chip x={1130} y={650} w={400} text="npm run start" f={f} at={t.start + 8} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 1580 + i * 0, top: 600 + i * 74, width: 230, height: 60, borderRadius: 10, border: `3px solid ${INK}`, background: SOFT,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, ...built(f, t.start + 18 + i * 6)}}>visitor {i + 1}</div>
      ))}
    </Screen>
  );
};
