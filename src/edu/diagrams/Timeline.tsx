/**
 * Shared time-axis renderer for DG4 STREAM, DG12 RACE and the lanes of DG10 FLOW.
 * Rows of blocks on one time axis, markers, and brackets (perceived vs actual).
 * Blocks grow left → right in time order; a later step can swap a block's content or stretch it.
 * Markers live in their own lane between the last row and the axis (stacked when close), so a marker line never
 * crosses row labels or bar text. Bar labels go inside only when they fit; otherwise right of the bar, or above it
 * when the next bar in the row would be hit.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Grow, RoleIcon, mix} from './core';
import {ROLES, Role, roleColor} from './tokens';

export type TLBlock = {
  from: number; to: number; role: Role; text?: string; step?: number; dashed?: boolean;
  /** grey skeleton bars inside (a fallback) or an empty shell */
  fill?: 'skeleton' | 'empty';
  /** label placement when the block is narrow */
  label?: 'in' | 'right' | 'above' | 'below';
  swap?: {step: number; text?: string; role?: Role};
  stretch?: {step: number; to: number; text?: string; dashed?: boolean};
  outline?: {step: number; text?: string; color?: string}; // outline text is drawn above the bar
};
export type TLRow = {label: string; sub?: string; step?: number; blocks: TLBlock[]};
/** align 'left': the label ends at its own line (sits left of it), so a later marker's line never runs through it */
export type TLMarker = {t: number; text: string; role?: Role; step?: number; align?: 'center' | 'left'};
export type TLBracket = {from: number; to: number; rows: [number, number]; text: string; role?: Role; step?: number; side?: 'above' | 'below' | 'right'};
export type TimelineData = {
  axis: {from: number; to: number; ticks?: number[]; unit?: string; step?: number};
  rows: TLRow[];
  markers?: TLMarker[];
  brackets?: TLBracket[];
};

export const Timeline: React.FC<TimelineData & {g: Grow; x?: number; y?: number; w?: number; h?: number; labelW?: number; baseStep?: number; padTop?: number}> = ({
  axis, rows, markers = [], brackets = [], g, x = 0, y = 0, w = 1680, h = 860, labelW = 360, baseStep = 1, padTop = 90,
}) => {
  const axisH = 80;
  const x0 = x + labelW + 20, x1 = x + w - 30;
  const tx = (t: number) => x0 + ((t - axis.from) / (axis.to - axis.from)) * (x1 - x0);
  // marker lane: greedy levels so close markers stack instead of overlapping
  const lw = (m: TLMarker) => m.text.length * 18 + 30;
  const levels: number[] = [];
  const mLevel = [...markers].map((m, i) => ({m, i})).sort((a, b) => a.m.t - b.m.t).reduce((acc, {m, i}) => {
    const left = m.align === 'left';
    const l0 = tx(m.t) - (left ? lw(m) : lw(m) / 2);
    let lv = levels.findIndex((end) => l0 > end + 12);
    if (lv < 0) { lv = levels.length; levels.push(0); }
    levels[lv] = tx(m.t) + (left ? 0 : lw(m) / 2);
    acc[i] = lv;
    return acc;
  }, {} as Record<number, number>);
  const laneH = markers.length ? levels.length * 50 + 20 : 0;
  const rowH = Math.min(220, (h - padTop - axisH - laneH - 10) / Math.max(1, rows.length));
  // centre the rows vertically when there are few of them (the lower third is never left empty)
  const top = y + padTop + Math.max(0, (h - padTop - axisH - laneH - rowH * rows.length) / 2 - 20);
  const bh = Math.min(104, Math.max(44, rowH * 0.55));
  const ry = (i: number) => top + i * rowH;
  const pa = g.p(axis.step ?? baseStep);
  const ticks = axis.ticks ?? Array.from({length: Math.floor(axis.to - axis.from) + 1}, (_, i) => axis.from + i);
  const hasBelow = brackets.some((b) => b.side === 'below' && b.rows[1] === rows.length - 1);
  const laneY = ry(rows.length) + 10 + (hasBelow ? 64 : 0);
  const axisY = laneY + laneH;
  return (
    <>
      {/* axis */}
      <div style={{position: 'absolute', left: x0, top: axisY, width: (x1 - x0) * pa, height: 3, background: C.dim}} />
      {ticks.map((t) => (
        <div key={t} style={{position: 'absolute', left: tx(t) - 60, top: axisY + 12, width: 120, textAlign: 'center', fontSize: 32, color: C.dim, opacity: pa,
          fontFamily: MONO}}>{`${t}${axis.unit ?? ' s'}`}</div>
      ))}
      {rows.map((r, i) => {
        const pr = g.p(r.step ?? baseStep, i * 6);
        return pr <= 0.001 ? null : (
          <React.Fragment key={r.label + i}>
            <div style={{position: 'absolute', left: x, top: ry(i) + (rowH - (r.sub ? 84 : 44)) / 2 - 10, width: labelW, opacity: pr}}>
              <div style={{fontSize: 34, fontWeight: 700, lineHeight: 1.2}}>{r.label}</div>
              {r.sub ? <div style={{fontSize: 32, color: C.dim, lineHeight: 1.25}}>{r.sub}</div> : null}
            </div>
            <div style={{position: 'absolute', left: x0, top: ry(i) + rowH / 2, width: x1 - x0, height: 2, background: C.line, opacity: pr}} />
            {r.blocks.map((b, j) => {
              const st = b.step ?? r.step ?? baseStep;
              const pb = g.p(st, 10 + j * 10, 20);
              if (pb <= 0.001) return null;
              const sw = b.swap && g.has(b.swap.step) ? g.p(b.swap.step, 0, 14) : 0;
              const sp = b.stretch ? g.p(b.stretch.step, 0, 24) : 0;
              const to = b.to + (b.stretch ? (b.stretch.to - b.to) * sp : 0);
              const role = sw > 0.5 && b.swap?.role ? b.swap.role : b.role;
              const col = b.swap?.role ? mix(roleColor(b.role), roleColor(b.swap.role), sw) : roleColor(b.role);
              const bx = tx(b.from), bw = Math.max(10, (tx(to) - bx) * pb);
              const text = sw > 0.5 && b.swap?.text !== undefined ? b.swap.text : b.text;
              const tw = (text ?? '').length * 18 + 70;
              const next = r.blocks.filter((o) => o.from >= to - 1e-6 && o !== b).sort((a2, b2) => a2.from - b2.from)[0];
              const rightFits = !next || tx(b.from) + (tx(to) - tx(b.from)) + 14 + tw <= tx(next.from) - 8;
              const auto = tw <= bw ? 'in' : rightFits ? 'right' : 'above';
              const place = sw > 0.5 && tw <= bw ? 'in' : b.label ?? auto;
              const by = ry(i) + (rowH - bh) / 2;
              const ol = b.outline ? g.p(b.outline.step, 4) : 0;
              const dashed = b.dashed || (sp > 0.01 && b.stretch?.dashed);
              const label = text ? (
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 32, fontWeight: 650, whiteSpace: 'nowrap',
                  color: mix(col, '#ffffff', 0.35)}}>
                  {ROLES[role].icon ? <RoleIcon d={ROLES[role].icon} size={28} color={col} /> : null}{text}
                </span>
              ) : null;
              const lpos: React.CSSProperties =
                place === 'in' ? {left: bx + 14, top: by + (bh - 40) / 2}
                  : place === 'right' ? {left: bx + bw + 14, top: by + (bh - 40) / 2}
                    : place === 'above' ? {left: bx, top: by - 46} : {left: bx, top: by + bh + 6};
              return (
                <React.Fragment key={j}>
                  <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, borderRadius: 10, boxSizing: 'border-box',
                    border: `3px ${dashed ? 'dashed' : 'solid'} ${col}`, background: b.fill === 'empty' ? 'transparent' : `${col}40`, opacity: Math.min(1, pb * 1.5),
                    outline: ol > 0 ? `4px solid ${b.outline?.color ?? C.text}` : undefined, outlineOffset: 6, overflow: 'hidden'}}>
                    {b.fill === 'skeleton' && sw < 0.5 ? [0, 1].map((k) => (
                      <div key={k} style={{position: 'absolute', left: 14, top: 14 + k * 24, width: `${70 - k * 25}%`, height: 12, borderRadius: 6, background: '#9AA3B8', opacity: 0.7}} />
                    )) : null}
                  </div>
                  {label && !(b.fill === 'skeleton' && sw < 0.5 && place === 'in') ? (
                    <div style={{position: 'absolute', ...lpos, opacity: Math.max(0, pb * 2 - 1)}}>{label}</div>
                  ) : null}
                  {b.stretch?.text && sp > 0.5 ? (
                    <div style={{position: 'absolute', left: bx + bw + 14, top: by + (bh - 40) / 2, fontSize: 32, color: C.amber, opacity: sp * 2 - 1, whiteSpace: 'nowrap'}}>{b.stretch.text}</div>
                  ) : null}
                  {b.outline?.text && ol > 0 ? (
                    <div style={{position: 'absolute', left: bx, top: by - 50, fontSize: 32, color: b.outline.color ?? C.text, opacity: ol, whiteSpace: 'nowrap',
                      background: 'rgba(5,6,10,0.85)', padding: '0 8px', borderRadius: 8}}>{b.outline.text}</div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
      {markers.map((m, i) => {
        const pm = g.p(m.step ?? baseStep, 20);
        if (pm <= 0.001) return null;
        const col = roleColor(m.role ?? 'neutral');
        const ly = laneY + 10 + (levels.length - 1 - mLevel[i]) * 50;
        return (
          <React.Fragment key={i}>
            {/* tick from the label down to the axis only: never through the rows */}
            <div style={{position: 'absolute', left: tx(m.t) - 1.5, top: ly + (m.align === 'left' ? 8 : 40), width: 3, height: (axisY - ly - (m.align === 'left' ? 8 : 40)) * pm, background: col}} />
            <div style={{position: 'absolute', left: tx(m.t) + (m.align === 'left' ? -10 : 0), top: ly, transform: m.align === 'left' ? 'translateX(-100%)' : 'translateX(-50%)', fontSize: 32, fontWeight: 700,
              color: col === C.text ? C.text : mix(col, '#ffffff', 0.3), whiteSpace: 'nowrap', opacity: pm}}>{m.text}</div>
          </React.Fragment>
        );
      })}
      {brackets.map((b, i) => {
        const pb = g.p(b.step ?? baseStep, 10, 20);
        if (pb <= 0.001) return null;
        const col = roleColor(b.role ?? 'neutral');
        const [ra, rb] = b.rows;
        const side = b.side ?? 'above';
        if (side === 'right') {
          const yA = ry(ra) + 14, yB = ry(rb) + rowH - 14;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: tx(b.to) + 10, top: yA, width: 18, height: (yB - yA) * pb, border: `3px solid ${col}`, borderLeft: 'none', borderRadius: '0 10px 10px 0'}} />
              <div style={{position: 'absolute', left: tx(b.to) + 40, top: (yA + yB) / 2 - 22, fontSize: 32, fontWeight: 700, color: col, opacity: pb, whiteSpace: 'nowrap'}}>{b.text}</div>
            </React.Fragment>
          );
        }
        const yb = side === 'above' ? ry(ra) + 2 : ry(rb) + rowH - 8;
        const xa = tx(b.from), xb = tx(b.from) + (tx(b.to) - tx(b.from)) * pb;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: xa, top: side === 'above' ? yb : yb - 8, width: xb - xa, height: 16, boxSizing: 'border-box',
              border: `3px solid ${col}`, [side === 'above' ? 'borderBottom' : 'borderTop']: 'none', borderRadius: side === 'above' ? '10px 10px 0 0' : '0 0 10px 10px'}} />
            <div style={{position: 'absolute', left: (xa + xb) / 2, top: side === 'above' ? yb - 46 : yb + 12, transform: 'translateX(-50%)', fontSize: 32, fontWeight: 700, color: col === C.text ? C.text : mix(col, '#ffffff', 0.3),
              opacity: pb, whiteSpace: 'nowrap', background: 'rgba(5,6,10,0.8)', padding: '0 8px', borderRadius: 8}}>{b.text}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};
