/**
 * Episode-2 screen pieces that the code-along kit doesn't have. Lesson-level only (nothing in ../../codealong changes):
 * - DevToolsNetwork: Chrome DevTools docked at the bottom of the page, Network tab. The rows are the REAL rows recorded
 *   by CDP on the 16.5.2 app (lessons/V02NB/captures/facts.json); a CDP screenshot can't show DevTools, so it is drawn.
 * - ChromeLinkMenu: Chrome's right-click menu on a link (macOS, light).
 * - IncognitoWindow: a private window (dark Chrome toolbar) showing a real capture.
 * - PlatesDiagram: the one diagram of part 2 (browser history as a stack of plates), white like the kit's DiagramScreen.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONT, K, MONO} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';
import type {Rect} from '../../codealong';

// ---------------------------------------------------------------------------------------------------------------------
// DevTools, Network tab
// ---------------------------------------------------------------------------------------------------------------------
export type NetRow = {url: string; method?: string; type: string; status: number};
/** Chrome's Name column: the last path segment plus the query. */
export const netName = (url: string) => {
  const [p, q] = url.split('?');
  const seg = p.split('/').filter(Boolean).pop() ?? 'localhost';
  return decodeURIComponent(seg) + (q ? `?${q}` : '');
};
const TYPE: Record<string, string> = {Document: 'document', Font: 'font', Stylesheet: 'stylesheet', Script: 'script', Fetch: 'fetch'};
export const DEV_TAB_H = 44;
export const DEV_BAR_H = 44;
export const DEV_HEAD_H = 36;
export const DEV_ROW_H = 36;
/** The clear button (⃠) in window coordinates, for a panel whose top is `top` (window coordinates); k = size factor. */
export const devClearBtn = (top: number, k = 1) => ({x: 18 * k + 18 * k + 18 * k + 13 * k, y: top + (DEV_TAB_H + DEV_BAR_H / 2) * k});
/** The Network tab label in window coordinates. */
export const devNetworkTab = (top: number, k = 1) => ({x: (14 + 3 * 15 * 2 + 300) * k * 0.86, y: top + (DEV_TAB_H / 2) * k});

export const DevToolsNetwork: React.FC<{
  w: number;
  top: number; // panel top, window coordinates
  bottom: number; // panel bottom (the window's bottom)
  f: number;
  rows: NetRow[];
  rowsFrom?: number; // the rows appear one by one from this frame
  network?: boolean; // the Network tab is chosen (false: Elements is chosen, the list is not shown)
  focus?: [number, number] | null; // outline rows i0..i1 (indexes into `rows`)
  outline?: boolean; // outline the whole list area
  scroll?: number; // first row shown
  k?: number; // size factor (a smaller panel in the split view)
  opacity?: number;
  method?: boolean; // opt-in (V02NC): a Method column after Name
  headFocus?: string | null; // opt-in (V02NC): outline one column header (e.g. 'Status')
  cellFocus?: {row: number; col: string} | null; // opt-in (V02NC): outline one cell
}> = ({w, top, bottom, f, rows, rowsFrom = -1e9, network = true, focus, outline, scroll = 0, k = 1, opacity = 1, method, headFocus, cellFocus}) => {
  const h = bottom - top;
  const TAB = DEV_TAB_H * k;
  const BAR = DEV_BAR_H * k;
  const HEAD = DEV_HEAD_H * k;
  const ROW = DEV_ROW_H * k;
  const FOOT = 34 * k;
  const n = Math.max(0, Math.min(rows.length, Math.floor((f - rowsFrom) / 2) + 1));
  const listH = h - TAB - BAR - HEAD - FOOT;
  const fit = Math.max(1, Math.floor(listH / ROW));
  const shown = rows.slice(0, n).slice(scroll, scroll + fit);
  const cols = method ? [w * 0.5, w * 0.13, w * 0.13, w * 0.24] : [w * 0.62, w * 0.14, w * 0.24];
  const heads = method ? ['Name', 'Method', 'Status', 'Type'] : ['Name', 'Status', 'Type'];
  const colX = (c: string) => cols.slice(0, heads.indexOf(c)).reduce((a, b) => a + b, 0);
  const ring: React.CSSProperties = {position: 'absolute', border: `4px solid ${K.focusBar}`, borderRadius: 8, boxShadow: '0 0 0 6px rgba(79,140,255,0.15)', boxSizing: 'border-box'};
  const tabs = ['Elements', 'Console', 'Sources', 'Network', 'Performance', 'Memory', 'Application'];
  const cell: React.CSSProperties = {padding: '0 12px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', boxSizing: 'border-box'};
  return (
    <div style={{position: 'absolute', left: 0, top, width: w, height: h, background: '#FFFFFF', borderTop: '2px solid #CBCDD1', fontFamily: FONT, color: '#1F1F1F', opacity, overflow: 'hidden'}}>
      <div style={{height: TAB, display: 'flex', alignItems: 'stretch', background: '#F1F3F4', borderBottom: '1px solid #D7D9DC', fontSize: 19 * k, paddingLeft: 14 * k}}>
        {tabs.map((t) => {
          const on = network ? t === 'Network' : t === 'Elements';
          return (
            <div key={t} style={{padding: `0 ${15 * k}px`, display: 'flex', alignItems: 'center', color: on ? '#1A73E8' : '#474747', borderBottom: on ? '3px solid #1A73E8' : '3px solid transparent'}}>
              {t}
            </div>
          );
        })}
      </div>
      {network ? (
        <>
          <div style={{height: BAR, display: 'flex', alignItems: 'center', gap: 18 * k, padding: `0 ${18 * k}px`, borderBottom: '1px solid #D7D9DC', fontSize: 18 * k, color: '#474747'}}>
            <span style={{width: 18 * k, height: 18 * k, borderRadius: 9 * k, background: '#D93025'}} />
            <svg width={26 * k} height={26 * k} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={8} fill="none" stroke="#5F6368" strokeWidth={2} />
              <path d="M6.5 17.5 L17.5 6.5" stroke="#5F6368" strokeWidth={2} />
            </svg>
            <span style={{border: '1px solid #C6C8CC', borderRadius: 6, padding: `${3 * k}px ${12 * k}px`, width: 200 * k, color: '#80868B'}}>Filter</span>
            <span>☐ Preserve log</span>
            <span>☐ Disable cache</span>
          </div>
          <div style={{height: HEAD, display: 'flex', alignItems: 'center', background: '#F8F9FA', borderBottom: '1px solid #D7D9DC', fontSize: 18 * k, color: '#474747'}}>
            {heads.map((c, i) => (
              <div key={c} style={{...cell, width: cols[i], borderRight: i < heads.length - 1 ? '1px solid #D7D9DC' : undefined}}>
                {c}
              </div>
            ))}
          </div>
          {shown.map((r, i) => (
            <div key={i} style={{height: ROW, display: 'flex', alignItems: 'center', fontSize: 19 * k, background: i % 2 ? '#F8F9FA' : '#FFFFFF', borderBottom: '1px solid #EEF0F2'}}>
              <div style={{...cell, width: cols[0], fontFamily: MONO, fontSize: 18 * k}}>{netName(r.url)}</div>
              {method ? <div style={{...cell, width: cols[1]}}>{r.method ?? 'GET'}</div> : null}
              <div style={{...cell, width: cols[method ? 2 : 1], color: r.status >= 400 ? '#D93025' : '#1F1F1F'}}>{r.status}</div>
              <div style={{...cell, width: cols[method ? 3 : 2]}}>{TYPE[r.type] ?? r.type.toLowerCase()}</div>
            </div>
          ))}
          {focus ? (
            <div
              style={{
                position: 'absolute',
                left: 4,
                width: w - 8,
                top: TAB + BAR + HEAD + (focus[0] - scroll) * ROW - 2,
                height: (Math.min(focus[1], scroll + shown.length - 1) - focus[0] + 1) * ROW + 4,
                border: `4px solid ${K.focusBar}`,
                borderRadius: 8,
                boxShadow: '0 0 0 6px rgba(79,140,255,0.15)',
              }}
            />
          ) : null}
          {headFocus ? <div style={{...ring, left: colX(headFocus) + 2, width: cols[heads.indexOf(headFocus)] - 4, top: TAB + BAR - 2, height: HEAD + 4}} /> : null}
          {cellFocus ? <div style={{...ring, left: colX(cellFocus.col) + 2, width: cols[heads.indexOf(cellFocus.col)] - 4, top: TAB + BAR + HEAD + (cellFocus.row - scroll) * ROW - 2, height: ROW + 4}} /> : null}
          {outline ? <div style={{position: 'absolute', left: 4, width: w - 8, top: TAB + BAR - 2, height: h - TAB - BAR - FOOT + 2, border: `4px solid ${K.focusBar}`, borderRadius: 8, boxShadow: '0 0 0 6px rgba(79,140,255,0.15)'}} /> : null}
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: FOOT, display: 'flex', alignItems: 'center', padding: `0 ${16 * k}px`, background: '#F1F3F4', borderTop: '1px solid #D7D9DC', fontSize: 17 * k, color: '#474747'}}>
            {n} requests
          </div>
        </>
      ) : (
        <div style={{padding: `${14 * k}px ${22 * k}px`, fontFamily: MONO, fontSize: 18 * k, color: '#881280'}}>
          {'<html lang="en" class="…">'}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Chrome's right-click menu on a link
// ---------------------------------------------------------------------------------------------------------------------
export const LINK_MENU = ['Open Link in New Tab', 'Open Link in New Window', 'Open Link in Incognito Window', '-', 'Save Link As…', 'Copy Link Address', '-', 'Inspect'];
export const ChromeLinkMenu: React.FC<{x: number; y: number; focus?: number | null; opacity?: number}> = ({x, y, focus, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 380, padding: '6px 0', background: 'rgba(246,246,246,0.98)', border: '1px solid rgba(0,0,0,0.18)', borderRadius: 10, boxShadow: '0 14px 40px rgba(0,0,0,0.28)', fontFamily: FONT, fontSize: 21, color: '#1F1F1F', opacity}}>
    {LINK_MENU.map((t, i) =>
      t === '-' ? (
        <div key={i} style={{height: 1, background: 'rgba(0,0,0,0.12)', margin: '6px 12px'}} />
      ) : (
        <div key={i} style={{position: 'relative', padding: '6px 20px'}}>
          {t}
          {focus === i ? <div style={{position: 'absolute', inset: '-1px 6px', border: `4px solid ${K.focusBar}`, borderRadius: 8, boxShadow: '0 0 0 6px rgba(79,140,255,0.15)'}} /> : null}
        </div>
      ),
    )}
  </div>
);

// ---------------------------------------------------------------------------------------------------------------------
// A private window
// ---------------------------------------------------------------------------------------------------------------------
export const IncognitoWindow: React.FC<{rect: Rect; shot: string; view: Rect; size: {w: number; h: number}; url: string; opacity: number}> = ({rect, shot, view, size, url, opacity}) => {
  const top = 50 + 64;
  const cw = rect.w;
  const ch = rect.h - top;
  const scale = Math.min(cw / view.w, ch / view.h);
  return (
    <div style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', opacity, fontFamily: FONT}}>
      <div style={{height: 50, background: '#202124', display: 'flex', alignItems: 'flex-end', padding: '0 0 0 92px'}}>
        <div style={{height: 40, padding: '0 22px', background: '#35363A', borderRadius: '10px 10px 0 0', display: 'flex', alignItems: 'center', color: '#E8EAED', fontSize: 20}}>Event Desk</div>
      </div>
      <div style={{height: 64, background: '#35363A', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px'}}>
        <div style={{flex: 1, height: 44, borderRadius: 22, background: '#202124', color: '#E8EAED', fontSize: 26, display: 'flex', alignItems: 'center', padding: '0 22px', fontFamily: FONT}}>{url}</div>
        <div style={{color: '#E8EAED', fontSize: 20, padding: '6px 14px', borderRadius: 16, background: '#4A4C50'}}>Incognito</div>
      </div>
      <div style={{position: 'absolute', left: 0, top, width: cw, height: ch, overflow: 'hidden'}}>
        <Img src={staticFile(shot)} style={{position: 'absolute', left: (cw - view.w * scale) / 2 - view.x * scale, top: (ch - view.h * scale) / 2 - view.y * scale, width: size.w * scale, height: size.h * scale}} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Browser history as a stack of plates (white diagram screen, like the kit's DiagramScreen)
// ---------------------------------------------------------------------------------------------------------------------
const INK = '#1F2933';
export type PlateEvent = {at: number; push?: string; pop?: boolean; reset?: string[]; replace?: string};
/** Plates bottom-up; each event changes the stack. `focus`: outline the top plate (from, to). */
export const PlatesDiagram: React.FC<{f: number; show: number; hide: number; events: PlateEvent[]; focus?: {from: number; to: number}[]; caption?: {from: number; to: number; text: string}[]}> = ({f, show, hide, events, focus, caption}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  // replay the events up to f; remember when each plate arrived (and plates leaving)
  type P = {label: string; at: number; leaving?: number};
  let stack: P[] = [];
  let leaving: (P & {index: number})[] = [];
  for (const e of events) {
    if (e.at > f) break;
    if (e.reset) {
      stack = e.reset.map((l) => ({label: l, at: e.at}));
      leaving = [];
    }
    if (e.push) stack.push({label: e.push, at: e.at});
    if (e.pop && stack.length) leaving.push({...stack.pop()!, leaving: e.at, index: stack.length});
    if (e.replace && stack.length) {
      leaving.push({...stack[stack.length - 1], leaving: e.at, index: stack.length - 1});
      stack[stack.length - 1] = {label: e.replace, at: e.at + 8};
    }
  }
  const PW = 640;
  const PH = 84;
  const GAP = 14;
  const base = 860;
  const x = (1920 - PW) / 2;
  const yOf = (i: number) => base - (i + 1) * PH - i * GAP;
  const plate = (p: P, i: number, extra: React.CSSProperties, key: string, isTop: boolean) => {
    const t = prog(f, p.at, p.at + 12);
    const isFocus = isTop && (focus ?? []).some((q) => f >= q.from && f < q.to);
    return (
      <div
        key={key}
        style={{position: 'absolute', left: x, top: yOf(i), width: PW, height: PH, border: `4px solid ${INK}`, borderRadius: 42, boxSizing: 'border-box', background: '#F1F4F8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 40, color: INK, opacity: t, transform: `translateY(${(1 - t) * -40}px)`, boxShadow: isFocus ? `0 0 0 8px ${K.focusBar}, 0 0 0 16px rgba(79,140,255,0.15)` : undefined, ...extra}}
      >
        {p.label}
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 54, fontWeight: 700}}>The browser's history</div>
      {stack.map((p, i) => plate(p, i, {}, `s${i}-${p.label}`, i === stack.length - 1))}
      {leaving.map((p) => {
        const t = prog(f, p.leaving!, p.leaving! + 16);
        if (t >= 1) return null;
        return plate(p, p.index, {opacity: 1 - t, transform: `translateY(${-t * 120}px)`}, `l${p.index}-${p.label}-${p.leaving}`, false);
      })}
      {(caption ?? [])
        .filter((c) => f >= c.from && f < c.to)
        .map((c) => (
          <div key={c.text} style={{position: 'absolute', left: x + PW + 60, top: 420, fontSize: 48, fontWeight: 700, opacity: prog(f, c.from, c.from + 10)}}>
            {c.text}
          </div>
        ))}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// V02NC: DevTools on the Elements tab (a real DOM tree, drawn) and on the Console tab
// ---------------------------------------------------------------------------------------------------------------------
const DEV_TABS = ['Elements', 'Console', 'Sources', 'Network', 'Performance', 'Memory', 'Application'];
const DevTabBar: React.FC<{on: string; k: number}> = ({on, k}) => (
  <div style={{height: DEV_TAB_H * k, display: 'flex', alignItems: 'stretch', background: '#F1F3F4', borderBottom: '1px solid #D7D9DC', fontSize: 19 * k, paddingLeft: 14 * k}}>
    {DEV_TABS.map((t) => (
      <div key={t} style={{padding: `0 ${15 * k}px`, display: 'flex', alignItems: 'center', color: t === on ? '#1A73E8' : '#474747', borderBottom: t === on ? '3px solid #1A73E8' : '3px solid transparent'}}>
        {t}
      </div>
    ))}
  </div>
);
/** One line of the Elements tree: coloured parts. */
export type ElLine = {depth: number; arrow?: '▶' | '▼' | ''; parts: {t: string; c: 'tag' | 'attr' | 'val' | 'txt' | 'com'}[]};
const EL_C = {tag: '#881280', attr: '#994500', val: '#1A1AA6', txt: '#1F1F1F', com: '#236E25'};
export const DevToolsElements: React.FC<{w: number; top: number; bottom: number; lines: ElLine[]; focus?: [number, number] | null; k?: number; opacity?: number}> = ({w, top, bottom, lines, focus, k = 1, opacity = 1}) => {
  const ROW = 34 * k;
  const PAD = 10 * k;
  return (
    <div style={{position: 'absolute', left: 0, top, width: w, height: bottom - top, background: '#FFFFFF', borderTop: '2px solid #CBCDD1', fontFamily: FONT, color: '#1F1F1F', opacity, overflow: 'hidden'}}>
      <DevTabBar on="Elements" k={k} />
      <div style={{position: 'relative', paddingTop: PAD}}>
        {lines.map((l, i) => (
          <div key={i} style={{height: ROW, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontVariantLigatures: 'none', fontFamily: MONO, fontSize: 18 * k, paddingLeft: (14 + l.depth * 22) * k}}>
            <span style={{display: 'inline-block', width: 18 * k, flexShrink: 0, color: '#5F6368', fontSize: 13 * k}}>{l.arrow ?? ''}</span>
            {l.parts.map((p, j) => (
              <span key={j} style={{color: EL_C[p.c]}}>
                {p.t}
              </span>
            ))}
          </div>
        ))}
        {focus ? (
          <div style={{position: 'absolute', left: 4, width: w - 8, top: PAD + focus[0] * ROW - 2, height: (focus[1] - focus[0] + 1) * ROW + 4, border: `4px solid ${K.focusBar}`, borderRadius: 8, boxShadow: '0 0 0 6px rgba(79,140,255,0.15)'}} />
        ) : null}
      </div>
    </div>
  );
};
export type ConsoleLine = {kind: 'info' | 'log' | 'in' | 'out'; text: string};
export const DevToolsConsole: React.FC<{w: number; top: number; bottom: number; lines: ConsoleLine[]; typing?: string; k?: number; opacity?: number}> = ({w, top, bottom, lines, typing, k = 1, opacity = 1}) => {
  const ROW = 36 * k;
  const row: React.CSSProperties = {minHeight: ROW, display: 'flex', alignItems: 'center', gap: 10 * k, padding: `0 ${14 * k}px`, borderBottom: '1px solid #EEF0F2', fontVariantLigatures: 'none', fontFamily: MONO, fontSize: 18 * k, whiteSpace: 'pre-wrap', wordBreak: 'break-all'};
  const mark = (kind: ConsoleLine['kind']) => (kind === 'in' ? '›' : kind === 'out' ? '‹' : '');
  return (
    <div style={{position: 'absolute', left: 0, top, width: w, height: bottom - top, background: '#FFFFFF', borderTop: '2px solid #CBCDD1', fontFamily: FONT, color: '#1F1F1F', opacity, overflow: 'hidden'}}>
      <DevTabBar on="Console" k={k} />
      <div style={{height: DEV_BAR_H * k, display: 'flex', alignItems: 'center', gap: 16 * k, padding: `0 ${16 * k}px`, borderBottom: '1px solid #D7D9DC', fontSize: 18 * k, color: '#474747'}}>
        <span>top ▾</span>
        <span style={{border: '1px solid #C6C8CC', borderRadius: 6, padding: `${3 * k}px ${12 * k}px`, width: 160 * k, color: '#80868B'}}>Filter</span>
        <span>Default levels ▾</span>
      </div>
      {lines.map((l, i) => (
        <div key={i} style={{...row, color: l.kind === 'out' ? '#1A1AA6' : l.kind === 'info' ? '#474747' : '#1F1F1F'}}>
          <span style={{width: 14 * k, color: '#80868B'}}>{mark(l.kind)}</span>
          <span>{l.text}</span>
        </div>
      ))}
      {typing !== undefined ? (
        <div style={{...row, borderBottom: 'none'}}>
          <span style={{width: 14 * k, color: '#1A73E8'}}>›</span>
          <span>{typing}</span>
          <span style={{width: 2, height: 22 * k, background: '#1F1F1F'}} />
        </div>
      ) : null}
    </div>
  );
};
