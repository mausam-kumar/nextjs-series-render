/**
 * V02NC · episode 2, part 3 (route groups, errors, page state, redirects, proxy, under the hood), code-along, 60 scenes,
 * 6 chapters. Script: lessons/V02NC/script.json (source: script_src.py). Format: lessons/FORMAT-CODEALONG.md. Built like
 * ../V02NB/V02NB.tsx on the shared episode-2 engine (../V02N/engine.tsx) and screen pieces (../V02N/extras.tsx: DevTools
 * Network with an opt-in Method column, and the V02NC Elements and Console panels).
 *
 * Timing: ./timing.json (the shape build_lesson_audio.py writes). Until the voice exists it is the ESTIMATE from
 * lessons/V02NC/timing.provisional.json; every action is placed on a beat (at / mid / beatEnd), so the real timing moves
 * everything. Audio: add <Audio src={staticFile('lessons/V02NC/voice.wav')} /> once the voice exists.
 *
 * Facts: code = the end of V02NB + the real V02NC step files (files.gen.ts from lessons/V02NC/make_files.py; every doc's
 * edits are checked to end on its step file); terminal text = real 16.5.2 output (lessons/V02NC/captures/*.txt,
 * facts*.json); every browser image = a real 16.5.2 screenshot (lessons/V02NC/captures; A1 reuses V02NB's s17
 * captures); DevTools rows, the Elements tree and the console value = real CDP records (captures/facts-vis.json).
 * Decisions: lessons/V02NC/NOTES.md ("Visual build").
 *
 * Rework 2026-12-24 (voice C, V01N v3 standard; lessons/V02NC/REWORK-PLAN.md): the title card T0, 11 pause points (label
 * "⏸  Pause and think" from the pause beat until the answer scene), three diagrams and the review card (./Diagrams.tsx,
 * drawn through the engine's `overlay`), the E4B robots proof, and new scene ids (T0, F10B, A10D, B1B, C12D, E0, E3B, E4B,
 * R1, R2). Timing: timing.provisional.json (voice C estimate) until a real timing.json with the same scene ids exists.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mode, PointerMove, Rect, Span, Squiggle, TermStep, TitleCard, fade, layoutAt, makeClock} from '../../codealong';
import type {Timing} from '../../codealong';
import {StatusCodesCard, TryCatchCard} from './Cards';
import {
  BR_FULL,
  BR_SPLIT,
  CONFIRM_BTN,
  ConfirmDialog,
  Doc,
  ED_FULL,
  FsNode,
  LessonFrame,
  LessonSpec,
  MenuAct,
  NEW_MENU,
  S1280,
  S640,
  Shot,
  SIDE_X,
  SIDE_Y,
  TreeMenuSpec,
  UrlStep,
  VIEW_640,
  VIEW_640_FULL,
  appear,
  backBtn,
  buildScroll,
  click,
  emptyY,
  fastTyping,
  hide,
  inBrowser,
  inSplit,
  makeDoc,
  makeTabs,
  makeTree,
  menuAct,
  menuItemCenter,
  reloadBtn,
  rest,
  rowCenter,
  screenKey,
  urlEnd,
} from '../V02N/engine';
import {ConsoleLine, DevToolsConsole, DevToolsElements, DevToolsNetwork, ElLine, NetRow} from '../V02N/extras';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {ErrorWrapDiagram, RedirectRewriteDiagram, RequestOrderDiagram, ReviewCard} from './Diagrams';

// Rework 2026-12-24: the voice-C script has new scene ids. Until its real voice exists, the builder's voice-A timing.json
// (old scene list; backed up in lessons/V02NC/backup-voiceA/) does not fit, so the estimate from script_src.py is used. As
// soon as build_lesson_audio.py writes a timing.json with the same scene ids, it wins (same switch as V01N).
const real = realJson as unknown as Timing & {provisional?: boolean};
const prov = provJson as unknown as Timing & {provisional?: boolean};
const sameIds = (a: Timing, b: Timing) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: Timing = !real.provisional && sameIds(real, prov) ? real : prov;
export const V02NC_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V02NC_TIMING = timing;
export const V02NC_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);
const M = (sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number) => menuAct(mid, sc, b, o, h, c, n0, n1, e, chars);
/** A menu act with no name to type (Delete). */
const M0 = (sc: string, b: number, o: number, h: number, c: number): MenuAct => {
  const cl = mid(sc, b, c);
  return {open: mid(sc, b, o), hi: mid(sc, b, h), click: cl, name: {from: cl, to: cl}, enter: cl};
};
/** 1-based line and 0-based column of `needle` (nth match) in a doc's current text. */
const lc = (d: Doc, needle: string, nth = 0) => {
  const t = d.text();
  let i = -1;
  for (let k = 0; k <= nth; k++) i = t.indexOf(needle, i + 1);
  if (i < 0) throw new Error(`${d.name}: not found: ${needle}`);
  const head = t.slice(0, i).split('\n');
  return {line: head.length, col: head[head.length - 1].length};
};
const ln = (d: Doc, needle: string, nth = 0) => lc(d, needle, nth).line;
const word = (d: Doc, needle: string, nth = 0, part?: string): Squiggle => {
  const p = lc(d, needle, nth);
  const off = part ? needle.indexOf(part) : 0;
  return {line: p.line, from: p.col + off, to: p.col + off + (part ?? needle).length};
};

// =====================================================================================================================
// Paths (s17 and, after F2, inside app/(public))
// =====================================================================================================================
const PKG = 'package.json';
const CSS = 'app/globals.css';
const LAY = 'app/layout.tsx';
const DATA = 'lib/events.ts';
const CARD = 'components/event-card.tsx';
const SAVEB = 'components/save-button.tsx';
const HDR = 'components/site-header.tsx';
const CFG = 'next.config.ts';
const NOTES = 'components/notes-box.tsx';
const TABS = 'components/event-tabs.tsx';
const NAV = 'components/nav-link.tsx';
const CITY = 'components/city-filter.tsx';
const SBOX = 'components/search-box.tsx';
const TRAIL = 'components/help-trail.tsx';
const HLIB = 'lib/help.ts';
const PUB = 'app/(public)';
const ORG = 'app/(organizer)';
const moved = (p: string) => `${PUB}/${p.slice(4)}`;
const SL = 'app/events/[slug]';
const PB = 'app/help/[[...parts]]';
// files that move (old path → the same file under (public)); the tabs follow the move, as in VS Code
const MOVING: Record<string, string> = {
  HOME: 'app/page.tsx',
  ABOUT: 'app/about/page.tsx',
  EVP: 'app/events/page.tsx',
  PAST: 'app/events/past/page.tsx',
  SLUG: `${SL}/page.tsx`,
  LOAD: `${SL}/loading.tsx`,
  NF: `${SL}/not-found.tsx`,
  SCHED: `${SL}/schedule/page.tsx`,
  SPK: `${SL}/speakers/page.tsx`,
  SLAY: `${SL}/layout.tsx`,
  HPB: `${PB}/page.tsx`,
  HLOAD: `${PB}/loading.tsx`,
};
const NSL = moved(SL);
const SLUGN = moved(MOVING.SLUG);
const SLAYN = moved(MOVING.SLAY);
const PLAY = `${PUB}/layout.tsx`;
const OLAY = `${ORG}/layout.tsx`;
const DASH = `${ORG}/dashboard`;
const DASHP = `${DASH}/page.tsx`;
const COMP = `${DASH}/_components`;
const STAT = `${COMP}/stat-card.tsx`;
const OABOUT = `${ORG}/about`;
const OABOUTP = `${OABOUT}/page.tsx`;
const ERR = `${NSL}/error.tsx`;
const ANF = 'app/not-found.tsx';
const TPL = `${NSL}/template.tsx`;
const PROXY = 'proxy.ts';

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (the comment is the spoken reason)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'title'], // T0: the title card (owner rule 2026-12-23)
  [at('A1', 0), 'split'], // A1: exactly as part 2 ended (the card fades into it)
  [mid('F2', 0, 0.82), 'editor'], // "I'll switch to the full editor"
  [at('F5', 0), 'split'], // "In the split view, click around"
  [mid('F6', 0, 0.12), 'editor'], // "I'll switch to the full editor for the organizer side"
  [at('F9', 0), 'split'], // "Open slash dashboard" (the browser)
  [at('F10', 0), 'editor'], // a test folder (the tree is needed; RETAKE-QUEUE: no spoken reason)
  [at('F10B', 0), 'editor+term'], // "Build in the second terminal"
  [at('A2', 0), 'split'], // chapter 2: the event page beside the browser (RETAKE-QUEUE: panel closes unspoken)
  [mid('A4', 0, 0.22), 'editor'], // "I'll switch to the full editor"
  [at('A7', 0), 'split'], // "Back to the split view"
  [at('A10D', 0), 'diagram'], // "Let's picture it" (the error file wraps the page)
  [at('A11', 0), 'split'], // "Back to the code" (the browser: /nothing-here)
  [mid('A11', 0, 0.86), 'editor'], // "I'll switch to the full editor"
  [at('A13', 0), 'split'], // "In the browser, slash nothing dash here shows our page"
  [mid('B4', 0, 0.1), 'editor'], // "I'll switch to the full editor"
  [at('B5', 0), 'split'], // "In the split view"
  [mid('B6', 0, 0.1), 'editor'], // "I'll switch to the full editor"
  [at('C1', 1), 'split'], // "In the split view, open the events file"
  [mid('C5', 0, 0.1), 'editor'], // "I'll switch to the full editor"
  [at('C6', 2), 'editor+term'], // "The dev server notices the config changed, and restarts"
  [at('C7', 0), 'browser'], // "In the browser, with the network tab open"
  [at('C8', 0), 'editor'], // "Back in the config file"
  [at('C9', 0), 'split'], // "You can close the developer tools… In the events file" (code + result)
  [at('C12D', 0), 'diagram'], // "Let's picture it" (redirect vs rewrite)
  [at('C13', 0), 'split'], // "Back to the code"
  [mid('D2', 0, 0.12), 'editor'], // "I'll switch to the full editor"
  [at('D5', 0), 'split'], // "In the split view"
  [at('E1', 0), 'diagram'], // "Let's picture it" (the order a request is handled in)
  [at('E2', 0), 'editor+term'], // "Back to the code" (E1's last words) "… In the first terminal"
  [at('R1', 0), 'diagram'], // the review card ("I'll hide the terminal panel" ends E8)
  [at('Z1', 0), 'split'], // "Back in the split view"
];

// =====================================================================================================================
// Documents (staged edits, in time order per file). seq: a doc's next edit never starts before its last one ended.
// =====================================================================================================================
const MOVED_BASE: Record<string, string> = {
  HOME: F.HOME, ABOUT: F.ABOUT, EVP: F.EVENTS_PAGE, PAST: F.PAST, SLUG: F.SLUG_PAGE, LOAD: F.LOADING, NF: F.NOT_FOUND,
  SCHED: F.SCHEDULE, SPK: F.SPEAKERS, SLAY: F.SLUG_LAYOUT, HPB: F.HELP_PAGE, HLOAD: F.HELP_LOADING,
};
const DOCS: Record<string, Doc> = {};
const mk = (p: string, base: string) => (DOCS[p] = makeDoc(p, base));
for (const [k, p] of Object.entries(MOVING)) {
  mk(p, MOVED_BASE[k]);
  mk(moved(p), MOVED_BASE[k]);
}
const pkg = mk(PKG, F.PACKAGE_JSON);
void pkg;
mk(CSS, F.GLOBALS_CSS);
const lay = mk(LAY, F.LAYOUT);
const data = mk(DATA, F.DATA);
const card = mk(CARD, F.CARD);
void card;
mk(SAVEB, F.SAVE_BUTTON);
mk(HDR, F.HEADER);
const cfg = mk(CFG, F.NEXT_CONFIG);
const notes = mk(NOTES, F.NOTES);
mk(TABS, F.TABS);
mk(NAV, F.NAV_LINK);
mk(CITY, F.CITY_FILTER);
mk(SBOX, F.SEARCH_BOX);
mk(TRAIL, F.HELP_TRAIL);
mk(HLIB, F.HELP_LIB);
const publ = mk(PLAY, '');
const olay = mk(OLAY, '');
const dash = mk(DASHP, '');
const stat = mk(STAT, '');
const oabout = mk(OABOUTP, '');
const err = mk(ERR, '');
const anf = mk(ANF, '');
const tpl = mk(TPL, '');
const proxy = mk(PROXY, '');
const slug = DOCS[SLUGN];
const slayN = DOCS[SLAYN];

const lastEnd = new Map<Doc, number>();
const bump = (d: Doc) => lastEnd.set(d, d.list[d.list.length - 1].typeTo);
const after = (d: Doc, f: number) => Math.max(f, (lastEnd.get(d) ?? -1e9) + 2);
/** Type `ins` at `anchor` (after it, or before with {before: true}); 1e9 = the end of the file. */
const A = (d: Doc, anchor: string | number, ins: string, from: number, latest: number, opt: {before?: boolean; nth?: number; instant?: boolean} = {}) => {
  const s = d.add(typeof anchor === 'number' && anchor >= 1e9 ? d.text().length : anchor, ins, after(d, from), latest, opt);
  bump(d);
  return s;
};
const R = (d: Doc, target: string | [number, number], ins: string, selectFrom: number, typeFrom: number, latest: number) => {
  d.replace(target, ins, after(d, selectFrom), typeFrom, latest);
  bump(d);
};
const DEL = (d: Doc, target: string | [number, number], selectFrom: number, selectTo: number, deleteAt: number) => {
  const s0 = after(d, selectFrom);
  const pos = d.del(target, s0, Math.max(selectTo, s0 + 1), Math.max(deleteAt, s0 + 2));
  bump(d);
  return pos;
};
/** Save (⌘S): never before the last edit of this doc has finished. */
const SV = (d: Doc, f: number) => {
  const t = Math.max(f, (lastEnd.get(d) ?? -1e9) + 4);
  d.save(t);
  return t;
};

const CODE_FOCUS: Span<[number, number]>[] = [];
const WORD_FOCUS: Span<Squiggle>[] = [];
const CARETS: LessonSpec['carets'] = [];
const focusLines = (from: number, to: number, a: number, b = a) => CODE_FOCUS.push({from, to, v: [a, b]});
const focusWord = (from: number, to: number, v: Squiggle) => WORD_FOCUS.push({from, to, v});
const caret = (doc: string, from: number, to: number, line = 0, col = 0) => CARETS.push({doc, from, to, pos: {line, col}});

// ---------- Chapter 1: route groups
const FOLDER_MENU = ['New File…', 'New Folder…', '-', 'Cut', 'Copy', 'Paste', '-', 'Rename…', 'Delete'];
const FILE_MENU = ['Open to the Side', '-', 'Cut', 'Copy', 'Paste', '-', 'Copy Path', '-', 'Rename…', 'Delete'];
// F1: the root layout's SiteHeader line
const f1Lay = mid('F1', 1, 0.2);
focusLines(mid('F1', 1, 0.4), at('F2', 0), ln(lay, '        <SiteHeader />'));
// F2: (public), then drag page.tsx, about, events, help into it
const mPub = M('F2', 1, 0.08, 0.2, 0.28, 0.34, 0.74, 0.82, 8);
const DRAG = {
  'app/page.tsx': mid('F2', 2, 0.3),
  'app/about': mid('F2', 2, 0.48),
  'app/events': mid('F2', 2, 0.66),
  'app/help': mid('F2', 2, 0.84),
};
// F3/F4: (public)/layout.tsx
const mPlay = M('F3', 1, 0.03, 0.1, 0.15, 0.18, 0.32, 0.36, 10);
const playOpen = mPlay.enter + 2;
caret(PLAY, playOpen, mid('F3', 1, 0.4));
A(publ, 0, 'export default function PublicLayout({ children }: LayoutProps<"/">) {', mid('F3', 1, 0.4), beatEnd('F3', 1) - 4);
focusWord(mid('F3', 2, 0.1), at('F4', 0), word(publ, '"/"'));
A(publ, 1e9, '\n  return (\n    <>\n      <SiteHeader />\n      {children}\n    </>\n  );\n}\n', mid('F4', 0, 0.02), mid('F4', 0, 0.5));
A(publ, 0, 'import { SiteHeader } from "@/components/site-header";\n\n', mid('F4', 0, 0.52), mid('F4', 1, 0.06));
const publSave = SV(publ, mid('F4', 1, 0.09));
publ.check(F.PUBLIC_LAYOUT_S18, 's18 (public)/layout');
const f4Lay = mid('F4', 1, 0.14);
DEL(lay, '        <SiteHeader />\n', mid('F4', 1, 0.22), mid('F4', 1, 0.34), mid('F4', 1, 0.4));
DEL(lay, 'import { SiteHeader } from "@/components/site-header";\n', mid('F4', 1, 0.46), mid('F4', 1, 0.62), mid('F4', 1, 0.68));
const laySave = SV(lay, mid('F4', 1, 0.84));
lay.check(F.LAYOUT_S18, 's18 root layout');
focusLines(mid('F4', 2, 0.25), at('F5', 0), ln(lay, '    <html'), ln(lay, '    </html>'));
// F6: (organizer) and its layout
const mOrg = M('F6', 0, 0.22, 0.3, 0.36, 0.4, 0.58, 0.62, 11);
const mOlay = M('F6', 0, 0.68, 0.74, 0.79, 0.82, 0.93, 0.97, 10);
const olayOpen = mOlay.enter + 2;
caret(OLAY, olayOpen, mid('F6', 1, 0.03));
A(olay, 0, 'export default function OrganizerLayout({ children }: LayoutProps<"/">) {\n  return (\n    <>', mid('F6', 1, 0.03), beatEnd('F6', 1) - 4);
A(olay, 1e9, '\n      <header className="flex gap-4 bg-gray-900 p-4 text-white">\n        <span className="font-bold">Organizer</span>\n        <Link href="/events">Public site</Link>\n      </header>\n      {children}\n    </>\n  );\n}\n', mid('F6', 2, 0.03), mid('F6', 2, 0.78));
A(olay, 0, 'import Link from "next/link";\n\n', mid('F6', 2, 0.8), mid('F6', 2, 0.93));
const olaySave = SV(olay, mid('F6', 2, 0.96));
olay.check(F.ORG_LAYOUT_S18, 's18 (organizer)/layout');
// F7: dashboard/page.tsx
const mDash = M('F7', 0, 0.02, 0.07, 0.1, 0.12, 0.24, 0.27, 9);
const mDashP = M('F7', 0, 0.3, 0.35, 0.38, 0.4, 0.5, 0.53, 8);
const dashOpen = mDashP.enter + 2;
caret(DASHP, dashOpen, mid('F7', 0, 0.55));
A(dash, 0, 'import { events } from "@/lib/events";\n\nexport default function DashboardPage() {', mid('F7', 0, 0.55), mid('F7', 1, 0.08));
A(dash, 1e9, '\n  const seats = events.reduce((sum, event) => sum + event.seatsLeft, 0);', mid('F7', 1, 0.1), mid('F7', 1, 0.75));
A(dash, 1e9, '\n\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Dashboard</h1>\n      <div className="mt-4 grid grid-cols-2 gap-4">', mid('F7', 1, 0.77), mid('F7', 2, 0.34));
A(dash, 1e9, '\n        <StatCard label="Events" value={events.length} />\n        <StatCard label="Seats left" value={seats} />\n      </div>\n    </main>\n  );\n}\n', mid('F7', 2, 0.36), mid('F7', 2, 0.92));
// F8: _components/stat-card.tsx; the import in the page; save both
const mComp = M('F8', 0, 0.3, 0.38, 0.44, 0.48, 0.8, 0.86, 11);
const mStat = M('F8', 1, 0.8, 0.84, 0.88, 0.9, 0.98, 0.995, 13);
const statOpen = mStat.enter + 2;
caret(STAT, statOpen, at('F8', 2));
A(stat, 0, 'export function StatCard({ label, value }: { label: string; value: number }) {\n  return (\n    <div className="rounded-xl border p-4">', at('F8', 2), mid('F8', 2, 0.44));
A(stat, 1e9, '\n      <p className="text-sm">{label}</p>\n      <p className="text-2xl font-bold">{value}</p>\n    </div>\n  );\n}\n', mid('F8', 2, 0.445), mid('F8', 2, 0.77)); // voice C: ≤26 cps
const statSave = SV(stat, mid('F8', 2, 0.775));
stat.check(F.STAT_CARD_S18, 's18 stat-card');
const f8Dash = mid('F8', 2, 0.78);
A(dash, 'import { events } from "@/lib/events";\n', 'import { StatCard } from "./_components/stat-card";\n', mid('F8', 2, 0.785), mid('F8', 2, 0.965));
const dashSave = SV(dash, mid('F8', 2, 0.975));
dash.check(F.DASHBOARD_S18, 's18 dashboard page');
// F10: a test page in (organizer)/about, then deleted
const mOAbout = M('F10', 0, 0.1, 0.15, 0.19, 0.21, 0.28, 0.31, 5);
const mOAboutP = M('F10', 0, 0.34, 0.38, 0.41, 0.43, 0.5, 0.53, 8);
const oaboutOpen = mOAboutP.enter + 2;
caret(OABOUTP, oaboutOpen, mid('F10', 0, 0.56));
A(oabout, 0, F.ORG_ABOUT_TEST, mid('F10', 0, 0.56), mid('F10', 0, 0.95));
const oaboutSave = SV(oabout, mid('F10', 0, 0.97));
const mODel = M0('F10B', 1, 0.02, 0.1, 0.14);
const odelHi = mid('F10B', 1, 0.2);
const oaboutGone = mid('F10B', 1, 0.25);

// ---------- Chapter 2: errors
const a2Slug = mid('A2', 0, 0.55);
A(slug, '  return (\n', '  throw new Error("Ticket service is down");\n', mid('A2', 1, 0.4), beatEnd('A2', 1) - 6, {before: true});
const throwSave = SV(slug, mid('A2', 2, 0.72));
// A4–A6: error.tsx
const mErr = M('A4', 0, 0.56, 0.64, 0.7, 0.73, 0.9, 0.94, 9);
const errOpen = mErr.enter + 2;
caret(ERR, errOpen, mid('A4', 2, 0.5));
A(err, 0, '"use client";', mid('A4', 2, 0.5), beatEnd('A4', 2) - 6);
A(err, 1e9, '\n\nexport default function EventError({ retry }: { retry: () => void }) {', mid('A5', 0, 0.3), beatEnd('A5', 0) - 4);
focusWord(mid('A5', 1, 0.05), at('A5', 2), word(err, '() => void'));
A(err, 1e9, '\n  return (\n    <section className="rounded-xl border p-4">\n      <h2 className="font-semibold">Something went wrong</h2>\n      <p className="mt-2">We couldn&apos;t load this part of the event.</p>', mid('A5', 2, 0.03), mid('A5', 2, 0.85));
focusWord(mid('A6', 0, 0.04), at('A6', 1), word(err, '&apos;'));
A(err, 1e9, '\n      <button\n        type="button"\n        onClick={() => retry()}\n        className="mt-3 rounded-lg border px-3 py-1"\n      >\n        Try again\n      </button>\n    </section>\n  );\n}\n', mid('A6', 1, 0.02), mid('A6', 1, 0.9));
const errSave = SV(err, mid('A6', 1, 0.94));
err.check(F.ERROR_S19, 's19 error.tsx');
// A8: delete the test line, save; then the retry prop line in error.tsx
// pre-voice review M2: A8[0] now ends "The error box stays until the page loads again. That's expected." (delete + save earlier)
const a8Slug = mid('A8', 0, 0.48);
DEL(slug, '  throw new Error("Ticket service is down");\n', mid('A8', 0, 0.53), mid('A8', 0, 0.6), mid('A8', 0, 0.63));
const unthrowSave = SV(slug, mid('A8', 0, 0.7));
slug.check(F.SLUG_PAGE, 's18 event page (after the test line)');
const a8Err = mid('A8', 2, 0.05);
focusLines(mid('A8', 2, 0.15), at('A9', 0), ln(err, 'export default function EventError'));
// A10: the event layout's first line
const a10Slay = mid('A10', 0, 0.2);
focusLines(mid('A10', 0, 0.35), at('A10D', 0), 1);
// A11/A12: app/not-found.tsx
const foldEv1 = mid('A11', 1, 0.02);
const mAnf = M('A11', 1, 0.06, 0.12, 0.16, 0.19, 0.38, 0.42, 13);
const anfOpen = mAnf.enter + 2;
caret(ANF, anfOpen, mid('A11', 1, 0.45));
A(anf, 0, 'import Link from "next/link";\n\nexport default function NotFound() {', mid('A11', 1, 0.45), beatEnd('A11', 1) - 4);
A(anf, 1e9, '\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">This page doesn&apos;t exist</h1>\n      <p className="mt-4">The link may be old or mistyped. Try these:</p>', mid('A11', 2, 0.03), mid('A11', 2, 0.85));
A(anf, 1e9, '\n      <ul className="mt-4 flex gap-4">\n        <li>\n          <Link className="underline" href="/events">\n            All events\n          </Link>\n        </li>\n        <li>\n          <Link className="underline" href="/help">\n            Help center\n          </Link>\n        </li>\n      </ul>\n    </main>\n  );\n}\n', at('A12', 0), mid('A12', 1, 0.2)); // final voice: 200 chars need the whole beat plus its pause (≤26 cps)
const anfSave = SV(anf, mid('A12', 1, 0.23));
anf.check(F.APP_NOT_FOUND_S19, 's19 app/not-found');
// A13: not-found.tsx, then (public)/layout.tsx (tabs, outlined in turn: split hides the tree)
const a13Play = mid('A13', 1, 0.55);

// ---------- Chapter 3: page state
// B4: template.tsx (tried, then deleted in B6)
const unfoldEv2 = mid('B4', 1, 0.02);
const mTpl = M('B4', 1, 0.06, 0.12, 0.16, 0.19, 0.34, 0.38, 12);
const tplOpen = mTpl.enter + 2;
caret(TPL, tplOpen, mid('B4', 1, 0.4));
A(tpl, 0, 'export default function EventTemplate({\n  children,\n}: {\n  children: React.ReactNode;\n}) {', mid('B4', 1, 0.4), beatEnd('B4', 1) - 4);
A(tpl, 1e9, '\n  return (\n    <div>\n      <textarea\n        aria-label="Feedback on this tab"\n        placeholder="Feedback on this tab"\n        className="mb-4 block w-full rounded border p-2"\n      />\n      {children}\n    </div>\n  );\n}\n', mid('B4', 2, 0.02), mid('B4', 2, 0.93));
const tplSave = SV(tpl, mid('B4', 2, 0.96));
tpl.check(F.TEMPLATE_TEST, 'the B4 template (as captured)');
const mTplDel = M0('B6', 1, 0.15, 0.3, 0.38);
const tplHi = mid('B6', 1, 0.6);
const tplGone = mid('B6', 1, 0.7);
const b6Notes = mid('B6', 2, 0.3);
focusLines(mid('B6', 2, 0.45), at('B7', 1), ln(notes, 'useState'));
focusLines(mid('B7', 1, 0.05), at('B7', 2), ln(notes, '<textarea'));

// ---------- Chapter 4: redirects and rewrites
const c1Data = mid('C1', 1, 0.12);
R(data, 'slug: "accessibility-workshop"', 'slug: "web-accessibility"', mid('C1', 1, 0.5), mid('C1', 1, 0.6), mid('C1', 1, 0.84));
const dataSave1 = SV(data, mid('C1', 1, 0.92));
// C4: movedSlugs at the end of events.ts
const dataLines = () => data.text().split('\n').length;
caret(DATA, mid('C4', 0, 0.4), at('C4', 1), dataLines() - 1, 0);
A(data, 1e9, '\nexport const movedSlugs: Record<string, string> = {', mid('C4', 1, 0.3), beatEnd('C4', 1) - 4);
A(data, 1e9, '\n  "accessibility-workshop": "web-accessibility",\n};\n', mid('C4', 2, 0.2), mid('C4', 2, 0.8));
const dataSave2 = SV(data, mid('C4', 2, 0.88));
// C5–C6: redirects() in next.config.ts
const c5Cfg = mid('C5', 0, 0.3);
A(cfg, 'import type { NextConfig } from "next";\n', 'import { movedSlugs } from "./lib/events";\n', mid('C5', 0, 0.5), beatEnd('C5', 0) - 4);
A(cfg, 'partialPrefetching: true,', '\n  async redirects() {', mid('C5', 1, 0.3), mid('C5', 1, 0.6));
A(cfg, '  async redirects() {', '\n    return Object.entries(movedSlugs)', mid('C5', 2, 0.2), beatEnd('C5', 2) - 4);
A(cfg, 'Object.entries(movedSlugs)', '.map(', mid('C5b', 0, 0.06), mid('C5b', 0, 0.16));
A(cfg, 'Object.entries(movedSlugs).map(', '([oldSlug, newSlug]) => ', mid('C5b', 0, 0.3), mid('C5b', 0, 0.62));
A(cfg, '.map(([oldSlug, newSlug]) => ', '({', mid('C5b', 0, 0.86), mid('C5b', 0, 0.95));
A(cfg, '.map(([oldSlug, newSlug]) => ({', '\n      source: `/events/${oldSlug}`,\n      destination: `/events/${newSlug}`,', mid('C6', 0, 0.2), beatEnd('C6', 0) - 4);
A(cfg, 'destination: `/events/${newSlug}`,', '\n      permanent: true,\n    }));\n  },', mid('C6', 1, 0.1), mid('C6', 1, 0.7));
const cfgSave1 = SV(cfg, mid('C6', 1, 0.86));
// C8: highlights
focusLines(mid('C8', 0, 0.3), at('C8', 1), ln(cfg, 'permanent: true,'));
focusLines(mid('C8', 1, 0.05), at('C8', 2), ln(cfg, 'source: `/events/'), ln(cfg, 'destination: `/events/'));
// C9: cancelled?: boolean, cancelled: true
const c9Data = mid('C9', 0, 0.5);
A(data, '  speakers: string[];', '\n  cancelled?: boolean;', mid('C9', 0, 0.7), beatEnd('C9', 0) - 4);
focusLines(mid('C9', 1, 0.05), at('C9', 2), ln(data, 'cancelled?: boolean;'));
A(data, '    speakers: ["Kabir Singh", "Nisha Patel"],', '\n    cancelled: true,', mid('C9', 2, 0.35), mid('C9', 2, 0.7));
const dataSave3 = SV(data, mid('C9', 2, 0.82));
data.check(F.DATA_S21, 's21 lib/events');
// C10: redirect for a cancelled event
const c10Slug = mid('C10', 0, 0.06);
A(slug, '  if (!event) notFound();', '\n  if (event.cancelled) redirect("/events");', mid('C10', 0, 0.14), mid('C10', 0, 0.5));
A(slug, 'import { notFound', ', redirect', mid('C10', 0, 0.62), mid('C10', 0, 0.78));
const slugSave = SV(slug, mid('C10', 0, 0.88));
focusLines(at('C10', 2), mid('C10', 2, 0.3), ln(slug, 'if (event.cancelled) redirect("/events");')); // fix round v3-r1 (S2): "redirect works by throwing a special signal"
slug.check(F.SLUG_PAGE_S21, 's21 event page');
// C11: rewrites
const c11Cfg = mid('C11', 1, 0.5);
A(cfg, 'permanent: true,\n    }));\n  },', '\n  async rewrites() {\n    return [\n      {\n        source: "/meetup",\n        destination: "/events/react-meetup",\n      },\n    ];\n  },', mid('C11', 2, 0.04), mid('C11', 2, 0.86));
const cfgSave2 = SV(cfg, mid('C11', 2, 0.93));
cfg.check(F.NEXT_CONFIG_S21, 's21 next.config');

// ---------- Chapter 5: proxy.ts
const foldApp = mid('D2', 0, 0.36);
const mProxy = M('D2', 0, 0.48, 0.55, 0.6, 0.63, 0.8, 0.84, 8);
const proxyOpen = mProxy.enter + 2;
caret(PROXY, proxyOpen, mid('D2', 1, 0.05));
A(proxy, 0, 'import { NextResponse, type NextRequest } from "next/server";\n', mid('D2', 1, 0.05), beatEnd('D2', 1) - 4);
A(proxy, 1e9, '\nexport function proxy(request: NextRequest) {', mid('D2', 2, 0.05), beatEnd('D2', 2) - 4);
A(proxy, 1e9, '\n  if (!request.cookies.has("session")) {', mid('D3', 1, 0.3), beatEnd('D3', 1) - 4);
A(proxy, 1e9, '\n    const target = new URL("/events", request.url);', mid('D3', 2, 0.3), beatEnd('D3', 2) - 4);
A(proxy, 1e9, '\n    target.searchParams.set("signin", "required");\n    return NextResponse.redirect(target);\n  }', mid('D3', 3, 0.04), beatEnd('D3', 3) - 4);
A(proxy, 1e9, '\n  return NextResponse.next();\n}\n', mid('D4', 0, 0.1), beatEnd('D4', 0) - 4);
A(proxy, 1e9, '\nexport const config = {\n  matcher: "/dashboard/:path*",\n};\n', mid('D4', 1, 0.04), mid('D4', 1, 0.78));
const proxySave = SV(proxy, mid('D4', 1, 0.88));
proxy.check(F.PROXY_S22, 's22 proxy.ts');
focusLines(mid('D4', 2, 0.1), at('D5', 0), ln(proxy, 'matcher:'));
const d6Proxy = mid('D6', 0, 0.5);
focusLines(mid('D6', 1, 0.05), at('D6', 2), ln(proxy, 'matcher:'));
focusLines(mid('D7', 0, 0.05), at('D7', 1), ln(proxy, 'return NextResponse.next();'));
focusLines(mid('D7', 1, 0.05), at('D7', 2), ln(proxy, 'matcher:'));

// =====================================================================================================================
// File tree: the end of part 2; F2 moves page.tsx, about, events and help into (public)
// =====================================================================================================================
const S17_NODES: FsNode[] = [
  ...['.next', 'app', 'app/about', 'app/events', 'app/events/past', SL, `${SL}/schedule`, `${SL}/speakers`, 'app/help', PB, 'components', 'lib', 'node_modules', 'public'].map((p) => ({path: p, dir: true})),
  ...[...Object.values(MOVING), 'app/favicon.ico', CSS, LAY, CARD, SAVEB, HDR, NOTES, TABS, NAV, CITY, SBOX, TRAIL, DATA, HLIB].map((p) => ({path: p})),
  ...['.gitignore', 'AGENTS.md', 'eslint.config.mjs', 'next-env.d.ts', 'next.config.ts', 'package-lock.json', 'package.json', 'README.md', 'tsconfig.json'].map((p) => ({path: p})),
];
const moveOf = (p: string) => Object.entries(DRAG).find(([k]) => p === k || p.startsWith(k + '/'));
const NODES: FsNode[] = [];
for (const n of S17_NODES) {
  const m = moveOf(n.path);
  if (!m) NODES.push(n);
  else NODES.push({...n, gone: m[1]}, {path: moved(n.path), dir: n.dir, from: m[1]});
}
NODES.push(
  {path: PUB, dir: true, naming: mPub},
  {path: PLAY, naming: mPlay},
  {path: ORG, dir: true, naming: mOrg},
  {path: OLAY, naming: mOlay},
  {path: DASH, dir: true, naming: mDash},
  {path: DASHP, naming: mDashP},
  {path: COMP, dir: true, naming: mComp},
  {path: STAT, naming: mStat},
  {path: OABOUT, dir: true, naming: mOAbout, gone: oaboutGone},
  {path: OABOUTP, naming: mOAboutP, gone: oaboutGone},
  {path: ERR, naming: mErr},
  {path: ANF, naming: mAnf},
  {path: TPL, naming: mTpl, gone: tplGone},
  {path: PROXY, naming: mProxy},
);
const unfoldEv1 = mid('A4', 0, 0.42);
const foldOrg = mid('A4', 0, 0.3);
const FOLDS: Record<string, [number, boolean][]> = {
  [`${PUB}/about`]: [[DRAG['app/about'] + 1, false]],
  [`${PUB}/events`]: [[DRAG['app/events'] + 1, false], [unfoldEv1, true], [foldEv1, false], [unfoldEv2, true]],
  [`${PUB}/help`]: [[DRAG['app/help'] + 1, false]],
  [`${PUB}/events/past`]: [[DRAG['app/events'] + 1, false]],
  [`${NSL}/schedule`]: [[DRAG['app/events'] + 1, false]],
  [`${NSL}/speakers`]: [[DRAG['app/events'] + 1, false]],
  [ORG]: [[foldOrg, false]],
  app: [[foldApp, false]],
  lib: [[mPub.open - 2, false]],
};
const TREE = makeTree(NODES, ['app', 'app/events', 'lib', NSL], FOLDS);
const MENUS: TreeMenuSpec[] = [
  {m: mPub, path: 'app', item: 1, items: NEW_MENU},
  {m: mPlay, path: PUB, item: 0, items: NEW_MENU},
  {m: mOrg, path: 'app', item: 1, items: NEW_MENU},
  {m: mOlay, path: ORG, item: 0, items: NEW_MENU},
  {m: mDash, path: ORG, item: 1, items: NEW_MENU},
  {m: mDashP, path: DASH, item: 0, items: NEW_MENU},
  {m: mComp, path: DASH, item: 1, items: NEW_MENU},
  {m: mStat, path: COMP, item: 0, items: NEW_MENU},
  {m: mOAbout, path: ORG, item: 1, items: NEW_MENU},
  {m: mOAboutP, path: OABOUT, item: 0, items: NEW_MENU},
  {m: mODel, path: OABOUT, item: 8, items: FOLDER_MENU},
  {m: mErr, path: NSL, item: 0, items: NEW_MENU},
  {m: mAnf, path: 'app', item: 0, items: NEW_MENU},
  {m: mTpl, path: NSL, item: 0, items: NEW_MENU},
  {m: mTplDel, path: TPL, item: 9, items: FILE_MENU},
  {m: mProxy, path: null, item: 0, items: NEW_MENU},
];
const TREE_FOCUS: Span<string>[] = [{from: mid('F8', 1, 0.05), to: mid('F8', 1, 0.78), v: COMP}];

// =====================================================================================================================
// Tabs (the tab list part 2 ended with; the tabs of moved files follow the move in place)
// =====================================================================================================================
const OPENED: [string, number][] = [];
const CLOSED: [string, number][] = [];
const S17_TABS = [PKG, 'HOME', 'EVP', LAY, DATA, CARD, CSS, SAVEB, 'ABOUT', 'PAST', HDR, 'SLUG', CFG, 'LOAD', 'NF', 'SCHED', 'SPK', NOTES, 'SLAY', TABS, NAV, CITY, SBOX, 'HPB', HLIB, 'HLOAD', TRAIL];
for (const t of S17_TABS) {
  const p = MOVING[t];
  if (!p) OPENED.push([t, -1]);
  else {
    const m = moveOf(p)!;
    OPENED.push([p, -1], [moved(p), m[1]]);
    CLOSED.push([p, m[1]]);
  }
}
OPENED.push([PLAY, playOpen], [OLAY, olayOpen], [DASHP, dashOpen], [STAT, statOpen], [OABOUTP, oaboutOpen], [ERR, errOpen], [ANF, anfOpen], [TPL, tplOpen], [PROXY, proxyOpen]);
CLOSED.push([OABOUTP, oaboutGone], [TPL, tplGone]);
const e4Slug = mid('E4', 1, 0.1);
const e6Cfg = mid('E6', 1, 0.1);
const e7Card = mid('E7', 0, 0.12);
const ACTIVE: [number, string | null][] = [
  [0, HDR], [f1Lay, LAY], [playOpen, PLAY], [f4Lay, LAY], [olayOpen, OLAY], [dashOpen, DASHP], [statOpen, STAT], [f8Dash, DASHP],
  [mid('F9', 2, 0.1), LAY], [oaboutOpen, OABOUTP], [oaboutGone, LAY], [a2Slug, SLUGN], [errOpen, ERR], [a8Slug, SLUGN], [a8Err, ERR], [a10Slay, SLAYN],
  [anfOpen, ANF], [a13Play, PLAY], [tplOpen, TPL], [tplGone, SLUGN], [b6Notes, NOTES], [c1Data, DATA], [c5Cfg, CFG], [c9Data, DATA], [c10Slug, SLUGN],
  [c11Cfg, CFG], [proxyOpen, PROXY], [d6Proxy, PROXY], [e4Slug, SLUGN], [e6Cfg, CFG], [e7Card, CARD],
];
export const V02NC_FAST_TYPING = fastTyping(DOCS);
const TABS_M = makeTabs(DOCS, OPENED, CLOSED, ACTIVE, MODES);
const TAB_FOCUS: Span<boolean>[] = [
  {from: mid('F9', 2, 0.2), to: beatEnd('F9', 2) - 4, v: true}, // app/layout.tsx: the one root layout
  {from: mid('A13', 1, 0.1), to: a13Play, v: true}, // not-found.tsx sits next to the root layout
  {from: a13Play + 10, to: at('A13', 2), v: true}, // (public)/layout.tsx holds the header
];

/** Typing or a save that runs past the end of the scene it started in (G7 r1 of V02NA: nothing may spill). */
const sceneOf = (f: number) => {
  let id = timing.scenes[0].id;
  for (const s of timing.scenes) if (s.from <= f) id = s.id;
  return id;
};
export const V02NC_SPILL: string[] = [];
for (const d of Object.values(DOCS)) {
  for (const s of d.list) if (sceneOf(s.selectFrom ?? s.typeFrom) !== sceneOf(s.typeTo)) V02NC_SPILL.push(`${d.name} edit @${s.typeFrom} "${s.ins.slice(0, 24).replace(/\n/g, '⏎')}" ${sceneOf(s.typeFrom)}→${sceneOf(s.typeTo)}`);
  for (const sv of d.saves) {
    const prev = d.list.filter((s) => s.typeTo <= sv).pop();
    if (prev && sceneOf(prev.selectFrom ?? prev.typeFrom) !== sceneOf(sv) && sceneOf(sv) !== sceneOf(prev.typeTo)) V02NC_SPILL.push(`${d.name} save @${sv} in ${sceneOf(sv)}, edit in ${sceneOf(prev.typeFrom)}`);
  }
}
void [publSave, laySave, olaySave, dashSave, statSave, oaboutSave, throwSave, errSave, unthrowSave, anfSave, tplSave, dataSave1, dataSave2, dataSave3, slugSave, cfgSave1, cfgSave2, proxySave, slayN];

// =====================================================================================================================
// The editor's terminal panel: 1 = the dev server (stopped for production in E2, back in E8), 2 = builds and curl
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
function typeSpanOf(from: number, chars: number, latest: number) {
  return {from, to: Math.min(from + Math.ceil((chars / 14) * 30), Math.max(from + chars, latest))};
}
// Fix round v3-r1 (publish-review-v3 M1, N2): only the real dev banner (T_DEV up to its first blank line). The rest of
// T_DEV is part 1's old request/error log; it sat above the C6 restart lines and came back after E8's `npm run dev`.
const DEV_BANNER = lines(F.T_DEV).slice(0, lines(F.T_DEV).indexOf(''));
const DEV_HEAD = ['', '> event-desk@0.1.0 dev', '> next dev', ''];
const DEV_OUT = [...DEV_HEAD, ...DEV_BANNER];
const c6Restart = cfgSave1 + 20;
const c11Restart = cfgSave2 + 20;
const e2Stop = mid('E2', 0, 0.5);
const e2Build = typeSpanOf(mid('E2', 0, 0.62), 13, mid('E2', 0, 0.84));
const e2Enter = mid('E2', 0, 0.88);
const e3Start = typeSpanOf(mid('E3', 0, 0.05), 13, mid('E3', 0, 0.22));
const e3Enter = mid('E3', 0, 0.26);
const e8Stop = mid('E8', 0, 0.45);
const e8Dev = typeSpanOf(mid('E8', 0, 0.6), 11, mid('E8', 0, 0.84));
const e8Enter = mid('E8', 0, 0.88);
const PANEL_DEV: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: -3, typeFrom: -3, typeTo: -2, enter: -2},
  {kind: 'out', lines: DEV_OUT, from: -1},
  {kind: 'out', lines: ['', ...lines(F.T_C6)], from: c6Restart},
  {kind: 'out', lines: ['', ...lines(F.T_C6)], from: c11Restart},
  {kind: 'out', lines: ['^C'], from: e2Stop},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: e2Stop + 3, typeFrom: e2Build.from, typeTo: e2Build.to, enter: e2Enter},
  {kind: 'out', lines: ['', ...lines(F.T_E2)], from: e2Enter + 6, to: e2Enter + 60},
  {kind: 'cmd', prompt: P1, text: 'npm run start', show: e2Enter + 64, typeFrom: e3Start.from, typeTo: e3Start.to, enter: e3Enter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 start', '> next start', '', ...lines(F.T_START)], from: e3Enter + 8},
  {kind: 'out', lines: ['^C'], from: e8Stop},
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: e8Stop + 3, typeFrom: e8Dev.from, typeTo: e8Dev.to, enter: e8Enter},
  {kind: 'out', lines: DEV_HEAD, from: e8Enter + 6},
  {kind: 'out', lines: DEV_BANNER, from: e8Enter + 18, to: e8Enter + 30},
];
const f10Build = typeSpanOf(mid('F10B', 0, 0.12), 13, mid('F10B', 0, 0.3));
const f10Enter = mid('F10B', 0, 0.33);
const f10Up = mid('F10B', 1, 0.4);
const f10Enter2 = mid('F10B', 1, 0.48);
const CURL1 = 'curl -I localhost:3000/events/nope';
const CURL2 = 'curl -I localhost:3000/events/accessibility-workshop';
const e3Curl = typeSpanOf(mid('E3', 1, 0.62), CURL1.length, mid('E3', 1, 0.9));
const e3CurlEnter = mid('E3B', 0, 0.06); // rework: "Press enter" answers E3's pause point
const e4Up = mid('E4', 2, 0.25);
const e4Enter = mid('E4', 2, 0.32);
// E4B (rework proof): the real robots tag of the not-found page (captures/facts-prod.json E4, the exact command run)
const CURL_ROBOTS = `curl -s localhost:3000/events/nope | grep -o '<meta name="robots"[^>]*>'`;
const e4bCurl = typeSpanOf(mid('E4B', 0, 0.3), CURL_ROBOTS.length, mid('E4B', 0, 0.66));
const e4bEnter = mid('E4B', 0, 0.69);
const e5Curl = typeSpanOf(mid('E5', 2, 0.1), CURL2.length, mid('E5', 2, 0.52));
const e5Enter = mid('E5', 2, 0.55);
const PANEL_BUILD: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: -5, typeFrom: -5, typeTo: -4, enter: -4},
  {kind: 'out', lines: ['', ...lines(F.T_D14)], from: -3},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: -2, typeFrom: f10Build.from, typeTo: f10Build.to, enter: f10Enter},
  {kind: 'out', lines: ['', ...lines(F.T_F10_FAIL)], from: f10Enter + 6, to: f10Enter + 30},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: f10Enter + 34, typeFrom: f10Up, typeTo: f10Up, enter: f10Enter2},
  {kind: 'out', lines: ['', ...lines(F.T_F10_PASS)], from: f10Enter2 + 6, to: f10Enter2 + 40},
  {kind: 'cmd', prompt: P1, text: CURL1, show: f10Enter2 + 44, typeFrom: e3Curl.from, typeTo: e3Curl.to, enter: e3CurlEnter},
  {kind: 'out', lines: lines(F.T_E3_1), from: e3CurlEnter + 4},
  {kind: 'cmd', prompt: P1, text: CURL1, show: e3CurlEnter + 6, typeFrom: e4Up, typeTo: e4Up, enter: e4Enter},
  {kind: 'out', lines: lines(F.T_E3_2), from: e4Enter + 4},
  {kind: 'cmd', prompt: P1, text: CURL_ROBOTS, show: e4Enter + 6, typeFrom: e4bCurl.from, typeTo: e4bCurl.to, enter: e4bEnter},
  {kind: 'out', lines: lines(F.T_E4_ROBOTS), from: e4bEnter + 4},
  {kind: 'cmd', prompt: P1, text: CURL2, show: e4bEnter + 6, typeFrom: e5Curl.from, typeTo: e5Curl.to, enter: e5Enter},
  {kind: 'out', lines: lines(F.T_E5), from: e5Enter + 4},
  {kind: 'cmd', prompt: P1, text: '', show: e5Enter + 6, typeFrom: 1e9, typeTo: 1e9, enter: 1e9},
];
const f10Zsh = mid('F10B', 0, 0.05);
const e2Node = mid('E2', 0, 0.3);
const e3Zsh = mid('E3', 1, 0.45);
const e8Node = mid('E8', 0, 0.3);
const PANEL_ACTIVE: [number, number][] = [[0, 0], [f10Zsh, 1], [at('A2', 0), 0], [e3Zsh, 1], [e8Node, 0]];
const PANEL_COLS = 86;
const PANEL_VIS = 14;
const PANEL_TOP_ROW = 3;
/** Rows under the line containing `needle` in a block of output (wrapped at the panel's width), plus what follows. */
const rowsOf = (ls: string[]) => ls.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / PANEL_COLS)), 0);
const scrollTo = (after: string[], needleRowsBelow: number) => Math.max(0, needleRowsBelow + rowsOf(after) - (PANEL_VIS - 1 - PANEL_TOP_ROW));
const below = (text: string, needle: string, exact = false) => {
  const ls = ['', ...lines(text)];
  const i = ls.findIndex((l) => (exact ? l.trim() === needle.trim() : l.includes(needle)));
  return rowsOf(ls.slice(i + 1)) + 1;
};
const PANEL_FOCUS: Span<string>[] = [
  {from: f10Enter + 34, to: at('F10B', 1), v: 'You cannot have two parallel pages'},
  {from: f10Enter2 + 44, to: at('A2', 0), v: '=├ ○ /dashboard'},
  {from: at('C6', 2) + 30, to: beatEnd('C6', 2) - 4, v: 'Found a change in next.config.ts'},
  {from: mid('E2', 1, 0.1), to: mid('E2', 2, 0.45), v: '=├ ◐ /events'}, // "For the events page, that's the city filter"
  {from: mid('E2', 2, 0.47), to: at('E3', 0), v: '=│ ├ ◐ /events/[slug]'}, // "The event page has a half circle too"
  {from: e3CurlEnter + 8, to: mid('E4', 0, 0.98), v: 'HTTP/1.1 200 OK'},
  {from: e4Enter + 8, to: at('E4', 3), v: 'HTTP/1.1 404 Not Found'},
  {from: e4bEnter + 8, to: at('E5', 1), v: '<meta name="robots" content="noindex"/>'},
  {from: e5Enter + 8, to: mid('E5', 2, 0.8), v: 'HTTP/1.1 308 Permanent Redirect'},
  {from: mid('E5', 2, 0.8), to: at('E6', 1), v: 'location: /events/web-accessibility'},
  {from: e8Enter + 34, to: mid('E8', 1, 0.55), v: '- Local:'}, // fix round v3-r1: the fresh dev banner is back on localhost:3000
];
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  [f10Enter + 32, scrollTo([], below(F.T_F10_FAIL, 'You cannot have two parallel pages'))],
  [f10Up - 4, 0],
  [f10Enter2 + 42, scrollTo([], below(F.T_F10_PASS, '├ ○ /dashboard', true))],
  [at('A2', 0) + 20, 0],
  [e2Enter + 62, scrollTo([], below(F.T_E2, '├ ◐ /events', true))],
  [mid('E2', 2, 0.45), scrollTo([], below(F.T_E2, '├ ◐ /events/[slug]'))],
  [at('E3', 0), 0],
  [e3CurlEnter + 2, scrollTo([], below(F.T_E3_1, 'HTTP/1.1 200 OK'))],
  [e4Enter + 2, scrollTo([], below(F.T_E3_2, 'HTTP/1.1 404 Not Found'))],
  [e4bEnter + 2, 0], // the robots line is the newest row (kept in view by the panel)
  [e5Enter + 2, 0],
  [at('E8', 0), 0],
];

// =====================================================================================================================
// Browser: real captures, the address bar, one focus box
// =====================================================================================================================
const V = (n: string) => `lessons/V02NC/${n}.png`;
const VB = (n: string) => `lessons/V02NB/${n}.png`; // part 2's s17 captures (A1 starts where part 2 ended)
const U = 'localhost:3000';
const VIEW_1280: Rect = {x: 0, y: 0, w: 1280, h: 800};
const F640 = VIEW_640_FULL; // the whole 640×800 capture, where the dev badge matters
const HP = {home: {x: 37, y: 28}, events: {x: 100, y: 28}, about: {x: 162, y: 28}, help: {x: 217, y: 28}};
const PUBLIC_SITE = {x: 142, y: 28};
const TAB_PT = {overview: {x: 67, y: 157}, schedule: {x: 152, y: 157}};
const MEETUP = {x: 120, y: 270};
const MEETUP_SAVE = {x: 80, y: 358};
const TS_NIGHT = {x: 113, y: 437};
const sp = (view: Rect, p: {x: number; y: number}) => inSplit(view, p.x, p.y);
const fb = (p: {x: number; y: number}) => inBrowser(BR_FULL, VIEW_1280, p.x, p.y);
void fb;

const URLS: UrlStep[] = [{at: 0, text: U + '/help/tickets/refunds'}];
const URL_TYPING: Span<boolean>[] = [];
let curUrl = U + '/help/tickets/refunds';
const setUrl = (f: number, text: string) => {
  URLS.push({at: f, text});
  curUrl = text;
};
/** Delete back to `keep`, then type `add`; Enter at `enter`. */
const editUrl = (delFrom: number, keep: string, typeFrom: number, add: string, enter: number) => {
  if (keep !== curUrl) URLS.push({at: delFrom, to: delFrom + Math.max(6, Math.round((curUrl.length - keep.length) * 1.2)), text: keep, from: curUrl});
  if (add) {
    const t = typeSpanOf(typeFrom, add.length, enter - 4);
    URLS.push({at: t.from, to: t.to, text: keep + add, from: keep});
  }
  URL_TYPING.push({from: delFrom - 6, to: enter, v: true});
  curUrl = keep + add;
  return enter;
};
// A1: Events, Help (part 2's s17 pages)
const a1Events = mid('A1', 0, 0.4); // pre-voice review S5: A1 is one sentence now
setUrl(a1Events + 4, U + '/events');
const a1Help = mid('A1', 0, 0.75);
setUrl(a1Help + 4, U + '/help');
// F5: Home, Events, React Meetup, Help (s18)
const f5Home = mid('F5', 0, 0.2);
setUrl(f5Home + 4, U);
const f5Events = mid('F5', 0, 0.38);
setUrl(f5Events + 4, U + '/events');
const f5Meetup = mid('F5', 0, 0.56);
setUrl(f5Meetup + 4, U + '/events/react-meetup');
const f5Help = mid('F5', 0, 0.76);
setUrl(f5Help + 4, U + '/help');
// F9: /dashboard, Public site
const f9Enter = editUrl(mid('F9', 0, 0.04), U, mid('F9', 0, 0.08), '/dashboard', mid('F9', 0, 0.3));
const f9Public = mid('F9', 0, 0.8);
setUrl(f9Public + 4, U + '/events');
// A3: React Meetup (the dev overlay), Escape
const a3Meetup = mid('A3', 0, 0.12);
setUrl(a3Meetup + 4, U + '/events/react-meetup');
const a3Esc = mid('A3', 0, 0.8);
// A7: reload; the note; Try again
const a7Reload = mid('A7', 0, 0.32);
const a7Note = {from: mid('A7', 2, 0.25), to: mid('A7', 2, 0.6)};
const a7Retry = mid('A7', 2, 0.85);
// A9: Events, ?city=Mumbai
const a9Events = mid('A9', 0, 0.45);
setUrl(a9Events + 4, U + '/events');
const a9Enter = editUrl(mid('A9', 1, 0.3), U + '/events', mid('A9', 1, 0.33), '?city=Mumbai', mid('A9', 1, 0.62));
// A11: /nothing-here
const a11Enter = editUrl(mid('A11', 0, 0.12), U, mid('A11', 0, 0.16), '/nothing-here', mid('A11', 0, 0.4));
// B1: All events, Save, React Meetup, Back
const b1All = mid('B1', 1, 0.12);
setUrl(b1All + 4, U + '/events');
const b1Save = mid('B1', 1, 0.36);
const b1Meetup = mid('B1', 1, 0.6);
setUrl(b1Meetup + 4, U + '/events/react-meetup');
const b1Back = mid('B1B', 0, 0.12); // rework: the Back click answers B1's pause point
setUrl(b1Back + 4, U + '/events');
// B2: forward to React Meetup (RETAKE-QUEUE), DevTools on Elements
const b2Fwd = mid('B2', 1, 0.08);
setUrl(b2Fwd + 4, U + '/events/react-meetup');
const devElOpen = mid('B2', 1, 0.3);
const devElClose = mid('B3', 1, 0.5);
// B5: the note and the feedback, Schedule, Overview
const b5Note = {from: mid('B5', 0, 0.3), to: mid('B5', 0, 0.48)};
const b5Fb = {from: mid('B5', 0, 0.52), to: mid('B5', 0, 0.74)};
const b5Sched = mid('B5', 0, 0.9);
setUrl(b5Sched + 4, U + '/events/react-meetup/schedule');
const b5Ov = mid('B5', 2, 0.18);
setUrl(b5Ov + 4, U + '/events/react-meetup');
// C1/C2: the old address; DevTools on Network, reload
const c1Enter = editUrl(mid('C1', 2, 0.25), U + '/events/', mid('C1', 2, 0.3), 'accessibility-workshop', mid('C1', 2, 0.68));
const devNetOpen = mid('C2', 1, 0.3);
const c2Reload = mid('C2', 1, 0.75);
const devNetClose = mid('C9', 0, 0.12);
// C7: the old address again (full browser)
const c7Enter = editUrl(mid('C7', 0, 0.3), U + '/events/', mid('C7', 0, 0.34), 'accessibility-workshop', mid('C7', 0, 0.86));
setUrl(c7Enter + 6, U + '/events/web-accessibility');
// C10: Events, TypeScript Night
const c10Events = mid('C10', 1, 0.15);
setUrl(c10Events + 4, U + '/events');
const c10TS = mid('C10', 1, 0.55);
// C12/C13: /meetup; ?returnTo typed, changed, deleted (not entered)
const c12Enter = editUrl(mid('C12', 0, 0.14), U, mid('C12', 0, 0.18), '/meetup', mid('C12', 0, 0.42));
const C13A = U + '/signin?returnTo=/dashboard';
const C13B = U + '/signin?returnTo=https://evil.example';
URLS.push({at: mid('C13', 0, 0.5), to: mid('C13', 0, 0.56), text: U, from: U + '/meetup'});
URLS.push({at: mid('C13', 0, 0.58), to: mid('C13', 0, 0.95), text: C13A, from: U});
URLS.push({at: mid('C13', 1, 0.5), to: mid('C13', 1, 0.6), text: U + '/signin?returnTo=', from: C13A});
URLS.push({at: mid('C13', 1, 0.62), to: mid('C13', 1, 0.8), text: C13B, from: U + '/signin?returnTo='});
URLS.push({at: mid('C13', 2, 0.5), to: mid('C13', 2, 0.7), text: U + '/meetup', from: C13B}); // Escape: the bar shows the page's address again
URL_TYPING.push({from: mid('C13', 0, 0.5), to: mid('C13', 2, 0.72), v: true});
curUrl = U + '/meetup';
// D1: /dashboard
const d1Enter = editUrl(mid('D1', 0, 0.62), U, mid('D1', 0, 0.66), '/dashboard', mid('D1', 0, 0.86));
// D5: /dashboard → /events?signin=required; the console; /dashboard again
const d5Enter = editUrl(mid('D5', 0, 0.12), U, mid('D5', 0, 0.16), '/dashboard', mid('D5', 0, 0.36));
setUrl(d5Enter + 6, U + '/events?signin=required');
const devConOpen = mid('D5', 1, 0.3);
const CONSOLE_IN = 'document.cookie = "session=test"';
const d5Type = {from: mid('D5', 1, 0.5), to: mid('D5', 1, 0.92)};
const d5Run = mid('D5', 1, 0.95);
const d5Enter2 = editUrl(mid('D5', 2, 0.06), U, mid('D5', 2, 0.1), '/dashboard', mid('D5', 2, 0.3));
const devConClose = mid('D5', 2, 0.7);
// Z1: dashboard (Public site), Save, React Meetup, Back
const z1Public = mid('Z1', 0, 0.35);
setUrl(z1Public + 4, U + '/events');
const z1Save = mid('Z1', 1, 0.15);
const z1Meetup = mid('Z1', 1, 0.45);
setUrl(z1Meetup + 4, U + '/events/react-meetup');
const z1Back = mid('Z1', 1, 0.8);
setUrl(z1Back + 4, U + '/events');
URLS.sort((a, b) => a.at - b.at);

const SHOTS: Shot[] = [
  [0, VB('z1-topic'), VIEW_640, S640],
  [a1Events + 6, VB('z1-events'), VIEW_640, S640],
  [a1Help + 6, VB('z1-help'), VIEW_640, S640],
  [f5Home + 6, V('f5-home'), VIEW_640, S640],
  [f5Events + 6, V('f5-events'), VIEW_640, S640],
  [f5Meetup + 6, V('f5-meetup'), VIEW_640, S640],
  [f5Help + 6, V('f5-help'), VIEW_640, S640],
  [f9Enter + 8, V('f9-dashboard'), VIEW_640, S640],
  [f9Public + 6, V('f9-public-site'), VIEW_640, S640],
  [a3Meetup + 10, V('a3-overlay'), F640, S640],
  [a3Esc + 2, V('a3-behind'), F640, S640],
  [a7Reload + 2, null, F640, S640],
  [a7Reload + 10, V('a7-overlay'), F640, S640], // no dialog: only the red badge (16.5.2, the boundary caught it)
  [a7Retry + 10, V('a7-after-retry'), F640, S640], // the note typed, Try again: the box again, the note kept
  [a9Events + 6, V('b1-events'), VIEW_640, S640],
  [a9Enter + 8, V('a9-mumbai'), VIEW_640, S640],
  [a11Enter + 8, V('a11-default-404'), VIEW_640, S640],
  [at('A13', 0) + 6, V('a13-app-404'), VIEW_640, S640],
  [b1All + 6, V('b1-events'), VIEW_640, S640],
  [b1Save + 4, V('b1-saved'), VIEW_640, S640],
  [b1Meetup + 6, V('b2-event-page2'), VIEW_640, S640],
  [b1Back + 6, V('b1-saved-after-back'), VIEW_640, S640],
  [b2Fwd + 6, V('b2-event-page2'), VIEW_640, S640],
  [tplSave + 15, V('b5-open'), VIEW_640, S640], // the template saved: the feedback box appears (HMR)
  [b5Fb.to + 2, V('b5-overview-feedback'), VIEW_640, S640],
  [b5Sched + 6, V('b5-schedule'), VIEW_640, S640], // the 720-px crop leaves out the dev Insight badge
  [b5Ov + 6, V('b5-overview-again'), VIEW_640, S640],
  [tplGone + 15, V('f5-meetup'), VIEW_640, S640], // the template deleted: the event page as before (s18 = s19 page)
  [c1Enter + 8, V('c1-old-slug'), VIEW_640, S640],
  [c2Reload + 2, null, VIEW_640, S640],
  [c2Reload + 10, V('c1-old-slug'), VIEW_640, S640],
  [c7Enter + 10, V('c7-redirected2'), VIEW_1280, S1280],
  [at('C9', 0), V('c7-redirected2'), VIEW_640, S1280], // split: the left part of the same capture
  [c10Events + 6, V('c10-cancelled'), VIEW_640, S640],
  [c10TS + 8, V('c10-cancelled'), VIEW_640, S640], // TypeScript Night redirects to the list (the same page)
  [c12Enter + 8, V('c12-meetup'), VIEW_640, S640],
  [d1Enter + 8, V('f9-dashboard'), VIEW_640, S640],
  [d5Enter + 8, V('d5-no-cookie'), VIEW_640, S640],
  [d5Enter2 + 8, V('d5-with-cookie'), VIEW_640, S640],
  [z1Public + 6, V('z1-events'), VIEW_640, S640],
  [z1Save + 4, V('z1-saved'), VIEW_640, S640],
  [z1Meetup + 6, V('z1-meetup'), VIEW_640, S640],
  [z1Back + 6, V('z1-back'), VIEW_640, S640],
];
const ERR_BOX = {x: 28, y: 192, w: 584, h: 148};
const NOTES_A7 = {x: 28, y: 360, w: 584, h: 240};
const BROWSER_FOCUS: Span<Rect>[] = [
  {from: at('C11', 0) + 6, to: at('C11', 1), v: {x: 32, y: 409, w: 280, h: 152}}, // fix round v3-r1 (S2): the cancelled TypeScript Night is still listed (c10-cancelled.png, 2x px 64–624 × 818–1122)
  {from: mid('A3', 1, 0.15), to: at('A3', 2), v: {x: 8, y: 8, w: 624, h: 704}}, // the whole page is the error
  {from: mid('A7', 1, 0.1), to: at('A7', 2), v: ERR_BOX},
  {from: a7Retry + 14, to: mid('A7', 3, 0.5), v: ERR_BOX},
  {from: mid('A7', 3, 0.5), to: at('A8', 0), v: NOTES_A7},
  {from: mid('A8', 0, 0.76), to: at('A8', 1), v: ERR_BOX}, // "The error box stays until the page loads again"
  {from: a9Enter + 12, to: at('A9', 2), v: {x: 16, y: 234, w: 200, h: 34}}, // No events in Mumbai.
  {from: b1Back + 14, to: at('B2', 0), v: {x: 46, y: 340, w: 72, h: 36}}, // Saved
  {from: mid('B3', 2, 0.1), to: at('B4', 0), v: {x: 28, y: 328, w: 584, h: 240}}, // the notes box (event page)
  {from: mid('B5', 1, 0.05), to: mid('B5', 1, 0.5), v: {x: 28, y: 192, w: 584, h: 80}}, // the empty feedback box
  {from: mid('B5', 1, 0.5), to: at('B5', 2), v: {x: 28, y: 364, w: 584, h: 236}}, // the notes box (schedule)
  {from: b5Ov + 12, to: at('B6', 0), v: {x: 28, y: 192, w: 584, h: 80}}, // great venue, back
  {from: mid('C12', 2, 0.15), to: at('C12', 3), v: {x: 8, y: 10, w: 236, h: 36}}, // the header: no link is bold
];
const URL_FOCUS: Span<boolean>[] = [
  {from: mid('C10', 1, 0.75), to: at('C10', 2), v: true},
  {from: c12Enter + 10, to: at('C12', 1), v: true},
  {from: mid('C13', 1, 0.82), to: at('C13', 2), v: true},
  {from: d5Enter + 10, to: at('D5', 1), v: true},
];
const tabTitle = (f: number) => {
  const s = SHOTS.filter((x) => x[0] <= f).pop();
  if (s && s[1] && /a11-default-404/.test(s[1])) return '404: This page could not be found.';
  if (s && s[1] && /a3-/.test(s[1])) return 'localhost:3000';
  return 'Event Desk';
};

// =====================================================================================================================
// DevTools drawn over the page: Elements (B2–B3), Network (C2–C8), Console (D5). Rows, tree and value are real records.
// =====================================================================================================================
const NET = F.NET as unknown as Record<'C2' | 'C7', NetRow[]>;
type TreeRec = {d: number; tag?: string; attrs?: string; hidden?: boolean; kids?: number; text?: string; comment?: string; skipped?: boolean};
const TREE_REC = F.B2_TREE as TreeRec[];
/** The Elements panel lines: <body>, its children folded, the hidden events page opened one level. */
const EL_LINES: ElLine[] = (() => {
  const attrParts = (a: string) => {
    const out: ElLine['parts'] = [];
    for (const m of a.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) {
      out.push({t: ' ' + m[1], c: 'attr'});
      if (m[2] !== undefined && m[2] !== '') out.push({t: '="', c: 'txt'}, {t: m[2], c: 'val'}, {t: '"', c: 'txt'});
    }
    return out;
  };
  const shorten = (a: string) => a.replace(/(value|placeholder|aria-label)="[^"]*"\s?/g, '').replace(/\s+$/, '');
  const ls: ElLine[] = [{depth: 0, arrow: '▼', parts: [{t: '<body', c: 'tag'}, ...attrParts('class="min-h-full flex flex-col"'), {t: '>', c: 'tag'}]}];
  let inHidden = false;
  for (const r of TREE_REC) {
    if (r.skipped) break; // the scripts at the end are left out (one "…" line)
    if (r.d === 0) inHidden = !!r.hidden;
    if (r.d > 1 || (r.d === 1 && !inHidden)) continue;
    if (r.comment !== undefined) {
      ls.push({depth: r.d + 1, parts: [{t: `<!--${r.comment}-->`, c: 'com'}]});
      continue;
    }
    const open = r.hidden;
    const folded = (r.kids ?? 0) > 0 && !open;
    const leaf = (r.kids ?? 0) === 0 && r.text;
    ls.push({
      depth: r.d + 1,
      arrow: open ? '▼' : folded ? '▶' : '',
      parts: [{t: `<${r.tag}`, c: 'tag'}, ...attrParts(shorten(r.attrs ?? '')), {t: '>', c: 'tag'}, ...(folded ? [{t: '…', c: 'txt' as const}, {t: `</${r.tag}>`, c: 'tag' as const}] : leaf ? [{t: r.text!, c: 'txt' as const}, {t: `</${r.tag}>`, c: 'tag' as const}] : [])],
    });
    if (open) inHidden = true;
  }
  return ls;
})();
const HIDDEN_I = EL_LINES.findIndex((l) => l.parts.some((p) => p.t === 'display: none !important;'));
const HIDDEN_END = (() => {
  let i = HIDDEN_I + 1;
  while (i < EL_LINES.length && EL_LINES[i].depth > EL_LINES[HIDDEN_I].depth) i++;
  return i - 1;
})();
const EL_FROM = Math.max(0, HIDDEN_I - 3);
const EL_VIEW = EL_LINES.slice(EL_FROM, HIDDEN_END + 2);
const EL_FOCUS: [number, number] = [HIDDEN_I - EL_FROM, HIDDEN_END - EL_FROM];
const CONSOLE_PRE: ConsoleLine[] = [
  {kind: 'info', text: 'Download the React DevTools for a better development experience: https://react.dev/link/react-devtools'},
  {kind: 'log', text: '[HMR] connected'},
];
const D5_OUT = `'${(F.D5_CONSOLE as {result: {value: string}}).result.value}'`;

const devGeom = (f: number, h: number, tall = 0) => {
  const full = layoutAt(MODES, f).mode === 'browser';
  const ph = h - 114;
  return {k: tall ? 1.15 : 1, top: full ? 372 : tall ? ph - tall : ph - 266, bottom: ph};
};
const elShown = (f: number) => f >= devElOpen && f < devElClose;
const netShown = (f: number) => f >= devNetOpen && f < devNetClose;
const conShown = (f: number) => f >= devConOpen && f < devConClose;
const netState = (f: number): {rows: NetRow[]; from: number; head?: string; cell?: {row: number; col: string}; focus?: [number, number]} => {
  if (f < c2Reload) return {rows: [], from: 0};
  if (f < c7Enter) {
    const head = f >= at('C2', 2) + 10 && f < at('C3', 1) ? 'Status' : undefined;
    const cell = f >= mid('C3', 2, 0.55) && f < at('C4', 0) ? {row: 0, col: 'Method'} : undefined;
    return {rows: NET.C2, from: c2Reload + 6, head, cell};
  }
  return {rows: NET.C7, from: c7Enter + 4, focus: f >= mid('C7', 1, 0.3) && f < at('C7', 2) ? [0, 0] : undefined};
};
const ELEMENT_FOCUS = (f: number) => (f >= mid('B2', 1, 0.6) && f < at('B2', 3)) || (f >= mid('B3', 0, 0.05) && f < at('B3', 1));
const browserOverlay = (f: number, w: number, h: number) => {
  if (elShown(f)) {
    const g = devGeom(f, h, 30 + 54 + EL_VIEW.length * 39);
    return <DevToolsElements w={w} top={g.top} bottom={g.bottom} lines={EL_VIEW} focus={ELEMENT_FOCUS(f) ? EL_FOCUS : null} k={g.k} opacity={Math.min(1, (f - devElOpen) / 6)} />;
  }
  if (netShown(f)) {
    const g = devGeom(f, h);
    const s = netState(f);
    return <DevToolsNetwork w={w} top={g.top} bottom={g.bottom} f={f} rows={s.rows} rowsFrom={s.from} focus={s.focus ?? null} k={g.k} method headFocus={s.head ?? null} cellFocus={s.cell ?? null} opacity={Math.min(1, (f - devNetOpen) / 6)} />;
  }
  if (conShown(f)) {
    const g = devGeom(f, h, 470);
    const typed = CONSOLE_IN.slice(0, Math.round(CONSOLE_IN.length * Math.max(0, Math.min(1, (f - d5Type.from) / (d5Type.to - d5Type.from)))));
    const ls: ConsoleLine[] = f >= d5Run ? [...CONSOLE_PRE, {kind: 'in', text: CONSOLE_IN}, {kind: 'out', text: D5_OUT}] : CONSOLE_PRE;
    return <DevToolsConsole w={w} top={g.top} bottom={g.bottom} lines={ls} typing={f >= d5Run ? '' : typed} k={g.k} opacity={Math.min(1, (f - devConOpen) / 6)} />;
  }
  return null;
};

// =====================================================================================================================
// The one label
// =====================================================================================================================
const LABELS: Span<string>[] = [
  {from: at('F1', 0), to: at('F1', 1), v: 'Chapter 1 · Groups of pages'},
  {from: mid('F10B', 1, 0.36), to: mid('F10B', 1, 0.6), v: '↑   then   Enter'},
  {from: at('A2', 0), to: at('A2', 1), v: 'Chapter 2 · When something breaks'},
  {from: mid('A3', 0, 0.66), to: mid('A3', 0, 0.98), v: 'Esc'},
  {from: at('B1', 0), to: at('B1', 1), v: 'Chapter 3 · What a page keeps'},
  {from: mid('B2', 1, 0.2), to: mid('B2', 1, 0.6), v: '⌥ ⌘ I   /   F12'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Chapter 4 · Moved and short addresses'},
  {from: mid('C2', 1, 0.6), to: mid('C2', 1, 0.95), v: '⌘ R   /   Ctrl + R'},
  {from: at('D1', 0), to: at('D1', 1), v: 'Chapter 5 · A guard at the door'},
  {from: mid('D5', 1, 0.15), to: mid('D5', 1, 0.45), v: '⌥ ⌘ J   /   Ctrl + Shift + J'},
  {from: at('E0', 0), to: beatEnd('E0', 0) - 4, v: 'Chapter 6 · Under the hood'},
  {from: mid('E2', 0, 0.4), to: mid('E2', 0, 0.6), v: 'Ctrl + C'},
  {from: mid('E4', 2, 0.18), to: mid('E4', 2, 0.45), v: '↑   then   Enter'},
  {from: mid('E8', 0, 0.36), to: mid('E8', 0, 0.56), v: 'Ctrl + C'},
];

// Pause points (owner rule 2026-12-23): the label appears at the START of the "Pause the video" beat, which comes only
// after the question beat has ended (sents from the timing), and stays until the answer scene starts. It wins over every
// other label. The list is script.json's "pauses" (scene, pause beat, answer scene); tools/v02nc_check.mjs compares them.
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'F4', beat: 4, next: 'F5'},
  {id: 'F10', beat: 2, next: 'F10B'},
  {id: 'A2', beat: 4, next: 'A3'},
  {id: 'A6', beat: 4, next: 'A7'},
  {id: 'A12', beat: 3, next: 'A13'},
  {id: 'B1', beat: 3, next: 'B1B'},
  {id: 'B4', beat: 4, next: 'B5'},
  {id: 'C6', beat: 4, next: 'C7'},
  {id: 'C11', beat: 4, next: 'C12'},
  {id: 'D4', beat: 4, next: 'D5'},
  {id: 'E3', beat: 3, next: 'E3B'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
const ALL_LABELS: Span<string>[] = [...PAUSE_SPANS, ...LABELS]; // the engine shows the first span that holds f

// =====================================================================================================================
// The title card, the three diagrams and the review card (./Diagrams.tsx): static parts from the first frame, each other
// part on the beat that names it; drawn over the windows through the engine's overlay (no shared engine change)
// =====================================================================================================================
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)]; // each point on its "First, / Second, / And third," beat
const TITLE_OUT = at('A1', 0) - 12;
const D_A10 = {show: at('A10D', 0), err: mid('A10D', 1, 0.05), fail: mid('A10D', 1, 0.55), up: mid('A10D', 2, 0.05), global: mid('A10D', 2, 0.45), hide: at('A11', 0) - 6};
const D_C12 = {show: at('C12D', 0), r1: mid('C12D', 1, 0.25), r2: mid('C12D', 1, 0.5), r3: mid('C12D', 1, 0.78), w1: mid('C12D', 2, 0.2), w2: mid('C12D', 2, 0.45), hide: at('C13', 0) - 6};
const D_E1 = {show: at('E1', 0), boxes: [at('E1', 1), at('E1', 2), mid('E1', 2, 0.5), at('E1', 3)], focus: mid('E1', 3, 0.3), hide: at('E2', 0) - 6};
const D_R = {show: at('R1', 0), q: [at('R1', 1), at('R2', 0), at('R2', 2)], a: [at('R1', 2), at('R2', 1), at('R2', 3)], hide: at('Z1', 0) - 6}; // each answer on its own beat (review S6)
const R_QS = ['A page throws. Where does the error file go, so the header and tabs stay?', 'An event gets a new slug. How do old links keep working?', 'Is proxy enough to protect the dashboard?'];
const R_AS = ["Next to the page, in its folder: it wraps the page, not the layout.", 'A permanent redirect in next.config.ts (308).', 'No. Check who is allowed in where the data is read.'];
// fix round v3-r1 (review S1, S2): the status-code card (C2 b2 → C3) and the try/catch don't-card (C10 b2), ./Cards.tsx
const K_STATUS = {show: at('C2', 2), sub: mid('C2', 2, 0.3), rows: [at('C3', 0), mid('C3', 0, 0.17), mid('C3', 0, 0.4), mid('C3', 0, 0.68)] as [number, number, number, number], older: at('C3', 1), method: at('C3', 2), hide: at('C4', 0)};
const K_TRY = {show: mid('C10', 2, 0.3), note: mid('C10', 2, 0.64), hide: at('C11', 0)};
const inSpan = (f: number, d: {show: number; hide: number}) => f >= d.show && f < d.hide + 15;
const stepOf = (f: number, xs: number[]) => xs.filter((x) => f >= x).length;

// =====================================================================================================================
// The spec
// =====================================================================================================================
const TITLE_CARD = {episode: 'Next.js series · Episode 2 · Part 3', title: 'Errors, Redirects and Proxy', points: ['Route groups with their own layout', "Errors that don't break the page", 'Redirects, rewrites and proxy']};
const SPEC: LessonSpec = {
  total: V02NC_TOTAL,
  project: 'event-desk',
  modes: MODES,
  docs: DOCS,
  tabs: TABS_M,
  carets: CARETS,
  tree: TREE,
  treeFocus: TREE_FOCUS,
  menus: MENUS,
  codeFocus: CODE_FOCUS,
  wordFocus: WORD_FOCUS,
  tabFocus: TAB_FOCUS,
  panels: [
    {name: 'node', steps: PANEL_DEV},
    {name: 'zsh', steps: PANEL_BUILD},
  ],
  panelActive: PANEL_ACTIVE,
  panelFocus: PANEL_FOCUS,
  panelScroll: PANEL_SCROLL,
  panelGlyphs: true, // fix round v3-r1 (publish-review-v3 S3): the build legend's half circle drawn as an SVG
  shots: SHOTS,
  browserFocus: BROWSER_FOCUS,
  urls: URLS,
  urlTyping: URL_TYPING,
  urlFocus: URL_FOCUS,
  urlFit: true,
  extraScroll: {
    [SLUGN]: [[e4Slug, ln(slug, 'if (!event) notFound();') - 2], [mid('E5', 1, 0.05), ln(slug, 'redirect("/events")') - 2]],
    [CFG]: [[e6Cfg, ln(cfg, 'permanent: true,') - 2]],
    [CARD]: [[e7Card, ln(card, '<Link') - 2]],
  },
  tabTitle,
  pointer: [],
  labels: ALL_LABELS,
  browserOverlay,
  overlay: (f) => (
    <>
      {f >= mODel.click && f < oaboutGone ? <ConfirmDialog text="Are you sure you want to delete 'about' and its contents?" button="Move to Trash" hi={f >= odelHi} opacity={Math.min(1, (f - mODel.click) / 5)} /> : null}
      {f >= mTplDel.click && f < tplGone ? <ConfirmDialog text="Are you sure you want to delete 'template.tsx'?" sub="You can restore this file from the Trash." button="Move to Trash" hi={f >= tplHi} opacity={Math.min(1, (f - mTplDel.click) / 5)} /> : null}
      {f >= K_STATUS.show && f < K_STATUS.hide ? <StatusCodesCard f={f} t={K_STATUS} /> : null}
      {f >= K_TRY.show && f < K_TRY.hide ? <TryCatchCard f={f} t={K_TRY} /> : null}
      {inSpan(f, D_A10) ? <ErrorWrapDiagram f={f} t={D_A10} /> : null}
      {inSpan(f, D_C12) ? <RedirectRewriteDiagram f={f} t={D_C12} /> : null}
      {inSpan(f, D_E1) ? <RequestOrderDiagram f={f} t={D_E1} /> : null}
      {inSpan(f, D_R) ? <ReviewCard f={f} t={D_R} qs={R_QS} as={R_AS} /> : null}
      {f < TITLE_OUT + 12 ? <TitleCard episode={TITLE_CARD.episode} title={TITLE_CARD.title} points={TITLE_CARD.points} at={TITLE_AT} out={TITLE_OUT} /> : null}
    </>
  ),
  screenExtra: (f) => {
    const n = netShown(f) ? netState(f) : null;
    return [
      elShown(f) ? `el:${ELEMENT_FOCUS(f) ? 1 : 0}` : '',
      n ? `net:${Math.min(n.rows.length, Math.floor((f - n.from) / 2) + 1)}:${n.head ?? ''}:${JSON.stringify(n.cell ?? null)}:${JSON.stringify(n.focus ?? null)}` : '',
      conShown(f) ? `con:${f >= d5Run ? 'run' : Math.round((f - d5Type.from) / 3)}` : '',
      (f >= mODel.click && f < oaboutGone) || (f >= mTplDel.click && f < tplGone) ? 'dialog' : '',
      f < TITLE_OUT + 12 ? 'title' + stepOf(f, TITLE_AT) : '',
      f >= K_STATUS.show && f < K_STATUS.hide ? 'codes' + stepOf(f, [K_STATUS.sub, ...K_STATUS.rows, K_STATUS.older, K_STATUS.method]) : '',
      f >= K_TRY.show && f < K_TRY.hide ? 'try' + stepOf(f, [K_TRY.note]) : '',
      inSpan(f, D_A10) ? 'a10d' + stepOf(f, [D_A10.err, D_A10.fail, D_A10.up, D_A10.global]) : '',
      inSpan(f, D_C12) ? 'c12d' + stepOf(f, [D_C12.r1, D_C12.r2, D_C12.r3, D_C12.w1, D_C12.w2]) : '',
      inSpan(f, D_E1) ? 'e1' + stepOf(f, [...D_E1.boxes, D_E1.focus]) : '',
      inSpan(f, D_R) ? 'rev' + stepOf(f, [...D_R.q, ...D_R.a]) : '',
    ].join('/');
  },
};
const SCROLL = buildScroll(SPEC);

// =====================================================================================================================
// The mouse pointer
// =====================================================================================================================
const treeClick = (f: number, path: string) => rowCenter(TREE(f), path);
const chevron = (f: number, path: string) => {
  const p = treeClick(f, path);
  return {x: p.x - 60, y: p.y};
};
const menuMoves = (spec: TreeMenuSpec): PointerMove[] => {
  const items = TREE(spec.m.open);
  const target = spec.path ? rowCenter(items, spec.path) : {x: SIDE_X + 150, y: SIDE_Y + emptyY(items) - 20};
  const mi = menuItemCenter(items, spec);
  return [
    {at: spec.m.open - 26, x: target.x, y: target.y, dur: 24, click: true, right: true},
    {at: spec.m.hi - 12, x: mi.x, y: mi.y, dur: 12},
    {at: spec.m.click - 4, x: mi.x, y: mi.y, dur: 4, click: true},
  ];
};
const menusFor = (...ms: MenuAct[]) => MENUS.filter((x) => ms.includes(x.m)).flatMap(menuMoves);
const tabClick = (f: number, d: string) => click(f, TABS_M.tabCenter(f, d));
const urlClick = (f: number, txt: string, rect: Rect = BR_SPLIT) => {
  const p = urlEnd(txt, rect);
  return click(f, {x: Math.min(p.x, rect.x + rect.w - 60), y: p.y}, 26); // a long address is shrunk to fit (urlFit)
};
const fwdBtn = (rect: Rect = BR_SPLIT) => ({x: rect.x + 18 + 18 + 44, y: rect.y + 50 + 30});
/** The terminal panel's tabs ("1: node", "2: zsh"), right-aligned before the "+" (full editor, panel open). */
const panelTab = (i: number) => ({x: ED_FULL.x + ED_FULL.w - 26 - 34 - 28 - (i === 1 ? 48 : 97 + 28 + 54), y: ED_FULL.y + ED_FULL.h - 680 + 22});
/** Drag a tree row onto (public): press on the row, move, drop when the move happens. */
const dragMoves = (path: string, t: number): PointerMove[] => {
  const src = treeClick(t - 24, path);
  const dst = treeClick(t - 1, PUB);
  return [
    {at: t - 30, x: src.x, y: src.y, dur: 10, click: true},
    {at: t - 18, x: dst.x + 10, y: dst.y, dur: 16},
  ];
};
const nfLinkAll = {x: 65, y: 135};
const deleteMoves = (dlgHiF: number, goneF: number): PointerMove[] => [
  {at: dlgHiF - 14, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 14},
  {at: goneF - 4, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 4, click: true},
  rest(goneF + 10, 900, 700),
];

const POINTER: PointerMove[] = [
  // A1: Events, Help
  {at: at('A1', 0) + 2, x: 1700, y: 940, dur: 1}, // nothing before: the title card has no pointer
  rest(at('A1', 0) + 20, 1560, 760, 120),
  ...click(a1Events, sp(VIEW_640, HP.events), 40),
  ...click(a1Help, sp(VIEW_640, HP.help), 34),
  rest(a1Help + 12, 1700, 880),
  // F1: the layout tab
  ...tabClick(f1Lay, LAY),
  rest(f1Lay + 14, 1040, 880),
  hide(mid('F2', 0, 0.8)),
  // F2: (public), the drags
  appear(at('F2', 1), 1100, 600),
  ...menusFor(mPub),
  rest(mPub.enter + 8, 1100, 700),
  ...dragMoves('app/page.tsx', DRAG['app/page.tsx']),
  ...dragMoves('app/about', DRAG['app/about']),
  ...dragMoves('app/events', DRAG['app/events']),
  ...dragMoves('app/help', DRAG['app/help']),
  rest(DRAG['app/help'] + 8, 1300, 760),
  // F3: (public)/layout.tsx
  ...menusFor(mPlay),
  rest(mPlay.enter + 8, 1500, 880),
  hide(mPlay.enter + 50),
  // F4: the root layout tab
  appear(at('F4', 1), 1300, 600),
  ...tabClick(f4Lay, LAY),
  rest(f4Lay + 14, 1500, 880),
  hide(f4Lay + 60),
  // F5: Home, Events, React Meetup, Help
  appear(at('F5', 0) + 2, 1700, 880),
  ...click(f5Home, sp(VIEW_640, HP.home), 26),
  ...click(f5Events, sp(VIEW_640, HP.events), 24),
  ...click(f5Meetup, sp(VIEW_640, MEETUP), 24),
  ...click(f5Help, sp(VIEW_640, HP.help), 24),
  rest(f5Help + 14, 1700, 880),
  hide(at('F6', 0) + 4),
  // F6–F8: (organizer), layout, dashboard, _components, stat-card
  appear(mid('F6', 0, 0.16), 1100, 600),
  ...menusFor(mOrg, mOlay),
  rest(mOlay.enter + 8, 1500, 880),
  hide(mOlay.enter + 50),
  appear(at('F7', 0), 1100, 600),
  ...menusFor(mDash, mDashP),
  rest(mDashP.enter + 8, 1500, 880),
  hide(mDashP.enter + 50),
  appear(mid('F8', 0, 0.2), 1100, 600),
  ...menusFor(mComp),
  rest(mComp.enter + 8, 1300, 800),
  ...menusFor(mStat),
  rest(mStat.enter + 8, 1500, 880),
  hide(mStat.enter + 50),
  // F9: the address bar, Public site, the layout tab
  appear(at('F9', 0) + 2, 1700, 880),
  ...urlClick(mid('F9', 0, 0.04), U + '/help'),
  rest(f9Enter + 6, 1700, 880),
  ...click(f9Public, sp(VIEW_640, PUBLIC_SITE), 30),
  rest(f9Public + 14, 1700, 880),
  ...tabClick(mid('F9', 2, 0.1), LAY),
  rest(mid('F9', 2, 0.1) + 14, 1040, 880),
  hide(at('F10', 0)),
  // F10: (organizer)/about/page.tsx, the second terminal, the delete
  appear(mid('F10', 0, 0.04), 1100, 600),
  ...menusFor(mOAbout, mOAboutP),
  rest(mOAboutP.enter + 8, 1500, 880),
  ...click(f10Zsh, panelTab(1), 20),
  rest(f10Zsh + 12, 1300, 300),
  ...menusFor(mODel),
  ...deleteMoves(odelHi, oaboutGone),
  hide(oaboutGone + 40),
  // A2: the event page tab
  appear(at('A2', 0) + 4, 1200, 600),
  ...tabClick(a2Slug, SLUGN),
  rest(a2Slug + 14, 1040, 880),
  // A3: React Meetup
  ...click(a3Meetup, sp(VIEW_640, MEETUP), 30),
  rest(a3Meetup + 14, 1750, 900),
  hide(at('A4', 0)),
  // A4: fold (organizer), open (public)/events, error.tsx
  appear(mid('A4', 0, 0.25), 1100, 600),
  ...click(foldOrg, chevron(foldOrg - 1, ORG), 18),
  ...click(unfoldEv1, chevron(unfoldEv1 - 1, `${PUB}/events`), 18),
  ...menusFor(mErr),
  rest(mErr.enter + 8, 1500, 880),
  hide(mErr.enter + 50),
  // A7: reload, the note, Try again
  appear(at('A7', 0) + 2, 1700, 880),
  ...click(a7Reload, reloadBtn(), 26),
  rest(a7Reload + 12, 1700, 880),
  ...click(a7Note.from - 2, sp(F640, {x: 320, y: 480}), 26),
  ...click(a7Retry, sp(F640, {x: 94, y: 299}), 26),
  rest(a7Retry + 14, 1750, 900),
  // A8: the error.tsx tab
  ...tabClick(a8Err, ERR),
  rest(a8Err + 14, 1040, 880),
  // A9: Events, the address bar
  ...click(a9Events, sp(VIEW_640, HP.events), 30),
  ...urlClick(mid('A9', 1, 0.3), U + '/events'),
  rest(a9Enter + 8, 1700, 880),
  // A10: the event layout tab
  ...tabClick(a10Slay, SLAYN),
  rest(a10Slay + 14, 1040, 880),
  hide(at('A10D', 0)), // the diagram (no pointer)
  appear(at('A11', 0) + 2, 1700, 880),
  // A11: the address bar; fold events; not-found.tsx
  ...urlClick(mid('A11', 0, 0.12), U + '/events?city=Mumbai'),
  rest(a11Enter + 8, 1700, 880),
  hide(mid('A11', 0, 0.86)),
  appear(at('A11', 1), 1100, 600),
  ...click(foldEv1, chevron(foldEv1 - 1, `${PUB}/events`), 14),
  ...menusFor(mAnf),
  rest(mAnf.enter + 8, 1500, 880),
  hide(mAnf.enter + 50),
  // A13: the not-found tab, then the (public) layout tab
  appear(at('A13', 0) + 2, 1300, 700),
  ...tabClick(mid('A13', 1, 0.05), ANF),
  ...tabClick(a13Play, PLAY),
  rest(a13Play + 14, 1040, 880),
  // B1: All events, Save, React Meetup, Back
  ...click(b1All, sp(VIEW_640, nfLinkAll), 30),
  ...click(b1Save, sp(VIEW_640, MEETUP_SAVE), 24),
  ...click(b1Meetup, sp(VIEW_640, MEETUP), 24),
  {at: b1Back - 26, x: backBtn().x + 4, y: backBtn().y + 6, dur: 26, click: true},
  rest(b1Back + 14, 1700, 880),
  // B2: Forward
  {at: b2Fwd - 26, x: fwdBtn().x + 4, y: fwdBtn().y + 6, dur: 26, click: true},
  rest(b2Fwd + 14, 1700, 560),
  hide(at('B2', 2)),
  // B4: open (public)/events again; template.tsx
  appear(at('B4', 1), 1100, 600),
  ...click(unfoldEv2, chevron(unfoldEv2 - 1, `${PUB}/events`), 14),
  ...menusFor(mTpl),
  rest(mTpl.enter + 8, 1500, 880),
  hide(mTpl.enter + 50),
  // B5: the note, the feedback box, Schedule, Overview
  appear(at('B5', 0) + 2, 1700, 880),
  ...click(b5Note.from - 2, sp(VIEW_640, {x: 320, y: 520}), 26),
  ...click(b5Fb.from - 2, sp(VIEW_640, {x: 320, y: 228}), 20),
  ...click(b5Sched, sp(VIEW_640, TAB_PT.schedule), 24),
  rest(b5Sched + 14, 1750, 900),
  ...click(b5Ov, sp(VIEW_640, TAB_PT.overview), 30),
  rest(b5Ov + 14, 1750, 900),
  hide(at('B6', 0) + 4),
  // B6: delete template.tsx; the notes-box tab
  appear(mid('B6', 1, 0.02), 1100, 600),
  ...menusFor(mTplDel),
  ...deleteMoves(tplHi, tplGone),
  ...tabClick(b6Notes, NOTES),
  rest(b6Notes + 14, 1500, 880),
  hide(b6Notes + 60),
  // C1: the events.ts tab, the address bar
  appear(at('C1', 1), 1300, 600),
  ...tabClick(c1Data, DATA),
  rest(c1Data + 14, 1040, 880),
  ...urlClick(mid('C1', 2, 0.25), U + '/events/react-meetup'),
  rest(c1Enter + 8, 1700, 880),
  hide(mid('C2', 1, 0.2)),
  // C5: the config tab
  appear(mid('C5', 0, 0.16), 1300, 600),
  ...tabClick(c5Cfg, CFG),
  rest(c5Cfg + 14, 1500, 880),
  hide(c5Cfg + 60),
  // C7: the address bar (full browser)
  appear(at('C7', 0) + 4, 1600, 700),
  ...urlClick(mid('C7', 0, 0.3), U + '/events/accessibility-workshop', BR_FULL),
  rest(c7Enter + 8, 1700, 300),
  hide(at('C8', 0)),
  // C9/C10: the events.ts tab; the event page tab; Events, TypeScript Night
  appear(at('C9', 0) + 4, 1300, 600),
  ...tabClick(c9Data, DATA),
  rest(c9Data + 14, 1040, 880),
  ...tabClick(c10Slug, SLUGN),
  rest(c10Slug + 14, 1040, 880),
  ...click(c10Events, sp(VIEW_640, HP.events), 30),
  ...click(c10TS, sp(VIEW_640, TS_NIGHT), 30),
  rest(c10TS + 14, 1700, 880),
  // C11: the config tab
  ...tabClick(c11Cfg, CFG),
  rest(c11Cfg + 14, 1040, 880),
  // C12/C13: the address bar
  ...urlClick(mid('C12', 0, 0.14), U + '/events'),
  rest(c12Enter + 8, 1700, 880),
  hide(at('C12D', 0)), // the diagram (no pointer)
  appear(at('C13', 0) + 2, 1700, 880),
  ...urlClick(mid('C13', 0, 0.5), U + '/meetup'),
  rest(mid('C13', 0, 0.56), 1700, 880),
  rest(mid('C13', 2, 0.8), 1700, 880),
  // D1: the address bar
  ...urlClick(mid('D1', 0, 0.62), U + '/meetup'),
  rest(d1Enter + 8, 1700, 880),
  hide(mid('D2', 0, 0.12)),
  // D2: fold app, proxy.ts at the top level
  appear(mid('D2', 0, 0.2), 1100, 600),
  ...click(foldApp, chevron(foldApp - 1, 'app'), 18),
  ...menusFor(mProxy),
  rest(mProxy.enter + 8, 1500, 880),
  hide(mProxy.enter + 50),
  // D5: the address bar (twice)
  appear(at('D5', 0) + 2, 1700, 880),
  ...urlClick(mid('D5', 0, 0.12), U + '/dashboard'),
  rest(d5Enter + 8, 1700, 880),
  ...urlClick(mid('D5', 2, 0.06), U + '/events?signin=required'),
  rest(d5Enter2 + 8, 1700, 880),
  // D6: the proxy tab
  ...tabClick(d6Proxy, PROXY),
  rest(d6Proxy + 14, 1040, 880),
  hide(at('D6', 1) + 30),
  // E3: the second terminal; E8: the first
  appear(mid('E3', 1, 0.3), 1500, 560),
  ...click(e3Zsh, panelTab(1), 20),
  rest(e3Zsh + 12, 1300, 300),
  hide(at('E3', 2)),
  appear(at('E4', 1), 1300, 500),
  ...tabClick(e4Slug, SLUGN),
  rest(e4Slug + 14, 1500, 560),
  hide(at('E4', 2)),
  appear(at('E6', 1), 1300, 500),
  ...tabClick(e6Cfg, CFG),
  rest(e6Cfg + 14, 1500, 560),
  ...tabClick(e7Card, CARD),
  rest(e7Card + 14, 1500, 560),
  hide(beatEnd('E7', 0) - 6),
  appear(mid('E8', 0, 0.15), 1500, 560),
  ...click(e8Node, panelTab(0), 20),
  rest(e8Node + 12, 1300, 300),
  hide(at('E8', 1)),
  // Z1: Public site, around the header; Save, React Meetup, Back
  appear(at('Z1', 0) + 4, 1750, 900),
  ...click(z1Public, sp(VIEW_640, PUBLIC_SITE), 34),
  rest(mid('Z1', 0, 0.55), sp(VIEW_640, HP.about).x, sp(VIEW_640, HP.about).y + 30, 60),
  rest(mid('Z1', 0, 0.8), sp(VIEW_640, HP.help).x, sp(VIEW_640, HP.help).y + 30, 60),
  ...click(z1Save, sp(VIEW_640, MEETUP_SAVE), 30),
  ...click(z1Meetup, sp(VIEW_640, MEETUP), 30),
  {at: z1Back - 30, x: backBtn().x + 4, y: backBtn().y + 6, dur: 30, click: true},
  rest(z1Back + 14, 1700, 880),
];
/** While the voice explains with nothing else to show, the pointer drifts gently (FORMAT §2: no long still stretch). */
const drift = (from: number, to: number, x0 = 1450, y0 = 620, x1 = 1680, y1 = 820) => {
  const m = Math.round((from + to) / 2);
  POINTER.push(appear(from, x1, y1), rest(from + 4, x0, y0, Math.min(150, m - from - 6)), rest(m, x1, y1, Math.min(150, to - m - 6)), hide(to));
};
drift(at('B2', 2) + 4, beatEnd('B3', 2) - 10, 700, 700, 900, 820);
drift(at('D3', 0) + 4, beatEnd('D3', 0) - 6, 1100, 560, 1500, 820);
drift(at('D6', 2) + 4, beatEnd('D7', 2) - 10, 1100, 560, 1500, 820);
drift(at('D4', 2) + 4, beatEnd('D4', 2) - 6, 1100, 560, 1500, 820); // D4[2]: the matcher explained (before the question)
drift(at('E0', 0) + 4, at('E1', 0) - 2, 1100, 560, 1500, 820); // E0: the chapter line (then the diagram, no pointer)
drift(at('E4', 0) + 4, beatEnd('E4', 0) - 6, 1100, 260, 1500, 420);
drift(at('E5', 0) + 4, beatEnd('E5', 0) - 6, 1100, 260, 1500, 420);
drift(at('C3', 0) + 4, beatEnd('C3', 1) - 6, 1400, 300, 1650, 460);
/** The same, for a pointer that is already on screen (no appear / hide). */
const wander = (from: number, to: number, x0 = 1450, y0 = 620, x1 = 1680, y1 = 820) => {
  const m = Math.round((from + to) / 2);
  POINTER.push(rest(from + 4, x0, y0, Math.min(150, m - from - 6)), rest(m, x1, y1, Math.min(150, to - m - 6)));
};
wander(at('F1', 2) + 4, beatEnd('F1', 2) - 10, 1100, 560, 1000, 820);
wander(at('A9', 3) + 4, beatEnd('A9', 3) - 10, 1450, 620, 1680, 820);
wander(at('C10', 2) + 4, beatEnd('C11', 0) - 10, 1450, 620, 1680, 820);
POINTER.sort((a, b) => a.at - b.at);
SPEC.pointer = POINTER;

export const V02NC_SPEC = SPEC;
export const v02ncScreenKey = (f: number) => screenKey(SPEC, f);

// =====================================================================================================================
export const V02NC: React.FC = () => {
  const f = useCurrentFrame();
  return <LessonFrame spec={SPEC} scroll={SCROLL} f={f} />;
};

/** Frames for the G7 still check (one per kind of screen). */
export const V02NC_QA: [string, number][] = [
  ['01-A1-continuity', 60],
  ['02-F2-drag', DRAG['app/events'] + 10],
  ['03-F4-public-layout', mid('F4', 1, 0.95)],
  ['04-F7-dashboard', mid('F7', 2, 0.97)],
  ['05-F9-dashboard', mid('F9', 0, 0.6)],
  ['06-F10-build-error', mid('F10B', 0, 0.8)],
  ['07-A3-overlay', mid('A3', 0, 0.5)],
  ['08-A6-error-file', mid('A6', 1, 0.95)],
  ['09-A7-boundary', mid('A7', 3, 0.3)],
  ['10-A13-app-404', mid('A13', 1, 0.8)],
  ['11-B2-elements', mid('B2', 2, 0.5)],
  ['12-B5-schedule', mid('B5', 1, 0.3)],
  ['13-C3-method', mid('C3', 2, 0.8)],
  ['14-C6-restart', mid('C6', 2, 0.6)],
  ['15-C7-308', mid('C7', 1, 0.6)],
  ['16-C12-meetup', mid('C12', 2, 0.6)],
  ['17-D4-proxy', mid('D4', 2, 0.5)],
  ['18-D5-console', mid('D5', 1, 0.97)],
  ['19-E1-diagram', mid('E1', 3, 0.8)],
  ['20-E2-build', mid('E2', 1, 0.6)],
  ['21-E4-404', mid('E4', 2, 0.8)],
  ['22-E5-308', mid('E5', 2, 0.9)],
  ['23-Z1-end', mid('Z1', 3, 0.5)],
  ['24-F5-meetup', mid('F5', 0, 0.7)],
  ['25-A9-mumbai', mid('A9', 1, 0.9)],
  ['26-B1-saved', mid('B1B', 0, 0.7)],
  ['27-C10-redirected', mid('C10', 1, 0.9)],
  ['28-E3-200', mid('E3B', 0, 0.6)],
  ['29-B6-delete-dialog', tplHi + 4],
  ['30-C13-evil', mid('C13', 1, 0.9)],
];
