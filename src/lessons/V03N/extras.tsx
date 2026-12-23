/**
 * Episode-3 screen pieces (V03NA, reusable by V03NB / V03NC). Lesson-level only: nothing in ../../codealong or ../V02N
 * changes. Chrome's own UI can't be screenshotted over CDP, so it is drawn; every text in it is a real record
 * (lessons/V03NA/captures/facts.json, facts-vis.json).
 * - DevToolsConsoleB: DevTools on the Console tab, where a line can carry the grey server badge (" Prerender ").
 * - DevToolsSearch: DevTools Search (⌥⌘F): the query and the matching files, each with its first matching line.
 * - QuickOpen: the editor's Quick Open (⌘P) box with the typed name and the one result.
 * - FindOutline / ViewSourceFind helpers: the find bar outline when there are no matches.
 * - ImportGraph: the one diagram of part 1 (events page → EventCard → SaveButton → files it imports), white like the
 *   kit's DiagramScreen; boxes turn blue when they become browser code, a "use client" tag marks the entry.
 */
import React from 'react';
import {FONT, K, MONO} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const RING: React.CSSProperties = {position: 'absolute', border: `4px solid ${K.focusBar}`, borderRadius: 8, boxShadow: '0 0 0 6px rgba(79,140,255,0.15)', boxSizing: 'border-box'};
export const DEV_TABS3 = ['Elements', 'Console', 'Sources', 'Network', 'Performance', 'Memory', 'Application'];
const TabBar: React.FC<{on: string; k: number}> = ({on, k}) => (
  <div style={{height: 44 * k, display: 'flex', alignItems: 'stretch', background: '#F1F3F4', borderBottom: '1px solid #D7D9DC', fontSize: 19 * k, paddingLeft: 14 * k}}>
    {DEV_TABS3.map((t) => (
      <div key={t} style={{padding: `0 ${15 * k}px`, display: 'flex', alignItems: 'center', color: t === on ? '#1A73E8' : '#474747', borderBottom: t === on ? '3px solid #1A73E8' : '3px solid transparent'}}>
        {t}
      </div>
    ))}
  </div>
);
/** Where a DevTools tab label sits (page-area x, for the pointer). */
export const devTabX = (name: string, k = 1) => {
  let x = 14 * k;
  for (const t of DEV_TABS3) {
    const w = (30 + t.length * 19 * 0.55) * k;
    if (t === name) return x + w / 2;
    x += w;
  }
  return x;
};

// ---------------------------------------------------------------------------------------------------------------------
// Console, with the grey badge the dev server puts in front of a copied server log
// ---------------------------------------------------------------------------------------------------------------------
export type ConsoleLineB = {kind: 'info' | 'log'; text: string; badge?: string};
export const DevToolsConsoleB: React.FC<{w: number; top: number; bottom: number; lines: ConsoleLineB[]; on?: string; badgeFocus?: boolean; k?: number; opacity?: number}> = ({w, top, bottom, lines, on = 'Console', badgeFocus, k = 1, opacity = 1}) => {
  const ROW = 40 * k;
  return (
    <div style={{position: 'absolute', left: 0, top, width: w, height: bottom - top, background: '#FFFFFF', borderTop: '2px solid #CBCDD1', fontFamily: FONT, color: '#1F1F1F', opacity, overflow: 'hidden'}}>
      <TabBar on={on} k={k} />
      {on === 'Console' ? (
        <>
          <div style={{height: 44 * k, display: 'flex', alignItems: 'center', gap: 16 * k, padding: `0 ${16 * k}px`, borderBottom: '1px solid #D7D9DC', fontSize: 18 * k, color: '#474747'}}>
            <span>top ▾</span>
            <span style={{border: '1px solid #C6C8CC', borderRadius: 6, padding: `${3 * k}px ${12 * k}px`, width: 140 * k, color: '#80868B'}}>Filter</span>
            <span>Default levels ▾</span>
          </div>
          {lines.map((l, i) => (
            <div key={i} style={{minHeight: ROW, display: 'flex', alignItems: 'center', gap: 10 * k, padding: `${4 * k}px ${14 * k}px`, borderBottom: '1px solid #EEF0F2', fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 18 * k, whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: l.kind === 'info' ? '#474747' : '#1F1F1F', fontWeight: l.kind === 'info' ? 600 : 400}}>
              {l.badge ? (
                <span style={{position: 'relative', flex: 'none', background: '#E6E6E6', color: '#000000', borderRadius: 3, padding: `0 ${3 * k}px`}}>
                  {l.badge}
                  {badgeFocus ? <span style={{...RING, left: -10, top: -8, right: -10, bottom: -8}} /> : null}
                </span>
              ) : null}
              <span>{l.text}</span>
            </div>
          ))}
        </>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// DevTools Search (⌥⌘F): a drawer under the tabs; results grouped by file
// ---------------------------------------------------------------------------------------------------------------------
export type SearchHit = {url: string; count: number; context: string};
export const DevToolsSearch: React.FC<{w: number; top: number; bottom: number; query: string; typing?: boolean; hits: SearchHit[] | null; needle: string; focus?: number | null; k?: number; opacity?: number}> = ({w, top, bottom, query, typing, hits, needle, focus, k = 1, opacity = 1}) => {
  const ROW = 38 * k;
  const head: React.CSSProperties = {height: ROW, display: 'flex', alignItems: 'center', gap: 12 * k, padding: `0 ${16 * k}px`, fontSize: 19 * k, whiteSpace: 'nowrap', overflow: 'hidden'};
  const line = (ctx: string) => {
    const i = ctx.indexOf(needle);
    const a = ctx.slice(Math.max(0, i - 46), i);
    const b = ctx.slice(i + needle.length, i + needle.length + 46);
    return (
      <>
        <span>…{a}</span>
        <span style={{background: '#F5D76E'}}>{needle}</span>
        <span>{b}…</span>
      </>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, top, width: w, height: bottom - top, background: '#FFFFFF', borderTop: '2px solid #CBCDD1', fontFamily: FONT, color: '#1F1F1F', opacity, overflow: 'hidden'}}>
      <TabBar on="Elements" k={k} />
      <div style={{height: 40 * k, display: 'flex', alignItems: 'center', gap: 20 * k, padding: `0 ${16 * k}px`, background: '#F1F3F4', borderBottom: '1px solid #D7D9DC', fontSize: 18 * k, color: '#474747'}}>
        <span>Console</span>
        <span style={{color: '#1A73E8', borderBottom: '3px solid #1A73E8', padding: `${6 * k}px 0`}}>Search</span>
        <span>×</span>
      </div>
      <div style={{height: 50 * k, display: 'flex', alignItems: 'center', gap: 14 * k, padding: `0 ${16 * k}px`, borderBottom: '1px solid #D7D9DC'}}>
        <div style={{width: 420 * k, height: 34 * k, border: '2px solid #1A73E8', borderRadius: 6, display: 'flex', alignItems: 'center', padding: `0 ${10 * k}px`, fontFamily: MONO, fontSize: 19 * k}}>
          {query}
          {typing ? <span style={{width: 2, height: 22 * k, background: '#1F1F1F', marginLeft: 2}} /> : null}
        </div>
        <span style={{fontSize: 18 * k, color: '#474747'}}>Aa</span>
        <span style={{fontSize: 18 * k, color: '#474747', fontFamily: MONO}}>.*</span>
      </div>
      <div style={{position: 'relative'}}>
        {(hits ?? []).map((h, i) => {
          const name = h.url.split('/').pop()!;
          return (
            <div key={i} style={{position: 'relative', borderBottom: '1px solid #EEF0F2'}}>
              <div style={head}>
                <span style={{color: '#5F6368', fontSize: 13 * k}}>▼</span>
                <span style={{fontWeight: 600}}>{name}</span>
                <span style={{color: '#80868B'}}>{'localhost:3000' + h.url}</span>
                <span style={{marginLeft: 'auto', background: '#E8EAED', borderRadius: 10, padding: `0 ${10 * k}px`, fontSize: 16 * k}}>{h.count}</span>
              </div>
              <div style={{...head, paddingLeft: 46 * k, fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 17 * k}}>{line(h.context)}</div>
              {focus === i ? <div style={{...RING, left: 4, right: 4, top: 0, bottom: 0}} /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// The editor's Quick Open (⌘P): screen coordinates
// ---------------------------------------------------------------------------------------------------------------------
export const QuickOpen: React.FC<{x: number; y: number; w: number; typed: string; result?: {name: string; dir: string} | null; opacity?: number}> = ({x, y, w, typed, result, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, background: '#252526', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 10, boxShadow: '0 20px 60px rgba(0,0,0,0.6)', fontFamily: FONT, color: '#E8E8E8', opacity, zIndex: 12, overflow: 'hidden'}}>
    <div style={{margin: 10, height: 50, border: '2px solid #0E639C', borderRadius: 6, background: '#3C3C3C', display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: MONO, fontSize: 26}}>
      {typed}
      <span style={{width: 2, height: 30, background: '#E8E8E8', marginLeft: 2}} />
    </div>
    {result ? (
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', background: '#04395E', fontSize: 25}}>
        <span style={{color: '#4F8CFF', fontFamily: MONO, fontSize: 18, fontWeight: 700}}>TS</span>
        <span>{result.name}</span>
        <span style={{color: '#8B93A7', fontSize: 22}}>{result.dir}</span>
      </div>
    ) : null}
  </div>
);

// ---------------------------------------------------------------------------------------------------------------------
// The one diagram: the import graph and where "use client" draws the line
// ---------------------------------------------------------------------------------------------------------------------
const INK = '#1F2933';
const BLUE = '#2F6FE0';
const BLUE_BG = '#E6EFFE';
export type GraphState = {
  show: number;
  hide: number;
  boxAt: [number, number, number, number]; // events page, EventCard, SaveButton, "files it imports"
  arrowAt: [number, number, number];
  arrowFocus: {from: number; to: number};
  saveBlue: number; // SaveButton (and the files it imports) turn blue
  serverFocus: {from: number; to: number}; // page + card: a grey "server" outline
  tagMove: number; // the "use client" tag slides from SaveButton to EventCard; EventCard turns blue
  parcel: number; // a parcel "event" moves along the first arrow
};
export const ImportGraph: React.FC<{f: number; s: GraphState}> = ({f, s}) => {
  const o = Math.min(fade(f, s.show, 15), 1 - fade(f, s.hide, 15));
  if (o <= 0) return null;
  const BW = 360;
  const BH = 190;
  const Y = 380;
  const X = [60, 540, 1020, 1500];
  const T = ['events page', 'EventCard', 'SaveButton', 'files it imports'];
  const built = (at: number) => {
    const t = prog(f, at, at + 14);
    return {opacity: t, transform: `translateY(${(1 - t) * 16}px)`};
  };
  const blueT = (i: number) => (i >= 2 ? prog(f, s.saveBlue, s.saveBlue + 14) : i === 1 ? prog(f, s.tagMove + 10, s.tagMove + 24) : 0);
  const mix = (a: string, b: string, t: number) => {
    const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a);
    const B = p(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
  };
  const tagT = prog(f, s.tagMove, s.tagMove + 20);
  const tagX = X[2] + (X[1] - X[2]) * (1 - Math.pow(1 - tagT, 3));
  const tagShown = f >= s.saveBlue;
  const pT = prog(f, s.parcel, s.parcel + 40);
  const arrowFocus = f >= s.arrowFocus.from && f < s.arrowFocus.to;
  const serverFocus = f >= s.serverFocus.from && f < s.serverFocus.to;
  const serverBoxes = f >= s.tagMove + 10 ? 1 : 2; // after the move only the page stays on the server
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>
      {T.map((t, i) => {
        const b = blueT(i);
        const faint = i === 3;
        return (
          <div
            key={t}
            style={{
              position: 'absolute',
              left: X[i],
              top: Y,
              width: BW,
              height: BH,
              border: `4px ${faint ? 'dashed' : 'solid'} ${mix(INK, BLUE, b)}`,
              borderRadius: 22,
              boxSizing: 'border-box',
              background: mix('#FFFFFF', BLUE_BG, b),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: faint ? 44 : 50,
              fontWeight: 700,
              fontFamily: i === 1 || i === 2 ? MONO : FONT,
              color: faint ? '#6B7480' : INK,
              ...built(s.boxAt[i]),
            }}
          >
            {t}
          </div>
        );
      })}
      {[0, 1, 2].map((i) => {
        const x1 = X[i] + BW + 14;
        const x2 = X[i + 1] - 14;
        const y = Y + BH / 2;
        const t = prog(f, s.arrowAt[i], s.arrowAt[i] + 18);
        const xe = x1 + (x2 - x1) * t;
        return (
          <React.Fragment key={i}>
            <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
              {arrowFocus && t > 0.9 ? <rect x={x1 - 14} y={y - 82} width={x2 - x1 + 28} height={120} rx={16} fill="none" stroke={K.focusBar} strokeWidth={5} /> : null}
              {t > 0 ? <line x1={x1} y1={y} x2={xe - 10} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
              {t > 0.9 ? <path d={`M ${x2} ${y} l -24 -16 l 0 32 z`} fill={INK} /> : null}
            </svg>
            <div style={{position: 'absolute', left: x1, width: x2 - x1, top: y - 66, textAlign: 'center', fontSize: 28, fontWeight: 600, color: '#4B5563', opacity: prog(f, s.arrowAt[i] + 10, s.arrowAt[i] + 22)}}>imports</div>
          </React.Fragment>
        );
      })}
      {tagShown ? (
        <div style={{position: 'absolute', left: tagX + BW / 2 - 110, top: Y - 34, width: 220, height: 56, borderRadius: 28, background: BLUE, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700, fontVariantLigatures: 'none', opacity: prog(f, s.saveBlue, s.saveBlue + 12)}}>
          "use client"
        </div>
      ) : null}
      {f >= s.saveBlue + 8 ? (
        <div style={{position: 'absolute', left: X[serverBoxes], width: X[3] + BW - X[serverBoxes], top: Y + BH + 40, textAlign: 'center', fontSize: 40, fontWeight: 700, color: BLUE, opacity: prog(f, s.saveBlue + 8, s.saveBlue + 20)}}>browser</div>
      ) : null}
      {f >= s.serverFocus.from ? (
        <div style={{position: 'absolute', left: X[0], width: X[serverBoxes - 1] + BW - X[0], top: Y + BH + 40, textAlign: 'center', fontSize: 40, fontWeight: 700, color: '#6B7480', opacity: prog(f, s.serverFocus.from, s.serverFocus.from + 12)}}>server</div>
      ) : null}
      {serverFocus ? <div style={{position: 'absolute', left: X[0] - 22, top: Y - 22, width: X[serverBoxes - 1] + BW - X[0] + 44, height: BH + 44, border: '5px solid #9AA3AE', borderRadius: 32, boxShadow: '0 0 0 8px rgba(154,163,174,0.18)'}} /> : null}
      {f >= s.parcel && pT < 1 ? (
        <div style={{position: 'absolute', left: X[0] + BW / 2 - 70 + (X[1] - X[0]) * (1 - Math.pow(1 - pT, 2)), top: Y - 116, width: 140, height: 64, borderRadius: 12, background: '#F5B841', border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700, opacity: prog(f, s.parcel, s.parcel + 6)}}>event</div>
      ) : null}
      {f >= s.parcel + 40 ? (
        <div style={{position: 'absolute', left: X[1] + BW / 2 - 70, top: Y - 116, width: 140, height: 64, borderRadius: 12, background: '#F5B841', border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 700}}>event</div>
      ) : null}
    </div>
  );
};

/** A focus ring in page-area coordinates (for drawn Chrome UI such as the find bar). */
export const Ring: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => <div style={{...RING, left: x, top: y, width: w, height: h, borderRadius: 12, zIndex: 8}} />;
