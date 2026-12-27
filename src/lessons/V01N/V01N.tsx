/**
 * V01N · episode 1, code-along (~42 min, 110 scenes, 11 parts; v5 script 2026-12-27: new diagram scenes A0B, E0, E0B). Script: lessons/V01N/script.json (source: script_src.py).
 * Format rules: lessons/FORMAT-CODEALONG.md. Reference build: ../V01CA/V01CA.tsx (Parts 1–5 reuse its actions; same scene ids).
 *
 * Timing: ./timing.json, the shape build_lesson_audio.py writes. Until the voice exists it is an ESTIMATE (155 wpm);
 * the builder overwrites it and everything below follows, because every action is placed on a beat: at / mid / beatEnd.
 * Audio: add <Audio src={staticFile('lessons/V01N/voice.wav')} /> once the voice exists.
 *
 * Facts: terminal text is real 16.5.2 output (V01CA captures, lessons/V01N/captures/*.txt via files.gen.ts); every browser
 * image is a real 16.5.2 screenshot of the matching step (lessons/V01N/captures/n-browser.json, V01CA ca-*.png); the code
 * is the real starter + step files (files.gen.ts from lessons/V01N/make_files.py). Every doc's edits are checked to end
 * on its step file (doc().check throws otherwise). Squiggle/hover texts: lessons/V01N/captures/tsc-texts.txt.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {
  BrowserWindow,
  Desk,
  DiagramScreen,
  EditorWindow,
  Hover,
  K,
  Label,
  Mode,
  PageMenu,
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
  TreeMenu,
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
  narrowAt,
  rectOf,
  rowOf,
  shotToWindow,
  stagesAt,
  tabScroll,
  termRows,
  tabWidth,
  treeRowY,
  typeSpan,
  visibleItems,
  wrapRows,
} from '../../codealong';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {DevProdDiagram, LayoutFrameDiagram, NextAddsDiagram, PathsDiagram} from './Diagrams';

// Rework 2026-12-23 (lessons/V01N/REWORK-PLAN.md): the voice-C script has new scene ids. Until its real voice exists, the
// builder's old timing.json (voice A, old scene list; backed up in lessons/V01N/backup-voiceA/) does not fit, so the
// estimate from script_src.py is used. As soon as build_lesson_audio.py writes a timing.json with the same scene ids, it wins.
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
  [0, 'title'], // T0: the title card (owner rule 2026-12-23)
  [at('A0B', 0), 'diagram'], // v5: what Next.js adds to React (the title card cross-fades into it)
  // fix round 1 (review v2 S6): "We'll build Event Desk, a small website that lists events" shows that website (the real
  // finished page, n-n9-cards), instead of an empty terminal for 37 s; "We start in the terminal" brings the terminal
  [at('A1', 0), 'browser'],
  [at('A2', 0), 'term'],
  [at('B1', 0), 'editor'],
  [at('C1', 0), 'editor+term'],
  [at('C2', 0), 'split'], // "I'll put it next to the editor, and hide the terminal panel"
  [at('E0', 0), 'diagram'], // v5: "First, let's look at how paths work" (E0 + E0B, one diagram)
  [at('E1', 0), 'split'], // "Back to the code"
  [at('E2', 0), 'editor'], // "we need the file tree for this"
  [at('E6', 0), 'split'], // "back to the browser, beside the editor"
  [at('H1', 2), 'editor'], // "I'll switch to the full editor again, to see the file tree"
  [at('H4', 0), 'split'], // "back to the browser, beside the editor"
  [at('H4D', 0), 'diagram'], // "Let's picture it" (the layout frame)
  [at('H4B', 0), 'split'], // "Back to the code"
  [at('J1', 2), 'editor'], // "I'll switch to the full editor, to see the file tree"
  [at('J9', 0), 'split'], // "back to the events page, beside the browser"
  [mid('K1', 2, 0.05), 'editor'], // "I'll switch to the full editor again"
  [at('K6', 0), 'split'], // "beside the browser again"
  [at('L2', 0), 'editor'], // "I'll switch to the full editor"
  [at('L3', 0), 'split'], // "open the event card, beside the browser"
  [mid('L5', 0, 0.45), 'wide'], // "I'll widen the editor for this long line"
  [mid('L6', 1, 0.3), 'browser'], // "I'll show the browser full screen"
  [at('M1', 0), 'split'], // Part 9 starts beside the browser (label + "split returns")
  [at('M2B', 0), 'editor+term'], // "open the terminal panel"
  [mid('M3', 2, 0.12), 'browser'], // "I'll hide the panel and show the browser full screen"
  [at('M5', 0), 'diagram'], // "Let's picture it"
  [at('M6', 1) + 20, 'split'], // "Back to the code"
  [at('N4', 0), 'editor'], // "I'll switch to the full editor, to see the file tree"
  [at('N9', 0), 'split'], // "back to the event card, beside the browser"
  [at('P1D', 0), 'diagram'], // "Let's picture it" (development vs production)
  [at('P2', 0), 'split'], // "Back to the code"
  [at('P3', 0), 'editor+term'], // "open the terminal panel"
  [mid('P6', 2, 0.1), 'split'], // "I'll hide the panel and reload the browser"
  [mid('P8', 2, 0.35), 'editor+term'], // "open the terminal panel"
  [at('Z1', 0), 'split'], // the recap, beside the browser
];
const ED_FULL = rectOf('editor', 'editor');
const ED_SPLIT = rectOf('split', 'editor');
const BR_SPLIT = rectOf('split', 'browser');
const BR_FULL = rectOf('browser', 'browser');
const TERM_R = rectOf('term', 'term');
const modeAt = (f: number) => current(MODES, f, 'term' as Mode);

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
// The editor's built-in terminal (C1 on). Output is real: V01CA dev banner; V01N captures for everything after Part 8.
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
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
// Part 9 (M1/M2): the log line, from lessons/V01N/captures/n-dev-terminal.txt (save, then the reload)
const m1Save = mid('M2', 0, 0.12);
const m2Reload = mid('M2', 0, 0.5);
// Part 11
const ctrlC1 = mid('P3', 0, 0.85);
const build1 = typeSpan(mid('P3', 1, 0.1), 13, mid('P3', 1, 0.6));
const build1Enter = mid('P3', 1, 0.7);
const upArrow = mid('P4', 0, 0.55);
const build2Enter = mid('P4', 0, 0.8);
const start = typeSpan(mid('P6', 0, 0.15), 13, mid('P6', 0, 0.65));
const startEnter = mid('P6', 0, 0.75);
const ctrlC2 = mid('P8', 2, 0.85);
const lint = typeSpan(mid('P9', 0, 0.1), 12, mid('P9', 0, 0.6));
const lintEnter = mid('P9', 0, 0.75);
// fix round 1 (review v2 M9): Enter on "Lint passes" (the voice, 35:42.7); the lint part of the output holds ~1.5 s
// with its line marked, then the build streams in under "then the build runs and finishes" and the start of P11
const check = typeSpan(mid('P10', 3, 0.1), 13, mid('P10', 3, 0.3));
const checkEnter = mid('P10', 3, 0.32);
const checkBuild = checkEnter + 6 + 45;
const devShow2 = mid('P11', 0, 0.3);
const dev2 = typeSpan(mid('P11', 0, 0.62), 11, mid('P11', 0, 0.85));
const dev2Enter = mid('P11', 0, 0.92);
const BUILD = lines(F.T_BUILD);
const CHECK = lines(F.T_CHECK);
const CHECK_SPLIT = CHECK.indexOf('> event-desk@0.1.0 build'); // npm run check: the lint part, then the build part
// P5B: real grep output on the 16.5.2 production build (captures/n-p5b-grep.txt); the "(grep exit code)" notes are not terminal output
const GREP = lines(F.T_GREP).filter((l) => !l.startsWith('(grep exit'));
const GREP1 = GREP[0].replace(/^\$ /, '');
const GREP2 = GREP[1].replace(/^\$ /, '');
const grep1 = typeSpan(mid('P5B', 1, 0.2), GREP1.length, beatEnd('P5B', 1) - 8);
const grep1Enter = beatEnd('P5B', 1) - 4;
const grep2 = typeSpan(mid('P5B', 3, 0.05), GREP2.length, mid('P5B', 3, 0.6));
const grep2Enter = mid('P5B', 3, 0.64);
const PANEL: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: 0, typeFrom: dev.from, typeTo: dev.to, enter: devEnter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 dev', '> next dev', ''], from: devEnter + 6},
  {kind: 'out', lines: DEV_BANNER, from: devEnter + 14},
  {kind: 'out', lines: [' GET / 200 in 148ms (next.js: 83ms, application-code: 65ms)'], from: at('C2', 3)},
  {kind: 'out', lines: ['✓ Compiled in 10ms', ' GET / 200 in 14ms (next.js: 1.3ms, application-code: 12ms)'], from: saveAt + 8},
  // (the panel is closed from C2 to M2; the requests in between are real but never on screen; the tail below is the real capture)
  {kind: 'out', lines: [' GET /events 200 in 11ms (next.js: 0.8ms, application-code: 10ms)', '✓ Compiled in 7ms', 'rendering EventsPage', ' GET /events 200 in 12ms (next.js: 0.9ms, application-code: 11ms)'], from: m1Save + 6},
  // the reload's log line carries a trailing space (invisible) so M2B can mark only it, not the save's line (review v2 S5)
  {kind: 'out', lines: ['rendering EventsPage ', ' GET /events 200 in 29ms (next.js: 1.8ms, application-code: 27ms)'], from: m2Reload + 4},
  // P3: stop the dev server, build (fails on the type error)
  {kind: 'out', lines: ['^C'], from: ctrlC1},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: ctrlC1 + 4, typeFrom: build1.from, typeTo: build1.to, enter: build1Enter},
  {kind: 'out', lines: ['', ...lines(F.T_BUILD_FAIL)], from: build1Enter + 6, to: mid('P3', 2, 0.1)},
  // P4: up arrow brings the command back, then a successful build
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: mid('P3', 2, 0.15), typeFrom: upArrow, typeTo: upArrow, enter: build2Enter},
  {kind: 'out', lines: ['', ...BUILD], from: build2Enter + 6, to: mid('P4', 1, 0.05)},
  // P5B: search the build (no match in .next/static; four in .next/server/app)
  {kind: 'cmd', prompt: P1, text: GREP1, show: mid('P4', 1, 0.08), typeFrom: grep1.from, typeTo: grep1.to, enter: grep1Enter},
  {kind: 'cmd', prompt: P1, text: GREP2, show: grep1Enter + 4, typeFrom: grep2.from, typeTo: grep2.to, enter: grep2Enter},
  {kind: 'out', lines: GREP.slice(2), from: grep2Enter + 6},
  // P6: start
  {kind: 'cmd', prompt: P1, text: 'npm run start', show: grep2Enter + 12, typeFrom: start.from, typeTo: start.to, enter: startEnter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 start', '> next start', '', '▲ Next.js 16.5.2', '- Local:         http://localhost:3000', '- Network:       http://192.168.x.x:3000', '✓ Ready in 61ms', '✓ Running next.config.ts took 14ms'], from: startEnter + 10},
  {kind: 'out', lines: [' '], from: 1e9},
  // P8: stop the production server
  {kind: 'out', lines: ['^C'], from: ctrlC2},
  {kind: 'cmd', prompt: P1, text: 'npm run lint', show: ctrlC2 + 4, typeFrom: lint.from, typeTo: lint.to, enter: lintEnter},
  {kind: 'out', lines: ['', ...lines(F.T_LINT)], from: lintEnter + 10},
  {kind: 'cmd', prompt: P1, text: 'npm run check', show: lintEnter + 16, typeFrom: check.from, typeTo: check.to, enter: checkEnter},
  {kind: 'out', lines: ['', ...CHECK.slice(0, CHECK_SPLIT)], from: checkEnter + 6},
  {kind: 'out', lines: CHECK.slice(CHECK_SPLIT), from: checkBuild, to: mid('P11', 0, 0.25)},
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: devShow2, typeFrom: dev2.from, typeTo: dev2.to, enter: dev2Enter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 dev', '> next dev', '', ...DEV_BANNER], from: dev2Enter + 10},
];
const PANEL_FOCUS: Span<string>[] = [
  {from: at('C1', 1), to: at('C1', 2), v: '=' + P1},
  {from: at('P5B', 0) + 8, to: at('P5B', 1), v: '└ ○ /events'}, // "the build lets us check": our page in the route list
  {from: at('C1B', 1), to: at('C1B', 2), v: '> next dev'},
  {from: at('C1B', 2), to: at('C2', 0), v: '- Local:'},
  {from: at('M2B', 1), to: at('M2B', 2), v: 'rendering EventsPage '}, // only the reload's line (trailing space), not both
  {from: checkEnter + 8, to: checkBuild, v: '=> eslint'}, // "Lint passes": eslint ran and printed no problem
  {from: at('M2B', 2), to: at('M3', 0), v: '✓ Compiled in 7ms'}, // proof: every save rebuilds what changed (real capture)
  {from: grep1Enter + 6, to: at('P5B', 3), v: '=' + P1 + GREP1}, // "no match": the command, and no line under it
  {from: grep2Enter + 8, to: at('P6', 0), v: '.next/server/app/events.html'},
  {from: at('M3', 1), to: mid('M3', 2, 0.12), v: ' GET /events 200 in 29ms'}, // "sends that to the browser"
  {from: at('P3', 2), to: at('P3', 3), v: 'error TS2322'},
  {from: at('P4', 1), to: at('P4', 2), v: '▲ Next.js 16.5.2 (Turbopack)'},
  {from: at('P5', 0), to: at('P5', 1), v: 'Route (app)'},
  {from: at('P5', 1), to: at('P5', 2), v: '(Static)'},
  {from: at('P5', 2), to: at('P5B', 0), v: '/_not-found'},
  {from: at('P6', 1), to: at('P6', 2), v: '- Local:'},
  {from: at('P9', 1), to: at('P9', 2), v: '29:11'},
  {from: at('P11', 1), to: at('Z1', 0), v: '- Local:'},
];
// scroll back so the triangle line is in view while it is talked about (P4), and the route list for P5 is at the bottom
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  [at('P4', 1), 10],
  [at('P5', 0), 0], // held through P4[2] so "the lines under it" stay in view (review v2 M8)
];

// =====================================================================================================================
// Documents: every edit is a stage (select/delete/type), built in time order; check() proves it ends on the step file
// =====================================================================================================================
type DocId =
  | 'package.json'
  | 'app/page.tsx'
  | 'app/events/page.tsx'
  | 'app/layout.tsx'
  | 'app/globals.css'
  | 'lib/events.ts'
  | 'components/event-card.tsx'
  | 'components/save-button.tsx';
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

// ---------- package.json
const pkg = doc('package.json', F.PACKAGE_JSON);
const p10a = mid('P10', 1, 0.3);
pkg.add('"lint": "eslint"', ',', p10a, p10a + 4, {instant: true});
pkg.add('"lint": "eslint",', '\n    "check": "npm run lint && npm run build"', mid('P10', 1, 0.42), beatEnd('P10', 1) - 4);
const pkgSave = mid('P10', 3, 0.1);
pkg.save(pkgSave);
pkg.check(F.PACKAGE_S11, 's11');

// ---------- app/page.tsx (home)
const home = doc('app/page.tsx', F.PAGE_STARTER);
const pageOpen = mid('D1', 0, 0.55);
{
  const d = diffRange(F.PAGE_STARTER, F.PAGE_EDITED);
  home.del([d.p, d.removed.length], mid('D1B', 1, 0.05), mid('D1B', 1, 0.3), mid('D1B', 1, 0.42));
  home.add(d.p, d.inserted, mid('D1B', 1, 0.62), beatEnd('D1B', 1) - 6);
}
home.save(saveAt);
home.check(F.PAGE_EDITED, 's1');
// G1B: select all (⌘A), delete; G2/G3: type the short home page with a Link
home.del([0, F.PAGE_EDITED.length], mid('G1B', 2, 0.35), mid('G1B', 2, 0.6), mid('G1B', 2, 0.85));
home.add(0, 'import Link from "next/link";\n\n', mid('G2', 0, 0.04), mid('G2', 0, 0.45));
home.add(home.text().length, 'export default function Home() {\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Event Desk</h1>\n', mid('G2', 1, 0.04), beatEnd('G2', 1) - 4);
home.add(home.text().length, '      <Link className="underline" href="/events">\n', mid('G3', 0, 0.3), beatEnd('G3', 0) - 4);
home.add(home.text().length, '        See all events\n      </Link>\n    </main>\n  );\n}\n', mid('G3', 1, 0.45), beatEnd('G3', 1) - 4);
const homeSave4 = mid('G3', 2, 0.08);
home.save(homeSave4);
home.check(F.HOME_S4, 's4');
// H4B: the old link and its import go (on the home tab)
const h4bHomeTab = mid('H4B', 2, 0.12);
home.del('      <Link className="underline" href="/events">\n        See all events\n      </Link>\n', mid('H4B', 2, 0.2), mid('H4B', 2, 0.32), mid('H4B', 2, 0.38));
home.del('import Link from "next/link";\n\n', mid('H4B', 2, 0.44), mid('H4B', 2, 0.52), mid('H4B', 2, 0.58));
const homeSave6 = mid('H4B', 2, 0.66);
home.save(homeSave6);
home.check(F.HOME_S6, 's6');

// ---------- app/events/page.tsx
const ev = doc('app/events/page.tsx', '');
ev.add(0, 'export default function EventsPage() {\n', mid('E4', 1, 0.08), beatEnd('E4', 1) - 4);
ev.add(ev.text().length, F.EVENTS_S2.slice(ev.text().length), mid('E5', 0, 0.05), mid('E5', 1, 0.95));
const evSave2 = mid('E5', 2, 0.15);
ev.save(evSave2);
ev.check(F.EVENTS_S2, 's2');
// E7: break it on purpose (delete </h1>), save; E8: type it back, save
const brokeAt = ev.del('</h1>', mid('E7', 1, 0.25), mid('E7', 1, 0.42), mid('E7', 1, 0.5));
const evSaveBroken = mid('E7B', 0, 0.22); // the answer to E7's pause point: the save comes only now
ev.save(evSaveBroken);
ev.add(brokeAt, '</h1>', mid('E8', 2, 0.2), mid('E8', 2, 0.42));
const evSaveFixed = mid('E8', 2, 0.5);
ev.save(evSaveFixed);
ev.check(F.EVENTS_S2, 's2 (after E8)');
// Part 3: the array (Enter twice at the top, back up, type), then the list
ev.add(0, '\n\n', mid('F1', 2, 0.35), 0, {instant: true});
ev.add(0, 'const events = [', mid('F1', 2, 0.42), beatEnd('F1', 2) - 4);
ev.add('const events = [', '\n  { id: 1, title: "React Meetup" },', mid('F2', 1, 0.25), beatEnd('F2', 1) - 4);
ev.add('"React Meetup" },', '\n  { id: 2, title: "Next.js Workshop" },\n  { id: 3, title: "TypeScript Night" },\n];', mid('F2', 2, 0.08), beatEnd('F2', 2) - 4);
ev.add('font-bold">Events</h1>', '\n      <ul className="mt-4">', mid('F3', 0, 0.42), beatEnd('F3', 0) - 4);
ev.add('<ul className="mt-4">', '\n        {', mid('F3', 1, 0.12), mid('F3', 1, 0.3));
ev.add('<ul className="mt-4">\n        {', 'events.map((event) => (', mid('F3', 2, 0.08), mid('F3', 2, 0.6));
ev.add('events.map((event) => (', '\n          <li key={event.id}>{event.title}</li>', mid('F4', 0, 0.1), beatEnd('F4', 0) - 4);
ev.add('{event.title}</li>', '\n        ))}\n      </ul>', mid('F4', 2, 0.05), mid('F4', 2, 0.7));
const evSave3 = mid('F4', 2, 0.85);
ev.save(evSave3);
ev.check(F.EVENTS_S3, 's3');
// Part 4: import Link at the top, the way back under the list
ev.add(0, '\n\n', mid('G5', 0, 0.5), 0, {instant: true});
ev.add(0, 'import Link from "next/link";', mid('G5', 0, 0.55), beatEnd('G5', 0) - 4);
ev.add('      </ul>', '\n      <Link className="underline" href="/">\n        Back home\n      </Link>', mid('G5', 1, 0.15), beatEnd('G5', 1) - 4);
const evSave4 = mid('G5', 2, 0.05);
ev.save(evSave4);
ev.check(F.EVENTS_S4, 's4');
// H4B: delete the Back home link, then the import
const h4bEvTab = mid('H4B', 0, 0.45);
ev.del('\n      <Link className="underline" href="/">\n        Back home\n      </Link>', mid('H4B', 0, 0.6), mid('H4B', 0, 0.78), mid('H4B', 0, 0.88));
ev.del('import Link from "next/link";\n\n', mid('H4B', 1, 0.1), mid('H4B', 1, 0.3), mid('H4B', 1, 0.42));
const evSave6 = mid('H4B', 2, 0.06);
ev.save(evSave6);
ev.check(F.EVENTS_S6, 's6');
// J9: the old list goes; J9/J10: the import from lib, then id -> slug
const j9Del = {from: mid('J9', 0, 0.62), to: mid('J9', 0, 0.8), at: mid('J9', 0, 0.9)};
ev.del('const events = [\n  { id: 1, title: "React Meetup" },\n  { id: 2, title: "Next.js Workshop" },\n  { id: 3, title: "TypeScript Night" },\n];\n\n', j9Del.from, j9Del.to, j9Del.at);
ev.add(0, 'import { events } from "@/lib/events";\n\n', mid('J9', 2, 0.04), beatEnd('J9', 2) - 4);
ev.replace('id', 'slug', mid('J10', 2, 0.6), mid('J10', 2, 0.72), mid('J10', 2, 0.9), 0);
const evSave7 = mid('J11', 0, 0.15);
ev.save(evSave7);
ev.check(F.EVENTS_S7, 's7');
// K6: import the card, use it in the list item
ev.add('import { events } from "@/lib/events";', '\nimport { EventCard } from "@/components/event-card";', mid('K6', 1, 0.3), beatEnd('K6', 1) - 4);
ev.replace('{event.title}', '\n            <EventCard event={event} />\n          ', mid('K6', 2, 0.15), mid('K6', 2, 0.3), mid('K6', 2, 0.85));
const evSave8 = mid('K7', 2, 0.06);
ev.save(evSave8);
ev.check(F.EVENTS_S8, 's8');
// L5: the grid classes
const l5Tab = mid('L5', 0, 0.2);
ev.add('className="mt-4', ' grid gap-4', mid('L5', 1, 0.12), mid('L5', 1, 0.4));
ev.add('grid gap-4', ' sm:grid-cols-2 lg:grid-cols-3', mid('L5', 2, 0.05), beatEnd('L5', 2) - 4);
const evSave9 = mid('L6', 1, 0.08);
ev.save(evSave9);
ev.check(F.EVENTS_S9, 's9');
// M1: a log line above return; M6: it goes again
const m1Caret = mid('M1', 1, 0.7);
ev.add(ev.find('  return ('), '\n', mid('M1', 1, 0.88), 0, {instant: true});
ev.add(ev.find('\n  return (') , '  console.log("rendering EventsPage");', mid('M1', 2, 0.05), beatEnd('M1', 2) - 4);
ev.save(m1Save);
ev.del('  console.log("rendering EventsPage");\n', mid('M6', 2, 0.2), mid('M6', 2, 0.42), mid('M6', 2, 0.55));
const evSaveM6 = mid('M6', 2, 0.75);
ev.save(evSaveM6);
ev.check(F.EVENTS_S9, 's9 (after M6)');

// ---------- app/layout.tsx
const lay = doc('app/layout.tsx', F.LAYOUT_START);
lay.add('import { Geist, Geist_Mono } from "next/font/google";', '\nimport Link from "next/link";', mid('H3', 0, 0.3), beatEnd('H3', 0) - 4);
const bodyCaret = mid('H3', 1, 0.42);
lay.add('<body className="min-h-full flex flex-col">', '\n        <header className="flex gap-4 border-b p-4">', mid('H3', 1, 0.5), beatEnd('H3', 1) - 4);
lay.add('<header className="flex gap-4 border-b p-4">', '\n          <Link href="/">Home</Link>\n          <Link href="/events">Events</Link>\n        </header>\n        ', mid('H3', 2, 0.04), beatEnd('H3', 2) - 4);
lay.add('{children}', '\n      ', mid('H3', 3, 0.3), 0, {instant: true});
const laySave = mid('H3', 3, 0.55);
lay.save(laySave);
lay.check(F.LAYOUT_S5, 's5');
// H5: the title
const h5Tab = mid('H5', 0, 0.25);
lay.replace('Create Next App', 'Event Desk', mid('H5', 2, 0.1), mid('H5', 2, 0.3), mid('H5', 2, 0.6));
const laySave6 = mid('H5', 2, 0.8);
lay.save(laySave6);
lay.check(F.LAYOUT_S6, 's6');
// P8: Home link -> anchor tag (two small edits); P9: back to Link
const p8Tab = mid('P8', 0, 0.35);
lay.replace([lay.find('<Link href="/">Home') + 1, 4], 'a', mid('P8', 3, 0.4), mid('P8', 3, 0.5), mid('P8', 3, 0.56));
lay.replace([lay.find('Home</Link>') + 6, 4], 'a', mid('P8', 3, 0.62), mid('P8', 3, 0.72), mid('P8', 3, 0.78));
const laySaveA = mid('P8', 3, 0.94);
lay.save(laySaveA);
lay.replace([lay.find('<a href="/">') + 1, 1], 'Link', mid('P9', 3, 0.3), mid('P9', 3, 0.38), mid('P9', 3, 0.55));
lay.replace([lay.find('Home</a>') + 6, 1], 'Link', mid('P9', 3, 0.6), mid('P9', 3, 0.68), mid('P9', 3, 0.85));
const laySaveLink = mid('P9', 3, 0.92);
lay.save(laySaveLink);
lay.check(F.LAYOUT_S6, 's6 (after P9)');

// ---------- app/globals.css (read only)
const css = doc('app/globals.css', F.GLOBALS_CSS);

// ---------- lib/events.ts
const data = doc('lib/events.ts', '');
data.add(0, 'export type EventItem = {', mid('J3', 2, 0.42), beatEnd('J3', 2) - 4);
data.add(data.text().length, '\n  slug: string;', mid('J4', 0, 0.4), beatEnd('J4', 0) - 4);
data.add(data.text().length, '\n  title: string;\n  city: string;\n  date: string;\n  seatsLeft: number;\n};', mid('J4', 2, 0.05), beatEnd('J4', 2) - 4);
data.add(data.text().length, '\n\nexport const events: EventItem[] = [', mid('J5', 0, 0.2), beatEnd('J5', 0) - 4);
data.add(data.text().length, '\n  {\n    slug: "react-meetup",\n    title: "React Meetup",', mid('J6', 0, 0.12), beatEnd('J6', 0) - 4);
data.add(data.text().length, '\n    city: "Bengaluru",\n    date: "Sun 14 Feb",\n    seatsLeft: 42,\n  },', mid('J6', 1, 0.05), beatEnd('J6', 1) - 4);
// J7 (owner, 2026-12-22): the first event is typed; the other two are pasted from the description (⌘V), not typed
const pasteAt = mid('J7', 0, 0.62);
data.add(data.text().length, F.DATA_S7.slice(data.text().length, F.DATA_S7.indexOf('\n];')), pasteAt, 0, {instant: true});
data.add(data.text().length, '\n];', mid('J7', 2, 0.2), mid('J7', 2, 0.4));
data.add(data.text().length, '\n', mid('J7', 2, 0.42), 0, {instant: true});
const dataSave7 = mid('J7', 2, 0.75);
data.save(dataSave7);
data.check(F.DATA_S7, 's7');
// J8: misspell title (swap its last two letters), then fix it
data.replace([data.find('le: "React Meetup"'), 3], 'el:', mid('J8', 0, 0.62), mid('J8', 0, 0.75), mid('J8', 0, 0.92)); // the first event's title (line 12), not the type
const j8Fix = mid('J8', 2, 0.08);
data.replace('el:', 'le:', j8Fix, j8Fix + 12, mid('J8', 2, 0.3));
const dataSaveJ8 = mid('J8', 2, 0.42);
data.save(dataSaveJ8);
data.check(F.DATA_S7, 's7 (after J8)');
// P2: date 14 (no quotes); P3: back
const p2Tab = mid('P2', 0, 0.75);
data.replace('"Sun 14 Feb"', '14', mid('P2', 1, 0.45), mid('P2', 1, 0.62), mid('P2', 1, 0.8));
const dataSaveP2 = mid('P2B', 0, 0.1); // after P2's pause point
data.save(dataSaveP2);
data.replace([data.find('date: 14') + 6, 2], '"Sun 14 Feb"', mid('P3', 3, 0.55), mid('P3', 3, 0.62), mid('P3', 3, 0.85));
const dataSaveP3 = mid('P3', 3, 0.94);
data.save(dataSaveP3);
data.check(F.DATA_S7, 's7 (after P3)');
// P7: a title edit under next start, then back
const p7Tab = mid('P7', 0, 0.35);
data.add('title: "React Meetup', ' Bengaluru', mid('P7', 0, 0.62), mid('P7', 0, 0.85));
const dataSaveP7 = mid('P7', 0, 0.94);
data.save(dataSaveP7);
data.del(' Bengaluru', mid('P7B', 1, 0.6), mid('P7B', 1, 0.72), mid('P7B', 1, 0.78));
const dataSaveP7b = mid('P7B', 1, 0.9);
data.save(dataSaveP7b);
data.check(F.DATA_S7, 's7 (after P7)');

// ---------- components/event-card.tsx
const card = doc('components/event-card.tsx', '');
card.add(0, 'import type { EventItem } from "@/lib/events";\n\n', mid('K2', 1, 0.42), beatEnd('K2', 1) - 4);
card.add(card.text().length, 'export function EventCard(', mid('K3', 0, 0.3), beatEnd('K3', 0) - 4);
card.add(card.text().length, '{ event }', mid('K3', 2, 0.3), mid('K3', 2, 0.6));
card.add(card.text().length, ': { event: EventItem }) {', mid('K3', 3, 0.12), mid('K3', 3, 0.85));
card.add(card.text().length, '\n  return (\n    <article>', mid('K4', 1, 0.08), beatEnd('K4', 1) - 4);
card.add(card.text().length, '\n      <h2>{event.title}</h2>', mid('K4', 2, 0.08), beatEnd('K4', 2) - 4);
card.add(card.text().length, '\n      <p>{event.city}, {event.date}</p>', mid('K5', 0, 0.1), beatEnd('K5', 0) - 4);
card.add(card.text().length, '\n      <p>{event.seatsLeft} seats left</p>', mid('K5', 1, 0.1), beatEnd('K5', 1) - 4);
card.add(card.text().length, '\n    </article>\n  );\n}\n', mid('K5', 2, 0.05), mid('K5', 2, 0.6));
const cardSave8 = mid('K5', 2, 0.8);
card.save(cardSave8);
card.check(F.CARD_S8, 's8');
// L3: the card's classes
const l3Tab = mid('L3', 0, 0.35);
card.add('<article', ' className="rounded-xl border p-4"', mid('L3', 0, 0.62), beatEnd('L3', 0) - 4);
card.add('<h2', ' className="font-semibold"', mid('L3', 2, 0.2), beatEnd('L3', 2) - 4);
const cardSave9 = mid('L4', 0, 0.08);
card.save(cardSave9);
card.check(F.CARD_S9, 's9');
// N1: a button with onClick in the server card (the mistake); N3: deleted again (saved together with N9)
const n1Tab = mid('N1', 1, 0.5);
const BTN = '\n      <button onClick={() => console.log("saved")}>\n        Save\n      </button>';
card.add('seats left</p>', BTN, mid('N1', 2, 0.25), beatEnd('N1', 2) - 4);
const cardSaveN2 = mid('N2', 0, 0.3);
card.save(cardSaveN2);
card.del(BTN, mid('N3', 2, 0.55), mid('N3', 2, 0.72), mid('N3', 2, 0.82));
// N9: import and use the SaveButton, save
const n9Tab = mid('N9', 0, 0.3);
card.add('import type { EventItem } from "@/lib/events";', '\nimport { SaveButton } from "@/components/save-button";', mid('N9', 0, 0.45), beatEnd('N9', 0) - 4);
card.add('seats left</p>', '\n      <SaveButton />', mid('N9', 1, 0.2), mid('N9', 1, 0.6));
const cardSave10 = mid('N9', 1, 0.8);
card.save(cardSave10);
card.check(F.CARD_S10, 's10');

// ---------- components/save-button.tsx
const sb = doc('components/save-button.tsx', '');
sb.add(0, '"use client";', mid('N4', 1, 0.35), beatEnd('N4', 1) - 6);
sb.add(sb.text().length, '\n\n', at('N5', 0) + 4, 0, {instant: true});
sb.add(sb.text().length, 'import { useState } from "react";', mid('N5', 1, 0.1), beatEnd('N5', 1) - 4);
sb.add(sb.text().length, '\n\nexport function SaveButton() {', mid('N6', 0, 0.1), beatEnd('N6', 0) - 4);
sb.add(sb.text().length, '\n  const [saved, setSaved] = useState(false);', mid('N6', 1, 0.08), beatEnd('N6', 1) - 4);
sb.add(sb.text().length, '\n\n  return (\n    <button\n      type="button"', mid('N7', 0, 0.12), beatEnd('N7', 0) - 4);
sb.add(sb.text().length, '\n      aria-pressed={saved}', mid('N7', 1, 0.08), mid('N7', 1, 0.45));
sb.add(sb.text().length, '\n      onClick={() => setSaved(!saved)}', mid('N7', 2, 0.06), mid('N7', 2, 0.6));
sb.add(sb.text().length, '\n      className="mt-3 rounded-lg border px-3 py-1"\n    >', mid('N8', 0, 0.06), beatEnd('N8', 0) - 4);
sb.add(sb.text().length, '\n      {saved ? "Saved" : "Save"}', mid('N8', 1, 0.15), beatEnd('N8', 1) - 4);
sb.add(sb.text().length, '\n    </button>\n  );\n}\n', mid('N8', 3, 0.05), mid('N8', 3, 0.65));
const sbSave = mid('N8', 3, 0.85);
sb.save(sbSave);
sb.check(F.SAVE_S10, 's10');
// N11: "use client" (and the empty line) deleted, saved; then typed back, saved
const n11Tab = mid('N11', 0, 0.4);
sb.del('"use client";\n\n', mid('N11', 0, 0.55), mid('N11', 0, 0.68), mid('N11', 0, 0.75));
const sbSaveBroken = mid('N11B', 0, 0.06); // after N11's pause point
sb.save(sbSaveBroken);
sb.add(0, '"use client";\n\n', mid('N11B', 2, 0.1), mid('N11B', 2, 0.45));
const sbSaveFixed = mid('N11B', 2, 0.55);
sb.save(sbSaveFixed);
sb.check(F.SAVE_S10, 's10 (after N11)');

const DOCS = {
  'package.json': pkg,
  'app/page.tsx': home,
  'app/events/page.tsx': ev,
  'app/layout.tsx': lay,
  'app/globals.css': css,
  'lib/events.ts': data,
  'components/event-card.tsx': card,
  'components/save-button.tsx': sb,
};
const MAX_CPS = 26; // FORMAT §3: never faster than ~25 characters a second
/** Typing faster than MAX_CPS (with the estimated timing): listed by tools/v01n_check (not thrown, so a real timing never breaks the render). */
export const V01N_FAST_TYPING: string[] = [];
for (const d of Object.values(DOCS))
  for (const s of d.list) {
    const n = s.ins.replace(/\n */g, '\n').length;
    if (n > 2 && s.typeTo - s.typeFrom > 1 && (n / Math.max(1, s.typeTo - s.typeFrom)) * 30 > MAX_CPS) V01N_FAST_TYPING.push(`${d.name} @${s.typeFrom}: "${s.ins.slice(0, 30)}…" ${Math.round((n / (s.typeTo - s.typeFrom)) * 30)} cps`);
  }

// =====================================================================================================================
// File tree
// =====================================================================================================================
const appOpen = at('B2', 0) + 8;
const typedPart = (txt: string, s: {from: number; to: number}, f: number) => txt.slice(0, Math.round(txt.length * Math.max(0, Math.min(1, (f - s.from) / Math.max(1, s.to - s.from)))));
// a menu action = right-click (open), highlight, click; then a name is typed and Enter
type MenuAct = {open: number; hi: number; click: number; name: {from: number; to: number}; enter: number};
const act = (sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number, sc2?: string, b2?: number): MenuAct => ({
  open: mid(sc, b, o),
  hi: mid(sc, b, h),
  click: mid(sc, b, c),
  name: typeSpan(mid(sc2 ?? sc, b2 ?? b, n0), chars, mid(sc2 ?? sc, b2 ?? b, n1)),
  enter: mid(sc2 ?? sc, b2 ?? b, e),
});
const mEvents = act('E2', 1, 0.42, 0.62, 0.84, 0.04, 0.3, 0.36, 6, 'E2', 2); // New Folder "events" in app
const mPage = act('E3', 1, 0.14, 0.26, 0.36, 0.42, 0.68, 0.74, 8); // New File "page.tsx" in events
const appFold = mid('J1', 2, 0.75); // app is folded, to leave empty space under the files
const mLib = act('J2', 0, 0.5, 0.68, 0.84, 0.05, 0.4, 0.5, 3, 'J2', 1); // New Folder "lib" (empty space)
const mData = act('J2', 2, 0.12, 0.22, 0.3, 0.36, 0.62, 0.68, 9); // New File "events.ts" in lib
const mComp = act('K1', 2, 0.35, 0.48, 0.58, 0.64, 0.9, 0.95, 10); // New Folder "components" (empty space)
const mCard = act('K2', 0, 0.12, 0.22, 0.3, 0.36, 0.62, 0.68, 14); // New File "event-card.tsx"
const appUnfold = mid('L2', 0, 0.62);
const cssOpen = mid('L2', 0, 0.85);
const mSave = act('N4', 0, 0.45, 0.55, 0.62, 0.66, 0.9, 0.95, 15); // New File "save-button.tsx"

const tree = (f: number): TreeItem[] => {
  const appIsOpen = f >= appOpen && (f < appFold || f >= appUnfold);
  const items: TreeItem[] = [
    {name: '.next', path: '.next', depth: 0, dir: true},
    {name: 'app', path: 'app', depth: 0, dir: true, open: appIsOpen},
  ];
  if (f >= mEvents.click && f < mEvents.enter) items.push({name: typedPart('events', mEvents.name, f), path: 'app/events', depth: 1, dir: true, naming: true});
  if (f >= mEvents.enter) items.push({name: 'events', path: 'app/events', depth: 1, dir: true, open: f >= mPage.click});
  if (f >= mPage.click && f < mPage.enter) items.push({name: typedPart('page.tsx', mPage.name, f), path: 'app/events/page.tsx', depth: 2, naming: true});
  if (f >= mPage.enter) items.push({name: 'page.tsx', path: 'app/events/page.tsx', depth: 2});
  items.push(
    {name: 'favicon.ico', path: 'app/favicon.ico', depth: 1},
    {name: 'globals.css', path: 'app/globals.css', depth: 1},
    {name: 'layout.tsx', path: 'app/layout.tsx', depth: 1},
    {name: 'page.tsx', path: 'app/page.tsx', depth: 1},
  );
  if (f >= mComp.click && f < mComp.enter) items.push({name: typedPart('components', mComp.name, f), path: 'components', depth: 0, dir: true, naming: true});
  if (f >= mComp.enter) items.push({name: 'components', path: 'components', depth: 0, dir: true, open: f >= mCard.click});
  if (f >= mCard.click && f < mCard.enter) items.push({name: typedPart('event-card.tsx', mCard.name, f), path: 'components/event-card.tsx', depth: 1, naming: true});
  if (f >= mCard.enter) items.push({name: 'event-card.tsx', path: 'components/event-card.tsx', depth: 1});
  if (f >= mSave.click && f < mSave.enter) items.push({name: typedPart('save-button.tsx', mSave.name, f), path: 'components/save-button.tsx', depth: 1, naming: true});
  if (f >= mSave.enter) items.push({name: 'save-button.tsx', path: 'components/save-button.tsx', depth: 1});
  if (f >= mLib.click && f < mLib.enter) items.push({name: typedPart('lib', mLib.name, f), path: 'lib', depth: 0, dir: true, naming: true});
  if (f >= mLib.enter) items.push({name: 'lib', path: 'lib', depth: 0, dir: true, open: f >= mData.click});
  if (f >= mData.click && f < mData.enter) items.push({name: typedPart('events.ts', mData.name, f), path: 'lib/events.ts', depth: 1, naming: true});
  if (f >= mData.enter) items.push({name: 'events.ts', path: 'lib/events.ts', depth: 1});
  items.push(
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
  );
  return items;
};
const folderOpened = mid('B1', 1, 0.55);
const TREE_FOCUS: Span<string>[] = [
  {from: at('B1', 2), to: mid('B1', 2, 0.85), v: 'ALL'},
  {from: at('B2', 0), to: at('B2', 1), v: 'app'},
  {from: at('B2', 1), to: mid('B2', 1, 0.4), v: 'package.json'},
  {from: mEvents.enter + 2, to: mid('E3', 1, 0.1), v: 'app/events'},
  {from: mLib.enter + 2, to: at('J2', 2), v: 'lib'},
  {from: mComp.enter + 2, to: at('K2', 0) + 2, v: 'components'},
  {from: mid('J3', 0, 0.3), to: at('J3', 1), v: 'lib/events.ts'}, // the file's TS mark: TypeScript
];
const MENU_ITEMS = ['New File…', 'New Folder…', '-', 'Reveal in Finder', 'Copy Path'];
// screen position of a tree row (full editor), of the empty space under the rows, and of a menu item
const SIDE_X = ED_FULL.x + 1;
const SIDE_Y = ED_FULL.y + 44;
const rowCenter = (items: TreeItem[], path: string) => {
  const r = rowOf(items, path);
  const it = items.find((x) => x.path === path)!;
  return {x: SIDE_X + 8 + 14 + it.depth * 26 + 28 + (it.dir ? 0 : 34) + 30, y: SIDE_Y + treeRowY(r) + SIZE.treeRow / 2};
};
const emptyY = (items: TreeItem[]) => treeRowY(visibleItems(items).length) + 40; // sidebar coordinates: just below the last row (empty space)
const menuBox = (items: TreeItem[], path: string | null) => ({x: 70, y: path ? treeRowY(rowOf(items, path)) + SIZE.treeRow + 2 : Math.min(emptyY(items) + 6, 680)}) // a menu near the window's bottom edge opens higher, as a real one does;
const menuItemCenter = (items: TreeItem[], path: string | null, k: number) => {
  const m = menuBox(items, path);
  return {x: SIDE_X + m.x + 120, y: SIDE_Y + m.y + 8 + 44 * k + 22};
};
// every tree menu: on which row (null = empty space), which item
const MENUS: {m: MenuAct; path: string | null; item: number}[] = [
  {m: mEvents, path: 'app', item: 1},
  {m: mPage, path: 'app/events', item: 0},
  {m: mLib, path: null, item: 1},
  {m: mData, path: 'lib', item: 0},
  {m: mComp, path: null, item: 1},
  {m: mCard, path: 'components', item: 0},
  {m: mSave, path: 'components', item: 0},
];

// =====================================================================================================================
// Tabs and the active document
// =====================================================================================================================
const pkgOpen = mid('B2', 1, 0.35);
const evTabOpen = mPage.enter + 2;
const dataOpen = mData.enter + 2;
const cardOpen = mCard.enter + 2;
const sbOpen = mSave.enter + 2;
const layoutClick = mid('H2', 0, 0.55);
// [frame, doc] = which tab is active (a click on a tab or a tree row, or a new file opening)
const ACTIVE: [number, DocId | null][] = [
  [0, null],
  [pkgOpen, 'package.json'],
  [pageOpen, 'app/page.tsx'],
  [evTabOpen, 'app/events/page.tsx'],
  [mid('G1B', 1, 0.45), 'app/page.tsx'],
  [mid('G5', 0, 0.3), 'app/events/page.tsx'],
  [layoutClick, 'app/layout.tsx'],
  [h4bEvTab, 'app/events/page.tsx'],
  [h4bHomeTab, 'app/page.tsx'],
  [h5Tab, 'app/layout.tsx'],
  [mid('J1', 1, 0.3), 'app/events/page.tsx'],
  [dataOpen, 'lib/events.ts'],
  [at('J9', 0) + 4, 'app/events/page.tsx'],
  [cardOpen, 'components/event-card.tsx'],
  [at('K6', 0) + 4, 'app/events/page.tsx'],
  [cssOpen, 'app/globals.css'],
  [mid('L2', 2, 0.25), 'app/layout.tsx'],
  [l3Tab, 'components/event-card.tsx'],
  [l5Tab, 'app/events/page.tsx'],
  [n1Tab, 'components/event-card.tsx'],
  [sbOpen, 'components/save-button.tsx'],
  [n9Tab, 'components/event-card.tsx'],
  [mid('N10', 2, 0.35), 'components/save-button.tsx'],
  [mid('N10', 3, 0.1), 'components/event-card.tsx'],
  [n11Tab, 'components/save-button.tsx'],
  [mid('N12', 1, 0.15), 'app/events/page.tsx'],
  [mid('N12', 0, 0.1), 'components/save-button.tsx'],
  [p2Tab, 'lib/events.ts'],
  [p7Tab, 'lib/events.ts'],
  [p8Tab, 'app/layout.tsx'],
  [mid('P10', 0, 0.6), 'package.json'],
  [mid('Z1', 2, 0.2), 'lib/events.ts'],
  [mid('Z1', 2, 0.6), 'components/event-card.tsx'],
  [mid('Z1', 3, 0.7), 'package.json'],
].sort((a, b) => (a[0] as number) - (b[0] as number)) as [number, DocId | null][];
const OPENED: [DocId, number][] = [
  ['package.json', pkgOpen],
  ['app/page.tsx', pageOpen],
  ['app/events/page.tsx', evTabOpen],
  ['app/layout.tsx', layoutClick],
  ['lib/events.ts', dataOpen],
  ['components/event-card.tsx', cardOpen],
  ['app/globals.css', cssOpen],
  ['components/save-button.tsx', sbOpen],
];
const NAME: Record<DocId, string> = {
  'package.json': 'package.json',
  'app/page.tsx': 'page.tsx',
  'app/events/page.tsx': 'page.tsx',
  'app/layout.tsx': 'layout.tsx',
  'app/globals.css': 'globals.css',
  'lib/events.ts': 'events.ts',
  'components/event-card.tsx': 'event-card.tsx',
  'components/save-button.tsx': 'save-button.tsx',
};
const CRUMB: Record<DocId, string | undefined> = {
  'package.json': undefined,
  'app/page.tsx': 'app  ›  page.tsx',
  'app/events/page.tsx': 'app  ›  events  ›  page.tsx',
  'app/layout.tsx': 'app  ›  layout.tsx',
  'app/globals.css': 'app  ›  globals.css',
  'lib/events.ts': 'lib  ›  events.ts',
  'components/event-card.tsx': 'components  ›  event-card.tsx',
  'components/save-button.tsx': 'components  ›  save-button.tsx',
};
const tabsAt = (f: number): Tab[] => {
  const two = f >= evTabOpen;
  return OPENED.filter(([, t]) => f >= t).map(([d]) => ({
    path: d,
    name: NAME[d],
    hint: d === 'app/page.tsx' && two ? 'app' : d === 'app/events/page.tsx' ? 'events' : undefined,
    dirty: DOCS[d].dirty(f),
  }));
};
const activeAt = (f: number) => current(ACTIVE, f, null as DocId | null);
/** Where a tab is on screen (for the pointer): the editor rect and sidebar at that moment, with the strip scrolled. */
const tabCenter = (f: number, path: DocId) => {
  const L = layoutAt(MODES, f);
  const ed = L.editor?.rect ?? ED_SPLIT;
  const tabs = tabsAt(f);
  // after the click this tab is active, so the strip scrolls to it
  let x = ed.x + 1 + L.sidebar - tabScroll(tabs, path, ed.w - L.sidebar);
  for (const t of tabs) {
    const w = tabWidth(t);
    if (t.path === path) return {x: x + w / 2 - 10, y: ed.y + 44 + 29};
    x += w;
  }
  return {x, y: ed.y + 73};
};

// ---------- what a doc shows at frame f (stages, plus a few caret placements)
type DocView = {text: string; cursor: {line: number; col: number} | null; selection: {from: {line: number; col: number}; to: {line: number; col: number}} | null; typing: boolean};
const CARETS: {doc: DocId; from: number; to: number; pos: {line: number; col: number}}[] = [
  {doc: 'app/events/page.tsx', from: mid('F1', 1, 0.3), to: mid('F1', 2, 0.35), pos: {line: 0, col: 0}},
  {doc: 'app/events/page.tsx', from: mid('J9', 1, 0.75), to: mid('J9', 2, 0.04), pos: {line: 0, col: 0}},
  {doc: 'app/events/page.tsx', from: m1Caret, to: mid('M1', 1, 0.88), pos: {line: 7, col: 0}},
  {doc: 'app/layout.tsx', from: bodyCaret, to: lay.list[1].typeFrom, pos: {line: 26, col: '      <body className="min-h-full flex flex-col">'.length}},
  {doc: 'lib/events.ts', from: dataOpen, to: data.list[0].typeFrom, pos: {line: 0, col: 0}},
  {doc: 'components/event-card.tsx', from: cardOpen, to: card.list[0].typeFrom, pos: {line: 0, col: 0}},
  {doc: 'components/save-button.tsx', from: sbOpen, to: sb.list[0].typeFrom, pos: {line: 0, col: 0}},
];
const docView = (d: DocId, f: number): DocView => {
  const D = DOCS[d];
  const v = stagesAt(D.base, D.list, f);
  const c = CARETS.find((x) => x.doc === d && f >= x.from && f < x.to);
  if (c) return {...v, cursor: c.pos};
  if (d === 'app/events/page.tsx' && !v.cursor) return {...v, cursor: {line: 0, col: 0}};
  return v;
};

// ---------- squiggles and hover boxes (real tsc texts: lessons/V01N/captures/tsc-texts.txt)
const J8_TYPO = data.list.find((s) => s.ins === 'el:')!;
const J8_FIX = data.list.find((s) => s.ins === 'le:')!;
const J9_IMPORT = ev.list.find((s) => s.ins.startsWith('import { events }'))!;
const J10_SLUG = ev.list.find((s) => s.ins === 'slug')!;
const SQUIGGLES: {doc: DocId; from: number; to: number; v: Squiggle}[] = [
  {doc: 'lib/events.ts', from: J8_TYPO.typeTo + 6, to: J8_FIX.typeTo, v: {line: 12, from: 4, to: 9}}, // titel
  {doc: 'app/events/page.tsx', from: j9Del.at + 4, to: J9_IMPORT.typeTo + 2, v: {line: 6, from: 9, to: 15}}, // events (no import yet)
];
SQUIGGLES.push({doc: 'app/events/page.tsx', from: J9_IMPORT.typeTo + 4, to: (J10_SLUG.selectFrom ?? J10_SLUG.typeFrom) + 2, v: {line: 9, from: 25, to: 27}}); // event.id
const P2_14 = data.list.find((s) => s.ins === '14')!;
const P3_BACK = data.list.find((s) => s.ins === '"Sun 14 Feb"' && s.typeFrom > P2_14.typeFrom)!;
SQUIGGLES.push({doc: 'lib/events.ts', from: P2_14.typeTo + 6, to: P3_BACK.typeTo, v: {line: 14, from: 4, to: 8}}); // date: 14
const HOVERS: {doc: DocId; from: number; to: number; v: Hover}[] = [
  {
    doc: 'lib/events.ts',
    from: mid('J8', 1, 0.45),
    to: j8Fix,
    v: {line: 12, col: 4, text: "Object literal may only specify known properties, but 'titel' does not exist in type 'EventItem'. Did you mean to write 'title'?", code: 'ts(2561)'},
  },
];

// ---------- focus: one at a time (a line band, or a box around one word)
const CODE_FOCUS: Span<[number, number]>[] = [
  // Parts 1–5 (as V01CA)
  {from: mid('B2', 1, 0.5), to: at('B2', 2), v: [5, 10]},
  {from: at('B2', 2), to: at('C1', 0), v: [6, 6]},
  {from: mid('D1B', 0, 0.15), to: at('D1B', 1), v: [16, 22]},
  {from: at('E4', 2), to: at('E5', 0), v: [1, 1]},
  {from: mid('E5', 1, 0.3), to: at('E5', 2), v: [4, 4]}, // className on the h1
  {from: mid('E7', 0, 0.45), to: at('E7', 1), v: [4, 4]}, // the line we are about to break
  {from: mid('E8', 1, 0.1), to: at('E8', 2), v: [4, 4]}, // the h1 line without its closing tag
  {from: at('F2', 0), to: at('F2', 1), v: [1, 1]},
  {from: mid('F3', 1, 0.32), to: at('F3', 2), v: [12, 12]},
  {from: mid('F3', 2, 0.66), to: at('F4', 0), v: [12, 12]},
  {from: at('F4', 1), to: at('F4', 2), v: [13, 13]},
  {from: at('F5', 1), to: at('F5', 2), v: [12, 12]},
  {from: at('F5', 2), to: at('G1', 0), v: [13, 13]},
  {from: at('G4', 2), to: mid('G4', 2, 0.55), v: [7, 9]},
  {from: mid('H2', 2, 0.3), to: at('H3', 0), v: [26, 26]},
  {from: mid('H3', 3, 0.62), to: at('H4', 0), v: [28, 32]},
  {from: mid('H5', 1, 0.35), to: at('H5', 2), v: [17, 17]},
  // Part 6
  {from: mid('J1', 1, 0.4), to: mid('J1', 2, 0.6), v: [1, 5]},
  {from: at('J4', 1), to: at('J4', 2), v: [2, 2]},
  {from: at('J5', 1), to: at('J5', 2), v: [9, 9]},
  {from: at('J6', 2), to: at('J7', 0), v: [15, 15]},
  {from: at('J10', 1), to: at('J10', 2), v: [1, 1]},
  // Part 7
  {from: mid('K1', 1, 0.2), to: mid('K1', 1, 0.8), v: [4, 4]},
  {from: at('K2', 2), to: at('K3', 0), v: [1, 1]},
  {from: mid('K3', 1, 0.35), to: at('K3', 2), v: [3, 3]}, // props go in this bracket
  {from: mid('K3', 3, 0.9), to: at('K4', 0), v: [3, 3]},
  {from: at('K7', 0), to: at('K7', 1), v: [10, 10]},
  {from: at('K7', 1), to: at('K7', 2), v: [2, 2]},
  // Part 8
  {from: mid('L1', 2, 0.55), to: at('L2', 0), v: [6, 6]},
  {from: at('L2', 1), to: at('L2', 2), v: [1, 1]},
  {from: mid('L2', 2, 0.35), to: at('L3', 0), v: [4, 4]},
  {from: at('L3', 1), to: at('L3', 2), v: [5, 5]},
  {from: at('L4', 2), to: at('L5', 0), v: [5, 5]},
  {from: at('L6', 0), to: mid('L6', 1, 0.3), v: [8, 8]},
  // Part 9
  {from: at('M1', 3), to: at('M2', 0), v: [8, 8]},
  {from: at('M3', 0), to: at('M3', 1), v: [4, 4]}, // the page function (a server component), above the panel
  // Part 10
  {from: at('N1', 3), to: at('N2', 0), v: [10, 10]},
  {from: at('N3', 0) + 10, to: mid('N3', 1, 0.15), v: [10, 10]},
  {from: at('N4', 2), to: at('N5', 0), v: [1, 1]},
  {from: at('N5', 2), to: at('N6', 0), v: [3, 3]},
  {from: mid('N7', 2, 0.65), to: at('N8', 0), v: [12, 12]},
  {from: at('N8', 2), to: at('N8', 3), v: [15, 15]},
  {from: mid('N10', 2, 0.4), to: at('N10', 3), v: [1, 1]},
  {from: mid('N10', 3, 0.15), to: at('N11', 0), v: [2, 2]},
  {from: mid('N12', 0, 0.2), to: mid('N12', 1, 0.15), v: [1, 1]},
  {from: mid('N12', 1, 0.2), to: mid('N12', 1, 0.6), v: [1, 1]},
  // Part 11
  {from: mid('Z1', 3, 0.8), to: at('Z1', 4), v: [10, 10]},
];
const WORD_FOCUS: Span<Squiggle>[] = [
  {from: mid('D1', 1, 0.08), to: mid('D1', 1, 0.4), v: {line: 6, from: 6, to: 11}}, // "tags in angle brackets, like these"
  {from: mid('P8', 1, 0.15), to: at('P8', 2), v: {line: 29, from: 10, to: 36}}, // the Home link the linter will flag
  {from: at('J5', 2), to: mid('J5', 2, 0.5), v: {line: 1, from: 0, to: 6}},
  {from: mid('J5', 2, 0.5), to: at('J6', 0), v: {line: 9, from: 0, to: 6}},
  {from: at('J10', 0), to: at('J10', 1), v: {line: 1, from: 23, to: 37}},
  {from: at('K4', 0), to: at('K4', 1), v: {line: 3, from: 0, to: 6}},
  {from: at('L3', 3), to: at('L4', 0), v: {line: 6, from: 10, to: 19}},
  {from: at('L5', 3), to: mid('L5', 3, 0.5), v: {line: 8, from: 37, to: 40}},
  {from: mid('L5', 3, 0.5), to: at('L6', 0), v: {line: 8, from: 53, to: 56}},
  {from: mid('N6', 2, 0.15), to: mid('N6', 2, 0.55), v: {line: 6, from: 9, to: 14}},
  {from: mid('N6', 2, 0.55), to: at('N6', 3), v: {line: 6, from: 16, to: 24}},
  {from: at('P10', 2), to: at('P10', 3), v: {line: 10, from: 27, to: 29}},
];
const TAB_FOCUS: Span<boolean>[] = [
  {from: at('D1B', 3) + 6, to: saveAt + 20, v: true}, // the unsaved dot, on the predict question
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
    for (const q of SQUIGGLES) if (q.doc === id) ev.push({t: q.from, a: q.v.line, b: q.v.line + (HOVERS.some((h) => h.doc === id && h.v.line === q.v.line) ? 3 : 0)});
    for (const c of CARETS) if (c.doc === id) ev.push({t: c.from, a: c.pos.line + 1, b: c.pos.line + 1});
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
  // a few explicit scrolls the script asks for
  out['app/layout.tsx'] = out['app/layout.tsx'].concat([[mid('H2', 2, 0.15), 15]]).sort((a, b) => a[0] - b[0]);
  return out;
})();

// =====================================================================================================================
// Browser: address bar, screenshots, focus
// =====================================================================================================================
const VIEW_STARTER: Rect = {x: 300, y: 80, w: 560, h: 600}; // the starter's content column (1280 capture)
const VIEW_PAGE: Rect = {x: 0, y: 0, w: 420, h: 472}; // our early pages: top-left content (1280 capture)
const VIEW_404: Rect = {x: 430, y: 180, w: 420, h: 472};
const VIEW_640: Rect = {x: 0, y: 0, w: 640, h: 720}; // card pages, captured 640 px wide (2 columns from s9 on)
const VIEW_OVL: Rect = {x: 30, y: 80, w: 580, h: 650}; // the dev overlay dialog (640 px capture)
// view-source around the first match, zoomed ~2.4x so the found line reads (review v2 S1/M5): x 400-1120 keeps the
// <h2>…React Meetup</h2> line and the two event lines under it; the find bar (and its 1/2) is drawn by the kit, top right
const VIEW_SRC: Rect = {x: 400, y: 200, w: 720, h: 228};
// M4 asks "is React Meetup already in this HTML?": until the answer (M4B) only the top of the source is shown, so the
// body text, and the window.find selection baked into the real capture, are off screen (review r1 #1)
const VIEW_SRC_TOP: Rect = {x: 0, y: 0, w: 560, h: 280};
// fix round 1 (review v2): a few crops of the real captures, so the text that is talked about is large enough to read
const VIEW_LIST: Rect = {x: 0, y: 0, w: 420, h: 472}; // K7's unstyled list (640 capture) at the same 1.8x as Parts 1-4 (S3)
const VIEW_OVL_TRACE: Rect = {x: 36, y: 378, w: 361, h: 406}; // N11B: the code frame and the import trace at ~2.1x (S2)
const VIEW_PREVIEW: Rect = {x: 0, y: 0, w: 640, h: 560}; // A1: the finished events page, full browser (S6)
// L6 / M3 full browser: the capture's empty bottom is cropped, so the 1280 page shows at 1.33x instead of 1.07x; the
// narrow captures use the same height, so the page keeps one scale while the window narrows and widens (S3)
const L6_H = 642;
const VIEW_L6 = (w: number): Rect => ({x: 0, y: 0, w, h: L6_H});
const S1280 = {w: 1280, h: 800};
const S640 = {w: 640, h: 800};
const CA = (n: string) => `lessons/V01N/${n}.png`; // V01CA captures are copied into public/lessons/V01N too
const N = (n: string) => `lessons/V01N/${n}.png`;
type Shot = [number, string | null, Rect, {w: number; h: number}];

const url = typeSpan(mid('C2', 1, 0.1), 14, beatEnd('C2', 1) - 4);
const pageLoad = at('C2', 3) + 4;
const browserSwap = saveAt + 15;
const evUrl = typeSpan(mid('E1', 2, 0.45), 7, mid('E1', 2, 0.82));
const evEnter = mid('E1B', 0, 0.06); // after E1's pause point
const reloadAt = mid('E6', 1, 0.75);
const g1Del = {from: mid('G1', 1, 0.25), to: mid('G1', 1, 0.42)};
const g1Enter = mid('G1', 1, 0.5);
const svgUrl = typeSpan(mid('G1', 2, 0.62), 9, mid('G1', 2, 0.88));
const svgEnter = mid('G1', 2, 0.95);
const g3Del = {from: mid('G3', 2, 0.45), to: mid('G3', 2, 0.65)};
const homeEnter = mid('G3', 2, 0.75);
const linkClick = mid('G4', 0, 0.75);
const backClick = mid('G5', 2, 0.5);
// G5N: real DevTools captures (lessons/V01N/captures/n-g5n-browser.json): s4 project, next dev 16.5.2, headed Chrome window
// 640x800 at dpr 2, DevTools docked at the bottom (Network, light). Page and DevTools are two CDP screenshots of the same
// window, stacked as Chrome draws them. After the click the list holds 2 rows: events?_rsc=… (fetch) and one .js chunk (script).
const VIEW_G5N: Rect = {x: 0, y: 0, w: 640, h: 800};
// fix round 1 (review v2 M7): the DevTools text is ~11 px in the capture, so both close-ups are ~2x. b1: the tab bar
// and the empty request list; after the click: the request table, cropped cleanly before the Initiator column
const VIEW_G5N_TABS: Rect = {x: 0, y: 360, w: 376, h: 270};
const VIEW_G5N_ROWS: Rect = {x: 0, y: 454, w: 376, h: 270}; // the Network table: Name, Status, Type (ends at y 800)
const g5nFull = mid('G5N', 1, 0.6); // "Now click See all events": back to the whole window, so the link is in view
const g5nOpen = mid('G5N', 0, 0.85); // "Open them with option, command and I"
const g5nClick = mid('G5N', 1, 0.85); // "Now click See all events"
const g5nClose = mid('G5N', 3, 0.3); // "Close the developer tools with the same keys"
const g5nBack = mid('G5N', 3, 0.8); // "then click Back home"
const headerClick = mid('H4C', 0, 0.3); // after H4's pause point
const h4bHomeClick = mid('H4B', 3, 0.6);
const h5EventsClick = mid('H5', 3, 0.7);
const m2ReloadShot = m2Reload;
const menuOpen = mid('M3', 2, 0.6);
const menuHi = mid('M3', 2, 0.75);
const menuClick = mid('M3', 2, 0.88);
const findOpen = mid('M4B', 0, 0.4); // after M4's pause point
const findType = typeSpan(mid('M4B', 0, 0.5), 12, mid('M4B', 0, 0.92));
const srcClose = mid('M4B', 3, 0.6);
const n9Reload = mid('N9', 2, 0.55);
const saveClick1 = mid('N9', 3, 0.15);
const saveClick2 = mid('N9', 3, 0.6);
const p6Reload = mid('P6', 2, 0.55);
const p7Reload = mid('P7B', 0, 0.25); // after P7's pause point
const p11Reload = mid('Z1', 0, 0.3);
const z1Home = mid('Z1', 1, 0.4);
const z1Events = mid('Z1', 1, 0.8);
const z1Save = mid('Z1', 3, 0.3);
const n12Save = mid('N12', 1, 0.6);
const n12Unsave = mid('N12', 1, 0.9); // clicked again, back to "Save": P2B's capture shows "Save" (review v2 S4)
const L6_NARROW1 = mid('L6', 2, 0.22); // "Make the window narrower"
const L6_NARROW2 = mid('L6', 2, 0.67); // "Narrower still, like a phone"
const L6_WIDE = mid('L6', 3, 0.08);
const PREVIEW_END = at('A2', 0) + 20; // A1's preview of the finished page (the browser has faded out by then)

const SHOTS: Shot[] = [
  [0, N('n-n9-cards'), VIEW_PREVIEW, S640], // A1: "We'll build Event Desk, a small website that lists events"
  [PREVIEW_END, null, VIEW_STARTER, S1280], // a blank new tab until C2 opens the app
  [pageLoad, CA('ca-starter'), VIEW_STARTER, S1280],
  [browserSwap, CA('ca-after-save'), VIEW_STARTER, S1280],
  [evEnter + 8, CA('ca-404'), VIEW_404, S1280],
  [reloadAt + 10, CA('ca-events-heading'), VIEW_PAGE, S1280],
  [evSaveBroken + 15, N('n-e7-overlay'), VIEW_OVL, S640],
  [evSaveFixed + 15, N('n-e8-fixed'), VIEW_PAGE, S1280],
  [evSave3 + 15, CA('ca-events-list'), VIEW_PAGE, S1280],
  [g1Enter + 8, CA('ca-after-save'), VIEW_STARTER, S1280],
  [svgEnter + 8, N('n-g1b-next-svg'), {x: 0, y: 0, w: 1280, h: 800}, S1280],
  [homeEnter + 8, CA('ca-home-link'), VIEW_PAGE, S1280],
  [linkClick + 6, CA('ca-events-list'), VIEW_PAGE, S1280],
  [evSave4 + 15, CA('ca-events-back'), VIEW_PAGE, S1280],
  [backClick + 6, CA('ca-home-link'), VIEW_PAGE, S1280],
  [g5nOpen, N('n-g5n-network-home'), VIEW_G5N, S640],
  [at('G5N', 1), N('n-g5n-network-home'), VIEW_G5N_TABS, S640], // "Choose the Network tab"
  [g5nFull, N('n-g5n-network-home'), VIEW_G5N, S640],
  [g5nClick + 6, N('n-g5n-network-events'), VIEW_G5N_ROWS, S640], // the new rows, close, so Type reads clearly
  [g5nClose, N('n-g5n-events'), VIEW_PAGE, S1280],
  [g5nBack + 6, CA('ca-home-link'), VIEW_PAGE, S1280],
  [laySave + 15, CA('ca-home-header'), VIEW_PAGE, S1280],
  [headerClick + 6, CA('ca-events-header'), VIEW_PAGE, S1280],
  [evSave6 + 15, N('n-h4b-events'), VIEW_PAGE, S1280],
  [h4bHomeClick + 6, N('n-h4b-home'), VIEW_PAGE, S1280],
  [h5EventsClick + 6, N('n-h4b-events'), VIEW_PAGE, S1280],
  [evSave7 + 15, N('n-j11-events'), VIEW_PAGE, S1280],
  [evSave8 + 15, N('n-k7-cards'), VIEW_LIST, S640],
  [cardSave9 + 15, N('n-l4-cards'), VIEW_640, S640],
  [evSave9 + 15, N('n-l6-1280'), VIEW_L6(1280), S1280],
  // each narrower capture comes in as the window starts to narrow (it was swapped after the glide, so the wide page was
  // squeezed into the narrow window for a moment: the 9 px text at 22:41, review v2 S3); the wide one after it widens
  [L6_NARROW1 - 2, N('n-l6-800'), VIEW_L6(800), {w: 800, h: 800}],
  [L6_NARROW2 - 2, N('n-l6-390'), VIEW_L6(390), {w: 390, h: 800}],
  [L6_WIDE + 24, N('n-l6-1280'), VIEW_L6(1280), S1280],
  [at('M1', 0), N('n-s9-640'), VIEW_640, S640],
  [m2ReloadShot, null, VIEW_640, S640],
  [m2ReloadShot + 8, N('n-m1-reload'), VIEW_640, S640],
  [mid('M3', 2, 0.12), N('n-l6-1280'), VIEW_L6(1280), S1280],
  [menuClick + 8, N('n-m4-source'), VIEW_SRC_TOP, S1280],
  [mid('M4B', 0, 0.3), N('n-m4-source'), VIEW_SRC, S1280], // the answer: the search scrolls to the body
  [srcClose + 4, N('n-l6-1280'), VIEW_L6(1280), S1280],
  [at('M6', 1) + 20, N('n-s9-640'), VIEW_640, S640],
  [cardSaveN2 + 15, N('n-n2-overlay'), VIEW_OVL, S640],
  [cardSave10 + 15, N('n-n9-after-save'), VIEW_640, S640],
  [n9Reload, null, VIEW_640, S640],
  [n9Reload + 8, N('n-n9-cards'), VIEW_640, S640],
  [saveClick1 + 3, N('n-n9-saved'), VIEW_640, S640],
  [saveClick2 + 3, N('n-n9-cards'), VIEW_640, S640],
  [sbSaveBroken + 15, N('n-n11-overlay'), VIEW_OVL, S640],
  [at('N11B', 1), N('n-n11-overlay'), VIEW_OVL_TRACE, S640], // "Under it, the import trace": close on the trace
  [sbSaveFixed + 15, N('n-n11-fixed'), VIEW_640, S640],
  [n12Save + 3, N('n-n9-saved'), VIEW_640, S640],
  [n12Unsave + 3, N('n-n9-cards'), VIEW_640, S640],
  [dataSaveP2 + 15, N('n-p2-date14'), VIEW_640, S640],
  [p6Reload, null, VIEW_640, S640],
  [p6Reload + 8, N('n-p6-prod'), VIEW_640, S640],
  [p7Reload, null, VIEW_640, S640],
  [p7Reload + 8, N('n-p7-prod-after-edit'), VIEW_640, S640],
  [p11Reload, null, VIEW_640, S640],
  [p11Reload + 8, N('n-n9-cards'), VIEW_640, S640],
  [z1Home + 4, N('n-h4b-home'), VIEW_PAGE, S1280],
  [z1Events + 4, N('n-n9-cards'), VIEW_640, S640],
  [z1Save + 3, N('n-n9-saved'), VIEW_640, S640],
];
const shotState = (f: number) => {
  let i = -1;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k][0]) i = k;
  if (i < 0) return {shot: null as string | null, view: VIEW_STARTER, size: S1280};
  const [t, src, view, size] = SHOTS[i];
  const prev = i > 0 ? SHOTS[i - 1] : null;
  return {shot: src, view, size, swapAt: t, prevShot: prev ? prev[1] : null, prevView: prev ? prev[2] : undefined, prevSize: prev ? prev[3] : undefined};
};
// Boxes are measured on the capture's pixels (fix round 1). `pad` = the kit's opt-in tight box, for close text lines.
const BROWSER_FOCUS: Span<Rect & {pad?: number}>[] = [
  {from: at('D2', 1), to: at('D2', 2) + 30, v: {x: 312, y: 318, w: 172, h: 48}},
  {from: mid('E1B', 0, 0.35), to: at('E2', 0), v: {x: 488, y: 370, w: 306, h: 60}},
  {from: mid('E6', 2, 0.1), to: at('E7', 0), v: {x: 24, y: 28, w: 116, h: 46}},
  {from: mid('E7B', 0, 0.55), to: at('E8', 0), v: {x: 74, y: 150, w: 400, h: 64}}, // "Build Error" + the message
  {from: at('E8', 0), to: at('E8', 1), v: {x: 82, y: 340, w: 70, h: 46}}, // "> 7 | }" and its caret
  {from: at('F5', 0) + 6, to: at('F5', 1), v: {x: 24, y: 82, w: 146, h: 78}},
  {from: mid('G1', 1, 0.62), to: at('G1', 2), v: {x: 320, y: 128, w: 100, h: 20}}, // the Next.js logo
  {from: at('G4', 0), to: linkClick - 2, v: {x: 26, y: 64, w: 112, h: 30}},
  {from: mid('G4', 2, 0.55), to: at('G5', 0), v: {x: 20, y: 20, w: 190, h: 150}}, // "Link only swaps in the new page"
  {from: at('G5N', 1) + 6, to: mid('G5N', 1, 0.45), v: {x: 280, y: 366, w: 58, h: 24, pad: 4}}, // "Choose the Network tab"
  {from: at('G5N', 2), to: at('G5N', 3), v: {x: 309, y: 553, w: 38, h: 62, pad: 6}}, // the Type column: fetch, script (no document)
  {from: at('H4', 0) + 10, to: at('H4', 1), v: {x: 6, y: 6, w: 408, h: 46}},
  {from: at('H4C', 1), to: at('H4D', 0), v: {x: 6, y: 6, w: 408, h: 46}}, // one layout wraps every page: the header
  {from: evSave7 + 20, to: at('J11', 1), v: {x: 26, y: 138, w: 140, h: 78}},
  {from: evSave8 + 20, to: at('K7', 3), v: {x: 28, y: 142, w: 174, h: 66, pad: 4}}, // the first event: title, city and date, seats
  {from: mid('L1', 1, 0.2), to: at('L1', 2), v: {x: 28, y: 142, w: 174, h: 210, pad: 6}}, // the plain, unstyled column
  {from: cardSave9 + 20, to: at('L4', 1), v: {x: 28, y: 137, w: 584, h: 114}},
  {from: at('N2', 1) + 10, to: at('N2', 2), v: {x: 74, y: 154, w: 105, h: 24, pad: 3}}, // the Runtime Error pill
  // the message and the <button onClick=…> line under it, with its ^^^ marks (the box was one line too low, review v2 M4)
  {from: at('N2', 2), to: mid('N2', 3, 0.5), v: {x: 72, y: 190, w: 444, h: 56, pad: 4}},
  {from: mid('N2', 3, 0.5), to: at('N3', 0), v: {x: 84, y: 341, w: 274, h: 16, pad: 4}}, // app/events/page.tsx (11:13)
  {from: at('N10', 1), to: mid('N10', 2, 0.3), v: {x: 47, y: 240, w: 66, h: 38}},
  {from: mid('N11B', 0, 0.35), to: at('N11B', 1), v: {x: 74, y: 154, w: 90, h: 24, pad: 3}}, // the Build Error pill
  {from: at('N11B', 1) + 8, to: at('N11B', 2), v: {x: 84, y: 562, w: 256, h: 96, pad: 6}}, // Import trace (zoomed)
  {from: dataSaveP2 + 20, to: at('P3', 0), v: {x: 48, y: 187, w: 102, h: 16, pad: 3}}, // "Bengaluru, 14" (one line, review v2 M6)
  {from: p7Reload + 12, to: at('P7B', 1), v: {x: 48, y: 163, w: 106, h: 15, pad: 3}}, // still "React Meetup"
];
const urlFocusSpans: Span<boolean>[] = [
  {from: at('C2', 2), to: at('C2', 3), v: true},
  {from: at('G4', 1), to: at('G4', 2), v: true},
];
const TAB_TITLE_FOCUS: Span<boolean>[] = [
  {from: mid('H5', 0, 0.45), to: at('H5', 1), v: true},
  {from: laySave6 + 12, to: mid('H5', 3, 0.6), v: true},
];

// address bar: a list of steps; typing/deleting is animated
type UrlStep = {at: number; to?: number; text: string; from?: string};
const U = 'localhost:3000';
const URLS: UrlStep[] = [
  {at: url.from, to: url.to, text: U, from: ''},
  {at: evUrl.from, to: evUrl.to, text: U + '/events', from: U},
  {at: g1Del.from, to: g1Del.to, text: U, from: U + '/events'},
  {at: svgUrl.from, to: svgUrl.to, text: U + '/next.svg', from: U},
  {at: g3Del.from, to: g3Del.to, text: U, from: U + '/next.svg'},
  {at: linkClick + 4, text: U + '/events'},
  {at: backClick + 4, text: U},
  {at: g5nClick + 4, text: U + '/events'},
  {at: g5nBack + 4, text: U},
  {at: headerClick + 4, text: U + '/events'},
  {at: h4bHomeClick + 4, text: U},
  {at: h5EventsClick + 4, text: U + '/events'},
  {at: menuClick + 6, text: 'view-source:' + U + '/events'},
  {at: srcClose + 4, text: U + '/events'},
  {at: z1Home + 2, text: U},
  {at: z1Events + 2, text: U + '/events'},
];
const urlAt = (f: number) => {
  let s = '';
  for (const u of URLS) {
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
const urlTyping = (f: number) =>
  (f >= at('C2', 1) && f < pageLoad) || (f >= evUrl.from - 6 && f < evEnter) || (f >= g1Del.from - 6 && f < g1Enter) || (f >= svgUrl.from - 6 && f < svgEnter) || (f >= g3Del.from - 6 && f < homeEnter);
const inBrowser = (rect: Rect, view: Rect, size: {w: number; h: number}, x: number, y: number) => {
  void size;
  const p = shotToWindow(rect.w, rect.h, view, x, y);
  return {x: rect.x + p.x, y: rect.y + p.y};
};
const inSplit = (view: Rect, x: number, y: number) => inBrowser(BR_SPLIT, view, S640, x, y);

// L6: the window narrows (real captures at 800 and 390 px), then widens again
const fullScale = Math.min(BR_FULL.w / 1280, (BR_FULL.h - 114) / L6_H);
const NARROW: [number, number][] = [
  [L6_NARROW1, Math.round(800 * fullScale)],
  [L6_NARROW2, Math.round(390 * fullScale)],
  [L6_WIDE, BR_FULL.w],
];

// =====================================================================================================================
// The mouse pointer
// =====================================================================================================================
const T0 = {x: TERM_R.x, y: TERM_R.y};
const charW = SIZE.code * CH;
const treeAt = (f: number) => tree(f);
const linkPt = inSplit(VIEW_PAGE, 82, 79);
const backPt = inSplit(VIEW_PAGE, 72, 167);
const headerEventsPt = inSplit(VIEW_PAGE, 99, 28);
const headerHomePt = inSplit(VIEW_PAGE, 37, 28);
const urlEnd = (txt: string) => ({x: BR_SPLIT.x + 18 + 22 + txt.length * 28 * 0.55 + 30, y: BR_SPLIT.y + 50 + 32});
const saveBtnPt = inSplit(VIEW_640, 80, 259);
const bodyPt = {x: ED_FULL.x + 1 + 360 + 76 + '      <body className="min-h-full flex flex-col">'.length * charW, y: ED_FULL.y + 44 + 58 + 40 + (26 - 15) * 46 + 23};
const click = (atF: number, pt: {x: number; y: number}, dur = 24, right = false): PointerMove[] => [{at: atF - dur, x: pt.x + 4, y: pt.y + 6, dur, click: true, right}];
const rest = (atF: number, x: number, y: number, dur = 40): PointerMove => ({at: atF, x, y, dur});
const hide = (atF: number): PointerMove => ({at: atF, x: 0, y: 0, dur: 1, hide: true});
const appear = (atF: number, x: number, y: number): PointerMove => ({at: atF, x, y, dur: 1});
const treeClick = (f: number, path: string) => rowCenter(treeAt(f), path);
const menuMoves = (mm: MenuAct, path: string | null, item: number): PointerMove[] => {
  const items = treeAt(mm.open);
  const target = path ? rowCenter(items, path) : {x: SIDE_X + 150, y: SIDE_Y + emptyY(items) - 20};
  const mi = menuItemCenter(items, path, item);
  return [
    {at: mm.open - 26, x: target.x, y: target.y, dur: 24, click: true, right: true},
    {at: mm.hi - 12, x: mi.x, y: mi.y, dur: 12},
    {at: mm.click - 4, x: mi.x, y: mi.y, dur: 4, click: true},
  ];
};
const tabClick = (f: number, d: DocId) => click(f, tabCenter(f, d));
const pageMenuPt = {x: BR_FULL.x + 760, y: BR_FULL.y + 114 + 330};

const POINTER: PointerMove[] = [
  // the opening (as V01CA): the pointer drifts while the first terms are explained
  // fix round 1: A1 shows the finished page (no clicks on it); the click into the terminal comes with A2's terminal
  {at: at('A1', 0) + 6, x: 1640, y: 930, dur: 1}, // nothing before: the title card has no pointer
  {at: at('A1', 0) + 12, x: 1180, y: 640, dur: 150},
  {at: at('A1', 1) + 6, x: 760, y: 520, dur: 120},
  {at: at('A1', 2) + 6, x: 1300, y: 760, dur: 120},
  {at: at('A2', 0) + 6, x: T0.x + 640, y: T0.y + 260, dur: 60, click: true},
  {at: mid('A2', 0, 0.45), x: T0.x + 520, y: T0.y + 124, dur: 110},
  {at: at('A2', 1) + 4, x: 1560, y: 760, dur: 140},
  hide(at('A2', 2)),
  // B1: the pointer goes towards the File menu while VS Code is introduced; C1: it clicks into the terminal panel
  appear(mid('B1', 0, 0.3), 1400, 760),
  rest(mid('B1', 0, 0.45), 260, 60, 150),
  hide(mid('B1', 2, 0.6)),
  appear(mid('C1', 2, 0.1), 1300, 720),
  {at: mid('C1', 2, 0.25), x: 900, y: 690, dur: 50, click: true},
  rest(mid('C1', 2, 0.25) + 60, 1500, 900, 80),
  hide(at('C1B', 1)),
  // Part 2: the address bar, then New Folder / New File in the tree
  appear(at('E1', 1) + 10, 1500, 640),
  {at: at('E1', 1) + 14, x: urlEnd(U).x, y: urlEnd(U).y + 10, dur: 70, click: true},
  rest(at('E1', 3), 1560, 720, 60),
  rest(at('E2', 0) + 20, 1100, 640),
  ...menuMoves(mEvents, 'app', 1),
  rest(mEvents.enter + 10, 300, 930),
  ...menuMoves(mPage, 'app/events', 0),
  rest(mPage.enter + 8, 1500, 800),
  hide(mPage.enter + 50),
  // E7: the browser's error (no clicks); G1: the address bar
  appear(mid('G1', 1, 0.1), 1600, 700),
  ...click(g1Del.from - 2, urlEnd(U + '/events'), 30),
  rest(g1Enter + 6, 1700, 860),
  ...click(svgUrl.from - 2, urlEnd(U), 30),
  rest(svgEnter + 6, 1700, 880),
  ...tabClick(mid('G1B', 1, 0.45), 'app/page.tsx'),
  rest(mid('G1B', 1, 0.45) + 20, 1040, 700),
  ...click(g3Del.from - 2, urlEnd(U + '/next.svg'), 30),
  rest(homeEnter + 6, 1700, 880),
  {at: at('G4', 0) + 4, x: linkPt.x + 4, y: linkPt.y + 6, dur: linkClick - at('G4', 0) - 6, click: true},
  rest(linkClick + 10, 1700, 900),
  ...tabClick(mid('G5', 0, 0.3), 'app/events/page.tsx'),
  rest(mid('G5', 0, 0.3) + 20, 1040, 760),
  {at: mid('G5', 2, 0.22), x: backPt.x + 4, y: backPt.y + 6, dur: backClick - mid('G5', 2, 0.22), click: true},
  rest(backClick + 40, 1700, 760),
  hide(backClick + 90),
  // G5N: click See all events under the docked DevTools, then Back home after they close
  appear(at('G5N', 1), 1700, 900),
  ...click(g5nClick, inSplit(VIEW_G5N, 82, 80), 40),
  rest(g5nClick + 12, 1700, 960),
  ...click(g5nBack, backPt, 40),
  rest(g5nBack + 12, 1700, 760),
  hide(g5nBack + 60),
  // Part 5
  appear(at('H2', 0), 1100, 640),
  {at: at('H2', 0) + 2, x: treeClick(layoutClick, 'app/layout.tsx').x, y: treeClick(layoutClick, 'app/layout.tsx').y, dur: layoutClick - at('H2', 0) - 2, click: true},
  rest(layoutClick + 20, 1500, 880),
  {at: mid('H3', 1, 0.28), x: bodyPt.x + 4, y: bodyPt.y + 8, dur: bodyCaret - mid('H3', 1, 0.28), click: true},
  rest(bodyCaret + 14, 1700, 880),
  {at: mid('H4', 2, 0.3), x: headerEventsPt.x + 40, y: headerEventsPt.y + 60, dur: 40}, // rests near Events during the question (no click)
  {at: mid('H4C', 0, 0.05), x: headerEventsPt.x + 4, y: headerEventsPt.y + 6, dur: headerClick - mid('H4C', 0, 0.05), click: true},
  rest(headerClick + 30, 1700, 800),
  ...tabClick(h4bEvTab, 'app/events/page.tsx'),
  rest(h4bEvTab + 20, 1040, 860),
  ...tabClick(h4bHomeTab, 'app/page.tsx'),
  rest(h4bHomeTab + 20, 1040, 860),
  ...click(h4bHomeClick, headerHomePt, 30),
  rest(h4bHomeClick + 20, 1700, 800),
  ...tabClick(h5Tab, 'app/layout.tsx'),
  rest(h5Tab + 20, 1500, 600),
  ...click(h5EventsClick, headerEventsPt, 30),
  rest(h5EventsClick + 20, 1700, 820),
  // Part 6
  ...tabClick(mid('J1', 1, 0.3), 'app/events/page.tsx'),
  rest(mid('J1', 1, 0.3) + 20, 1040, 860),
  ...click(appFold, treeClick(appFold - 1, 'app'), 26),
  ...menuMoves(mLib, null, 1),
  rest(mLib.enter + 10, 900, 700),
  ...menuMoves(mData, 'lib', 0),
  rest(mData.enter + 10, 1500, 860),
  hide(mData.enter + 60),
  // J3[1]: an empty file while types are explained: the pointer drifts gently (no still screen for long)
  appear(at('J3', 1), 1600, 820),
  rest(at('J3', 1) + 4, 1150, 560, 160),
  rest(mid('J3', 1, 0.6), 1450, 420, 160),
  hide(mid('J3', 2, 0.4)),
  appear(mid('J8', 1, 0.2), 1300, 760),
  {at: mid('J8', 1, 0.22), x: ED_FULL.x + 1 + 360 + 76 + 6 * charW, y: ED_FULL.y + 44 + 58 + 40 + 2 * 46 - 14, /* line 12 is the third visible row (scrolled to line 10) */ dur: mid('J8', 1, 0.45) - mid('J8', 1, 0.22)},
  rest(j8Fix + 4, 1500, 880),
  hide(j8Fix + 60),
  // Part 7
  ...menuMoves(mComp, null, 1),
  rest(mComp.enter + 10, 900, 700),
  ...menuMoves(mCard, 'components', 0),
  rest(mCard.enter + 10, 1500, 860),
  hide(mCard.enter + 60),
  // Part 8
  appear(at('L2', 0) + 10, 1100, 640),
  ...click(appUnfold, treeClick(appUnfold - 1, 'app'), 30),
  ...click(cssOpen, treeClick(cssOpen, 'app/globals.css'), 24),
  rest(cssOpen + 20, 1500, 860),
  ...tabClick(mid('L2', 2, 0.25), 'app/layout.tsx'),
  rest(mid('L2', 2, 0.25) + 20, 1500, 860),
  ...tabClick(l3Tab, 'components/event-card.tsx'),
  rest(l3Tab + 20, 1040, 860),
  ...tabClick(l5Tab, 'app/events/page.tsx'),
  rest(l5Tab + 20, 1500, 900),
  hide(l5Tab + 60),
  // Part 9: the right-click menu on the page
  appear(mid('M3', 2, 0.3), 1500, 800),
  {at: mid('M3', 2, 0.34), x: pageMenuPt.x, y: pageMenuPt.y, dur: menuOpen - mid('M3', 2, 0.34), click: true, right: true},
  {at: menuHi - 10, x: pageMenuPt.x + 120, y: pageMenuPt.y - 114 + 6 + 6 * 40 + 2 * 11 + 20, dur: 10},
  {at: menuClick - 4, x: pageMenuPt.x + 120, y: pageMenuPt.y - 114 + 6 + 6 * 40 + 2 * 11 + 20, dur: 4, click: true},
  rest(menuClick + 10, 1700, 900),
  rest(at('M4', 1) + 6, 1180, 610, 140), // the question: the pointer drifts slowly over the HTML (no search yet)
  hide(srcClose + 30),
  // Part 10
  appear(at('N1', 1), 1100, 700),
  ...tabClick(n1Tab, 'components/event-card.tsx'),
  rest(n1Tab + 20, 1040, 860),
  rest(at('N1B', 0) + 6, 760, 610, 110), // the question: the pointer drifts to the button line
  {at: at('N3', 0), x: ED_SPLIT.x + 76 + 12 * charW, y: ED_SPLIT.y + 44 + 58 + 40 + 9 * 46 - 23, dur: 20},
  rest(mid('N3', 1, 0.2), 1500, 520, 50),
  ...menuMoves(mSave, 'components', 0),
  rest(mSave.enter + 10, 1500, 860),
  ...tabClick(n9Tab, 'components/event-card.tsx'),
  rest(n9Tab + 20, 1040, 860),
  ...click(saveClick1, saveBtnPt, 30),
  ...click(saveClick2, saveBtnPt, 20),
  rest(saveClick2 + 20, 1700, 860),
  ...tabClick(mid('N10', 2, 0.35), 'components/save-button.tsx'),
  ...tabClick(mid('N10', 3, 0.1), 'components/event-card.tsx'),
  rest(mid('N10', 3, 0.1) + 20, 1040, 860),
  ...tabClick(n11Tab, 'components/save-button.tsx'),
  rest(n11Tab + 20, 1040, 860),
  ...tabClick(mid('N12', 0, 0.1), 'components/save-button.tsx'),
  ...tabClick(mid('N12', 1, 0.15), 'app/events/page.tsx'),
  ...click(n12Save, saveBtnPt, 30),
  ...click(n12Unsave, saveBtnPt, 20),
  rest(n12Unsave + 14, 1700, 860),
  hide(n12Unsave + 50),
  // Part 11 (P1: the pointer drifts while development and production are explained)
  appear(at('P1', 1), 1700, 860),
  rest(at('P1', 1) + 4, 1250, 640, 200),
  rest(at('P1', 2) + 4, 1500, 420, 200),
  hide(at('P2', 0)),
  appear(at('P2', 0) + 2, 1100, 700),
  ...tabClick(p2Tab, 'lib/events.ts'),
  rest(p2Tab + 20, 1040, 860),
  rest(at('P2', 3) + 6, 1420, 430, 120), // the question: the pointer drifts to the page in the browser
  rest(at('P2B', 1) + 6, 640, 600, 100), // "the red squiggle is our only warning"
  hide(at('P3', 0) + 30),
  appear(at('P7', 0), 1100, 700),
  ...tabClick(p7Tab, 'lib/events.ts'),
  rest(p7Tab + 20, 1040, 860),
  hide(at('P8', 0)),
  appear(at('P8', 0) + 4, 1100, 700),
  ...tabClick(p8Tab, 'app/layout.tsx'),
  rest(p8Tab + 20, 1500, 880, 40),
  hide(mid('P8', 2, 0.3)),
  appear(at('P10', 0), 1100, 500),
  ...tabClick(mid('P10', 0, 0.6), 'package.json'),
  rest(mid('P10', 0, 0.6) + 20, 1500, 220),
  hide(at('P11', 0)),
  // the recap
  appear(at('Z1', 0), 1800, 900),
  rest(at('Z1', 0) + 4, 1500, 700, 60),
  ...click(z1Home, headerHomePt, 30),
  ...click(z1Events, inSplit(VIEW_PAGE, 99, 28), 30),
  ...tabClick(mid('Z1', 2, 0.2), 'lib/events.ts'),
  ...tabClick(mid('Z1', 2, 0.6), 'components/event-card.tsx'),
  ...click(z1Save, saveBtnPt, 30),
  ...tabClick(mid('Z1', 3, 0.7), 'package.json'),
  rest(mid('Z1', 3, 0.7) + 20, 1500, 860),
].sort((a, b) => a.at - b.at);

// =====================================================================================================================
// The one label
// =====================================================================================================================
const LABELS: Span<string>[] = [
  {from: at('A0B', 0), to: at('A0B', 1), v: 'For React developers'},
  {from: at('A1', 0) + 8, to: at('A1', 1), v: 'Create and run the app'},
  {from: at('A1', 3), to: at('A2', 0), v: 'Code: link in the description'},
  {from: at('G5N', 0), to: at('G5N', 1), v: '⌥ ⌘ I   /   Ctrl + Shift + I'},
  {from: at('B1', 1), to: at('B1', 2), v: 'File → Open Folder… → event-desk'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Ctrl + `   (backtick)'},
  {from: at('C2', 4), to: at('D1', 0), v: 'Ctrl + C   (stops the server)'},
  {from: at('D2', 0), to: at('D2', 1), v: '⌘ S   /   Ctrl + S'},
  {from: at('E0', 0), to: at('E0', 1), v: 'A second page'}, // v5: the part now starts with the E0 diagram
  {from: at('E6', 1), to: at('E6', 2), v: '⌘ R   /   Ctrl + R'},
  {from: at('F1', 0), to: at('F1', 1), v: 'Show a list'},
  {from: at('G1', 0), to: at('G1', 1), v: 'Link the pages'},
  {from: at('G1B', 2), to: at('G2', 0), v: '⌘ A   /   Ctrl + A'},
  {from: at('H1', 0), to: at('H1', 1), v: 'A header on every page'},
  {from: at('J1', 0), to: at('J1', 1), v: 'Event data in its own file'},
  {from: mid('J7', 0, 0.5), to: at('J7', 2), v: 'Paste from the description:  ⌘ V  /  Ctrl + V'},
  {from: at('K1', 0), to: at('K1', 1), v: 'A card component'},
  {from: at('L1', 0), to: at('L1', 1), v: 'Style the cards'},
  {from: at('M1', 0), to: at('M1', 1), v: 'Where code runs'},
  {from: mid('M2', 0, 0.3), to: at('M2', 1), v: '⌘ R   /   Ctrl + R'},
  {from: at('M2B', 0), to: at('M2B', 1), v: 'Ctrl + `   (backtick)'},
  {from: mid('M3', 2, 0.3), to: at('M4', 0), v: 'Right-click → View Page Source'},
  {from: at('M4B', 0), to: at('M4B', 1), v: '⌘ F   /   Ctrl + F'},
  {from: at('N1', 0), to: at('N1', 1), v: 'A Save button'},
  {from: at('N9', 2), to: at('N9', 3), v: '⌘ R   /   Ctrl + R'},
  {from: at('P1', 0), to: at('P1', 1), v: 'Build for real visitors'},
  {from: mid('P3', 0, 0.6), to: at('P3', 1), v: 'Ctrl + C'},
  {from: at('P4', 0), to: at('P4', 1), v: '↑   then   Enter'},
  {from: mid('P8', 2, 0.6), to: at('P8', 3), v: 'Ctrl + C'},
];
// Pause points (owner rule 2026-12-23): the label appears at the START of the "Pause the video" beat, which comes only
// after the question beat has ended (sents from the timing), and stays until the answer scene starts. It wins over every
// other label. The list comes from script.json's "pauses" (scene, pause beat, answer scene).
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'D1B', beat: 4, next: 'D2'},
  {id: 'E1', beat: 4, next: 'E1B'},
  {id: 'E7', beat: 3, next: 'E7B'},
  {id: 'H4', beat: 3, next: 'H4C'},
  {id: 'M2', beat: 2, next: 'M2B'},
  {id: 'M4', beat: 2, next: 'M4B'},
  {id: 'N1B', beat: 1, next: 'N2'},
  {id: 'N11', beat: 2, next: 'N11B'},
  {id: 'P2', beat: 4, next: 'P2B'},
  {id: 'P7', beat: 2, next: 'P7B'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
const labelAt = (f: number) => {
  const s = PAUSE_SPANS.find((x) => f >= x.from && f < x.to) ?? LABELS.find((x) => f >= x.from && f < x.to);
  if (!s) return null;
  return {text: s.v, opacity: Math.min(fade(f, s.from, 8), 1 - fade(f, s.to - 8, 8))};
};

// =====================================================================================================================
// The diagram (M5): server → HTML → browser
// =====================================================================================================================
const DIAGRAM = {
  show: at('M5', 0),
  hide: at('M6', 1),
  boxes: [
    {id: 'server', x: 160, y: 230, w: 640, h: 560, title: 'Server', rows: ['EventsPage', 'EventCard', 'lib/events'], at: mid('M5', 1, 0.08)},
    {id: 'browser', x: 1120, y: 230, w: 640, h: 560, title: 'Browser', sketch: true, at: mid('M5', 2, 0.55)},
  ],
  arrows: [{from: 'server', to: 'browser', label: 'HTML', at: mid('M5', 2, 0.1)}],
  focus: [
    {box: 'server', from: at('M5', 3), to: at('M6', 0)},
    {box: 'browser', from: at('M6', 0), to: at('M6', 1)}, // "can't react to a click in your browser"
  ],
};

/** M5 (fix round 1, review v2 M2): the two boxes' empty outlines from the first frame, so "Let's picture it" never sits on a
 * blank white screen; each outline gives way as its real box builds in on the beat that names it. */
const DiagramOutlines: React.FC<{f: number}> = ({f}) => {
  const o = Math.min(fade(f, DIAGRAM.show, 15), 1 - fade(f, DIAGRAM.hide, 15));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, opacity: o, pointerEvents: 'none'}}>
      {DIAGRAM.boxes.map((b) => {
        const k = 1 - Math.min(1, Math.max(0, (f - b.at) / 14));
        return k <= 0 ? null : (
          <div key={b.id} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: 'border-box', border: '4px solid #1F2933', borderRadius: 22, opacity: k}} />
        );
      })}
    </div>
  );
};

// The rework's three new diagrams (Diagrams.tsx) and the title card: each part on the beat that names it
// fix round 1 (review v2 M1/M3): the static parts are there from the first frame (no blank white screen on "Let's picture
// it"): H4D's frame with its app/layout.tsx name, P1D's two lane titles and the line between them
const D_H4 = {show: at('H4D', 0), frame: at('H4D', 0), header: mid('H4D', 1, 0.45), slot: mid('H4D', 2, 0.2), home: mid('H4D', 3, 0.05), events: mid('H4D', 3, 0.35), hide: mid('H4D', 3, 0.93)};
const D_P1 = {show: at('P1D', 0), lanes: at('P1D', 0), dev: mid('P1D', 1, 0.2), build: mid('P1D', 2, 0.3), start: mid('P1D', 3, 0.05), hide: mid('P1D', 3, 0.93)};
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)]; // each point on its "First, / Second, / And third," beat
const TITLE_OUT = at('A0B', 0) - 12; // v5: the card fades into the A0B diagram (no longer into A1)
// v5 diagrams: A0B (React box from the first frame; one part per sentence) and E0 + E0B (the Website box from the first frame)
const D_A0B = {show: TITLE_OUT, react: TITLE_OUT, blocks: mid('A0B', 0, 0.1), browser: mid('A0B', 1, 0.35), arrow: mid('A0B', 1, 0.5),
  card1: mid('A0B', 2, 0.26), card2: mid('A0B', 2, 0.52), card3: mid('A0B', 2, 0.78), libs: mid('A0B', 3, 0.1), frame: mid('A0B', 3, 0.55), hide: at('A1', 0) - 6};
const D_E0 = {show: at('E0', 0), site: at('E0', 0), addrs: at('E0', 1) + 4, path: mid('E0', 1, 0.3),
  flow: at('E0', 2), ask: at('E0', 2) + 12, back: mid('E0', 2, 0.42), code: at('E0', 3), lines: mid('E0', 3, 0.5),
  next: at('E0B', 0), nextArrow: mid('E0B', 0, 0.4), home: at('E0B', 1) + 4, focus: mid('E0B', 1, 0.5),
  pageRow: at('E0B', 2) + 4, pageArrow: mid('E0B', 2, 0.3), hide: at('E1', 0) - 6};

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
    active(TAB_TITLE_FOCUS, f) ? 'ttab' : '',
    d ? SQUIGGLES.filter((q) => q.doc === d && f >= q.from && f < q.to).length : 0,
    d ? HOVERS.filter((q) => q.doc === d && f >= q.from && f < q.to).length : 0,
    JSON.stringify(active(CODE_FOCUS, f) ?? null),
    JSON.stringify(active(WORD_FOCUS, f) ?? null),
    bs.shot,
    JSON.stringify(active(BROWSER_FOCUS, f) ?? srcFocus(f)),
    labelAt(f)?.text ?? '',
    active(PANEL_FOCUS, f) ?? '',
    active(TERM_FOCUS, f) ?? '',
    active(TREE_FOCUS, f) ?? '',
    urlAt(f),
    termRows(TERM, f).map((r) => r.text).join('').length,
    L.panel > 4 ? termRows(PANEL, f).map((r) => r.text).join('').length : 0,
    pt,
    f < TITLE_OUT + 12 ? 'title' + TITLE_AT.filter((x) => f >= x).length : '',
    f >= D_H4.show && f < D_H4.hide ? 'h4' + [D_H4.frame, D_H4.header, D_H4.slot, D_H4.home, D_H4.events].filter((x) => f >= x).length : '',
    f >= D_P1.show && f < D_P1.hide ? 'p1' + [D_P1.lanes, D_P1.dev, D_P1.build, D_P1.start].filter((x) => f >= x).length : '',
    f >= D_A0B.show && f < D_A0B.hide ? 'a0b' + [D_A0B.blocks, D_A0B.browser, D_A0B.arrow, D_A0B.card1, D_A0B.card2, D_A0B.card3, D_A0B.libs, D_A0B.frame].filter((x) => f >= x).length : '',
    f >= D_E0.show && f < D_E0.hide ? 'e0' + [D_E0.addrs, D_E0.path, D_E0.flow, D_E0.ask, D_E0.back, D_E0.code, D_E0.lines, D_E0.next, D_E0.nextArrow, D_E0.home, D_E0.focus, D_E0.pageRow, D_E0.pageArrow].filter((x) => f >= x).length : '',
    f >= DIAGRAM.show && f < DIAGRAM.hide ? Math.floor(f / 1e9) + String(f >= DIAGRAM.boxes[0].at) + String(f >= DIAGRAM.arrows[0].at) + String(f >= DIAGRAM.boxes[1].at) + String(f >= DIAGRAM.focus[0].from) + String(f >= DIAGRAM.focus[1].from) : '',
  ].join('|');
};
const pointerKey = (f: number) => {
  let last: PointerMove | null = null;
  for (const m of POINTER) if (m.at <= f) last = m;
  if (!last) return null;
  if (last.hide && f >= last.at + 1) return 'hidden';
  return f < last.at + (last.dur ?? 20) ? `moving${Math.floor(f / 10)}` : `${last.x},${last.y}`;
};

// fix round 1 (review v2 M5): tight boxes measured on n-m4-source.png (lines 15 px apart): b1 the found words on their
// line (y 308-321); b2 the three lines that hold the three events (y 308-351), inside the zoomed view (x 400-1120)
const srcFocus = (f: number): (Rect & {pad?: number}) | null =>
  f >= at('M4B', 1) && f < at('M4B', 2)
    ? {x: 694, y: 307.5, w: 100, h: 14, pad: 1}
    : f >= mid('M4B', 2, 0.2) && f < at('M4B', 3)
      ? {x: 404, y: 307.5, w: 712, h: 44, pad: 1}
      : null;

// =====================================================================================================================
export const V01N: React.FC = () => {
  const f = useCurrentFrame();
  const L = layoutAt(MODES, f);
  const lab = labelAt(f);
  const tabs = tabsAt(f);
  const actv = activeAt(f);
  const view = actv ? docView(actv, f) : null;
  const items = f >= folderOpened ? tree(f) : null;

  // the explorer's right-click menu
  let menuEl: React.ReactNode = null;
  if (items)
    for (const mm of MENUS)
      if (f >= mm.m.open && f < mm.m.click) {
        const b = menuBox(items, mm.path);
        menuEl = <TreeMenu x={b.x} y={b.y} items={MENU_ITEMS} hi={f >= mm.m.hi ? mm.item : undefined} opacity={fade(f, mm.m.open, 4)} />;
      }

  const bs = shotState(f);
  const sq = actv ? SQUIGGLES.filter((q) => q.doc === actv && f >= q.from && f < q.to).map((q) => q.v) : [];
  const hv = actv ? HOVERS.find((h) => h.doc === actv && f >= h.from && f < h.to) : undefined;
  const browserS = narrowAt(L.browser, L.mode === 'browser' ? NARROW : [], f);
  const pageMenu =
    f >= menuOpen && f < menuClick ? (
      <PageMenu
        x={pageMenuPt.x - BR_FULL.x}
        y={pageMenuPt.y - BR_FULL.y - 114}
        items={['Back', 'Forward', 'Reload', '-', 'Save As…', 'Print…', 'Cast…', '-', 'View Page Source', 'Inspect']}
        hi={f >= menuHi ? 8 : undefined}
        opacity={fade(f, menuOpen, 4)}
      />
    ) : null;
  const inSource = f >= menuClick + 6 && f < srcClose + 4;
  const findOn = f >= findOpen && f < srcClose;
  const tabSwap = laySave6 + 10;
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
            sidebarSlot={menuEl}
            tabs={tabs}
            tabsFixed
            activeTab={actv ?? undefined}
            tabFocus={!!active(TAB_FOCUS, f)}
            text={view ? view.text : undefined}
            lang={actv === 'package.json' ? 'json' : actv === 'app/globals.css' ? 'text' : 'tsx'}
            scrollTop={actv ? glide(SCROLL[actv], f) : 0}
            focus={active(CODE_FOCUS, f)}
            wordFocus={active(WORD_FOCUS, f) ?? null}
            squiggles={sq}
            hover={hv ? {...hv.v, opacity: fade(f, hv.from, 6)} : null}
            cursor={view && actv !== 'package.json' && actv !== 'app/globals.css' ? view.cursor : null}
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
      <Place s={browserS}>
        {(w, h) => (
          <BrowserWindow
            w={w}
            h={h}
            f={f}
            tabTitle={f < PREVIEW_END ? 'Event Desk' : f < pageLoad ? 'New Tab' : f >= tabSwap ? 'Event Desk' : f >= svgEnter + 8 && f < homeEnter + 8 ? 'next.svg' /* a bare SVG has no <title>: Chrome shows the file name */ : 'Create Next App'}
            prevTabTitle={f >= tabSwap ? 'Create Next App' : undefined}
            tabSwapAt={f >= tabSwap ? tabSwap : undefined}
            tabFocus={!!active(TAB_TITLE_FOCUS, f)}
            secondTab={inSource ? 'view-source:localhost:3000/events' : null}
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
            focus={active(BROWSER_FOCUS, f) ?? srcFocus(f)}
            find={findOn ? {query: typedPart('React Meetup', findType, f), typing: f < findType.to + 20, count: f >= findType.to ? '1/2' : '', opacity: fade(f, findOpen, 6)} : null}
            match={findOn && f >= findType.to ? {x: 697, y: 306, w: 94, h: 15} : null}
            overlay={pageMenu}
          />
        )}
      </Place>
      <DiagramScreen f={f} show={DIAGRAM.show} hide={DIAGRAM.hide} boxes={DIAGRAM.boxes} arrows={DIAGRAM.arrows} focus={DIAGRAM.focus} />
      <DiagramOutlines f={f} />
      <LayoutFrameDiagram f={f} t={D_H4} />
      <DevProdDiagram f={f} t={D_P1} />
      <NextAddsDiagram f={f} t={D_A0B} />
      <PathsDiagram f={f} t={D_E0} />
      {f < TITLE_OUT + 12 ? (
        <TitleCard episode="Next.js 16" title="Your First Next.js App" points={['How to add new pages', 'How to reuse parts on many pages', 'Where your code runs: server or browser']} at={TITLE_AT} out={TITLE_OUT} />
      ) : null}
      {[D_H4, D_P1, D_A0B, D_E0].some((d) => f >= d.show + 15 && f < d.hide) || f < TITLE_OUT + 12 ? null : <Pointer moves={POINTER} f={f} />}
      {lab ? <Label text={lab.text} opacity={lab.opacity} /> : null}
    </Desk>
  );
};
