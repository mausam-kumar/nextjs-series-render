/**
 * V01N · episode 1 (Ep1 split 2026-12-27): "Next.js 16 Tutorial for Beginners #1: What is Next.js? Build Your First App".
 * Scenes: T0 (title card) · W1–W6 (why Next.js: full-frame white diagrams, Diagrams.tsx) · A1–D3 (create and run the app,
 * code-along) · Z1 (recap/outro). Script: lessons/V01N/script.json (source: script_src.py); screen notes: script.md.
 * The old Parts 2–11 (A0B, E0 … P11) moved to a later episode; their components stay in Diagrams.tsx and the full v5
 * composition is kept in lessons/V01N/backup-v5-composition/.
 * Format rules: lessons/FORMAT-CODEALONG.md. Reference build: ../V01CA/V01CA.tsx (A1–D3 reuse its actions).
 *
 * Timing: the real timing.json (voice) once its scene ids match the script, else timing.provisional.json (estimate).
 * Every action is placed on a beat: at / mid / beatEnd. Audio: add <Audio src={staticFile('lessons/V01N/voice.wav')} />.
 *
 * Facts: terminal text is real 16.5.2 output (V01CA captures); every browser image is a real 16.5.2 screenshot (A1[0]:
 * captures/n-p6-prod.png, the finished Event Desk page); W2[2] is a real view-source capture of a fresh Vite React app
 * (captures/w2-vite-body.png + .txt); the code is the real starter + step files (files.gen.ts). doc().check throws if
 * the edits don't end on the step file.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {
  BrowserWindow,
  Desk,
  EditorWindow,
  K,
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
  TitleCard,
  TreeItem,
  Tab,
  Span,
  SIZE,
  CH,
  active,
  applyStage,
  current,
  diffRange,
  fade,
  glide,
  insertAt,
  layoutAt,
  makeClock,
  rectOf,
  rowOf,
  shotToWindow,
  stagesAt,
  tabScroll,
  termRows,
  tabWidth,
  treeRowY,
  typeSpan,
  wrapRows,
} from '../../codealong';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {Paper, RecapCard, W1Diagram, W2Diagram, W3Diagram, W4Diagram, W5Diagram, W6Diagram} from './Diagrams';

// The voice-D script has new scene ids. Until its real voice exists, the builder's old timing.json (older scene list)
// does not fit, so the estimate from script_src.py is used. As soon as build_lesson_audio.py writes a timing.json with
// the same scene ids, it wins.
type TimingT = {fps: number; total: number; provisional?: boolean; scenes: {id: string; from: number; dur: number; sents?: number[]}[]};
const real = realJson as unknown as TimingT;
const prov = provJson as unknown as TimingT;
const sameIds = (a: TimingT, b: TimingT) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: TimingT = !real.provisional && sameIds(real, prov) ? real : prov;
export const V01N_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V01N_TIMING = timing;
export const V01N_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (each change has a spoken reason in the script)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'title'], // T0: the title card
  [at('W1', 0), 'diagram'], // W1–W6: why Next.js (the title card cross-fades into the white paper)
  [at('A1', 0), 'browser'], // A1[0]: the finished Event Desk page ("let's see it in action")
  [at('A1', 1), 'term'], // A1[1]: "we start with an empty folder": the empty Terminal
  [at('B1', 0), 'editor'],
  [at('C1', 0), 'editor+term'],
  [at('C2', 0), 'split'], // "Let's open a browser next to the editor"; the split stays to the end (Z1)
];
const ED_FULL = rectOf('editor', 'editor');
const ED_SPLIT = rectOf('split', 'editor');
const BR_SPLIT = rectOf('split', 'browser');
const TERM_R = rectOf('term', 'term');

// =====================================================================================================================
// The Terminal app (A1–A4), as V01CA
// =====================================================================================================================
const P0 = '~/projects $ ';
const nodeV = typeSpan(mid('A2', 2, 0.25), 7, mid('A2', 2, 0.8));
const nodeEnter = mid('A2', 2, 0.92);
const cna1 = typeSpan(mid('A3', 2, 0.25), 19, beatEnd('A3', 2) - 6); // "npx create-next-app"
const cna2 = typeSpan(mid('A3', 3, 0.1), 18, beatEnd('A3', 3) - 8); // "@latest event-desk"
const cnaEnter = mid('A3B', 1, 0.12);
const yesY = typeSpan(mid('A3B', 1, 0.72), 1, mid('A3B', 1, 0.8));
const yEnter = mid('A3B', 1, 0.9);
const menuAnswer = mid('A4', 2, 0.55);
const MENU = [
  '? Would you like to use the recommended Next.js defaults? › - Use arrow-keys. Return to submit.',
  '❯   Yes, use recommended defaults',
  {t: '    TypeScript, ESLint, No React Compiler, Tailwind CSS, No src/ directory, Cache Components, AGENTS.md, Agent feedback', c: K.dim},
  '    No, reuse previous settings',
  '    No, customize settings',
];
const INSTALL_1 = [
  'Creating a new Next.js app in ~/projects/event-desk.', '', 'Using npm.', '', 'Initializing project with template: app-tw', '',
  'Installing dependencies:', '- next', '- react', '- react-dom', '', 'Installing devDependencies:', '- @tailwindcss/turbopack', '- @types/node',
  '- @types/react', '- @types/react-dom', '- eslint', '- eslint-config-next', '- tailwindcss', '- typescript', '',
  'npm warn ERESOLVE overriding peer dependency', 'npm warn ERESOLVE overriding peer dependency', '',
];
// npm's own "new major version of npm" notice after this is left out: unrelated, depends on the viewer's npm (NOTES).
const INSTALL_2 = [
  'added 352 packages, and audited 353 packages in 2m', '', '137 packages are looking for funding', '  run `npm fund` for details', '',
  'found 0 vulnerabilities', '', 'Generating route types...', '✓ Types generated successfully', '', 'Initialized a git repository.', '',
  'Success! Created event-desk at ~/projects/event-desk', 'Inside that directory, you can run several commands:', '', '  npm run dev',
  '    Starts the development server.', '', '  npm run build', '    Builds the app for production.', '', '  npm start',
  '    Runs the built app in production mode.', '', 'We suggest that you begin by typing:', '', '  cd event-desk', '  npm run dev', '',
];
const installEnd = mid('A4', 5, 0.45);
const CNA = 'npx create-next-app@latest event-desk';
const TERM: TermStep[] = [
  {kind: 'cmd', prompt: P0, text: 'node -v', show: 0, typeFrom: nodeV.from, typeTo: nodeV.to, enter: nodeEnter},
  {kind: 'out', lines: ['v22.17.0'], from: nodeEnter + 4},
  // typed in two runs (two beats): the tool's name, then "@latest event-desk"; the pause between is a held caret
  {kind: 'cmd', prompt: P0, text: CNA.slice(0, 19), show: nodeEnter + 10, typeFrom: cna1.from, typeTo: cna1.to, enter: cna2.from},
  {kind: 'clear', at: cna2.from, count: 1},
  {kind: 'cmd', prompt: P0, text: CNA, show: cna2.from, typeFrom: cna2.from - Math.round(((cna2.to - cna2.from) * 19) / 18), typeTo: cna2.to, enter: cnaEnter},
  {kind: 'out', lines: ['Need to install the following packages:', 'create-next-app@16.5.2'], from: cnaEnter + 12},
  {kind: 'cmd', prompt: 'Ok to proceed? (y) ', text: 'y', show: cnaEnter + 16, typeFrom: yesY.from, typeTo: yesY.to, enter: yEnter},
  {kind: 'out', lines: MENU, from: at('A4', 0) + 4},
  {kind: 'clear', at: menuAnswer, count: MENU.length},
  {kind: 'out', lines: ['✔ Would you like to use the recommended Next.js defaults? › Yes, use recommended defaults'], from: menuAnswer},
  {kind: 'out', lines: INSTALL_1, from: at('A4', 3) + 8, to: beatEnd('A4', 3) - 10},
  {kind: 'out', lines: INSTALL_2, from: at('A4', 5) + 2, to: installEnd},
  {kind: 'cmd', prompt: P0, text: '', show: installEnd + 6, typeFrom: 1e9, typeTo: 1e9, enter: 1e9},
];
const TERM_FOCUS: Span<string>[] = [
  {from: at('A2', 0) + 16, to: at('A2', 1), v: '=~/projects $'}, // "a window where you type commands": the prompt
  {from: nodeEnter + 8, to: at('A3', 0), v: 'v22.17.0'},
  {from: at('A3', 1), to: at('A3', 2), v: '=~/projects $'},
  {from: at('A3B', 0) + 10, to: at('A3B', 1), v: '=' + P0 + CNA},
  {from: at('A3B', 2), to: at('A4', 0), v: 'create-next-app@16.5.2'},
  {from: at('A4', 0) + 8, to: at('A4', 1), v: '? Would you like'},
  {from: at('A4', 2), to: menuAnswer - 2, v: 'Yes, use recommended defaults'},
  {from: at('A4', 4), to: at('A4', 5), v: 'npm warn'},
  {from: installEnd, to: at('B1', 0), v: 'Success! Created event-desk'},
];

// =====================================================================================================================
// The editor's built-in terminal (C1 on). Output is real: V01CA dev banner.
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const DEV_BANNER = [
  '▲ Next.js 16.5.2 (Turbopack)',
  '- Local:         http://localhost:3000',
  '- Network:       http://192.168.x.x:3000',
  '✓ Ready in 229ms',
  '✓ Running next.config.ts took 887ms',
  '- Cache Components enabled',
  '- Partial Prefetching enabled',
  '- Experiments (use with caution):',
  '  ✓ agentFeedback',
];
const dev = typeSpan(mid('C1B', 0, 0.2), 11, mid('C1B', 0, 0.75));
const devEnter = mid('C1B', 0, 0.9);
const saveAt = mid('D2', 0, 0.55);
const PANEL: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: 0, typeFrom: dev.from, typeTo: dev.to, enter: devEnter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 dev', '> next dev', ''], from: devEnter + 6},
  {kind: 'out', lines: DEV_BANNER, from: devEnter + 14},
  {kind: 'out', lines: [' GET / 200 in 148ms (next.js: 83ms, application-code: 65ms)'], from: at('C2', 3)},
  {kind: 'out', lines: ['✓ Compiled in 10ms', ' GET / 200 in 14ms (next.js: 1.3ms, application-code: 12ms)'], from: saveAt + 8},
];
const PANEL_FOCUS: Span<string>[] = [
  {from: at('C1', 1), to: at('C1', 2), v: '=' + P1},
  {from: at('C1B', 1), to: at('C1B', 2), v: '> next dev'},
  {from: at('C1B', 2), to: at('C2', 0), v: '- Local:'},
];
const PANEL_SCROLL: [number, number][] = [[0, 0]];


// =====================================================================================================================
// Documents: every edit is a stage (select/delete/type), built in time order; check() proves it ends on the step file
// =====================================================================================================================
type DocId = 'package.json' | 'app/page.tsx';
type Opt = {before?: boolean; nth?: number; instant?: boolean};
const doc = (name: string, base: string) => {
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
    if (text !== expected) throw new Error(`${name}: the edits do not end on step ${step}`);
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
    for (const sv of saves) if (sv <= f && sv >= last) {
      last = sv;
      isDirty = false;
    }
    return isDirty;
  };
  return {name, base, list, saves, add, del, replace, save, check, dirty, text: () => text, find};
};

// ---------- package.json (read only in this episode)
const pkg = doc('package.json', F.PACKAGE_JSON);

// ---------- app/page.tsx (home): D1B replaces the h1 text, D2 saves
const home = doc('app/page.tsx', F.PAGE_STARTER);
const pageOpen = mid('D1', 0, 0.55);
{
  const d = diffRange(F.PAGE_STARTER, F.PAGE_EDITED);
  home.del([d.p, d.removed.length], mid('D1B', 1, 0.05), mid('D1B', 1, 0.3), mid('D1B', 1, 0.42));
  home.add(d.p, d.inserted, mid('D1B', 1, 0.62), beatEnd('D1B', 1) - 6);
}
home.save(saveAt);
home.check(F.PAGE_EDITED, 's1');

const DOCS = {'package.json': pkg, 'app/page.tsx': home};
const MAX_CPS = 26; // FORMAT §3: never faster than ~25 characters a second
/** Typing faster than MAX_CPS (with the estimated timing): listed by tools/v01n_check (not thrown, so a real timing never breaks the render). */
export const V01N_FAST_TYPING: string[] = [];
for (const d of Object.values(DOCS))
  for (const s of d.list) {
    const n = s.ins.replace(/\n */g, '\n').length;
    if (n > 2 && s.typeTo - s.typeFrom > 1 && (n / Math.max(1, s.typeTo - s.typeFrom)) * 30 > MAX_CPS) V01N_FAST_TYPING.push(`${d.name} @${s.typeFrom}: "${s.ins.slice(0, 30)}…" ${Math.round((n / (s.typeTo - s.typeFrom)) * 30)} cps`);
  }

// =====================================================================================================================
// File tree (the starter project as create-next-app made it)
// =====================================================================================================================
const appOpen = at('B2', 0) + 8;
const tree = (f: number): TreeItem[] => [
  {name: '.next', path: '.next', depth: 0, dir: true},
  {name: 'app', path: 'app', depth: 0, dir: true, open: f >= appOpen},
  {name: 'favicon.ico', path: 'app/favicon.ico', depth: 1},
  {name: 'globals.css', path: 'app/globals.css', depth: 1},
  {name: 'layout.tsx', path: 'app/layout.tsx', depth: 1},
  {name: 'page.tsx', path: 'app/page.tsx', depth: 1},
  {name: 'node_modules', path: 'node_modules', depth: 0, dir: true},
  {name: 'public', path: 'public', depth: 0, dir: true},
  {name: '.gitignore', path: '.gitignore', depth: 0},
  {name: 'AGENTS.md', path: 'AGENTS.md', depth: 0},
  {name: 'eslint.config.mjs', path: 'eslint.config.mjs', depth: 0},
  {name: 'next-env.d.ts', path: 'next-env.d.ts', depth: 0},
  {name: 'next.config.ts', path: 'next.config.ts', depth: 0},
  {name: 'package-lock.json', path: 'package-lock.json', depth: 0},
  {name: 'package.json', path: 'package.json', depth: 0},
  {name: 'README.md', path: 'README.md', depth: 0},
  {name: 'tsconfig.json', path: 'tsconfig.json', depth: 0},
];
const folderOpened = mid('B1', 1, 0.55);
const TREE_FOCUS: Span<string>[] = [
  {from: at('B1', 2), to: mid('B1', 2, 0.85), v: 'ALL'},
  {from: at('B2', 0), to: at('B2', 1), v: 'app'},
  {from: at('B2', 1), to: mid('B2', 1, 0.4), v: 'package.json'},
];
void rowOf;

// =====================================================================================================================
// Tabs and the active document
// =====================================================================================================================
const pkgOpen = mid('B2', 1, 0.35);
const ACTIVE: [number, DocId | null][] = [
  [0, null],
  [pkgOpen, 'package.json'],
  [pageOpen, 'app/page.tsx'],
];
const OPENED: [DocId, number][] = [
  ['package.json', pkgOpen],
  ['app/page.tsx', pageOpen],
];
const NAME: Record<DocId, string> = {'package.json': 'package.json', 'app/page.tsx': 'page.tsx'};
const CRUMB: Record<DocId, string | undefined> = {'package.json': undefined, 'app/page.tsx': 'app  ›  page.tsx'};
const tabsAt = (f: number): Tab[] => OPENED.filter(([, t]) => f >= t).map(([d]) => ({path: d, name: NAME[d], dirty: DOCS[d].dirty(f)}));
const activeAt = (f: number) => current(ACTIVE, f, null as DocId | null);
/** Where a tab is on screen (for the pointer): the editor rect and sidebar at that moment, with the strip scrolled. */
const tabCenter = (f: number, path: DocId) => {
  const L = layoutAt(MODES, f);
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
void tabCenter;

type DocView = {text: string; cursor: {line: number; col: number} | null; selection: {from: {line: number; col: number}; to: {line: number; col: number}} | null; typing: boolean};
const docView = (d: DocId, f: number): DocView => {
  const D = DOCS[d];
  return stagesAt(D.base, D.list, f);
};

// ---------- focus: one at a time (a line band, or a box around one word)
const CODE_FOCUS: Span<[number, number]>[] = [
  {from: mid('B2', 1, 0.5), to: at('B2', 2), v: [5, 10]},
  {from: at('B2', 2), to: at('C1', 0), v: [6, 6]},
  {from: mid('D1B', 0, 0.15), to: at('D1B', 1), v: [16, 22]},
];
const WORD_FOCUS: Span<Squiggle>[] = [
  {from: mid('D1', 1, 0.08), to: mid('D1', 1, 0.4), v: {line: 6, from: 6, to: 11}}, // "the tags look like H T M L tags"
];
const TAB_FOCUS: Span<boolean>[] = [
  {from: at('D1B', 2) + 6, to: at('D1B', 3), v: true}, // "See the dot on it?" (the question and the pause: nothing moves)
  {from: at('D2', 3), to: at('D3', 0), v: true},
];

// ---------- auto-scroll: keep the line being typed / talked about in view (glides between positions)
const codeGeom = (f: number) => {
  const L = layoutAt(MODES, f);
  const ed = L.editor?.rect ?? ED_FULL;
  const d = activeAt(f);
  const crumb = d && CRUMB[d] ? 40 : 0;
  const codeH = ed.h - 44 - 58 - crumb - L.panel;
  return {rows: Math.max(1, Math.floor((codeH - 14) / SIZE.codeLine)), cols: Math.max(20, Math.floor((ed.w - L.sidebar - 2 * 18 - 40 - 14) / (SIZE.code * CH)))};
};
const lineOf = (text: string, offset: number) => text.slice(0, offset).split('\n').length; // 1-based
const SCROLL: Record<DocId, [number, number][]> = (() => {
  const out = {} as Record<DocId, [number, number][]>;
  for (const id of Object.keys(DOCS) as DocId[]) {
    const D = DOCS[id];
    const ev: {t: number; a: number; b: number}[] = [];
    let text = D.base;
    for (const s of D.list) {
      const t0 = s.selectFrom ?? s.typeFrom;
      const after = applyStage(text, s);
      ev.push({t: t0, a: lineOf(text, s.at), b: lineOf(after, s.at + s.ins.length)});
      text = after;
    }
    for (const sp of CODE_FOCUS) ev.push({t: sp.from, a: sp.v[0], b: sp.v[1]});
    for (const sp of WORD_FOCUS) ev.push({t: sp.from, a: sp.v.line, b: sp.v.line});
    ev.sort((x, y) => x.t - y.t);
    let top = 0;
    const keys: [number, number][] = [[0, 0]];
    for (const e of ev) {
      if (activeAt(e.t) !== id && activeAt(e.t + 8) !== id) continue;
      const {rows, cols} = codeGeom(e.t + 8);
      const txt = docView(id, Math.max(e.t, 0) + 1).text;
      const ls = txt.split('\n');
      const rws = wrapRows(ls, cols, true);
      const rowsBetween = (l0: number, l1: number) => rws.filter((r) => r.line >= l0 && r.line <= l1).length; // 0-based lines
      const a = e.a - 1;
      const b = Math.min(e.b - 1, ls.length - 1);
      const visible = a >= top && rowsBetween(top, b) <= rows - 1;
      if (visible) continue;
      let nt = Math.max(0, a - 2);
      while (nt < a && rowsBetween(nt, b) > rows - 1) nt++;
      // don't leave the bottom half empty for no reason
      while (nt > 0 && rowsBetween(nt - 1, ls.length - 1) <= rows - 2) nt--;
      if (nt !== top) {
        top = nt;
        keys.push([Math.max(0, e.t - 10), top]);
      }
    }
    out[id] = keys;
  }
  return out;
})();

// =====================================================================================================================
// Browser: address bar, screenshots, focus
// =====================================================================================================================
const VIEW_STARTER: Rect = {x: 300, y: 80, w: 560, h: 600}; // the starter's content column (1280 capture)
const VIEW_PREVIEW: Rect = {x: 0, y: 0, w: 640, h: 560}; // A1[0]: the finished Event Desk page (640 capture, @2x), full browser
const S1280 = {w: 1280, h: 800};
const S640 = {w: 640, h: 800};
const CA = (n: string) => `lessons/V01N/${n}.png`; // V01CA captures are copied into public/lessons/V01N too
const N = (n: string) => `lessons/V01N/${n}.png`;
type Shot = [number, string | null, Rect, {w: number; h: number}];

const url = typeSpan(mid('C2', 1, 0.1), 14, beatEnd('C2', 1) - 4);
const pageLoad = at('C2', 3) + 4;
const browserSwap = saveAt + 15;
const PREVIEW_END = at('A1', 1) + 20; // A1[0]'s finished page (the browser has faded out by then)

const SHOTS: Shot[] = [
  [0, N('n-p6-prod'), VIEW_PREVIEW, S640], // A1[0]: the finished Event Desk page (header, Events heading, three cards with Save)
  [PREVIEW_END, null, VIEW_STARTER, S1280], // a blank new tab until C2 opens the app
  [pageLoad, CA('ca-starter'), VIEW_STARTER, S1280],
  [browserSwap, CA('ca-after-save'), VIEW_STARTER, S1280],
];
const shotState = (f: number) => {
  let i = -1;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k][0]) i = k;
  if (i < 0) return {shot: null as string | null, view: VIEW_STARTER, size: S1280};
  const [t, src, view, size] = SHOTS[i];
  const prev = i > 0 ? SHOTS[i - 1] : null;
  return {shot: src, view, size, swapAt: t, prevShot: prev ? prev[1] : null, prevView: prev ? prev[2] : undefined, prevSize: prev ? prev[3] : undefined};
};
// Boxes are measured on the capture's pixels. `pad` = the kit's opt-in tight box, for close text lines.
const HEADING_BOX = {x: 312, y: 318, w: 172, h: 48}; // "Event Desk" in ca-after-save (1280 capture)
const BROWSER_FOCUS: Span<Rect & {pad?: number}>[] = [{from: at('D2', 1), to: at('D2', 2) + 30, v: HEADING_BOX}];
const urlFocusSpans: Span<boolean>[] = [{from: at('C2', 2), to: at('C2', 3), v: true}];

const U = 'localhost:3000';
const urlAt = (f: number) => {
  if (f < url.from) return '';
  if (f < url.to) return U.slice(0, Math.round((U.length * (f - url.from)) / Math.max(1, url.to - url.from)));
  return U;
};
const urlTyping = (f: number) => f >= at('C2', 1) && f < pageLoad;
const inSplit = (view: Rect, x: number, y: number) => {
  const p = shotToWindow(BR_SPLIT.w, BR_SPLIT.h, view, x, y);
  return {x: BR_SPLIT.x + p.x, y: BR_SPLIT.y + p.y};
};

// =====================================================================================================================
// The mouse pointer
// =====================================================================================================================
const T0 = {x: TERM_R.x, y: TERM_R.y};
const rest = (atF: number, x: number, y: number, dur = 40): PointerMove => ({at: atF, x, y, dur});
const hide = (atF: number): PointerMove => ({at: atF, x: 0, y: 0, dur: 1, hide: true});
const appear = (atF: number, x: number, y: number): PointerMove => ({at: atF, x, y, dur: 1});
const headingPt = inSplit(VIEW_STARTER, HEADING_BOX.x + 120, HEADING_BOX.y + 30);
void SIZE;
void CH;
void treeRowY;
void ED_FULL;
const POINTER: PointerMove[] = [
  // A1[0]: the pointer glides in slowly over the finished page (no clicks on it)
  appear(at('A1', 0) + 6, 1640, 930), // nothing before: the title card and the diagrams have no pointer
  rest(at('A1', 0) + 12, 1180, 640, 150),
  // A1[1]: the empty Terminal; the pointer drifts to it and clicks inside (a soft click ring)
  {at: at('A1', 1) + 16, x: T0.x + 640, y: T0.y + 260, dur: 70, click: true},
  // A1[2]: it moves slowly along under the prompt line; A1[3]: it rests there
  rest(at('A1', 2) + 6, T0.x + 520, T0.y + 124, 110),
  rest(mid('A1', 2, 0.55), T0.x + 820, T0.y + 128, 100),
  rest(at('A1', 3) + 4, T0.x + 420, T0.y + 130, 60),
  // A2[0]: slowly along under the prompt line; A2[1]: out of the way, to the right
  rest(at('A2', 0) + 6, T0.x + 700, T0.y + 128, 160),
  rest(at('A2', 1) + 4, 1560, 760, 140),
  hide(at('A2', 2)),
  // B1: the pointer goes towards the File menu while VS Code is introduced; C1: it clicks into the terminal panel
  appear(mid('B1', 0, 0.3), 1400, 760),
  rest(mid('B1', 0, 0.45), 260, 60, 150),
  hide(mid('B1', 2, 0.6)),
  appear(mid('C1', 2, 0.1), 1300, 720),
  {at: mid('C1', 2, 0.25), x: 900, y: 690, dur: 50, click: true},
  rest(mid('C1', 2, 0.25) + 60, 1500, 900, 80),
  hide(at('C1B', 1)),
  // Z1[3]: after the recap card slides away, the pointer glides to the "Event Desk" heading and rests there
  appear(mid('Z1', 3, 0.3), 1760, 930),
  rest(mid('Z1', 3, 0.32), headingPt.x, headingPt.y, 70),
].sort((a, b) => a.at - b.at);

// =====================================================================================================================
// The one label
// =====================================================================================================================
const LABELS: Span<string>[] = [
  {from: at('A1', 0) + 8, to: at('A1', 3), v: 'Create and run the app'}, // stays through the cross-fade to the Terminal
  {from: at('A1', 3), to: at('A2', 0), v: 'Code: link in the description'}, // script.json code_link (A1[3])
  {from: at('B1', 1), to: at('B1', 2), v: 'File → Open Folder… → event-desk'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Ctrl + `   (backtick)'},
  {from: at('C2', 4), to: at('D1', 0), v: 'Ctrl + C   (stops the server)'},
  {from: at('D2', 0), to: at('D2', 1), v: '⌘ S   /   Ctrl + S'},
  {from: at('Z1', 0), to: at('Z1', 1), v: 'Recap'},
];
// Pause points (owner rule 2026-12-23): the label appears at the START of the "Pause the video" beat and stays until the
// answer scene starts. It wins over every other label. The list comes from script.json's "pauses".
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [{id: 'D1B', beat: 4, next: 'D2'}];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
const labelAt = (f: number) => {
  const s = PAUSE_SPANS.find((x) => f >= x.from && f < x.to) ?? LABELS.find((x) => f >= x.from && f < x.to);
  if (!s) return null;
  return {text: s.v, opacity: Math.min(fade(f, s.from, 8), 1 - fade(f, s.to - 8, 8))};
};

// =====================================================================================================================
// Title card and the "Why Next.js?" diagrams (Diagrams.tsx): each part on the beat (or the sentence) that names it
// =====================================================================================================================
const TITLE = 'What is Next.js? Your First App';
const TITLE_POINTS = ['Why Next.js exists', 'Create and run your first app'];
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2)]; // the title, then each point on its "First, / And second," beat
const TITLE_LEAD = mid('T0', 0, 0.75); // "And in this first video, you'll learn two things."
const TITLE_OUT = at('W1', 0) - 12; // the card fades into the white W1 diagram
const PAPER = {show: TITLE_OUT, hide: at('A1', 0) - 8}; // one white paper under W1–W6, cross-fading into A1's browser
const D_W1 = {show: TITLE_OUT, q: at('W1', 0), qText: mid('W1', 0, 0.6), qMove: mid('W1', 0, 0.88), boxes: at('W1', 1), ask: at('W1', 2) + 4, sheet: mid('W1', 2, 0.32),
  root: mid('W1', 2, 0.62), js: at('W1', 3) + 4, jsEnd: mid('W1', 3, 0.55), spin: mid('W1', 3, 0.5), fill: mid('W1', 3, 0.78), page: at('W1', 4) + 4,
  tl1: mid('W1', 4, 0.42), tl2: mid('W1', 4, 0.6), tl3: mid('W1', 4, 0.8), hide: at('W2', 0)};
const D_W2 = {show: at('W2', 0), up: at('W2', 0) + 4, tl1: at('W2', 0) - 200, tl2: at('W2', 0) - 200, tl3: at('W2', 0) - 200, p1: at('W2', 1), slow: mid('W2', 1, 0.3),
  laptop: mid('W2', 1, 0.6), cap: at('W2', 2), div: mid('W2', 2, 0.4), script: mid('W2', 2, 0.62), chat: at('W2', 3), prev: mid('W2', 3, 0.28), nojs: mid('W2', 3, 0.5),
  same: mid('W2', 3, 0.78), search: at('W2', 4) + 4, ours: mid('W2', 4, 0.4), clock: mid('W2', 4, 0.55), hide: at('W3', 0)};
const D_W3 = {show: at('W3', 0), router: at('W3', 0) + 10, bars: mid('W3', 0, 0.3), p4: at('W3', 1), data: mid('W3', 1, 0.3), lock: at('W3', 2) + 6,
  backend: mid('W3', 2, 0.55), setup: at('W3', 3), bundler: mid('W3', 3, 0.3), routerPulse: mid('W3', 3, 0.62), dataPulse: mid('W3', 3, 0.72), server: mid('W3', 3, 0.82),
  speed: mid('W3', 3, 0.9), web: mid('W3', 4, 0.3), hide: at('W4', 0)};
const D_W4 = {show: at('W4', 0), blocks: mid('W4', 0, 0.6), next: at('W4', 1) + 4, sub: mid('W4', 1, 0.45), lib: mid('W4', 2, 0.28), fw: mid('W4', 2, 0.68), car: at('W4', 3) + 6, body: mid('W4', 3, 0.45),
  wheels: mid('W4', 3, 0.78), brakes: mid('W4', 3, 0.86), seats: mid('W4', 3, 0.93), whole: at('W4', 4) + 4, hide: at('W5', 0)};
const D_W5 = {show: at('W5', 0), slide: at('W5', 1), f1: at('W5', 1) + 24, f1b: mid('W5', 1, 0.3), f1c: mid('W5', 1, 0.5), f1d: mid('W5', 1, 0.75), f2: at('W5', 2) + 4,
  f2b: mid('W5', 2, 0.45), f3: at('W5', 3) + 4, f3b: mid('W5', 3, 0.4), f4: at('W5', 4) + 4, f4b: mid('W5', 4, 0.35), f4c: mid('W5', 4, 0.7), f5: at('W5', 5) + 4,
  f5b: mid('W5', 5, 0.3), f5c: mid('W5', 5, 0.7), hide: at('W6', 0)};
const D_W6 = {show: at('W6', 0), quote: mid('W6', 0, 0.55), list: at('W6', 1) + 4, up: at('W6', 2) + 2, cra: at('W6', 2) + 14, dim: mid('W6', 2, 0.6), car: at('W6', 3) + 6,
  hide: at('A1', 0) + 10};
const D_RECAP = {in: at('Z1', 1) + 4, rows: at('Z1', 1) + 14, flip: at('Z1', 2) + 4, car: mid('Z1', 2, 0.62), out: at('Z1', 3) + 4};
const RECAP_BOX = {x: 1150, y: 24, w: 740, h: 960};
const DIAGRAMS = [D_W1, D_W2, D_W3, D_W4, D_W5, D_W6] as Record<string, number>[];
const steps = (d: Record<string, number>, f: number) => Object.values(d).filter((x) => f >= x).length;

// =====================================================================================================================
// A compact description of the screen at frame f (tools/v01n_check uses it to find still stretches)
// =====================================================================================================================
export const v01nScreenKey = (f: number) => {
  const L = layoutAt(MODES, f);
  const d = activeAt(f);
  const v = d ? docView(d, f) : null;
  const bs = shotState(f);
  const pt = POINTER.length ? JSON.stringify(pointerKey(f)) : '';
  return [
    L.mode,
    d,
    v ? v.text.length : 0,
    v?.selection ? 1 : 0,
    tabsAt(f).map((t) => (t.dirty ? 1 : 0)).join(''),
    active(TAB_FOCUS, f) ? 'tab' : '',
    '',
    0,
    0,
    JSON.stringify(active(CODE_FOCUS, f) ?? null),
    JSON.stringify(active(WORD_FOCUS, f) ?? null),
    bs.shot,
    JSON.stringify(active(BROWSER_FOCUS, f) ?? null),
    labelAt(f)?.text ?? '',
    active(PANEL_FOCUS, f) ?? '',
    active(TERM_FOCUS, f) ?? '',
    active(TREE_FOCUS, f) ?? '',
    urlAt(f),
    termRows(TERM, f).map((r) => r.text).join('').length,
    L.panel > 4 ? termRows(PANEL, f).map((r) => r.text).join('').length : 0,
    pt,
    f < TITLE_OUT + 12 ? 'title' + [...TITLE_AT, TITLE_LEAD].filter((x) => f >= x).length : '',
    DIAGRAMS.map((dd, i) => (f >= dd.show && f < dd.hide ? `w${i + 1}:${steps(dd, f)}` : '')).join(''),
    f >= D_RECAP.in && f < D_RECAP.out + 24 ? 'recap' + steps(D_RECAP, f) + '.' + [0, 1, 2, 3, 4].filter((i) => f >= D_RECAP.rows + i * 30).length : '', // rows build 30 frames apart (RecapCard)
  ].join('|');
};
const pointerKey = (f: number) => {
  let last: PointerMove | null = null;
  for (const m of POINTER) if (m.at <= f) last = m;
  if (!last) return null;
  if (last.hide && f >= last.at + 1) return 'hidden';
  return f < last.at + (last.dur ?? 20) ? `moving${Math.floor(f / 10)}` : `${last.x},${last.y}`;
};

// =====================================================================================================================
export const V01N: React.FC = () => {
  const f = useCurrentFrame();
  const L = layoutAt(MODES, f);
  const lab = labelAt(f);
  const tabs = tabsAt(f);
  const actv = activeAt(f);
  const view = actv ? docView(actv, f) : null;
  const items = f >= folderOpened ? tree(f) : null;
  const bs = shotState(f);
  return (
    <Desk>
      <Place s={L.term}>{(w, h) => <TerminalWindow title="~/projects" steps={TERM} f={f} w={w} h={h} focus={active(TERM_FOCUS, f)} />}</Place>
      <Place s={L.editor}>
        {(w, h) => (
          <EditorWindow
            w={w}
            h={h}
            f={f}
            project="event-desk"
            tree={items}
            treeReveal={Math.min(1, (f - folderOpened) / 12)}
            treeFocus={active(TREE_FOCUS, f)}
            sidebar={L.sidebar}
            tabs={tabs}
            tabsFixed
            activeTab={actv ?? undefined}
            tabFocus={!!active(TAB_FOCUS, f)}
            text={view ? view.text : undefined}
            lang={actv === 'package.json' ? 'json' : 'tsx'}
            scrollTop={actv ? glide(SCROLL[actv], f) : 0}
            focus={active(CODE_FOCUS, f)}
            wordFocus={active(WORD_FOCUS, f) ?? null}
            squiggles={[]}
            hover={null}
            cursor={view && actv !== 'package.json' ? view.cursor : null}
            selection={view ? view.selection : null}
            typing={!!view?.typing}
            panel={L.panel}
            panelSteps={PANEL}
            panelFocus={active(PANEL_FOCUS, f)}
            panelScrollUp={glide(PANEL_SCROLL, f, 10)}
            breadcrumb={actv ? CRUMB[actv] : undefined}
            wrap
          />
        )}
      </Place>
      <Place s={L.browser}>
        {(w, h) => (
          <BrowserWindow
            w={w}
            h={h}
            f={f}
            tabTitle={f < PREVIEW_END ? 'Event Desk' : f < pageLoad ? 'New Tab' : 'Create Next App'}
            url={f < PREVIEW_END ? U + '/events' : urlAt(f)}
            typingUrl={urlTyping(f)}
            urlFocus={!!active(urlFocusSpans, f)}
            shot={bs.shot}
            prevShot={bs.prevShot}
            prevView={bs.prevView}
            prevShotSize={bs.prevSize}
            swapAt={bs.swapAt}
            shotSize={bs.size}
            view={bs.view}
            focus={active(BROWSER_FOCUS, f) ?? null}
          />
        )}
      </Place>
      <Paper f={f} show={PAPER.show} hide={PAPER.hide} />
      <W1Diagram f={f} t={D_W1} />
      <W2Diagram f={f} t={D_W2} capSrc="lessons/V01N/w2-vite-body.png" />
      <W3Diagram f={f} t={D_W3} />
      <W4Diagram f={f} t={D_W4} />
      <W5Diagram f={f} t={D_W5} />
      <W6Diagram f={f} t={D_W6} />
      <RecapCard f={f} t={D_RECAP} {...RECAP_BOX} />
      {f < TITLE_OUT + 12 ? <TitleCard episode="" title={TITLE} points={TITLE_POINTS} at={TITLE_AT} out={TITLE_OUT} leadAt={TITLE_LEAD} /> : null}
      {f < at('A1', 0) ? null : <Pointer moves={POINTER} f={f} />}
      {lab ? <Label text={lab.text} opacity={lab.opacity} /> : null}
    </Desk>
  );
};

/** QA stills (tools/v06n_stills.mjs V01N <outdir>): one late frame per beat of the new scenes (T0, W1–W6, Z1) and A1[0–1]. */
export const V01N_QA: [string, number][] = [];
for (const s of timing.scenes)
  if (['T0', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'A1', 'Z1'].includes(s.id))
    (s.sents ?? [0]).forEach((_, b) => {
      if (s.id === 'A1' && b > 1) return;
      V01N_QA.push([`${s.id}-${b}`, mid(s.id, b, 0.85)]);
    });
