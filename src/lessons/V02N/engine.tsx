/**
 * Episode 2 (V02NA / V02NB / V02NC) lesson engine: the machinery V01N.tsx has inline (documents with staged edits,
 * file tree, tabs, auto-scroll, pointer geometry, browser shots, the one label), made reusable so each part is mostly
 * a list of actions placed on beats. Same look and rules as V01N (lessons/FORMAT-CODEALONG.md); it only uses the kit
 * (../../codealong) and adds nothing to it.
 */
import React from 'react';
import {
  BrowserWindow,
  DiagramArrow,
  DiagramBox,
  DiagramScreen,
  EditorWindow,
  Hover,
  Label,
  Mode,
  Place,
  Pointer,
  PointerMove,
  Rect,
  Squiggle,
  Stage,
  TerminalWindow,
  TermStep,
  TreeItem,
  TreeMenu,
  Tab,
  Span,
  SIZE,
  CH,
  Desk,
  active,
  applyStage,
  current,
  fade,
  glide,
  insertAt,
  layoutAt,
  narrowAt,
  rectOf,
  rowOf,
  shotToWindow,
  stagesAt,
  tabScroll,
  tabWidth,
  termRows,
  treeRowY,
  typeSpan,
  visibleItems,
  wrapRows,
} from '../../codealong';
import type {Pos} from '../../codealong';

// =====================================================================================================================
// Documents: every edit is a stage (select/delete/type), built in time order; check() proves it ends on the step file
// =====================================================================================================================
export type Opt = {before?: boolean; nth?: number; instant?: boolean};
export const makeDoc = (name: string, base: string) => {
  let text = base;
  const list: Stage[] = [];
  const saves: number[] = [];
  const find = (s: string, nth?: number) => insertAt(text, s, '', {before: true, nth});
  const add = (anchor: string | number, ins: string, typeFrom: number, latest: number, opt: Opt = {}) => {
    const pos = typeof anchor === 'number' ? anchor : insertAt(text, anchor, '', opt);
    const t = opt.instant ? {from: typeFrom, to: typeFrom + 1} : typeSpan(typeFrom, ins.replace(/\n */g, '\n').length, latest);
    const s: Stage = {at: pos, ins, typeFrom: t.from, typeTo: t.to};
    list.push(s);
    text = applyStage(text, s);
    return s;
  };
  /** Paste (⌘V): the text appears at once. */
  const paste = (anchor: string | number, ins: string, at: number, opt: Opt = {}) => add(anchor, ins, at, 0, {...opt, instant: true});
  /** Select `target` (a unique string, or [offset, length]), the selection sweeps across, then delete it. */
  const del = (target: string | [number, number], selectFrom: number, selectTo: number, deleteAt: number, nth?: number) => {
    const [pos, len] = typeof target === 'string' ? [find(target, nth), target.length] : target;
    const s: Stage = {at: pos, del: len, ins: '', selectFrom, selectTo, deleteAt, typeFrom: deleteAt, typeTo: deleteAt + 1};
    list.push(s);
    text = applyStage(text, s);
    return pos;
  };
  /** Select + delete `target`, then type `ins` in its place. */
  const replace = (target: string | [number, number], ins: string, selectFrom: number, typeFrom: number, latest: number, nth?: number) => {
    const sweep = Math.max(4, Math.min(14, Math.round((typeFrom - selectFrom) * 0.5)));
    const pos = del(target, selectFrom, selectFrom + sweep, selectFrom + sweep + 4, nth);
    add(pos, ins, Math.max(typeFrom, selectFrom + sweep + 6), latest);
  };
  const save = (f: number) => saves.push(f);
  const check = (expected: string, step: string) => {
    if (text !== expected) {
      let i = 0;
      while (i < text.length && text[i] === expected[i]) i++;
      throw new Error(`${name}: the edits do not end on step ${step} (first difference at ${i}: ${JSON.stringify(text.slice(i, i + 40))} vs ${JSON.stringify(expected.slice(i, i + 40))})`);
    }
  };
  const dirty = (f: number) => {
    let last = -1;
    let isDirty = false;
    for (const s of list) {
      const t0 = s.selectFrom ?? s.typeFrom;
      if (t0 <= f && t0 >= last) {
        last = t0;
        isDirty = true;
      }
    }
    for (const sv of saves)
      if (sv <= f && sv >= last) {
        last = sv;
        isDirty = false;
      }
    return isDirty;
  };
  /** The stage that typed `ins` (first match, or the nth). */
  const stage = (ins: string, nth = 0) => list.filter((s) => s.ins === ins)[nth];
  return {name, base, list, saves, add, paste, del, replace, save, check, dirty, text: () => text, find, stage};
};
export type Doc = ReturnType<typeof makeDoc>;

export const MAX_CPS = 26; // FORMAT §3: never faster than ~25 characters a second
export const fastTyping = (docs: Record<string, Doc>) => {
  const out: string[] = [];
  for (const d of Object.values(docs))
    for (const s of d.list) {
      const n = s.ins.replace(/\n */g, '\n').length;
      if (n > 2 && s.typeTo - s.typeFrom > 1 && (n / Math.max(1, s.typeTo - s.typeFrom)) * 30 > MAX_CPS)
        out.push(`${d.name} @${s.typeFrom}: "${s.ins.slice(0, 30).replace(/\n/g, '⏎')}…" ${Math.round((n / (s.typeTo - s.typeFrom)) * 30)} cps`);
    }
  return out;
};

// =====================================================================================================================
// File tree: a list of nodes that appear (named in a box, or at once), may go away; folders open and fold
// =====================================================================================================================
export type MenuAct = {open: number; hi: number; click: number; name: {from: number; to: number}; enter: number};
export type FsNode = {path: string; dir?: boolean; from?: number; gone?: number; naming?: MenuAct};
const typedPart = (txt: string, s: {from: number; to: number}, f: number) =>
  txt.slice(0, Math.round(txt.length * Math.max(0, Math.min(1, (f - s.from) / Math.max(1, s.to - s.from)))));
export {typedPart};
const cmpName = (a: string, b: string) => a.localeCompare(b, 'en', {numeric: true, sensitivity: 'base'});
export const makeTree = (nodes: FsNode[], openInit: string[], folds: Record<string, [number, boolean][]> = {}) => {
  const parentOf = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '');
  const baseOf = (p: string) => p.slice(p.lastIndexOf('/') + 1);
  const shown = (n: FsNode, f: number) => (n.naming ? f >= n.naming.click : f >= (n.from ?? -1e9)) && f < (n.gone ?? 1e12);
  const isOpen = (path: string, f: number) => {
    const ev: [number, boolean][] = [...(folds[path] ?? [])];
    for (const n of nodes) if (parentOf(n.path) === path) ev.push([n.naming ? n.naming.click : n.from ?? -1e9, true]);
    let v = openInit.includes(path);
    for (const [t, o] of ev.sort((a, b) => a[0] - b[0])) if (t > -1e9 && f >= t) v = o;
    return v;
  };
  return (f: number): TreeItem[] => {
    const live = nodes.filter((n) => shown(n, f));
    const kids = (dir: string): TreeItem[] => {
      const here = live.filter((n) => parentOf(n.path) === dir);
      here.sort((a, b) => (a.dir === b.dir ? cmpName(baseOf(a.path), baseOf(b.path)) : a.dir ? -1 : 1));
      const out: TreeItem[] = [];
      for (const n of here) {
        const depth = n.path.split('/').length - 1;
        const naming = n.naming && f < n.naming.enter;
        out.push({name: naming ? typedPart(baseOf(n.path), n.naming!.name, f) : baseOf(n.path), path: n.path, depth, dir: n.dir, open: n.dir ? isOpen(n.path, f) : undefined, naming: naming || undefined});
        if (n.dir) out.push(...kids(n.path));
      }
      return out;
    };
    return kids('');
  };
};

// =====================================================================================================================
// Geometry (the same windows as V01N)
// =====================================================================================================================
export const ED_FULL = rectOf('editor', 'editor');
export const ED_SPLIT = rectOf('split', 'editor');
export const BR_SPLIT = rectOf('split', 'browser');
export const BR_FULL = rectOf('browser', 'browser');
export const SIDE_X = ED_FULL.x + 1;
export const SIDE_Y = ED_FULL.y + 44;
export const charW = SIZE.code * CH;
export const S640 = {w: 640, h: 800};
export const S1280 = {w: 1280, h: 800};
/** The split browser shows the 640-px capture down to y 720 (the dev badge at the bottom is cropped unless asked for). */
export const VIEW_640: Rect = {x: 0, y: 0, w: 640, h: 720};
export const VIEW_640_FULL: Rect = {x: 0, y: 0, w: 640, h: 800};

export const rowCenter = (items: TreeItem[], path: string) => {
  const r = rowOf(items, path);
  const it = items.find((x) => x.path === path)!;
  return {x: SIDE_X + 8 + 14 + it.depth * 26 + 28 + (it.dir ? 0 : 34) + 30, y: SIDE_Y + treeRowY(r) + SIZE.treeRow / 2};
};
export const emptyY = (items: TreeItem[]) => treeRowY(visibleItems(items).length) + 40;
export const menuBox = (items: TreeItem[], path: string | null, n = 5) => {
  const h = 16 + 44 * n;
  const want = path ? treeRowY(rowOf(items, path)) + SIZE.treeRow + 2 : emptyY(items) + 6;
  return {x: 70, y: Math.min(want, 900 - h)}; // a menu near the window's bottom edge opens higher, as a real one does
};
export type TreeMenuSpec = {m: MenuAct; path: string | null; item: number; items: string[]};
export const NEW_MENU = ['New File…', 'New Folder…', '-', 'Reveal in Finder', 'Copy Path'];
const menuRows = (items: string[]) => items.filter((t) => t !== '-').length + items.filter((t) => t === '-').length * 0.3;
export const menuItemCenter = (items: TreeItem[], spec: TreeMenuSpec) => {
  const b = menuBox(items, spec.path, menuRows(spec.items));
  let y = 8;
  for (let i = 0; i < spec.item; i++) y += spec.items[i] === '-' ? 13 : 44;
  return {x: SIDE_X + b.x + 120, y: SIDE_Y + b.y + y + 22};
};
/** A tree menu act: right-click at beat frac o, highlight at h, click at c; then a name is typed (n0..n1) and Enter at e. */
export const menuAct = (mid: (id: string, b: number, fr: number) => number, sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number, sc2?: string, b2?: number): MenuAct => ({
  open: mid(sc, b, o),
  hi: mid(sc, b, h),
  click: mid(sc, b, c),
  name: typeSpan(mid(sc2 ?? sc, b2 ?? b, n0), chars, mid(sc2 ?? sc, b2 ?? b, n1)),
  enter: mid(sc2 ?? sc, b2 ?? b, e),
});

// pointer helpers
export const click = (atF: number, pt: {x: number; y: number}, dur = 24, right = false): PointerMove[] => [{at: atF - dur, x: pt.x + 4, y: pt.y + 6, dur, click: true, right}];
export const rest = (atF: number, x: number, y: number, dur = 40): PointerMove => ({at: atF, x, y, dur});
export const hide = (atF: number): PointerMove => ({at: atF, x: 0, y: 0, dur: 1, hide: true});
export const appear = (atF: number, x: number, y: number): PointerMove => ({at: atF, x, y, dur: 1});
export const inBrowser = (rect: Rect, view: Rect, x: number, y: number) => {
  const p = shotToWindow(rect.w, rect.h, view, x, y);
  return {x: rect.x + p.x, y: rect.y + p.y};
};
export const inSplit = (view: Rect, x: number, y: number) => inBrowser(BR_SPLIT, view, x, y);
/** The end of the typed address (for a click into the address bar). */
export const urlEnd = (txt: string, rect: Rect = BR_SPLIT, nav = true) => ({x: rect.x + 18 + 22 + (nav ? NAV_W : 0) + txt.length * 28 * 0.55 + 30, y: rect.y + 50 + 32});
export const NAV_W = 132; // the back / forward / reload buttons (BrowserWindow navButtons)
export const backBtn = (rect: Rect = BR_SPLIT) => ({x: rect.x + 18 + 18, y: rect.y + 50 + 30});
export const reloadBtn = (rect: Rect = BR_SPLIT) => ({x: rect.x + 18 + 18 + 88, y: rect.y + 50 + 30});

/** The terminal panel's "+" button (full editor with the panel open). */
export const plusBtn = (ed: Rect = ED_FULL, panelH = 680) => ({x: ed.x + ed.w - 26 - 17, y: ed.y + ed.h - panelH + 22});

// =====================================================================================================================
// Tabs
// =====================================================================================================================
const baseName = (p: string) => p.slice(p.lastIndexOf('/') + 1);
const parentName = (p: string) => {
  const d = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '';
  return d.slice(d.lastIndexOf('/') + 1);
};
export const crumbOf = (p: string) => (p.includes('/') ? p.split('/').join('  ›  ') : undefined);
export const makeTabs = (docs: Record<string, Doc>, opened: [string, number][], closed: [string, number][], activeList: [number, string | null][], modes: [number, Mode][]) => {
  const ACTIVE = [...activeList].sort((a, b) => a[0] - b[0]);
  const tabsAt = (f: number): Tab[] => {
    const open = opened.filter(([p, t]) => f >= t && !closed.some(([q, c]) => q === p && c > t && f >= c));
    const names = open.map(([p]) => baseName(p));
    return open.map(([p]) => {
      const n = baseName(p);
      return {path: p, name: n, hint: names.filter((x) => x === n).length > 1 ? parentName(p) || undefined : undefined, dirty: docs[p] ? docs[p].dirty(f) : false};
    });
  };
  const activeAt = (f: number) => current(ACTIVE, f, null as string | null);
  /** Where a tab is on screen (for the pointer): after the click this tab is active, so the strip scrolls to it. */
  const tabCenter = (f: number, path: string) => {
    const L = layoutAt(modes, f);
    const ed = L.editor?.rect ?? ED_SPLIT;
    const tabs = tabsAt(f);
    let x = ed.x + 1 + L.sidebar - tabScroll(tabs, path, ed.w - L.sidebar);
    for (const t of tabs) {
      const w = tabWidth(t);
      if (t.path === path) return {x: x + w / 2 - 10, y: ed.y + 44 + 29};
      x += w;
    }
    return {x, y: ed.y + 73};
  };
  return {tabsAt, activeAt, tabCenter};
};

// =====================================================================================================================
// The lesson: everything the screen shows, as lists placed on beats
// =====================================================================================================================
export type Caret = {doc: string; from: number; to: number; pos: Pos};
export type Shot = [number, string | null, Rect, {w: number; h: number}];
export type UrlStep = {at: number; to?: number; text: string; from?: string};
export type Diagram = {show: number; hide: number; boxes: DiagramBox[]; arrows: DiagramArrow[]; focus?: {box: string; from: number; to: number}[]};
export type LessonSpec = {
  total: number;
  project: string;
  modes: [number, Mode][];
  docs: Record<string, Doc>;
  tabs: ReturnType<typeof makeTabs>;
  carets?: Caret[];
  tree: (f: number) => TreeItem[];
  treeFrom?: number;
  treeFocus?: Span<string>[];
  menus?: TreeMenuSpec[];
  codeFocus?: Span<[number, number]>[];
  wordFocus?: Span<Squiggle>[];
  tabFocus?: Span<boolean>[];
  squiggles?: {doc: string; from: number; to: number; v: Squiggle}[];
  /** Squiggles worked out from the text on screen (they follow lines as code is typed above them). */
  squiggleFn?: (doc: string, f: number, text: string) => Squiggle[];
  /** Outline the path line under the tabs (the breadcrumb). */
  crumbFocus?: Span<boolean>[];
  hovers?: {doc: string; from: number; to: number; v: Hover}[];
  extraScroll?: Record<string, [number, number][]>;
  panels: {name: string; steps: TermStep[]}[];
  panelActive?: [number, number][];
  panelFocus?: Span<string>[];
  panelScroll?: [number, number][];
  /** Opt-in (fix round v3-r1): the terminal panel draws the build legend's "◐" as an SVG half circle. */
  panelGlyphs?: boolean;
  shots: Shot[];
  browserFocus?: Span<Rect>[];
  urls: UrlStep[];
  urlTyping?: Span<boolean>[];
  urlFocus?: Span<boolean>[];
  urlUnderline?: Span<[number, number]>[];
  /** Opt-in (BrowserWindow urlFit): long addresses shrink to one line instead of wrapping. */
  urlFit?: boolean;
  tabTitle?: (f: number) => string;
  pointer: PointerMove[];
  labels: Span<string>[];
  narrow?: [number, number][];
  diagram?: Diagram;
  /** Drawn over the windows (under the pointer and the label), e.g. a confirm dialog. */
  overlay?: (f: number) => React.ReactNode;
  /** Drawn over the browser's page area (window coordinates), e.g. a page menu or the dev tools. */
  browserOverlay?: (f: number, w: number, h: number) => React.ReactNode;
  /** Extra items for the still detector (anything the lesson animates on its own). */
  screenExtra?: (f: number) => string;
  term?: {title: string; steps: TermStep[]; focus?: Span<string>[]};
  /** Opt-in (V03NA): extra BrowserWindow props per frame (View Page Source's second tab, the find bar, the find match). */
  browserExtra?: (f: number) => {secondTab?: string | null; find?: {query: string; typing?: boolean; count?: string; opacity?: number} | null; match?: Rect | null};
};

const langOf = (p: string) => (p.endsWith('.json') ? 'json' : p.endsWith('.css') || p.endsWith('.md') || p.endsWith('.txt') ? 'text' : 'tsx');

export const docViewOf = (spec: LessonSpec, d: string, f: number) => {
  const D = spec.docs[d];
  const v = stagesAt(D.base, D.list, f);
  const c = (spec.carets ?? []).find((x) => x.doc === d && f >= x.from && f < x.to);
  if (c) return {...v, cursor: c.pos};
  return v;
};

const codeGeom = (spec: LessonSpec, f: number) => {
  const L = layoutAt(spec.modes, f);
  const ed = L.editor?.rect ?? ED_FULL;
  const d = spec.tabs.activeAt(f);
  const crumb = d && crumbOf(d) ? 40 : 0;
  const codeH = ed.h - 44 - 58 - crumb - L.panel;
  return {rows: Math.max(1, Math.floor((codeH - 14) / SIZE.codeLine)), cols: Math.max(20, Math.floor((ed.w - L.sidebar - 2 * 18 - 40 - 14) / (SIZE.code * CH)))};
};
const lineOf = (text: string, offset: number) => text.slice(0, offset).split('\n').length; // 1-based

/** Auto-scroll: keep the line being typed / talked about in view (glides between positions), as V01N. */
export const buildScroll = (spec: LessonSpec) => {
  const out: Record<string, [number, number][]> = {};
  for (const id of Object.keys(spec.docs)) {
    const D = spec.docs[id];
    const ev: {t: number; a: number; b: number; clamp?: boolean}[] = [];
    let text = D.base;
    for (const s of D.list) {
      const t0 = s.selectFrom ?? s.typeFrom;
      const after = applyStage(text, s);
      ev.push({t: t0, a: lineOf(text, s.at), b: lineOf(after, s.at + s.ins.length)});
      if (s.deleteAt !== undefined) ev.push({t: s.deleteAt + 2, a: lineOf(after, s.at), b: lineOf(after, s.at), clamp: true});
      text = after;
    }
    for (const sp of spec.codeFocus ?? []) ev.push({t: sp.from, a: sp.v[0], b: sp.v[1]});
    for (const sp of spec.wordFocus ?? []) ev.push({t: sp.from, a: sp.v.line, b: sp.v.line});
    for (const q of spec.squiggles ?? []) if (q.doc === id) ev.push({t: q.from, a: q.v.line, b: q.v.line + ((spec.hovers ?? []).some((h) => h.doc === id && h.v.line === q.v.line) ? 3 : 0)});
    for (const h of spec.hovers ?? []) if (h.doc === id) ev.push({t: h.from, a: h.v.line, b: h.v.line + 3});
    for (const c of spec.carets ?? []) if (c.doc === id) ev.push({t: c.from, a: c.pos.line + 1, b: c.pos.line + 1});
    ev.sort((x, y) => x.t - y.t);
    let top = 0;
    const keys: [number, number][] = [[0, 0]];
    for (const e of ev) {
      if (spec.tabs.activeAt(e.t) !== id && spec.tabs.activeAt(e.t + 8) !== id) continue;
      const {rows, cols} = codeGeom(spec, e.t + 8);
      const txt = docViewOf(spec, id, Math.max(e.t, 0) + 1).text;
      const ls = txt.split('\n');
      const rws = wrapRows(ls, cols, true);
      const rowsBetween = (l0: number, l1: number) => rws.filter((r) => r.line >= l0 && r.line <= l1).length;
      const a = e.a - 1;
      const b = Math.min(e.b - 1, ls.length - 1);
      const visible = a >= top && rowsBetween(top, b) <= rows - 1;
      if (visible) {
        // after a deletion, do not leave the view scrolled past the end of a now shorter file
        let mt = top;
        if (e.clamp) while (mt > 0 && rowsBetween(mt - 1, ls.length - 1) <= rows - 2) mt--;
        if (mt !== top) {
          top = mt;
          keys.push([e.t, top]);
        }
        continue;
      }
      let nt = Math.max(0, a - 2);
      while (nt < a && rowsBetween(nt, b) > rows - 1) nt++;
      while (nt > 0 && rowsBetween(nt - 1, ls.length - 1) <= rows - 2) nt--;
      if (nt !== top) {
        top = nt;
        keys.push([Math.max(0, e.t - 10), top]);
      }
    }
    out[id] = keys.concat(spec.extraScroll?.[id] ?? []).sort((a, b) => a[0] - b[0]);
  }
  return out;
};

/** Screen point of a character in the active document at frame f (for the pointer: hovers, carets). */
export const codePoint = (spec: LessonSpec, scroll: Record<string, [number, number][]>, f: number, line: number, col: number) => {
  const L = layoutAt(spec.modes, f);
  const ed = L.editor?.rect ?? ED_FULL;
  const d = spec.tabs.activeAt(f)!;
  const txt = docViewOf(spec, d, f).text;
  const ls = txt.split('\n');
  if (ls.length > 1 && ls[ls.length - 1] === '') ls.pop();
  const digits = Math.max(2, String(ls.length).length);
  const gutterW = Math.round(SIZE.code * CH * digits + 40);
  const cols = Math.max(20, Math.floor((ed.w - L.sidebar - gutterW - 2 - 12) / charW));
  const rows = wrapRows(ls, cols, true);
  const top = glide(scroll[d] ?? [[0, 0]], f);
  const firstRow = (ln: number) => {
    const k = rows.findIndex((r) => r.line >= ln);
    return k < 0 ? rows.length : k;
  };
  const li = Math.floor(top);
  const topRow = firstRow(li) + (top - li) * (firstRow(li + 1) - firstRow(li));
  let k = rows.findIndex((r) => r.line === line - 1 && col >= r.start && col <= r.end);
  if (k < 0) k = rows.findIndex((r) => r.line === line - 1); // a column past the end of a short line: that line
  const r = rows[Math.max(0, k)];
  const crumb = crumbOf(d) ? 40 : 0;
  const y0 = ed.y + 44 + 58 + crumb + 14 * (1 - Math.min(1, Math.max(0, topRow)));
  return {x: ed.x + 1 + L.sidebar + gutterW + (col - (r?.start ?? 0) + (r?.indent ?? 0)) * charW, y: y0 + (Math.max(0, k) - topRow) * SIZE.codeLine + SIZE.codeLine / 2};
};

export const shotStateOf = (shots: Shot[], f: number) => {
  let i = -1;
  for (let k = 0; k < shots.length; k++) if (f >= shots[k][0]) i = k;
  if (i < 0) return {shot: null as string | null, view: VIEW_640, size: S640};
  const [t, src, view, size] = shots[i];
  const prev = i > 0 ? shots[i - 1] : null;
  return {shot: src, view, size, swapAt: t, prevShot: prev ? prev[1] : null, prevView: prev ? prev[2] : undefined, prevSize: prev ? prev[3] : undefined};
};
export const urlAtOf = (urls: UrlStep[], f: number) => {
  let s = '';
  for (const u of urls) {
    if (f < u.at) break;
    if (u.to !== undefined && f < u.to && u.from !== undefined) {
      const k = (f - u.at) / Math.max(1, u.to - u.at);
      if (u.text.length >= u.from.length) return u.from + u.text.slice(u.from.length, u.from.length + Math.round((u.text.length - u.from.length) * k));
      return u.from.slice(0, u.from.length - Math.round((u.from.length - u.text.length) * k));
    }
    s = u.text;
  }
  return s;
};
export const labelOf = (labels: Span<string>[], f: number) => {
  const s = labels.find((x) => f >= x.from && f < x.to);
  if (!s) return null;
  return {text: s.v, opacity: Math.min(fade(f, s.from, 8), 1 - fade(f, s.to - 8, 8))};
};

/** A tree menu of every act whose time window holds f. */
const treeMenuAt = (spec: LessonSpec, items: TreeItem[], f: number) => {
  for (const mm of spec.menus ?? [])
    if (f >= mm.m.open && f < mm.m.click) {
      const b = menuBox(items, mm.path, menuRows(mm.items));
      return <TreeMenu x={b.x} y={b.y} items={mm.items} hi={f >= mm.m.hi ? mm.item : undefined} opacity={fade(f, mm.m.open, 4)} />;
    }
  return null;
};

export const pointerKey = (moves: PointerMove[], f: number) => {
  let last: PointerMove | null = null;
  for (const m of moves) if (m.at <= f) last = m;
  if (!last) return null;
  if (last.hide && f >= last.at + 1) return 'hidden';
  return f < last.at + (last.dur ?? 20) ? `moving${Math.floor(f / 10)}` : `${last.x},${last.y}`;
};

/** A compact description of the screen at frame f (the check tool uses it to find still stretches). */
export const screenKey = (spec: LessonSpec, f: number) => {
  const L = layoutAt(spec.modes, f);
  const d = spec.tabs.activeAt(f);
  const v = d ? docViewOf(spec, d, f) : null;
  const bs = shotStateOf(spec.shots, f);
  const pi = current(spec.panelActive ?? [], f, 0);
  return [
    L.mode,
    d,
    v ? v.text.length : 0,
    v?.selection ? 1 : 0,
    spec.tabs.tabsAt(f).map((t) => (t.dirty ? 1 : 0)).join(''),
    active(spec.tabFocus ?? [], f) ? 'tab' : '',
    d ? (spec.squiggles ?? []).filter((q) => q.doc === d && f >= q.from && f < q.to).length + (spec.squiggleFn && v ? spec.squiggleFn(d, f, v.text).length : 0) : 0,
    active(spec.crumbFocus ?? [], f) ? 'crumb' : '',
    d ? (spec.hovers ?? []).filter((q) => q.doc === d && f >= q.from && f < q.to).length : 0,
    JSON.stringify(active(spec.codeFocus ?? [], f) ?? null),
    JSON.stringify(active(spec.wordFocus ?? [], f) ?? null),
    bs.shot,
    JSON.stringify(active(spec.browserFocus ?? [], f) ?? null),
    labelOf(spec.labels, f)?.text ?? '',
    active(spec.panelFocus ?? [], f) ?? '',
    active(spec.treeFocus ?? [], f) ?? '',
    urlAtOf(spec.urls, f),
    JSON.stringify(active(spec.urlUnderline ?? [], f) ?? null),
    active(spec.urlFocus ?? [], f) ? 'url' : '',
    L.panel > 4 ? pi + ':' + termRows(spec.panels[pi]?.steps ?? [], f).map((r) => r.text).join('').length : 0,
    spec.term ? termRows(spec.term.steps, f).map((r) => r.text).join('').length : 0,
    JSON.stringify(pointerKey(spec.pointer, f)),
    spec.tree(f).length,
    spec.screenExtra ? spec.screenExtra(f) : '',
  ].join('|');
};

// =====================================================================================================================
// The frame
// =====================================================================================================================
export const LessonFrame: React.FC<{spec: LessonSpec; scroll: Record<string, [number, number][]>; f: number}> = ({spec, scroll, f}) => {
  const L = layoutAt(spec.modes, f);
  const lab = labelOf(spec.labels, f);
  const tabs = spec.tabs.tabsAt(f);
  const actv = spec.tabs.activeAt(f);
  const view = actv && spec.docs[actv] ? docViewOf(spec, actv, f) : null;
  const items = f >= (spec.treeFrom ?? 0) ? spec.tree(f) : null;
  const menuEl = items ? treeMenuAt(spec, items, f) : null;
  const bs = shotStateOf(spec.shots, f);
  const sq = actv ? (spec.squiggles ?? []).filter((q) => q.doc === actv && f >= q.from && f < q.to).map((q) => q.v) : [];
  if (actv && view && spec.squiggleFn) sq.push(...spec.squiggleFn(actv, f, view.text));
  const hv = actv ? (spec.hovers ?? []).find((h) => h.doc === actv && f >= h.from && f < h.to) : undefined;
  const browserS = narrowAt(L.browser, L.mode === 'browser' ? spec.narrow ?? [] : [], f);
  const pi = current(spec.panelActive ?? [], f, 0);
  const lang = actv ? langOf(actv) : 'tsx';
  const showCaret = view && lang === 'tsx';
  return (
    <Desk>
      {spec.term ? <Place s={L.term}>{(w, h) => <TerminalWindow title={spec.term!.title} steps={spec.term!.steps} f={f} w={w} h={h} focus={active(spec.term!.focus ?? [], f)} />}</Place> : null}
      <Place s={L.editor}>
        {(w, h) => (
          <EditorWindow
            w={w}
            h={h}
            f={f}
            project={spec.project}
            tree={items}
            treeFocus={active(spec.treeFocus ?? [], f)}
            sidebar={L.sidebar}
            sidebarSlot={menuEl}
            tabs={tabs}
            tabsFixed
            activeTab={actv ?? undefined}
            tabFocus={!!active(spec.tabFocus ?? [], f)}
            text={view ? view.text : undefined}
            lang={lang}
            scrollTop={actv ? glide(scroll[actv] ?? [[0, 0]], f) : 0}
            focus={active(spec.codeFocus ?? [], f)}
            wordFocus={active(spec.wordFocus ?? [], f) ?? null}
            squiggles={sq}
            hover={hv ? {...hv.v, opacity: fade(f, hv.from, 6)} : null}
            cursor={showCaret ? view!.cursor : null}
            selection={view ? view.selection : null}
            typing={!!view?.typing}
            panel={L.panel}
            panelSteps={spec.panels[pi]?.steps ?? []}
            panelFocus={active(spec.panelFocus ?? [], f)}
            panelScrollUp={glide(spec.panelScroll ?? [[0, 0]], f, 10)}
            panelTabs={spec.panels.length > 1 ? spec.panels.map((p) => p.name) : undefined}
            panelActive={pi}
            panelPlus
            panelGlyphs={spec.panelGlyphs}
            breadcrumb={actv ? crumbOf(actv) : undefined}
            breadcrumbFocus={!!active(spec.crumbFocus ?? [], f)}
            wrap
          />
        )}
      </Place>
      <Place s={browserS}>
        {(w, h) => (
          <BrowserWindow
            w={w}
            h={h}
            f={f}
            navButtons
            tabTitle={spec.tabTitle ? spec.tabTitle(f) : 'Event Desk'}
            url={urlAtOf(spec.urls, f)}
            typingUrl={!!active(spec.urlTyping ?? [], f)}
            urlFocus={!!active(spec.urlFocus ?? [], f)}
            urlUnderline={active(spec.urlUnderline ?? [], f) ?? null}
            urlFit={spec.urlFit}
            shot={bs.shot}
            prevShot={bs.prevShot}
            prevView={bs.prevView}
            prevShotSize={bs.prevSize}
            swapAt={bs.swapAt}
            shotSize={bs.size}
            view={bs.view}
            focus={active(spec.browserFocus ?? [], f) ?? null}
            overlay={spec.browserOverlay ? spec.browserOverlay(f, w, h) : null}
            {...(spec.browserExtra ? spec.browserExtra(f) : {})}
          />
        )}
      </Place>
      {spec.diagram ? <DiagramScreen f={f} show={spec.diagram.show} hide={spec.diagram.hide} boxes={spec.diagram.boxes} arrows={spec.diagram.arrows} focus={spec.diagram.focus} /> : null}
      {spec.overlay ? spec.overlay(f) : null}
      <Pointer moves={spec.pointer} f={f} />
      {lab ? <Label text={lab.text} opacity={lab.opacity} /> : null}
    </Desk>
  );
};

// =====================================================================================================================
// Small lesson-level pieces
// =====================================================================================================================
/** VS Code's delete confirmation (macOS sheet style), centred over the editor. */
export const ConfirmDialog: React.FC<{text: string; button: string; hi?: boolean; opacity?: number; sub?: string}> = ({text, button, hi, opacity = 1, sub = 'You can restore this folder from the Trash.'}) => (
  <div style={{position: 'absolute', left: 660, top: 300, width: 600, padding: '30px 34px', background: '#2B2B2B', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 14, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', fontFamily: "'Inter', sans-serif", color: '#E8E8E8', opacity, zIndex: 15}}>
    <div style={{fontSize: 27, fontWeight: 600, lineHeight: 1.35}}>{text}</div>
    <div style={{fontSize: 22, color: '#A0A4AD', marginTop: 12}}>{sub}</div>
    <div style={{display: 'flex', justifyContent: 'flex-end', gap: 16, marginTop: 28}}>
      <div style={{padding: '10px 24px', borderRadius: 8, background: '#3A3A3A', fontSize: 23}}>Cancel</div>
      <div style={{padding: '10px 24px', borderRadius: 8, background: hi ? '#1F6FEB' : '#0E639C', fontSize: 23, color: '#FFFFFF', outline: hi ? '2px solid #9CC3FF' : undefined}}>{button}</div>
    </div>
  </div>
);
export const CONFIRM_BTN = {x: 660 + 600 - 34 - 90, y: 300 + 30 + 36 + 12 + 30 + 28 + 22};
