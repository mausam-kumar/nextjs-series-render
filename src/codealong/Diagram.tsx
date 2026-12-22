/**
 * The rare full-screen diagram (FORMAT-CODEALONG.md §5): only for an idea you can't see in the code, terminal or
 * browser. At most 3–4 boxes and arrows, each built in on its own beat, no decoration. It replaces the windows
 * (layout mode 'diagram'); the bottom strip stays free for the one label.
 */
import React from 'react';
import {FONT, MONO, K} from './tokens';
import {fade, prog} from './timeline';

export type DiagramBox = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  rows?: string[]; // short mono rows inside the box (file or function names)
  sketch?: boolean; // a tiny page sketch inside the box (a browser showing a page)
  at: number; // frame it builds in
};
export type DiagramArrow = {from: string; to: string; label?: string; at: number};

const INK = '#1F2933';
const SOFT = '#F1F4F8';

const PageSketch: React.FC<{w: number; h: number}> = ({w, h}) => (
  <div style={{width: w, height: h, border: `3px solid ${INK}`, borderRadius: 12, overflow: 'hidden', background: '#FFFFFF'}}>
    <div style={{height: 30, background: '#E5E8EC', display: 'flex', alignItems: 'center', gap: 7, padding: '0 12px'}}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{width: 10, height: 10, borderRadius: 5, background: '#B8BEC6'}} />
      ))}
    </div>
    <div style={{padding: 16}}>
      <div style={{width: '45%', height: 18, borderRadius: 4, background: '#9AA3AE', marginBottom: 16}} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{height: 44, border: '2px solid #C4CAD2', borderRadius: 8, marginBottom: 10, padding: '8px 10px'}}>
          <div style={{width: '55%', height: 10, borderRadius: 3, background: '#9AA3AE'}} />
          <div style={{width: '35%', height: 8, borderRadius: 3, background: '#D3D8DE', marginTop: 8}} />
        </div>
      ))}
    </div>
  </div>
);

export const DiagramScreen: React.FC<{
  f: number;
  show: number; // the white screen fades in
  hide: number; // and out
  boxes: DiagramBox[];
  arrows: DiagramArrow[];
  focus?: {box: string; from: number; to: number}[] | null; // one soft outline at a time: a box's rows, or the whole box (no rows)
}> = ({f, show, hide, boxes, arrows, focus}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  const by = new Map(boxes.map((b) => [b.id, b]));
  const built = (at: number) => {
    const t = prog(f, at, at + 14);
    return {opacity: t, transform: `translateY(${(1 - t) * 16}px)`};
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>
      {boxes.map((b) => (
        <div key={b.id} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, border: `4px solid ${INK}`, borderRadius: 22, boxSizing: 'border-box', padding: '30px 36px', ...built(b.at)}}>
          <div style={{fontSize: 54, fontWeight: 700, marginBottom: 28}}>{b.title}</div>
          {(b.rows ?? []).map((r) => (
            <div key={r} style={{fontFamily: MONO, fontSize: 36, padding: '12px 22px', marginBottom: 16, background: SOFT, borderRadius: 10, fontVariantLigatures: 'none'}}>
              {r}
            </div>
          ))}
          {b.sketch ? <PageSketch w={b.w - 76} h={b.h - 150} /> : null}
          {(focus ?? []).some((q) => q.box === b.id && f >= q.from && f < q.to) && !b.rows ? (
            <div style={{position: 'absolute', inset: -16, border: `5px solid ${K.focusBar}`, borderRadius: 30, boxShadow: '0 0 0 8px rgba(79,140,255,0.15)'}} />
          ) : null}
          {(focus ?? []).some((q) => q.box === b.id && f >= q.from && f < q.to) && b.rows ? (
            <div
              style={{
                position: 'absolute',
                left: 24,
                right: 24,
                top: 30 + 54 * 1.2 + 28 - 12,
                height: b.rows.length * (36 * 1.25 + 24 + 16) + 8,
                border: `4px solid ${K.focusBar}`,
                borderRadius: 14,
                boxShadow: '0 0 0 8px rgba(79,140,255,0.15)',
              }}
            />
          ) : null}
        </div>
      ))}
      {arrows.map((a, i) => {
        const A = by.get(a.from)!;
        const B = by.get(a.to)!;
        const x1 = A.x + A.w + 24;
        const x2 = B.x - 24;
        const y = A.y + A.h / 2;
        const t = prog(f, a.at, a.at + 18);
        const xe = x1 + (x2 - x1) * t;
        return (
          <React.Fragment key={i}>
            <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
              {t > 0 ? <line x1={x1} y1={y} x2={xe - 10} y2={y} stroke={INK} strokeWidth={7} strokeLinecap="round" /> : null}
              {t > 0.9 ? <path d={`M ${x2} ${y} l -30 -20 l 0 40 z`} fill={INK} /> : null}
            </svg>
            {a.label ? (
              <div style={{position: 'absolute', left: x1, width: x2 - x1, top: y - 84, textAlign: 'center', fontSize: 44, fontWeight: 700, opacity: prog(f, a.at + 10, a.at + 22)}}>{a.label}</div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
