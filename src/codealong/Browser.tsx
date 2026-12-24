/**
 * Browser window showing a REAL screenshot (captured from the running app). Neutral chrome: one tab and an address bar.
 * `view` picks the part of the screenshot to show (in screenshot pixels), so the result is big enough to read;
 * `focus` draws one box around the thing being talked about. A new screenshot cross-fades in at `swapAt`.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONT, K} from './tokens';
import {fade} from './timeline';

export type Rect = {x: number; y: number; w: number; h: number};

export const BROWSER_BAR = 50;
export const BROWSER_URL = 64;
/** Where a point of the screenshot lands inside the browser window (window coordinates). */
export const shotToWindow = (w: number, h: number, view: Rect, x: number, y: number) => {
  const cw = w;
  const ch = h - BROWSER_BAR - BROWSER_URL;
  const scale = Math.min(cw / view.w, ch / view.h);
  const ox = (cw - view.w * scale) / 2 - view.x * scale;
  const oy = (ch - view.h * scale) / 2 - view.y * scale;
  return {x: ox + x * scale, y: BROWSER_BAR + BROWSER_URL + oy + y * scale, scale};
};

export const BrowserWindow: React.FC<{
  w: number;
  h: number;
  f: number;
  tabTitle: string;
  url: string; // what is typed in the address bar so far
  typingUrl?: boolean;
  urlFocus?: boolean;
  shot?: string | null; // public/ path; null = blank page
  prevShot?: string | null;
  prevView?: Rect; // the previous screenshot's crop, when it differs
  swapAt?: number;
  shotSize?: {w: number; h: number};
  view?: Rect;
  /** The focus box, in screenshot pixels. Opt-in `pad` (screen px): a tight box with the same gap on every side and the
   * border outside it, for text lines that sit close together (V01N fix round 1). Without `pad` the box is as before. */
  focus?: (Rect & {pad?: number}) | null;
  prevShotSize?: {w: number; h: number}; // the previous screenshot's size, when it differs (e.g. a narrower window)
  /** The tab title changes (e.g. after a metadata edit): the old title cross-fades into tabTitle at tabSwapAt. */
  prevTabTitle?: string;
  tabSwapAt?: number;
  tabFocus?: boolean; // outline the tab (its title is being talked about)
  /** A second tab (e.g. View Page Source opens one); when given it is the active tab. */
  secondTab?: string | null;
  /** Chrome's find bar (⌘F), top right under the address bar. */
  find?: {query: string; typing?: boolean; count?: string; opacity?: number} | null;
  /** The find match, in screenshot pixels: drawn as Chrome's orange match highlight. */
  match?: Rect | null;
  /** Anything drawn over the page area (e.g. the right-click menu), in window coordinates. */
  overlay?: React.ReactNode;
  /** Opt-in: Chrome's back / forward / reload buttons left of the address field (132 px). */
  navButtons?: boolean;
  /** Opt-in: underline characters [from, to) of the address (e.g. the path part). */
  urlUnderline?: [number, number] | null;
  /** Opt-in: a long address stays on one line (the font shrinks to fit the field) instead of wrapping. */
  urlFit?: boolean;
}> = (p) => {
  const barH = BROWSER_BAR;
  const urlH = BROWSER_URL;
  const cw = p.w;
  const ch = p.h - barH - urlH;
  const S = p.shotSize ?? {w: 1280, h: 800};
  const v = p.view ?? {x: 0, y: 0, w: S.w, h: S.h};
  const place = (vv: Rect) => {
    const scale = Math.min(cw / vv.w, ch / vv.h);
    return {scale, ox: (cw - vv.w * scale) / 2 - vv.x * scale, oy: (ch - vv.h * scale) / 2 - vv.y * scale};
  };
  const {scale, ox, oy} = place(v);
  const a = p.swapAt === undefined ? 1 : fade(p.f, p.swapAt, 10);
  const img = (src: string, opacity: number, vv: Rect = v, SS = S) => {
    const q = place(vv);
    return <Img src={staticFile(src)} style={{position: 'absolute', left: q.ox, top: q.oy, width: SS.w * q.scale, height: SS.h * q.scale, opacity}} />;
  };
  const tabA = p.tabSwapAt === undefined || p.prevTabTitle === undefined ? 1 : fade(p.f, p.tabSwapAt, 10);
  const tabStyle = (active: boolean): React.CSSProperties => ({
    position: 'relative',
    height: 40,
    padding: '0 22px',
    background: active ? '#FFFFFF' : 'transparent',
    borderRadius: '10px 10px 0 0',
    display: 'flex',
    alignItems: 'center',
    fontSize: 20,
    color: active ? '#3C4043' : '#5F6368',
    maxWidth: 360,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  });
  return (
    <div style={{width: p.w, height: p.h, background: '#FFFFFF', borderRadius: 14, border: `1px solid ${K.border}`, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', fontFamily: FONT}}>
      <div style={{height: barH, background: '#DEE1E6', display: 'flex', alignItems: 'flex-end', padding: '0 14px', gap: 9}}>
        <div style={{display: 'flex', gap: 8, alignSelf: 'center', marginRight: 10}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <span key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
          ))}
        </div>
        <div style={{...tabStyle(!p.secondTab), outline: p.tabFocus ? `3px solid ${K.focusBar}` : undefined, outlineOffset: -3}}>
          {tabA < 1 ? <span style={{position: 'absolute', left: 22, opacity: 1 - tabA}}>{p.prevTabTitle}</span> : null}
          <span style={{opacity: tabA}}>{p.tabTitle}</span>
        </div>
        {p.secondTab ? <div style={tabStyle(true)}>{p.secondTab}</div> : null}
      </div>
      <div style={{height: urlH, background: '#FFFFFF', display: 'flex', alignItems: 'center', padding: '0 18px', borderBottom: '1px solid #E3E5E8'}}>
        {p.navButtons ? (
          <div style={{width: 132, flex: 'none', display: 'flex', alignItems: 'center', gap: 14, color: '#5F6368'}}>
            {['M15 5 L8 12 L15 19 M8 12 H21', 'M9 5 L16 12 L9 19 M16 12 H3', 'M19 12 A7 7 0 1 1 16.5 6.6 M19 4 V9 H14'].map((d, i) => (
              <svg key={i} width={32} height={32} viewBox="0 0 24 24" style={{opacity: i === 1 ? 0.45 : 1}}>
                <path d={d} fill="none" stroke="#5F6368" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ))}
          </div>
        ) : null}
        <div
          style={{
            flex: 1,
            height: 46,
            borderRadius: 23,
            background: '#F1F3F4',
            display: 'flex',
            alignItems: 'center',
            padding: '0 22px',
            fontSize: p.urlFit ? Math.min(28, Math.floor((p.w - 36 - (p.navButtons ? 132 : 0) - 50) / (Math.max(1, p.url.length) * 0.56))) : 28,
            ...(p.urlFit ? {whiteSpace: 'nowrap' as const, overflow: 'hidden'} : {}),
            color: '#202124',
            outline: p.urlFocus ? `3px solid ${K.focusBar}` : undefined,
          }}
        >
          {p.urlUnderline ? (
            <span>
              {p.url.slice(0, p.urlUnderline[0])}
              <span style={{textDecoration: 'underline', textDecorationColor: K.focusBar, textDecorationThickness: 4, textUnderlineOffset: 7}}>{p.url.slice(p.urlUnderline[0], p.urlUnderline[1])}</span>
              {p.url.slice(p.urlUnderline[1])}
            </span>
          ) : (
            <span>{p.url}</span>
          )}
          {p.typingUrl ? <span style={{width: 2, height: 30, background: '#202124', marginLeft: 2}} /> : null}
        </div>
      </div>
      <div style={{position: 'relative', width: cw, height: ch, overflow: 'hidden', background: '#FAFAFA'}}>
        {p.prevShot && a < 1 ? img(p.prevShot, 1, p.prevView ?? v, p.prevShotSize ?? S) : null}
        {p.shot ? img(p.shot, a) : null}
        {p.focus && p.focus.pad !== undefined ? (
          <div
            style={{
              position: 'absolute',
              boxSizing: 'border-box',
              left: ox + p.focus.x * scale - p.focus.pad - 4,
              top: oy + p.focus.y * scale - p.focus.pad - 4,
              width: p.focus.w * scale + 2 * p.focus.pad + 8,
              height: p.focus.h * scale + 2 * p.focus.pad + 8,
              borderRadius: Math.min(12, p.focus.pad + 6),
              border: `4px solid ${K.focusBar}`,
              boxShadow: '0 0 0 3px rgba(79,140,255,0.18)',
            }}
          />
        ) : p.focus ? (
          <div
            style={{
              position: 'absolute',
              left: ox + p.focus.x * scale - 10,
              top: oy + p.focus.y * scale - 10,
              width: p.focus.w * scale + 20,
              height: p.focus.h * scale + 20,
              borderRadius: 12,
              border: `4px solid ${K.focusBar}`,
              boxShadow: '0 0 0 6px rgba(79,140,255,0.18)',
            }}
          />
        ) : null}
        {p.match ? (
          <div style={{position: 'absolute', left: ox + p.match.x * scale - 2, top: oy + p.match.y * scale - 2, width: p.match.w * scale + 4, height: p.match.h * scale + 4, background: 'rgba(255,150,50,0.55)', borderRadius: 2}} />
        ) : null}
        {p.find ? <FindBar {...p.find} /> : null}
        {p.overlay}
      </div>
    </div>
  );
};

/** Chrome's find bar: a small box under the address bar, right side. */
const FindBar: React.FC<{query: string; typing?: boolean; count?: string; opacity?: number}> = ({query, typing, count, opacity = 1}) => (
  <div
    style={{
      position: 'absolute',
      right: 24,
      top: 6,
      width: 470,
      height: 62,
      background: '#FFFFFF',
      borderRadius: 10,
      boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 18px',
      gap: 16,
      fontSize: 26,
      color: '#202124',
      opacity,
      zIndex: 6,
    }}
  >
    <div style={{flex: 1, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden'}}>
      <span>{query}</span>
      {typing ? <span style={{width: 2, height: 30, background: '#202124', marginLeft: 2}} /> : null}
    </div>
    <span style={{color: '#5F6368', fontSize: 22}}>{count ?? ''}</span>
    <span style={{width: 1, height: 34, background: '#DADCE0'}} />
    <span style={{color: '#5F6368', fontSize: 22}}>⌃</span>
    <span style={{color: '#5F6368', fontSize: 22, transform: 'rotate(180deg)'}}>⌃</span>
    <span style={{color: '#5F6368', fontSize: 26}}>×</span>
  </div>
);

/** The browser's right-click menu on a page (light, like Chrome on macOS). x, y in window coordinates. */
export const PageMenu: React.FC<{x: number; y: number; items: string[]; hi?: number; opacity?: number}> = ({x, y, items, hi, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 300, padding: '6px 0', background: '#F6F6F6', border: '1px solid rgba(0,0,0,0.16)', borderRadius: 10, boxShadow: '0 12px 30px rgba(0,0,0,0.25)', fontFamily: FONT, fontSize: 24, color: '#202124', opacity, zIndex: 7}}>
    {items.map((t, i) =>
      t === '-' ? (
        <div key={i} style={{height: 1, background: 'rgba(0,0,0,0.12)', margin: '5px 10px'}} />
      ) : (
        <div key={i} style={{height: 40, display: 'flex', alignItems: 'center', padding: '0 18px', margin: '0 6px', borderRadius: 6, whiteSpace: 'nowrap', color: i === hi ? '#FFFFFF' : '#202124', background: i === hi ? '#3478F6' : undefined}}>
          {t}
        </div>
      ),
    )}
  </div>
);
