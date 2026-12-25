/**
 * The code editor window: file tree (left), tabs, code with line numbers, an optional built-in terminal panel.
 * Code is never cut short on purpose: like a real editor, a long line simply runs past the right edge.
 * The line being talked about gets a soft band and a left bar; other lines dim a little (one focus at a time).
 */
import React from 'react';
import {FONT, MONO, K, SIZE, CH} from './tokens';
import {Lang, tokenize} from './syntax';
import {FileTree, TreeItem} from './FileTree';
import {TerminalView, TermStep} from './Terminal';
import type {Pos} from './typing';

export type Tab = {path: string; name: string; dirty?: boolean; hint?: string /* dim folder name, when two tabs share a name */};

export type EditorProps = {
  w: number;
  h: number;
  f: number;
  project: string;
  tree: TreeItem[] | null;
  treeReveal?: number;
  treeFocus?: string | 'ALL';
  sidebar: number; // sidebar width (0 = hidden)
  tabs: Tab[];
  activeTab?: string;
  tabFocus?: boolean; // highlight the active tab (the unsaved dot)
  text?: string; // the active file's text
  lang?: Lang;
  scrollTop?: number; // first visible line (0-based, may be fractional)
  focus?: [number, number]; // 1-based, inclusive
  cursor?: Pos | null;
  selection?: {from: Pos; to: Pos} | null;
  typing?: boolean;
  panel?: number; // terminal panel height (0 = closed)
  panelSteps?: TermStep[];
  panelFocus?: string;
  panelScrollUp?: number;
  codeSize?: number;
  breadcrumb?: string; // path line under the tabs, e.g. "app › page.tsx"
  wrap?: boolean; // soft wrap long lines (like VS Code's word wrap), so no line runs off the right edge
  sidebarSlot?: React.ReactNode; // drawn over the file tree (context menu)
  /** Red error underlines (TypeScript), like VS Code's squiggle. line is 1-based, from/to are 0-based columns. */
  squiggles?: Squiggle[];
  /** The hover box that opens over a squiggle (real tsc text). */
  hover?: Hover | null;
  /** A box around a few characters of one line (one word), when a whole-line band would say too much. */
  wordFocus?: Squiggle | null;
  /** Tabs get a fixed width (tabWidth) and the strip scrolls so the active tab is always in view (many tabs open). */
  tabsFixed?: boolean;
  /** Opt-in: the terminal panel's "+" button and, with two or more terminals, their names (VS Code's terminal list). */
  panelTabs?: string[];
  panelActive?: number;
  panelPlus?: boolean;
  /** Opt-in: the panel draws "◐" as an SVG half circle (TerminalView `glyphs`). */
  panelGlyphs?: boolean;
  /** Opt-in: outline the path line under the tabs (the breadcrumb is being talked about). */
  breadcrumbFocus?: boolean;
};

export type Squiggle = {line: number; from: number; to: number};
export type Hover = {line: number; col: number; text: string; code?: string; opacity?: number};

/** A tab's width when tabsFixed is on (also used by lessons to aim the pointer at a tab). */
export const tabWidth = (t: Tab) => Math.round(44 + t.name.length * SIZE.tab * 0.56 + (t.hint ? t.hint.length * (SIZE.tab - 4) * 0.56 + 8 : 0) + 14 + 18 + 2);
/** How far the tab strip is scrolled so that the active tab fits (tabsFixed). */
export const tabScroll = (tabs: Tab[], active: string | undefined, stripW: number) => {
  let x = 0;
  for (const t of tabs) {
    const w = tabWidth(t);
    if (t.path === active) return Math.max(0, x + w - stripW + 24);
    x += w;
  }
  return 0;
};

/** One screen row of a (possibly wrapped) code line. */
type Row = {line: number; start: number; end: number; indent: number; first: boolean};

/** Soft wrap like VS Code (wrappingIndent "same"): break after a space when possible; continuation rows keep the line's indent. */
export const wrapRows = (lines: string[], cols: number, wrap: boolean): Row[] => {
  const rows: Row[] = [];
  lines.forEach((ln, i) => {
    if (!wrap || ln.length <= cols) {
      rows.push({line: i, start: 0, end: ln.length, indent: 0, first: true});
      return;
    }
    const lead = Math.min((ln.match(/^\s*/) ?? [''])[0].length, Math.floor(cols / 2));
    let start = 0;
    let first = true;
    while (start < ln.length) {
      const indent = first ? 0 : lead;
      const avail = cols - indent;
      if (ln.length - start <= avail) {
        rows.push({line: i, start, end: ln.length, indent, first});
        break;
      }
      let cut = ln.lastIndexOf(' ', start + avail - 1) + 1;
      if (cut <= start + Math.max(4, lead - start)) cut = start + avail;
      rows.push({line: i, start, end: cut, indent, first});
      start = cut;
      first = false;
    }
  });
  return rows;
};

const TabView: React.FC<{tab: Tab; active: boolean; focus: boolean; fixed?: boolean}> = ({tab, active, focus, fixed}) => (
  <div
    style={{
      width: fixed ? tabWidth(tab) : undefined,
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      flex: 'none',
      whiteSpace: 'nowrap',
      padding: '0 22px',
      height: '100%',
      fontSize: SIZE.tab,
      fontFamily: FONT,
      color: active ? '#FFFFFF' : K.dim,
      background: active ? K.win : 'transparent',
      borderTop: active ? `2px solid ${K.focusBar}` : '2px solid transparent',
      borderRight: `1px solid ${K.border}`,
      outline: focus ? `3px solid ${K.focusBar}` : undefined,
      outlineOffset: -3,
      boxShadow: focus ? `inset 0 0 0 999px ${K.focus}` : undefined,
    }}
  >
    <span>{tab.name}</span>
    {tab.hint ? <span style={{color: K.faint, fontSize: SIZE.tab - 4, marginLeft: -6}}>{tab.hint}</span> : null}
    <span style={{width: 18, display: 'flex', justifyContent: 'center'}}>
      {tab.dirty ? <span style={{width: 14, height: 14, borderRadius: 7, background: '#FFFFFF'}} /> : <span style={{color: K.faint, fontSize: 22}}>×</span>}
    </span>
  </div>
);

export const EditorWindow: React.FC<EditorProps> = (p) => {
  const size = p.codeSize ?? SIZE.code;
  const lh = Math.round(size * 1.53);
  const titleH = 44;
  const tabH = 58;
  const panel = p.panel ?? 0;
  const crumbH = p.breadcrumb ? 40 : 0;
  const codeH = p.h - titleH - tabH - crumbH - panel;
  const lines = (p.text ?? '').split('\n');
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  const digits = Math.max(2, String(lines.length).length);
  const gutterW = Math.round(size * CH * digits + 40);
  const blinkOn = Math.floor(p.f / 16) % 2 === 0;
  const charW = size * CH;
  const cols = Math.max(20, Math.floor((p.w - p.sidebar - gutterW - 2 - 12) / charW));
  const rows = wrapRows(lines, cols, !!p.wrap);
  // scrollTop is in code lines (may be fractional); with wrap on, turn it into screen rows
  const top = Math.max(0, p.scrollTop ?? 0);
  const firstRow = (line: number) => {
    const k = rows.findIndex((r) => r.line >= line);
    return k < 0 ? rows.length : k;
  };
  const li = Math.floor(top);
  const topRow = firstRow(li) + (top - li) * (firstRow(li + 1) - firstRow(li));
  return (
    <div style={{width: p.w, height: p.h, background: K.win, borderRadius: 14, border: `1px solid ${K.border}`, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column'}}>
      <div style={{height: titleH, background: K.chrome, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9, fontFamily: FONT, flex: 'none'}}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.85}} />
        ))}
        <span style={{flex: 1, textAlign: 'center', color: K.dim, fontSize: 20, marginRight: 60}}>{p.tree ? p.project : 'Visual Studio Code'}</span>
      </div>
      <div style={{flex: 1, display: 'flex', minHeight: 0}}>
        {p.sidebar > 4 ? (
          <div style={{position: 'relative', flex: 'none', width: p.sidebar, height: '100%'}}>
            <FileTree title={p.project} items={p.tree} reveal={p.treeReveal} focus={p.treeFocus} active={p.activeTab} width={p.sidebar} />
            {p.sidebarSlot}
          </div>
        ) : null}
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0}}>
          <div style={{height: tabH, background: K.side, display: 'flex', flex: 'none', borderBottom: `1px solid ${K.border}`, overflow: 'hidden'}}>
            <div style={{display: 'flex', height: '100%', marginLeft: p.tabsFixed ? -tabScroll(p.tabs, p.activeTab, p.w - p.sidebar) : 0}}>
              {p.tabs.map((t) => (
                <TabView key={t.path} tab={t} active={t.path === p.activeTab} focus={!!p.tabFocus && t.path === p.activeTab} fixed={p.tabsFixed} />
              ))}
            </div>
          </div>
          {p.breadcrumb ? (
            <div style={{height: crumbH, display: 'flex', alignItems: 'center', padding: '0 24px', fontFamily: FONT, fontSize: 22, color: K.dim, flex: 'none'}}>
              {p.breadcrumbFocus ? (
                <span style={{padding: '2px 12px', margin: '0 -12px', borderRadius: 6, outline: `3px solid ${K.focusBar}`, background: K.focus, color: '#FFFFFF'}}>{p.breadcrumb}</span>
              ) : (
                p.breadcrumb
              )}
            </div>
          ) : null}
          <div style={{height: codeH, position: 'relative', overflow: 'hidden', fontFamily: MONO, fontSize: size, fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'}}>
            {p.text === undefined ? null : (
              <div style={{position: 'absolute', left: 0, right: 0, top: 14 * (1 - Math.min(1, Math.max(0, topRow))) - topRow * lh}}>
                {rows.map((r) => {
                  const i = r.line;
                  const ln = lines[i];
                  const n = i + 1;
                  const inFocus = p.focus && n >= p.focus[0] && n <= p.focus[1];
                  const dim = p.focus && !inFocus;
                  // selection on this row (in character columns of the line)
                  let sel: [number, number] | null = null;
                  if (p.selection) {
                    const {from, to} = p.selection;
                    if (i >= from.line && i <= to.line && !(from.line === to.line && from.col === to.col)) {
                      const a = Math.max(r.start, i === from.line ? from.col : 0);
                      const lastRow = r.end === ln.length;
                      const b = Math.min(lastRow ? ln.length + 1 : r.end, i === to.line ? to.col : ln.length + 1);
                      if (b > a) sel = [a - r.start + r.indent, b - r.start + r.indent];
                    }
                  }
                  const lastRow = r.end === ln.length;
                  const caretHere =
                    p.cursor && p.cursor.line === i && p.cursor.col >= r.start && (p.cursor.col < r.end || (lastRow && p.cursor.col <= r.end)) && (p.typing || blinkOn);
                  const toks = segment(tokenize(ln, p.lang ?? 'tsx'), r.start, r.end);
                  return (
                    <div key={`${i}-${r.start}`} style={{height: lh, lineHeight: `${lh}px`, display: 'flex', position: 'relative', background: inFocus ? K.focus : undefined, boxShadow: inFocus ? `inset 5px 0 0 ${K.focusBar}` : undefined}}>
                      <span style={{width: gutterW, flex: 'none', textAlign: 'right', paddingRight: 28, boxSizing: 'border-box', color: inFocus ? '#C6CAD3' : K.gutter, opacity: dim ? 0.5 : 1}}>{r.first ? n : ''}</span>
                      <span style={{position: 'relative', whiteSpace: 'pre', opacity: dim ? 0.45 : 1}}>
                        {sel ? <span style={{position: 'absolute', left: sel[0] * charW, width: (sel[1] - sel[0]) * charW, top: 4, bottom: 4, background: K.select}} /> : null}
                        {(p.squiggles ?? []).map((q, qi) => {
                          if (q.line !== n) return null;
                          const a = Math.max(q.from, r.start);
                          const b = Math.min(q.to, r.end);
                          if (b <= a) return null;
                          return <Wavy key={qi} left={(a - r.start + r.indent) * charW} width={(b - a) * charW} top={lh - 12} />;
                        })}
                        {p.wordFocus && p.wordFocus.line === n && p.wordFocus.to > r.start && p.wordFocus.from < r.end ? (
                          <span
                            style={{
                              position: 'absolute',
                              left: (Math.max(p.wordFocus.from, r.start) - r.start + r.indent) * charW - 5,
                              width: (Math.min(p.wordFocus.to, r.end) - Math.max(p.wordFocus.from, r.start)) * charW + 10,
                              top: 3,
                              bottom: 3,
                              borderRadius: 6,
                              border: `3px solid ${K.focusBar}`,
                              background: K.focus,
                            }}
                          />
                        ) : null}
                        <span style={{position: 'relative'}}>
                          {' '.repeat(r.indent)}
                          {toks.map((tk, k) => (
                            <span key={k} style={{color: tk.c}}>
                              {tk.t}
                            </span>
                          ))}
                        </span>
                        {caretHere && p.cursor ? <span style={{position: 'absolute', left: (p.cursor.col - r.start + r.indent) * charW - 1, top: 6, bottom: 6, width: 3, background: '#FFFFFF'}} /> : null}
                      </span>
                    </div>
                  );
                })}
                {p.hover ? <HoverBox h={p.hover} rows={rows} lh={lh} charW={charW} gutterW={gutterW} maxW={p.w - p.sidebar - gutterW - 40} /> : null}
              </div>
            )}
          </div>
          {panel > 4 ? (
            <div style={{height: panel, flex: 'none', background: K.side, borderTop: `1px solid ${K.border}`, display: 'flex', flexDirection: 'column'}}>
              <div style={{height: 44, display: 'flex', alignItems: 'center', gap: 28, padding: '0 26px', fontFamily: FONT, fontSize: 20, letterSpacing: 1, color: K.dim, flex: 'none'}}>
                <span style={{color: '#FFFFFF', borderBottom: `2px solid ${K.focusBar}`, paddingBottom: 4}}>TERMINAL</span>
                {p.panelPlus || p.panelTabs ? (
                  <>
                    <span style={{flex: 1}} />
                    {(p.panelTabs ?? []).map((t, i) => (
                      <span key={i} style={{letterSpacing: 0, fontSize: 21, padding: '3px 14px', borderRadius: 6, color: i === (p.panelActive ?? 0) ? '#FFFFFF' : K.dim, background: i === (p.panelActive ?? 0) ? 'rgba(255,255,255,0.10)' : undefined}}>
                        {i + 1}: {t}
                      </span>
                    ))}
                    <span style={{fontSize: 30, color: K.text, width: 34, textAlign: 'center'}}>+</span>
                  </>
                ) : null}
              </div>
              <TerminalView steps={p.panelSteps ?? []} f={p.f} width={p.w - p.sidebar} height={panel - 44} pad={22} focus={p.panelFocus} scrollUp={p.panelScrollUp} glyphs={p.panelGlyphs} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/** The part of a tokenised line between columns a and b. */
const segment = (toks: {t: string; c: string}[], a: number, b: number) => {
  const out: {t: string; c: string}[] = [];
  let x = 0;
  for (const tk of toks) {
    const s0 = x;
    const s1 = x + tk.t.length;
    x = s1;
    const lo = Math.max(a, s0);
    const hi = Math.min(b, s1);
    if (hi > lo) out.push({t: tk.t.slice(lo - s0, hi - s0), c: tk.c});
  }
  return out;
};

/** VS Code's error squiggle: a small red wave under the text. */
const Wavy: React.FC<{left: number; width: number; top: number}> = ({left, width, top}) => {
  const step = 8;
  let d = `M 0 4`;
  for (let x = 0; x < width; x += step) d += ` q ${step / 4} -4 ${step / 2} 0 t ${step / 2} 0`;
  return (
    <svg width={width} height={8} style={{position: 'absolute', left, top, overflow: 'hidden'}}>
      <path d={d} fill="none" stroke="#F14C4C" strokeWidth={2.2} />
    </svg>
  );
};

/** The hover box under a squiggle: the real TypeScript message, then its code (e.g. ts(2561)), like VS Code. */
const HoverBox: React.FC<{h: Hover; rows: Row[]; lh: number; charW: number; gutterW: number; maxW: number}> = ({h, rows, lh, charW, gutterW, maxW}) => {
  const k = rows.findIndex((r) => r.line === h.line - 1 && h.col >= r.start && (h.col < r.end || r.end === r.start));
  const rowIdx = k < 0 ? rows.findIndex((r) => r.line === h.line - 1) : k;
  const r = rows[Math.max(0, rowIdx)];
  const w = Math.min(980, maxW);
  const left = Math.max(12, Math.min(gutterW + (h.col - (r?.start ?? 0) + (r?.indent ?? 0)) * charW - 20, gutterW + maxW - w));
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: (Math.max(0, rowIdx) + 1) * lh + 6,
        width: w,
        padding: '16px 22px',
        boxSizing: 'border-box',
        background: '#252526',
        border: '1px solid #454545',
        borderRadius: 8,
        boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
        fontFamily: FONT,
        fontSize: 25,
        lineHeight: 1.4,
        color: '#CCCCCC',
        whiteSpace: 'normal',
        opacity: h.opacity ?? 1,
        zIndex: 4,
      }}
    >
      <div>{h.text}</div>
      {h.code ? <div style={{marginTop: 8, color: '#8B93A7', fontFamily: MONO, fontSize: 22}}>{h.code}</div> : null}
    </div>
  );
};
