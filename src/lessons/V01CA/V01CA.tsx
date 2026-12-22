/**
 * V01CA · code-along lesson, episode 1 complete (~11 min). Script: lessons/V01CA/script.json (source: script_src.py).
 * Format rules: lessons/FORMAT-CODEALONG.md.
 *
 * Timing: ./timing.json, the shape build_lesson_audio.py writes. Until the voice exists it is an ESTIMATE
 * (word counts at 155 wpm, written by script_src.py); the builder overwrites it and everything below follows,
 * because every screen action is placed on a beat: at(scene, beat) or mid(scene, beat, fraction).
 * Audio: add <Audio src={staticFile('lessons/V01CA/voice.wav')} /> once the voice exists.
 *
 * Facts: terminal text is real 16.5.2 output (lessons/V01/captures/g2/create-next-app.txt, lessons/V01CA/captures/ca-dev-terminal.txt);
 * the browser shows real screenshots (lessons/V01CA/captures/ca-*.png, ca2-browser.json); the code is the real starter and
 * the real step files (files.gen.ts, from lessons/V01CA/steps via make_files.py). Every staged edit is checked to end on its step file.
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
  Stage,
  TerminalWindow,
  TermStep,
  TreeItem,
  TreeMenu,
  Tab,
  Span,
  SIZE,
  CH,
  active,
  applyStage,
  checkStages,
  current,
  editAt,
  fade,
  glide,
  insertAt,
  layoutAt,
  makeClock,
  rectOf,
  rowOf,
  shotToWindow,
  stagesAt,
  treeRowY,
  typeSpan,
} from '../../codealong';
import timingJson from './timing.json';
import {EVENTS_S2, EVENTS_S3, EVENTS_S4, HOME_S4, LAYOUT_S5, LAYOUT_START, PACKAGE_JSON, PAGE_EDITED, PAGE_STARTER} from './files.gen';

const timing = timingJson as unknown as {fps: number; total: number; scenes: {id: string; from: number; dur: number; sents?: number[]}[]};
export const V01CA_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);

// ---------- layout: one mode at a time, changed only on a beat (each change has a spoken reason in the script)
const MODES: [number, Mode][] = [
  [0, 'term'],
  [at('B1', 0), 'editor'],
  [at('C1', 0), 'editor+term'],
  [at('C2', 0), 'split'], // "I'll put it next to the editor, and hide the terminal panel"
  [at('E2', 0), 'editor'], // "we need the file tree for this, so I'll switch to the full editor"
  [at('E6', 0), 'split'], // "back to the browser, beside the editor"
  [at('H1', 2), 'editor'], // "I'll switch to the full editor again, to see the file tree"
  [at('H4', 0), 'split'], // "back to the browser, beside the editor"
];
const ED_FULL = rectOf('editor', 'editor');
const ED_SPLIT = rectOf('split', 'editor');
const BR_SPLIT = rectOf('split', 'browser');
const TERM_R = rectOf('term', 'term');

// ---------- the Terminal app (A1–A4)
const P0 = '~/projects $ ';
const nodeV = typeSpan(mid('A2', 2, 0.25), 7, mid('A2', 2, 0.8));
const nodeEnter = mid('A2', 2, 0.92);
const cna = typeSpan(mid('A3', 2, 0.12), 37, beatEnd('A3', 2) - 8);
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
  'Creating a new Next.js app in ~/projects/event-desk.',
  '',
  'Using npm.',
  '',
  'Initializing project with template: app-tw',
  '',
  'Installing dependencies:',
  '- next',
  '- react',
  '- react-dom',
  '',
  'Installing devDependencies:',
  '- @tailwindcss/turbopack',
  '- @types/node',
  '- @types/react',
  '- @types/react-dom',
  '- eslint',
  '- eslint-config-next',
  '- tailwindcss',
  '- typescript',
  '',
  'npm warn ERESOLVE overriding peer dependency',
  'npm warn ERESOLVE overriding peer dependency',
  '',
];
// npm's own "new major version of npm" notice after this is left out: it is unrelated and depends on the viewer's npm.
const INSTALL_2 = [
  'added 352 packages, and audited 353 packages in 2m',
  '',
  '137 packages are looking for funding',
  '  run `npm fund` for details',
  '',
  'found 0 vulnerabilities',
  '',
  'Generating route types...',
  '✓ Types generated successfully',
  '',
  'Initialized a git repository.',
  '',
  'Success! Created event-desk at ~/projects/event-desk',
  'Inside that directory, you can run several commands:',
  '',
  '  npm run dev',
  '    Starts the development server.',
  '',
  '  npm run build',
  '    Builds the app for production.',
  '',
  '  npm start',
  '    Runs the built app in production mode.',
  '',
  'We suggest that you begin by typing:',
  '',
  '  cd event-desk',
  '  npm run dev',
  '',
];
const installEnd = mid('A4', 5, 0.45);

const TERM: TermStep[] = [
  {kind: 'cmd', prompt: P0, text: 'node -v', show: 0, typeFrom: nodeV.from, typeTo: nodeV.to, enter: nodeEnter},
  {kind: 'out', lines: ['v22.17.0'], from: nodeEnter + 4},
  {kind: 'cmd', prompt: P0, text: 'npx create-next-app@latest event-desk', show: nodeEnter + 10, typeFrom: cna.from, typeTo: cna.to, enter: cnaEnter},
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
  {from: nodeEnter + 8, to: at('A3', 0), v: 'v22.17.0'},
  {from: at('A3', 1), to: at('A3', 2), v: '=~/projects $'},
  {from: at('A3B', 2), to: at('A4', 0), v: 'create-next-app@16.5.2'},
  {from: at('A4', 0) + 8, to: at('A4', 1), v: '? Would you like'},
  {from: at('A4', 2), to: menuAnswer - 2, v: 'Yes, use recommended defaults'},
  {from: at('A4', 4), to: at('A4', 5), v: 'npm warn'},
  {from: installEnd, to: at('B1', 0), v: 'Success! Created event-desk'},
];

// ---------- the editor's built-in terminal (C1 on)
const P1 = '~/projects/event-desk $ ';
const dev = typeSpan(mid('C1B', 0, 0.2), 11, mid('C1B', 0, 0.75));
const devEnter = mid('C1B', 0, 0.9);
const saveAt = mid('D2', 0, 0.55);
const PANEL: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: 0, typeFrom: dev.from, typeTo: dev.to, enter: devEnter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 dev', '> next dev', ''], from: devEnter + 6},
  {
    kind: 'out',
    lines: [
      '▲ Next.js 16.5.2 (Turbopack)',
      '- Local:         http://localhost:3000',
      '- Network:       http://192.168.x.x:3000',
      '✓ Ready in 229ms',
      '✓ Running next.config.ts took 887ms',
      '- Cache Components enabled',
      '- Partial Prefetching enabled',
      '- Experiments (use with caution):',
      '  ✓ agentFeedback',
    ],
    from: devEnter + 14,
  },
  {kind: 'out', lines: [' GET / 200 in 148ms (next.js: 83ms, application-code: 65ms)'], from: at('C2', 3)},
  {kind: 'out', lines: ['✓ Compiled in 10ms', ' GET / 200 in 14ms (next.js: 1.3ms, application-code: 12ms)'], from: saveAt + 8},
];
const PANEL_FOCUS: Span<string>[] = [
  {from: at('C1', 1), to: at('C1', 2), v: '=' + P1},
  {from: at('C1B', 1), to: at('C1B', 2), v: '> next dev'},
  {from: at('C1B', 2), to: at('C2', 0), v: '- Local:'},
];

// =====================================================================================================================
// Files and edits
// =====================================================================================================================
/** Builds stages one after another on a running text, so every `at` is computed from the real text at that moment. */
const builder = (base: string) => {
  let text = base;
  const list: Stage[] = [];
  const add = (anchor: string | number, ins: string, typeFrom: number, latest: number, opt: {before?: boolean; del?: number; instant?: boolean} = {}) => {
    const pos = typeof anchor === 'number' ? anchor : insertAt(text, anchor, '', opt);
    const t = opt.instant ? {from: typeFrom, to: typeFrom + 1} : typeSpan(typeFrom, ins.replace(/\n */g, '\n').length, latest);
    const s: Stage = {at: pos, ins, del: opt.del, typeFrom: t.from, typeTo: t.to};
    list.push(s);
    text = applyStage(text, s);
    return s;
  };
  const sel = (from: number, len: number, selectFrom: number, selectTo: number, deleteAt: number) => {
    const s: Stage = {at: from, del: len, ins: '', selectFrom, selectTo, deleteAt, typeFrom: deleteAt, typeTo: deleteAt + 1};
    list.push(s);
    text = applyStage(text, s);
  };
  return {add, sel, list, text: () => text};
};
const MAX_CPS = 26; // FORMAT-CODEALONG.md §3: never faster than ~25 characters a second
const checkSpeed = (stages: Stage[], name: string) => {
  for (const s of stages) {
    const n = s.ins.replace(/\n */g, '\n').length;
    if (n > 2 && (n / Math.max(1, s.typeTo - s.typeFrom)) * 30 > MAX_CPS) throw new Error(`${name}: typing "${s.ins.slice(0, 24)}…" is faster than ${MAX_CPS} chars/s; give the beat more words`);
  }
};

// --- app/page.tsx, Part 1: the heading edit (select, delete, type)
const pageOpen = mid('D1', 0, 0.55);
const del = {selectFrom: mid('D1B', 1, 0.05), selectTo: mid('D1B', 1, 0.3), deleteAt: mid('D1B', 1, 0.42)};
const typed = typeSpan(mid('D1B', 1, 0.62), 10, beatEnd('D1B', 1) - 6);
const PLAN = {before: PAGE_STARTER, after: PAGE_EDITED, ...del, typeFrom: typed.from, typeTo: typed.to};

// --- app/page.tsx, Part 4: select all, delete, type the short home page with a Link
const homeB = builder(PAGE_EDITED);
homeB.sel(0, PAGE_EDITED.length, mid('G1', 2, 0.25), mid('G1', 2, 0.5), mid('G1', 2, 0.78));
homeB.add(0, 'import Link from "next/link";\n\n', mid('G2', 0, 0.04), mid('G2', 0, 0.45));
homeB.add(homeB.text().length, 'export default function Home() {\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Event Desk</h1>\n', mid('G2', 1, 0.04), beatEnd('G2', 1) - 4);
homeB.add(homeB.text().length, '      <Link className="underline" href="/events">\n', mid('G3', 0, 0.3), beatEnd('G3', 0) - 4);
homeB.add(homeB.text().length, '        See all events\n      </Link>\n    </main>\n  );\n}\n', mid('G3', 1, 0.45), beatEnd('G3', 1) - 4);
const HOME_STAGES = checkStages(PAGE_EDITED, homeB.list, HOME_S4, 'home (s4)');
const homeSave = mid('G3', 2, 0.08);

// --- app/events/page.tsx
const evB = builder('');
evB.add(0, 'export default function EventsPage() {\n', mid('E4', 1, 0.08), beatEnd('E4', 1) - 4);
evB.add(evB.text().length, EVENTS_S2.slice(evB.text().length), mid('E5', 0, 0.05), mid('E5', 1, 0.95));
const evSave2 = mid('E5', 2, 0.15);
// Part 3: the array (Enter twice at the top, back up, type), then the list
evB.add(0, '\n\n', mid('F1', 2, 0.35), 0, {instant: true});
evB.add(0, 'const events = [', mid('F1', 2, 0.42), beatEnd('F1', 2) - 4);
evB.add('const events = [', '\n  { id: 1, title: "React Meetup" },', mid('F2', 1, 0.25), beatEnd('F2', 1) - 4);
evB.add('"React Meetup" },', '\n  { id: 2, title: "Next.js Workshop" },\n  { id: 3, title: "TypeScript Night" },\n];', mid('F2', 2, 0.08), beatEnd('F2', 2) - 4);
evB.add('font-bold">Events</h1>', '\n      <ul className="mt-4">', mid('F3', 0, 0.42), beatEnd('F3', 0) - 4);
evB.add('<ul className="mt-4">', '\n        {', mid('F3', 1, 0.12), mid('F3', 1, 0.3));
evB.add('<ul className="mt-4">\n        {', 'events.map((event) => (', mid('F3', 2, 0.08), mid('F3', 2, 0.6));
evB.add('events.map((event) => (', '\n          <li key={event.id}>{event.title}</li>', mid('F4', 0, 0.1), beatEnd('F4', 0) - 4);
evB.add('{event.title}</li>', '\n        ))}\n      </ul>', mid('F4', 2, 0.05), mid('F4', 2, 0.7));
const evSave3 = mid('F4', 2, 0.85);
checkStages('', evB.list, EVENTS_S3, 'events (s3)');
// Part 4: import Link at the top, the way back under the list
evB.add(0, '\n\n', mid('G5', 0, 0.5), 0, {instant: true});
evB.add(0, 'import Link from "next/link";', mid('G5', 0, 0.55), beatEnd('G5', 0) - 4);
evB.add('      </ul>', '\n      <Link className="underline" href="/">\n        Back home\n      </Link>', mid('G5', 1, 0.15), beatEnd('G5', 1) - 4);
const evSave4 = mid('G5', 2, 0.05);
const EVENTS_STAGES = checkStages('', evB.list, EVENTS_S4, 'events (s4)');

// --- app/layout.tsx
const layB = builder(LAYOUT_START);
layB.add('import { Geist, Geist_Mono } from "next/font/google";', '\nimport Link from "next/link";', mid('H3', 0, 0.3), beatEnd('H3', 0) - 4);
const bodyCaret = mid('H3', 1, 0.42);
layB.add('<body className="min-h-full flex flex-col">', '\n        <header className="flex gap-4 border-b p-4">', mid('H3', 1, 0.5), beatEnd('H3', 1) - 4);
layB.add('<header className="flex gap-4 border-b p-4">', '\n          <Link href="/">Home</Link>\n          <Link href="/events">Events</Link>\n        </header>\n        ', mid('H3', 2, 0.04), beatEnd('H3', 2) - 4);
layB.add('{children}', '\n      ', mid('H3', 3, 0.2), 0, {instant: true});
const laySave = mid('H3', 3, 0.92);
const LAYOUT_STAGES = checkStages(LAYOUT_START, layB.list, LAYOUT_S5, 'layout (s5)');
for (const [s, n] of [[HOME_STAGES, 'home'], [EVENTS_STAGES, 'events'], [LAYOUT_STAGES, 'layout']] as const) checkSpeed(s, n);

// ---------- file tree
const appOpen = at('B2', 0) + 8;
// New Folder (E2) and New File (E3): right-click, menu, name box, Enter
const menu1 = {open: mid('E2', 1, 0.42), hi: mid('E2', 1, 0.62), click: mid('E2', 1, 0.84)};
const folderName = typeSpan(mid('E2', 2, 0.04), 6, mid('E2', 2, 0.3));
const folderEnter = mid('E2', 2, 0.36);
const menu2 = {open: mid('E3', 1, 0.14), hi: mid('E3', 1, 0.26), click: mid('E3', 1, 0.36)};
const fileName = typeSpan(mid('E3', 1, 0.42), 8, mid('E3', 1, 0.68));
const fileEnter = mid('E3', 1, 0.74);
const typedPart = (txt: string, s: {from: number; to: number}, f: number) => txt.slice(0, Math.round(txt.length * Math.max(0, Math.min(1, (f - s.from) / Math.max(1, s.to - s.from)))));

const tree = (f: number): TreeItem[] => {
  const items: TreeItem[] = [
    {name: '.next', path: '.next', depth: 0, dir: true},
    {name: 'app', path: 'app', depth: 0, dir: true, open: f >= appOpen},
  ];
  if (f >= menu1.click && f < folderEnter) items.push({name: typedPart('events', folderName, f), path: 'app/events', depth: 1, dir: true, naming: true});
  if (f >= folderEnter) items.push({name: 'events', path: 'app/events', depth: 1, dir: true, open: f >= menu2.click});
  if (f >= menu2.click && f < fileEnter) items.push({name: typedPart('page.tsx', fileName, f), path: 'app/events/page.tsx', depth: 2, naming: true});
  if (f >= fileEnter) items.push({name: 'page.tsx', path: 'app/events/page.tsx', depth: 2});
  items.push(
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
  );
  return items;
};
const folderOpened = mid('B1', 1, 0.55);
const TREE_FOCUS: Span<string>[] = [
  {from: at('B1', 2), to: mid('B1', 2, 0.85), v: 'ALL'},
  {from: at('B2', 0), to: at('B2', 1), v: 'app'},
  {from: at('B2', 1), to: mid('B2', 1, 0.4), v: 'package.json'},
  {from: folderEnter + 2, to: mid('E3', 1, 0.1), v: 'app/events'},
];
const MENU_ITEMS = ['New File…', 'New Folder…', '-', 'Reveal in Finder', 'Copy Path'];
// screen position of a tree row (full editor) and of a menu item
const SIDE_X = ED_FULL.x + 1;
const SIDE_Y = ED_FULL.y + 44;
const rowCenter = (items: TreeItem[], path: string) => {
  const r = rowOf(items, path);
  const it = items.find((x) => x.path === path)!;
  return {x: SIDE_X + 8 + 14 + it.depth * 26 + 28 + (it.dir ? 0 : 34) + 30, y: SIDE_Y + treeRowY(r) + SIZE.treeRow / 2};
};
const menuBox = (items: TreeItem[], path: string) => ({x: 70, y: treeRowY(rowOf(items, path)) + SIZE.treeRow + 2});
const menuItemCenter = (items: TreeItem[], path: string, k: number) => {
  const m = menuBox(items, path);
  return {x: SIDE_X + m.x + 120, y: SIDE_Y + m.y + 8 + 44 * k + 22};
};

// ---------- tabs and documents
const pkgOpen = mid('B2', 1, 0.35);
const evTabOpen = fileEnter + 2;
const homeTabClick = mid('G1', 1, 0.3);
const evTabClick = mid('G5', 0, 0.3);
const layoutClick = mid('H2', 0, 0.55);
type DocId = 'package.json' | 'app/page.tsx' | 'app/events/page.tsx' | 'app/layout.tsx';
const ACTIVE: [number, DocId | null][] = [
  [0, null],
  [pkgOpen, 'package.json'],
  [pageOpen, 'app/page.tsx'],
  [evTabOpen, 'app/events/page.tsx'],
  [homeTabClick, 'app/page.tsx'],
  [evTabClick, 'app/events/page.tsx'],
  [layoutClick, 'app/layout.tsx'],
];
const CRUMB: Record<DocId, string | undefined> = {
  'package.json': undefined,
  'app/page.tsx': 'app  ›  page.tsx',
  'app/events/page.tsx': 'app  ›  events  ›  page.tsx',
  'app/layout.tsx': 'app  ›  layout.tsx',
};
// dirty = between the first change and the save
const DIRTY: Record<DocId, [number, number][]> = {
  'package.json': [],
  'app/page.tsx': [
    [del.selectFrom + 1, saveAt],
    [HOME_STAGES[0].deleteAt ?? 0, homeSave],
  ],
  'app/events/page.tsx': [
    [EVENTS_STAGES[0].typeFrom, evSave2],
    [EVENTS_STAGES[2].typeFrom, evSave3],
    [EVENTS_STAGES[11].typeFrom, evSave4],
  ],
  'app/layout.tsx': [[LAYOUT_STAGES[0].typeFrom, laySave]],
};
const isDirty = (d: DocId, f: number) => DIRTY[d].some(([a, b]) => f >= a && f < b);

// scroll (first visible code line, glides between values)
const SCROLL: Record<DocId, [number, number][]> = {
  'package.json': [[0, 0], [at('C1', 0), 4]],
  'app/page.tsx': [[0, 5], [at('D1B', 0), 13], [HOME_STAGES[0].deleteAt ?? 0, 0]],
  'app/events/page.tsx': [[0, 0], [mid('G5', 1, 0.05), 6]],
  'app/layout.tsx': [[0, 0], [mid('H2', 2, 0.15), 15], [at('H3', 0), 0], [mid('H3', 1, 0.2), 15], [mid('H3', 2, 0.5), 16], [at('H4', 0), 17]],
};

type DocView = {text: string; cursor: {line: number; col: number} | null; selection: {from: {line: number; col: number}; to: {line: number; col: number}} | null; typing: boolean};
const docView = (d: DocId, f: number): DocView => {
  if (d === 'package.json') return {text: PACKAGE_JSON, cursor: null, selection: null, typing: false};
  if (d === 'app/page.tsx') {
    if (f < (HOME_STAGES[0].selectFrom ?? 0)) return editAt(PLAN, f);
    return stagesAt(PAGE_EDITED, HOME_STAGES, f);
  }
  if (d === 'app/events/page.tsx') {
    const v = stagesAt('', EVENTS_STAGES, f);
    return {...v, cursor: v.cursor ?? {line: 0, col: 0}};
  }
  const v = stagesAt(LAYOUT_START, LAYOUT_STAGES, f);
  // the caret is placed after the body tag a moment before typing starts ("click right after the opening body tag")
  if (f >= bodyCaret && f < LAYOUT_STAGES[1].typeFrom) return {...v, cursor: {line: 26, col: '      <body className="min-h-full flex flex-col">'.length}};
  return v;
};

const CODE_FOCUS: Span<[number, number]>[] = [
  {from: mid('B2', 1, 0.5), to: at('B2', 2), v: [5, 10]},
  {from: at('B2', 2), to: at('C1', 0), v: [6, 6]},
  {from: mid('D1B', 0, 0.15), to: at('D1B', 1), v: [16, 22]},
  {from: at('E4', 2), to: at('E5', 0), v: [1, 1]},
  {from: at('F2', 0), to: at('F2', 1), v: [1, 1]},
  {from: mid('F3', 1, 0.32), to: at('F3', 2), v: [12, 12]},
  {from: mid('F3', 2, 0.66), to: at('F4', 0), v: [12, 12]}, // the arrow function line, while it is explained
  {from: at('F4', 1), to: at('F4', 2), v: [13, 13]},
  {from: at('F5', 1), to: at('F5', 2), v: [12, 12]},
  {from: at('F5', 2), to: at('G1', 0), v: [13, 13]},
  {from: at('G4', 2), to: at('G5', 0), v: [7, 9]},
  {from: mid('H2', 2, 0.3), to: at('H3', 0), v: [26, 26]},
  {from: mid('H3', 3, 0.3), to: laySave, v: [28, 32]},
];
const TAB_FOCUS: Span<boolean>[] = [
  {from: at('D1B', 2) + 6, to: saveAt + 20, v: true},
  {from: at('D2', 3), to: at('D3', 0), v: true},
];

// tab geometry, for the pointer (split layout): padding 22 + name + hint + gap + close mark
const textW = (t: string, px: number) => t.length * px * 0.55;
const tabWidth = (t: Tab) => 44 + textW(t.name, SIZE.tab) + (t.hint ? textW(t.hint, SIZE.tab - 4) + 8 : 0) + 14 + 18 + 1;
const tabsAt = (f: number): Tab[] => {
  const two = f >= evTabOpen;
  const tabs: Tab[] = [];
  const act = current(ACTIVE, f, null);
  if (f >= pkgOpen) tabs.push({path: 'package.json', name: 'package.json'});
  if (f >= pageOpen) tabs.push({path: 'app/page.tsx', name: 'page.tsx', hint: two ? 'app' : undefined, dirty: isDirty('app/page.tsx', f)});
  if (two) tabs.push({path: 'app/events/page.tsx', name: 'page.tsx', hint: 'events', dirty: isDirty('app/events/page.tsx', f)});
  if (f >= layoutClick) tabs.push({path: 'app/layout.tsx', name: 'layout.tsx', dirty: isDirty('app/layout.tsx', f)});
  return act ? tabs : tabs;
};
const tabCenter = (f: number, path: string, ed = ED_SPLIT, sidebar = 0) => {
  let x = ed.x + 1 + sidebar;
  for (const t of tabsAt(f)) {
    const w = tabWidth(t);
    if (t.path === path) return {x: x + w / 2 - 10, y: ed.y + 44 + 29};
    x += w;
  }
  return {x, y: ed.y + 73};
};

// ---------- browser: address bar, screenshots, focus
const VIEW_STARTER: Rect = {x: 300, y: 80, w: 560, h: 600}; // the starter's content column
const VIEW_PAGE: Rect = {x: 0, y: 0, w: 420, h: 472}; // our pages: top-left content, body text ≈ 29 px on screen
const VIEW_404: Rect = {x: 430, y: 180, w: 420, h: 472}; // the centred 404 message
const SHOT = (n: string) => `lessons/V01CA/${n}.png`;

const url = typeSpan(mid('C2', 1, 0.1), 14, beatEnd('C2', 1) - 4);
const pageLoad = at('C2', 3) + 4;
const browserSwap = saveAt + 15;
const evUrl = typeSpan(mid('E1', 2, 0.45), 7, mid('E1', 2, 0.82));
const evEnter = mid('E1', 2, 0.9);
const reloadAt = mid('E6', 1, 0.75);
const homeUrlDel = {from: mid('G3', 2, 0.45), to: mid('G3', 2, 0.65)};
const homeEnter = mid('G3', 2, 0.75);
const linkClick = mid('G4', 0, 0.75);
const backClick = mid('G5', 2, 0.5);
const headerClick = mid('H4', 2, 0.32);

const urlAt = (f: number) => {
  if (f < url.from) return '';
  if (f < url.to + 1) return typedPart('localhost:3000', url, f);
  if (f < evUrl.from) return 'localhost:3000';
  if (f < homeUrlDel.from) return 'localhost:3000' + typedPart('/events', evUrl, f);
  if (f < homeUrlDel.to) return 'localhost:3000' + '/events'.slice(0, 7 - Math.round(7 * ((f - homeUrlDel.from) / (homeUrlDel.to - homeUrlDel.from))));
  if (f < linkClick + 4) return 'localhost:3000';
  if (f < backClick + 4) return 'localhost:3000/events';
  if (f < headerClick + 4) return 'localhost:3000';
  return 'localhost:3000/events';
};
const urlTyping = (f: number) => (f >= at('C2', 1) && f < pageLoad) || (f >= evUrl.from - 6 && f < evEnter) || (f >= homeUrlDel.from - 6 && f < homeEnter);

// [frame the screenshot appears, file, crop, tab title]
const SHOTS: [number, string, Rect][] = [
  [pageLoad, SHOT('ca-starter'), VIEW_STARTER],
  [browserSwap, SHOT('ca-after-save'), VIEW_STARTER],
  [evEnter + 8, SHOT('ca-404'), VIEW_404],
  [reloadAt + 10, SHOT('ca-events-heading'), VIEW_PAGE],
  [evSave3 + 15, SHOT('ca-events-list'), VIEW_PAGE],
  [homeEnter + 8, SHOT('ca-home-link'), VIEW_PAGE],
  [linkClick + 6, SHOT('ca-events-list'), VIEW_PAGE],
  [evSave4 + 15, SHOT('ca-events-back'), VIEW_PAGE],
  [backClick + 6, SHOT('ca-home-link'), VIEW_PAGE],
  [laySave + 15, SHOT('ca-home-header'), VIEW_PAGE],
  [headerClick + 6, SHOT('ca-events-header'), VIEW_PAGE],
];
const shotState = (f: number) => {
  let i = -1;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k][0]) i = k;
  if (i < 0) return {shot: null, view: VIEW_STARTER};
  const [t, src, view] = SHOTS[i];
  const prev = i > 0 ? SHOTS[i - 1] : null;
  return {shot: src, view, swapAt: t, prevShot: prev ? prev[1] : null, prevView: prev ? prev[2] : undefined};
};
const BROWSER_FOCUS: Span<Rect>[] = [
  {from: at('D2', 1), to: at('D2', 2) + 30, v: {x: 312, y: 318, w: 172, h: 48}},
  {from: at('E1', 3) + 10, to: at('E2', 0), v: {x: 488, y: 370, w: 306, h: 60}},
  {from: mid('E6', 2, 0.1), to: at('F1', 0), v: {x: 24, y: 28, w: 116, h: 46}},
  {from: at('F5', 0) + 6, to: at('F5', 1), v: {x: 24, y: 82, w: 146, h: 78}},
  {from: at('G4', 0), to: linkClick - 2, v: {x: 26, y: 64, w: 112, h: 30}},
  {from: at('H4', 0) + 10, to: at('H4', 1), v: {x: 6, y: 6, w: 408, h: 46}},
];
const urlFocusSpans: Span<boolean>[] = [
  {from: at('C2', 2), to: at('C2', 3), v: true},
  {from: at('G4', 1), to: at('G4', 2), v: true},
];
const inBrowser = (view: Rect, x: number, y: number) => {
  const p = shotToWindow(BR_SPLIT.w, BR_SPLIT.h, view, x, y);
  return {x: BR_SPLIT.x + p.x, y: BR_SPLIT.y + p.y};
};

// ---------- the mouse pointer
const T0 = {x: TERM_R.x, y: TERM_R.y};
const homeTabs = homeTabClick - 30;
const evTabs = evTabClick - 30;
const treeAtE2 = tree(menu1.open);
const treeAtE3 = tree(menu2.open);
const treeAtH2 = tree(layoutClick);
const linkPt = inBrowser(VIEW_PAGE, 82, 79);
const backPt = inBrowser(VIEW_PAGE, 72, 167);
const headerEventsPt = inBrowser(VIEW_PAGE, 99, 28);
const urlEnd = {x: BR_SPLIT.x + 18 + 22 + textW('localhost:3000', 28) + 30, y: BR_SPLIT.y + 50 + 32};
const charW = SIZE.code * CH;
const bodyPt = {x: ED_FULL.x + 1 + 360 + 76 + '      <body className="min-h-full flex flex-col">'.length * charW, y: ED_FULL.y + 44 + 58 + 40 + (26 - 15) * 46 + 23};
const POINTER: PointerMove[] = [
  // the opening: the pointer drifts while the first terms are explained (never a still screen for long)
  {at: 6, x: 1640, y: 930, dur: 1},
  {at: at('A1', 0) + 12, x: 1180, y: 640, dur: 150},
  {at: at('A1', 1) + 6, x: T0.x + 640, y: T0.y + 260, dur: 120, click: true},
  {at: at('A2', 0) + 6, x: T0.x + 120, y: T0.y + 120, dur: 70},
  {at: mid('A2', 0, 0.45), x: T0.x + 520, y: T0.y + 124, dur: 110},
  {at: at('A2', 1) + 4, x: 1560, y: 760, dur: 140},
  {at: at('A2', 2), x: 1560, y: 760, dur: 1, hide: true},
  // Part 2: the address bar, then New Folder / New File in the tree
  {at: at('E1', 1) + 10, x: 1500, y: 640, dur: 1},
  {at: at('E1', 1) + 14, x: urlEnd.x, y: urlEnd.y + 10, dur: 70, click: true},
  {at: at('E1', 3), x: 1560, y: 720, dur: 60},
  {at: at('E2', 0) + 20, x: 1100, y: 640, dur: 40},
  {at: at('E2', 1) + 6, x: rowCenter(treeAtE2, 'app').x, y: rowCenter(treeAtE2, 'app').y, dur: menu1.open - at('E2', 1) - 8, click: true, right: true},
  {at: menu1.hi - 14, x: menuItemCenter(treeAtE2, 'app', 1).x, y: menuItemCenter(treeAtE2, 'app', 1).y, dur: 14},
  {at: menu1.click - 4, x: menuItemCenter(treeAtE2, 'app', 1).x, y: menuItemCenter(treeAtE2, 'app', 1).y, dur: 4, click: true},
  {at: folderEnter + 10, x: 300, y: 1000 - 70, dur: 40},
  {at: at('E3', 1), x: rowCenter(treeAtE3, 'app/events').x, y: rowCenter(treeAtE3, 'app/events').y, dur: menu2.open - at('E3', 1) - 2, click: true, right: true},
  {at: menu2.hi - 10, x: menuItemCenter(treeAtE3, 'app/events', 0).x, y: menuItemCenter(treeAtE3, 'app/events', 0).y, dur: 10},
  {at: menu2.click - 4, x: menuItemCenter(treeAtE3, 'app/events', 0).x, y: menuItemCenter(treeAtE3, 'app/events', 0).y, dur: 4, click: true},
  {at: fileEnter + 8, x: 1500, y: 800, dur: 40},
  {at: fileEnter + 50, x: 1500, y: 800, dur: 1, hide: true},
  // Part 4: tabs and links
  {at: homeTabs, x: 900, y: 500, dur: 1},
  {at: homeTabs + 2, x: tabCenter(homeTabClick, 'app/page.tsx').x, y: tabCenter(homeTabClick, 'app/page.tsx').y, dur: 28, click: true},
  {at: homeTabClick + 20, x: 1040, y: 700, dur: 40},
  {at: at('G4', 0) + 4, x: linkPt.x + 4, y: linkPt.y + 6, dur: linkClick - at('G4', 0) - 6, click: true},
  {at: linkClick + 10, x: 1700, y: 900, dur: 40},
  {at: evTabs, x: tabCenter(evTabClick, 'app/events/page.tsx').x, y: tabCenter(evTabClick, 'app/events/page.tsx').y, dur: 28, click: true},
  {at: evTabClick + 20, x: 1040, y: 760, dur: 40},
  {at: mid('G5', 2, 0.22), x: backPt.x + 4, y: backPt.y + 6, dur: backClick - mid('G5', 2, 0.22), click: true},
  {at: backClick + 40, x: 1700, y: 760, dur: 40},
  {at: backClick + 90, x: 1700, y: 760, dur: 1, hide: true},
  // Part 5: open layout.tsx, click after <body>, click Events in the header
  {at: at('H2', 0), x: 1100, y: 640, dur: 1},
  {at: at('H2', 0) + 2, x: rowCenter(treeAtH2, 'app/layout.tsx').x, y: rowCenter(treeAtH2, 'app/layout.tsx').y, dur: layoutClick - at('H2', 0) - 2, click: true},
  {at: layoutClick + 20, x: 1500, y: 880, dur: 40},
  {at: mid('H3', 1, 0.28), x: bodyPt.x + 4, y: bodyPt.y + 8, dur: bodyCaret - mid('H3', 1, 0.28), click: true},
  {at: bodyCaret + 14, x: 1700, y: 880, dur: 40},
  {at: mid('H4', 2, 0.05), x: headerEventsPt.x + 4, y: headerEventsPt.y + 6, dur: headerClick - mid('H4', 2, 0.05), click: true},
  {at: headerClick + 40, x: 1700, y: 800, dur: 50},
  {at: headerClick + 100, x: 1700, y: 800, dur: 1, hide: true},
];

// ---------- the one label
const LABELS: Span<string>[] = [
  {from: 8, to: at('A1', 1), v: 'Part 1 · Create and run the app'},
  {from: at('B1', 1), to: at('B1', 2), v: 'File → Open Folder… → event-desk'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Ctrl + `   (backtick)'},
  {from: at('D2', 0), to: at('D2', 1), v: '⌘ S   /   Ctrl + S'},
  {from: at('E1', 0), to: at('E1', 1), v: 'Part 2 · A second page'},
  {from: at('E6', 1), to: at('E6', 2), v: '⌘ R   /   Ctrl + R'},
  {from: at('F1', 0), to: at('F1', 1), v: 'Part 3 · Show a list'},
  {from: at('G1', 0), to: at('G1', 1), v: 'Part 4 · Link the pages'},
  {from: at('G1', 2), to: at('G2', 0), v: '⌘ A   /   Ctrl + A'},
  {from: at('H1', 0), to: at('H1', 1), v: 'Part 5 · A header on every page'},
];
const labelAt = (f: number) => {
  const s = LABELS.find((x) => f >= x.from && f < x.to);
  if (!s) return null;
  return {text: s.v, opacity: Math.min(fade(f, s.from, 8), 1 - fade(f, s.to - 8, 8))};
};

export const V01CA: React.FC = () => {
  const f = useCurrentFrame();
  const L = layoutAt(MODES, f);
  const lab = labelAt(f);

  const tabs = tabsAt(f);
  const act = current(ACTIVE, f, null as DocId | null);
  const view = act ? docView(act, f) : null;
  const items = f >= folderOpened ? tree(f) : null;
  const sb = L.sidebar;

  // the explorer's right-click menu
  let menuEl: React.ReactNode = null;
  if (items && f >= menu1.open && f < menu1.click) {
    const m = menuBox(items, 'app');
    menuEl = <TreeMenu x={m.x} y={m.y} items={MENU_ITEMS} hi={f >= menu1.hi ? 1 : undefined} opacity={fade(f, menu1.open, 4)} />;
  } else if (items && f >= menu2.open && f < menu2.click) {
    const m = menuBox(items, 'app/events');
    menuEl = <TreeMenu x={m.x} y={m.y} items={MENU_ITEMS} hi={f >= menu2.hi ? 0 : undefined} opacity={fade(f, menu2.open, 4)} />;
  }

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
            sidebar={sb}
            sidebarSlot={menuEl}
            tabs={tabs}
            activeTab={act ?? undefined}
            tabFocus={!!active(TAB_FOCUS, f)}
            text={view ? view.text : undefined}
            lang={act === 'package.json' ? 'json' : 'tsx'}
            scrollTop={act ? glide(SCROLL[act], f) : 0}
            focus={active(CODE_FOCUS, f)}
            cursor={view && act !== 'package.json' ? view.cursor : null}
            selection={view ? view.selection : null}
            typing={!!view?.typing}
            panel={L.panel}
            panelSteps={PANEL}
            panelFocus={active(PANEL_FOCUS, f)}
            breadcrumb={act ? CRUMB[act] : undefined}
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
            tabTitle={f >= pageLoad ? 'Create Next App' : 'New Tab'}
            url={urlAt(f)}
            typingUrl={urlTyping(f)}
            urlFocus={!!active(urlFocusSpans, f)}
            shot={bs.shot}
            prevShot={bs.prevShot}
            prevView={bs.prevView}
            swapAt={bs.swapAt}
            view={L.mode === 'split' || L.mode === 'editor' ? bs.view : undefined}
            focus={active(BROWSER_FOCUS, f) ?? null}
          />
        )}
      </Place>
      <Pointer moves={POINTER} f={f} />
      {lab ? <Label text={lab.text} opacity={lab.opacity} /> : null}
    </Desk>
  );
};
