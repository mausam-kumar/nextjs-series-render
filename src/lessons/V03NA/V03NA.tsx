/**
 * V03NA · episode 3, part 1 (Server and Client Components: what crosses the line), code-along, 71 scenes, 7 chapters.
 * Script: lessons/V03NA/script.json (source: script_src.py). Format: lessons/FORMAT-CODEALONG.md. Built like V02NC on the
 * shared engine (../V02N/engine.tsx, + its opt-in `browserExtra` for View Page Source's tab, find bar and match) and the
 * screen pieces in ../V02N/extras.tsx (DevTools Network) and ../V03N/extras.tsx (Console with the server badge, DevTools
 * Search, Quick Open, the import-graph diagram).
 *
 * Rework v3 (2026-12-24, lessons/V03NA/REWORK-PLAN.md): the title card T0, 10 pause points (PAUSES, the label from the
 * pause beat to the answer scene), the E5 and G7–G8 diagrams and the R1–R2 review card (./Diagrams.tsx), G6/G6B and H6/H6B
 * split for their pause points. Backup of the voice-A composition: lessons/V03NA/backup-voiceA/V03NA.tsx.
 *
 * Timing: ./timing.json is the real voice-A timing (old scene list); it is used only when its scene ids match the script.
 * Until the voice-C timing exists, ./timing.provisional.json (the estimate written by lessons/V03NA/script_src.py) is used,
 * the same switch as V01N; every action is placed on a beat (at / mid / beatEnd).
 *
 * Facts: code = the end of Episode 2 (V02NC s22) + the real V03NA step files (files.gen.ts from
 * lessons/V03NA/make_files.py; every doc's edits are checked to end on its step file, and every deliberate mistake on the
 * exact text the captures used); terminal text = real 16.5.2 output (captures/*.txt, facts.json); every browser image =
 * a real 16.5.2 screenshot (captures/; view-source = real Chrome view-source pages with Line wrap on, one per find
 * match, the match box measured in the page); DevTools rows, console lines and search hits = real CDP records.
 * Decisions: lessons/V03NA/NOTES.md ("Visual build").
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mode, PageMenu, PointerMove, Rect, Span, Squiggle, TermStep, TitleCard, layoutAt, makeClock, shotToWindow, typeSpan} from '../../codealong';
import type {Timing} from '../../codealong';
import {
  BR_FULL,
  BR_SPLIT,
  CONFIRM_BTN,
  ConfirmDialog,
  Doc,
  ED_FULL,
  ED_SPLIT,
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
  buildScroll,
  click,
  emptyY,
  fastTyping,
  hide,
  inBrowser,
  makeDoc,
  makeTabs,
  makeTree,
  menuAct,
  menuItemCenter,
  reloadBtn,
  rest,
  rowCenter,
  screenKey,
  typedPart,
  urlEnd,
} from '../V02N/engine';
import {DevToolsNetwork, NetRow} from '../V02N/extras';
import {ConsoleLineB, DevToolsConsoleB, DevToolsSearch, ImportGraph, QuickOpen, Ring, SearchHit, devTabX} from '../V03N/extras';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {BundleDiagram, CrossDiagram, NoteCard, NoteT, ReviewCard} from './Diagrams';

type TimingT = Timing & {provisional?: boolean; scenes: {id: string; from: number; dur: number; sents?: number[]}[]};
const real = realJson as unknown as TimingT;
const prov = provJson as unknown as TimingT;
const sameIds = (a: TimingT, b: TimingT) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: TimingT = !real.provisional && sameIds(real, prov) ? real : prov;
export const V03NA_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V03NA_TIMING = timing;
export const V03NA_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);
const M = (sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number) => menuAct(mid, sc, b, o, h, c, n0, n1, e, chars);
const M0 = (sc: string, b: number, o: number, h: number, c: number): MenuAct => {
  const cl = mid(sc, b, c);
  return {open: mid(sc, b, o), hi: mid(sc, b, h), click: cl, name: {from: cl, to: cl}, enter: cl};
};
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
// Paths (Episode 2's end: V02NC s22)
// =====================================================================================================================
const PUB = 'app/(public)';
const EVP = `${PUB}/events/page.tsx`;
const NSL = `${PUB}/events/[slug]`;
const SLUG = `${NSL}/page.tsx`;
const DATA = 'lib/events.ts';
const CARD = 'components/event-card.tsx';
const SAVEB = 'components/save-button.tsx';
const CFG = 'next.config.ts';
const MOVED = 'lib/moved-slugs.ts';
const ENV = '.env.local';
const GIT = '.gitignore';
const KEY = 'components/key-status.tsx';
const LEAKY = 'components/leaky-key.tsx';
const FMT = 'lib/format.ts';
const PRICE = 'components/price-tag.tsx';

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (the comment is the spoken reason; RETAKE-QUEUE where none)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'split'], // T0 (under the title card), A1: as Episode 2 ended
  // fix round v3-r1 (publish review v3 S1): the browser stays in view for the Episode 2 recap (/events with the city
  // chips, then React Meetup's tabs and notes box); the full editor comes on "Open the project in your editor"
  [at('A2', 1), 'editor'], // "Open the project in your editor" (b0's "I'll switch to the full editor" is said early)
  [mid('A2', 1, 0.62), 'editor+term'], // "open the terminal panel with control and backtick"
  [at('A3', 0), 'split'], // "Open the browser next to the editor… I'll hide the terminal panel"
  [at('B1', 1), 'editor'], // "Open lib, then events dot t s" (the tree; RETAKE-QUEUE)
  [at('B4', 0), 'split'], // "Save, and look at the browser"
  [mid('B5', 1, 0.5), 'editor+term'], // "In the terminal panel, the message appears"
  [at('B6', 0), 'split'], // "Now open the browser's developer tools"
  [mid('B7', 0, 0.4), 'browser'], // "I'll make the browser full size"
  [at('C1', 0), 'split'], // chapter 2 (RETAKE-QUEUE: the source tab closes unspoken)
  [at('C4', 2), 'browser'], // "I'll make the browser full size"
  [at('D1', 0), 'split'], // chapter 3 (the source tab was closed in C7)
  [at('D2', 0), 'diagram'], // "Let's picture it." (D2[0])
  [mid('D3', 3, 0.6), 'split'], // "Let's try it. Back to the code."
  [mid('D5', 0, 0.5), 'editor+term'], // "Open the terminal panel"
  [at('D6', 0), 'browser'], // "I'll show the browser full size"
  [at('D8', 0), 'editor+term'], // "Let's put it back… stop the production server"
  [at('D8', 2), 'browser'], // "In the browser, open View Page Source again"
  [at('D9', 0), 'split'], // "The same goes for a whole page" (code + browser)
  [at('E2', 0), 'editor'], // "I'll switch to the full editor"
  [at('E3', 1), 'editor+term'], // "Stop it with control C"
  [at('E3', 2), 'split'], // "The page looks exactly the same"
  [mid('E4', 0, 0.2), 'browser'], // "I'll show the browser full size"
  [at('E5', 0), 'diagram'], // "Let's picture it." (E5: the bundler)
  [mid('E5', 3, 0.7), 'browser'], // "Back to the code." (the browser with the search results)
  [mid('E6', 0, 0.35), 'editor'], // "Close the developer tools, and open lib slash events dot t s"
  [mid('E7', 0, 0.12), 'editor+term'], // retake r2: "press control C to stop the production server"
  [mid('E7B', 1, 0.62), 'editor'], // "I'll hide the terminal panel for this"
  [mid('E7C', 1, 0.05), 'editor+term'], // "Open the terminal panel"
  [at('E8', 0), 'editor'], // "Now undo the shortcut" (RETAKE-QUEUE: the panel closes unspoken)
  [at('E9', 0), 'editor+term'], // "Run the build and start command once more"
  [at('F1', 0), 'editor'], // chapter 5 (RETAKE-QUEUE: the panel closes unspoken)
  [mid('F3', 1, 0.1), 'editor+term'], // "Open the terminal panel"
  [at('F4', 0), 'editor'], // "Now a tiny server component" (RETAKE-QUEUE: the panel closes unspoken)
  [at('F5', 1), 'split'], // "The page says the tickets service is connected"
  [at('F7', 0), 'editor'], // "In components, create leaky dash key" (the tree; RETAKE-QUEUE)
  [at('F8', 0), 'split'], // "In the browser, the site name shows"
  [at('F10', 2), 'editor'], // "Then delete the two test files from the components folder" (the tree)
  [at('G1', 0), 'split'], // chapter 6: the cards in the browser (RETAKE-QUEUE: no spoken reason)
  [mid('G1', 2, 0.25), 'editor'], // "Create format dot t s, in lib" (the tree)
  [at('G6', 0), 'split'], // "In the event card, import PriceTag" (code + result; RETAKE-QUEUE)
  [at('G7', 0), 'diagram'], // "Let's picture it." (G7–G8: serialization, what can cross)
  [mid('G8', 3, 0.7), 'split'], // "Back to the code."
  [mid('H2', 0, 0.05), 'editor'], // "An object with only the fields…" (RETAKE-QUEUE: the browser leaves unspoken)
  [at('H5', 0), 'split'], // "In the events page…" (code + result)
  [mid('H6', 0, 0.42), 'editor+term'], // "Then stop the dev server"
  [at('H6B', 0), 'browser'], // "In the browser, open View Page Source" (the answer to H6's pause point)
  [at('H7', 0), 'editor+term'], // "Delete use client from the card again"
  [at('Z1', 0), 'split'], // the recap (RETAKE-QUEUE: the panel closes unspoken)
];

// =====================================================================================================================
// Documents (staged edits, in time order per file). A doc's next edit never starts before its last one ended.
// =====================================================================================================================
const DOCS: Record<string, Doc> = {};
const mk = (p: string, base: string) => (DOCS[p] = makeDoc(p, base));
const evp = mk(EVP, F.EVENTS_PAGE);
const data = mk(DATA, F.DATA);
// The V03NA step files differ from Episode 2's end on two unvoiced details (the slug page's city line lost
// className="mt-2"; next.config's rewrites are one line). The captures were taken on the step files, so these two docs
// start from the step file minus the voiced edit (NOTES "Visual build": step drift). Both files are first opened here.
const SLUG_BASE = F.SLUG_PAGE_S1.replace('\n      <p>{event.venue}</p>', '');
const CFG_BASE = F.NEXT_CONFIG_S4.replace('./lib/moved-slugs', './lib/events');
if (SLUG_BASE === F.SLUG_PAGE_S1 || CFG_BASE === F.NEXT_CONFIG_S4) throw new Error('step drift bases');
const slug = mk(SLUG, SLUG_BASE);
const card = mk(CARD, F.CARD);
const saveb = mk(SAVEB, F.SAVE_BUTTON);
const cfg = mk(CFG, CFG_BASE);
const moved = mk(MOVED, '');
const env = mk(ENV, '');
mk(GIT, F.GITIGNORE);
const key = mk(KEY, '');
const leaky = mk(LEAKY, '');
const fmt = mk(FMT, '');
const price = mk(PRICE, '');

const lastEnd = new Map<Doc, number>();
const bump = (d: Doc) => lastEnd.set(d, d.list[d.list.length - 1].typeTo);
const after = (d: Doc, f: number) => Math.max(f, (lastEnd.get(d) ?? -1e9) + 2);
const A = (d: Doc, anchor: string | number, ins: string, from: number, latest: number, opt: {before?: boolean; nth?: number; instant?: boolean} = {}) => {
  const s = d.add(typeof anchor === 'number' && anchor >= 1e9 ? d.text().length : anchor, ins, after(d, from), latest, opt);
  bump(d);
  return s;
};
const PASTE_AT = (d: Doc, anchor: string, ins: string, f: number) => A(d, anchor, ins, f, 0, {instant: true});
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
const SV = (d: Doc, f: number) => {
  const t = Math.max(f, (lastEnd.get(d) ?? -1e9) + 4);
  d.save(t);
  return t;
};

const CODE_FOCUS: Span<[number, number]>[] = [];
const WORD_FOCUS: Span<Squiggle>[] = [];
const CARETS: LessonSpec['carets'] = [];
const SQUIGGLES: LessonSpec['squiggles'] = [];
const focusLines = (from: number, to: number, a: number, b = a) => CODE_FOCUS.push({from, to, v: [a, b]});
const focusWord = (from: number, to: number, v: Squiggle) => WORD_FOCUS.push({from, to, v});
const caret = (doc: string, from: number, to: number, line = 0, col = 0) => CARETS.push({doc, from, to, pos: {line, col}});
const FOLDER_MENU = ['New File…', 'New Folder…', '-', 'Cut', 'Copy', 'Paste', '-', 'Rename…', 'Delete'];
const FILE_MENU = ['Open to the Side', '-', 'Cut', 'Copy', 'Paste', '-', 'Copy Path', '-', 'Rename…', 'Delete'];
/** Quick Open (⌘P): the box opens, the name is typed, Enter opens the file. */
type QO = {open: number; type: {from: number; to: number}; enter: number; name: string; dir: string; typed: string};
const QOS: QO[] = [];
const quickOpen = (open: number, enter: number, path: string, typed: string) => {
  const q = {open, type: typeSpan(open + 6, typed.length, enter - 6), enter, name: path.slice(path.lastIndexOf('/') + 1), dir: path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '', typed};
  QOS.push(q);
  return q.enter + 2;
};

// ---------- Chapter 1: what the browser receives
// B1: the three type lines and the comment
const b1Data = mid('B1', 1, 0.75);
A(data, '  description: string;', '\n  venue: string;\n  price: number;\n  organizerPhone: string;', mid('B1', 2, 0.35), beatEnd('B1', 2) - 6);
A(data, '  organizerPhone: string;', ' // private: never show this', mid('B1', 3, 0.3), beatEnd('B1', 3) - 6);
focusLines(mid('B2', 0, 0.05), at('B2', 1), ln(data, 'organizerPhone: string;'));
// B2: React Meetup's three fields
const B2_ANCHOR = '    description: "Talks and snacks for people who build with React.",';
A(data, B2_ANCHOR, '\n    venue: "Koramangala Hub",\n    price: 499,\n    organizerPhone: "+91 00000 00001",', mid('B2', 1, 0.42), beatEnd('B2', 1) - 6);
focusWord(mid('B2', 2, 0.05), at('B3', 0), word(data, '"+91 00000 00001"'));
// B3: the other three events are pasted (40+ characters a second would be needed to type them in the beat)
const b3Paste = [mid('B3', 0, 0.3), mid('B3', 0, 0.5), mid('B3', 0, 0.7)];
PASTE_AT(data, '    description: "A hands-on day: build and ship a small app.",', '\n    venue: "Baner Co-work",\n    price: 1499,\n    organizerPhone: "+91 00000 00002",', b3Paste[0]);
PASTE_AT(data, '    description: "Short talks on types that make code safer.",', '\n    venue: "Connaught Hall",\n    price: 299,\n    organizerPhone: "+91 00000 00003",', b3Paste[1]);
PASTE_AT(data, '    description: "Learn to build pages that everyone can use.",', '\n    venue: "HITEC Room 2",\n    price: 999,\n    organizerPhone: "+91 00000 00004",', b3Paste[2]);
const dataSave1 = SV(data, mid('B3', 0, 0.88));
data.check(F.DATA_S1, 's1 lib/events');
// B3/B4: the venue line on the event page
const unfoldSlug = mid('B3', 1, 0.45);
const b3Slug = mid('B3', 1, 0.8);
A(slug, '      <p>{event.city}, {event.date}</p>', '\n      <p>{event.venue}</p>', mid('B3', 2, 0.4), beatEnd('B3', 2) - 6);
const slugSave = SV(slug, at('B4', 0) + 4);
slug.check(F.SLUG_PAGE_S1, 's1 event page');
// B5/B6: the console.log in EventsPage
const b5Evp = mid('B5', 0, 0.2);
const LOG = '  console.log("rendering events page");\n';
A(evp, '  return (\n    <main className="p-8">', LOG, mid('B5', 0, 0.55), beatEnd('B5', 0) - 6, {before: true});
const logSave = SV(evp, mid('B5', 1, 0.05));
DEL(evp, LOG, mid('B6', 3, 0.15), mid('B6', 3, 0.35), mid('B6', 3, 0.45));
const unlogSave = SV(evp, mid('B6', 3, 0.7));
evp.check(F.EVENTS_PAGE, 'the events page after the log test');

// ---------- Chapter 2: a title prop for the Save button
const qoSave = quickOpen(mid('C1', 2, 0.55), mid('C1', 2, 0.92), SAVEB, 'save-button');
A(saveb, 'export function SaveButton(', '{ title }: { title: string }', mid('C2', 0, 0.42), beatEnd('C2', 0) - 6);
focusLines(mid('C2', 1, 0.05), at('C2', 2), ln(saveb, 'export function SaveButton'));
A(saveb, '      aria-pressed={saved}', '\n      aria-label=', mid('C2', 2, 0.15), mid('C2', 2, 0.55));
A(saveb, '      aria-label=', '{`Save ${title}`}', mid('C3', 0, 0.5), beatEnd('C3', 0) - 6);
focusLines(mid('C3', 1, 0.05), at('C3', 2), ln(saveb, 'aria-label='));
const sbSave1 = SV(saveb, mid('C3', 2, 0.06));
saveb.check(F.SAVE_BUTTON_S2, 's2 save-button');
const qoCard = quickOpen(mid('C3', 2, 0.16), mid('C3', 2, 0.45), CARD, 'event-card');
SQUIGGLES.push({doc: CARD, from: mid('C3', 2, 0.62), to: mid('C4', 0, 0.62), v: word(card, '<SaveButton />', 0, 'SaveButton')});
A(card, '      <SaveButton', ' title={event.title}', mid('C4', 0, 0.3), mid('C4', 0, 0.6));
const cardSave1 = SV(card, mid('C4', 0, 0.82));
card.check(F.CARD_S2, 's2 event-card');

// ---------- Chapter 3: "use client" on the card
const d1Save = mid('D1', 1, 0.12);
const d1Card = mid('D1', 1, 0.62);
focusLines(d1Save + 6, d1Card - 4, 1);
const UC = '"use client";\n\n';
A(card, 0, UC, mid('D4', 0, 0.42), mid('D4', 0, 0.75));
const cardSave2 = SV(card, mid('D4', 0, 0.88));
focusLines(mid('D4', 2, 0.42), at('D5', 0), ln(card, 'export function EventCard'));
DEL(card, UC, mid('D8', 0, 0.2), mid('D8', 0, 0.3), mid('D8', 0, 0.36));
const cardSave3 = SV(card, mid('D8', 0, 0.5));
card.check(F.CARD_S2, 's2 event-card (after the D4 test)');
const d9Evp = mid('D9', 0, 0.2);
const d9Save = mid('D9', 1, 0.2);
focusLines(d9Save + 6, at('D9', 2), 1);

// ---------- Chapter 4: the shortcut, server-only, the config trap
const e1Card = mid('E1', 1, 0.3);
const e1Save = mid('E1', 2, 0.6);
A(saveb, 'import { useState } from "react";\n', 'import { getEvent } from "@/lib/events";\n', mid('E2', 0, 0.42), beatEnd('E2', 0) - 6);
R(saveb, '{ title }', '{ slug }', mid('E2', 1, 0.2), mid('E2', 1, 0.26), mid('E2', 1, 0.34));
R(saveb, '{ title: string }', '{ slug: string }', mid('E2', 1, 0.36), mid('E2', 1, 0.42), mid('E2', 1, 0.5));
A(saveb, '{ slug: string }) {', '\n  const event = getEvent(slug);', mid('E2', 1, 0.6), beatEnd('E2', 1) - 6);
R(saveb, '${title}', '${event?.title}', mid('E2', 2, 0.3), mid('E2', 2, 0.38), mid('E2', 2, 0.62));
const sbSave2 = SV(saveb, mid('E3', 0, 0.06));
saveb.check(F.SAVE_BUTTON_E2, 'the E2 shortcut (as captured)');
const e3Card = mid('E3', 0, 0.3);
R(card, 'title={event.title}', 'slug={event.slug}', mid('E3', 0, 0.4), mid('E3', 0, 0.5), mid('E3', 0, 0.82));
const cardSave4 = SV(card, mid('E3', 0, 0.9));
card.check(F.CARD_E3, 'the E3 card (as captured)');
const e6Data = mid('E6', 0, 0.55);
const SO = 'import "server-only";\n\n';
A(data, 0, SO, mid('E6', 1, 0.42), beatEnd('E6', 1) - 6);
focusLines(mid('E6', 2, 0.05), at('E7', 0), 1);
const dataSave2 = SV(data, mid('E7', 0, 0.06));
const qoCfg = quickOpen(mid('E7', 2, 0.3), mid('E7', 2, 0.55), CFG, 'next.config');
// E7B: lib/moved-slugs.ts; cut the block out of events.ts, paste it in the new file
const foldApp = mid('E7B', 1, 0.82);
const mMoved = M('E7B', 2, 0.05, 0.1, 0.14, 0.16, 0.3, 0.33, 14);
const movedOpen = mMoved.enter + 2;
const e7bData = mid('E7B', 2, 0.42);
const MOVED_BLOCK = 'export const movedSlugs: Record<string, string> = {\n  "accessibility-workshop": "web-accessibility",\n};\n';
const cutAt = mid('E7B', 2, 0.6);
DEL(data, '\n' + MOVED_BLOCK, mid('E7B', 2, 0.46), mid('E7B', 2, 0.56), cutAt);
const e7bMoved = mid('E7B', 2, 0.7);
const pasteAt = mid('E7B', 2, 0.76);
A(moved, 0, MOVED_BLOCK, pasteAt, 0, {instant: true});
const movedSave = SV(moved, mid('E7B', 2, 0.86));
const e7bData2 = mid('E7B', 2, 0.9);
const dataSave3 = SV(data, mid('E7B', 2, 0.95));
moved.check(F.MOVED_SLUGS_S4, 's4 moved-slugs');
data.check(F.DATA_S4, 's4 lib/events');
caret(MOVED, movedOpen, pasteAt);
// E7C: the config's import path
const e7cCfg = mid('E7C', 0, 0.1);
R(cfg, './lib/events', './lib/moved-slugs', mid('E7C', 0, 0.35), mid('E7C', 0, 0.45), mid('E7C', 0, 0.8));
const cfgSave = SV(cfg, mid('E7C', 0, 0.9));
cfg.check(F.NEXT_CONFIG_S4, 's4 next.config');
// E8: undo the shortcut
const e8Save = mid('E8', 0, 0.06);
DEL(saveb, 'import { getEvent } from "@/lib/events";\n', mid('E8', 0, 0.35), mid('E8', 0, 0.48), mid('E8', 0, 0.54));
DEL(saveb, '\n  const event = getEvent(slug);', mid('E8', 0, 0.62), mid('E8', 0, 0.76), mid('E8', 0, 0.84));
R(saveb, '{ slug }', '{ title }', mid('E8', 1, 0.1), mid('E8', 1, 0.15), mid('E8', 1, 0.25));
R(saveb, '{ slug: string }', '{ title: string }', mid('E8', 1, 0.27), mid('E8', 1, 0.32), mid('E8', 1, 0.45)); // final voice: ≤26 cps
R(saveb, '${event?.title}', '${title}', mid('E8', 1, 0.5), mid('E8', 1, 0.6), mid('E8', 1, 0.72));
const sbSave3 = SV(saveb, mid('E8', 1, 0.86));
saveb.check(F.SAVE_BUTTON_S2, 's2 save-button (after the shortcut)');
const e8Card = mid('E8', 2, 0.08);
R(card, 'slug={event.slug}', 'title={event.title}', mid('E8', 2, 0.2), mid('E8', 2, 0.28), mid('E8', 2, 0.55));
const cardSave5 = SV(card, mid('E8', 2, 0.62));
card.check(F.CARD_S2, 's2 event-card (after the shortcut)');
const e8Data = mid('E8', 2, 0.72);
focusLines(e8Data + 6, at('E9', 0), 1);

// ---------- Chapter 5: secrets in environment variables
const mEnv = M('F2', 0, 0.48, 0.56, 0.62, 0.66, 0.84, 0.88, 10);
const envOpen = mEnv.enter + 2;
caret(ENV, envOpen, mid('F2', 1, 0.45));
A(env, 0, 'TICKETS_KEY=sk_test_FAKE', mid('F2', 1, 0.45), beatEnd('F2', 1) - 6);
A(env, 1e9, '\nNEXT_PUBLIC_SITE_NAME=Event Desk\n', mid('F2', 2, 0.45), beatEnd('F2', 2) - 6);
const envSave = SV(env, mid('F3', 0, 0.05));
env.check(F.ENV_S5, 's5 .env.local');
const f3Git = mid('F3', 0, 0.3);
focusLines(f3Git + 8, mid('F3', 0, 0.8), ln(DOCS[GIT], '.env*'));
const f3Env = mid('F3', 0, 0.86);
// F4: key-status.tsx
const mKey = M('F4', 0, 0.42, 0.5, 0.56, 0.6, 0.82, 0.88, 14);
const keyOpen = mKey.enter + 2;
caret(KEY, keyOpen, mid('F4', 1, 0.05));
A(key, 0, 'export function KeyStatus() {\n  const key = process.env.TICKETS_KEY;', mid('F4', 1, 0.05), beatEnd('F4', 1) - 2); // pre-voice: F4[1] is shorter
focusWord(mid('F4', 2, 0.1), at('F4', 3), word(key, 'process.env.TICKETS_KEY'));
A(key, 1e9, '\n  return <p>Tickets: {key ? "connected" : "missing"}</p>;\n}\n', mid('F4', 3, 0.05), beatEnd('F4', 3) - 6);
const keySave = SV(key, mid('F5', 0, 0.04));
key.check(F.KEY_STATUS, 'the F4 KeyStatus (as captured)');
const f5Evp = mid('F5', 0, 0.12);
const SB_IMPORT = 'import { SearchBox } from "@/components/search-box";\n';
const KEY_IMPORT = 'import { KeyStatus } from "@/components/key-status";\n';
const H1 = '      <h1 className="text-3xl font-bold">Events</h1>\n';
A(evp, SB_IMPORT, KEY_IMPORT, mid('F5', 0, 0.2), mid('F5', 0, 0.55));
A(evp, H1, '      <KeyStatus />\n', mid('F5', 0, 0.6), mid('F5', 0, 0.82));
const evpSave1 = SV(evp, mid('F5', 0, 0.9));
// F6: the .env.local tab, line 2
const f6Env = mid('F6', 0, 0.3);
focusLines(f6Env + 8, at('F6', 2) + 30, 2);
// F7: leaky-key.tsx
const mLeaky = M('F7', 0, 0.3, 0.38, 0.44, 0.48, 0.68, 0.72, 13);
const leakyOpen = mLeaky.enter + 2;
caret(LEAKY, leakyOpen, mid('F7', 0, 0.76));
A(leaky, 0, '"use client";\n\n', mid('F7', 0, 0.76), beatEnd('F7', 0) - 4);
A(leaky, 1e9, 'export function LeakyKey() {\n  return (\n    <div>\n      <p>Site: {process.env.NEXT_PUBLIC_SITE_NAME}</p>\n      <p>Key: {process.env.TICKETS_KEY}</p>\n    </div>\n  );\n}\n', mid('F7', 1, 0.08), beatEnd('F7', 1) - 6);
const leakySave = SV(leaky, mid('F7', 2, 0.04));
leaky.check(F.LEAKY_KEY, 'the F7 LeakyKey (as captured)');
const f7Evp = mid('F7', 2, 0.12);
const LEAKY_IMPORT = 'import { LeakyKey } from "@/components/leaky-key";\n';
A(evp, KEY_IMPORT, LEAKY_IMPORT, mid('F7', 2, 0.2), mid('F7', 2, 0.55));
A(evp, '      <KeyStatus />\n', '      <LeakyKey />\n', mid('F7', 2, 0.6), mid('F7', 2, 0.82));
const evpSave2 = SV(evp, mid('F7', 2, 0.9));
// F10: clean up
const f10Evp = mid('F10', 1, 0.08);
DEL(evp, KEY_IMPORT + LEAKY_IMPORT, mid('F10', 1, 0.2), mid('F10', 1, 0.32), mid('F10', 1, 0.38));
DEL(evp, '      <KeyStatus />\n      <LeakyKey />\n', mid('F10', 1, 0.48), mid('F10', 1, 0.6), mid('F10', 1, 0.66));
const evpSave3 = SV(evp, mid('F10', 1, 0.78));
evp.check(F.EVENTS_PAGE, 'the events page after the env test');
const mKeyDel = M0('F10', 2, 0.02, 0.1, 0.14);
const keyHi = mid('F10', 2, 0.24);
const keyGone = mid('F10', 2, 0.3);
const mLeakyDel = M0('F10', 2, 0.4, 0.48, 0.52);
const leakyHi = mid('F10', 2, 0.62);
const leakyGone = mid('F10', 2, 0.68);

// ---------- Chapter 6: what can cross
const mFmt = M('G1', 2, 0.32, 0.4, 0.46, 0.5, 0.7, 0.76, 9);
const fmtOpen = mFmt.enter + 2;
caret(FMT, fmtOpen, mid('G2', 0, 0.2));
A(fmt, 0, 'export function formatPrice(amount: number) {', mid('G2', 0, 0.2), beatEnd('G2', 0) - 4);
A(fmt, 1e9, '\n  return amount.toLocaleString("en-IN", {', mid('G2', 1, 0.08), beatEnd('G2', 1) - 6);
A(fmt, 1e9, '\n    style: "currency",\n    currency: "INR",\n  });\n}\n', mid('G2', 2, 0.15), mid('G2', 2, 0.88));
const fmtSave = SV(fmt, mid('G2', 2, 0.93));
fmt.check(F.FORMAT_S6, 's6 lib/format');
focusLines(mid('G2', 3, 0.05), at('G3', 0), ln(fmt, 'toLocaleString'));
const mPrice = M('G3', 0, 0.06, 0.12, 0.16, 0.18, 0.34, 0.38, 12);
const priceOpen = mPrice.enter + 2;
caret(PRICE, priceOpen, mid('G3', 0, 0.42));
A(price, 0, '"use client";\n\nimport { useState } from "react";\n', mid('G3', 0, 0.42), beatEnd('G3', 0) - 6);
A(price, 1e9, '\ntype Props = { amount: number; format: (n: number) => string };\n', mid('G3', 2, 0.25), beatEnd('G3', 2) - 6);
focusWord(mid('G3', 3, 0.1), at('G4', 0), word(price, '(n: number) => string'));
A(price, 1e9, '\nexport function PriceTag({ amount, format }: Props) {\n  const [withTax, setWithTax] = useState(false);\n', mid('G4', 0, 0.1), beatEnd('G4', 0) - 6);
A(price, 1e9, '\n  return (\n    <p className="mt-2">\n      {format(withTax ? amount * 1.18 : amount)}', mid('G4', 1, 0.1), beatEnd('G4', 1) - 6);
focusLines(mid('G4', 2, 0.05), at('G5', 0), ln(price, '{format(withTax'));
A(price, 1e9, '\n      <button\n        type="button"\n        aria-pressed={withTax}\n        onClick={() => setWithTax(!withTax)}\n        className="ml-2 rounded border px-2 text-sm"\n      >\n        Include tax\n      </button>', mid('G5', 0, 0.06), beatEnd('G5', 0) - 4);
A(price, 1e9, '\n    </p>\n  );\n}\n', mid('G5', 1, 0.62), mid('G5', 1, 0.84));
const priceSave1 = SV(price, mid('G5', 1, 0.9));
price.check(F.PRICE_TAG_G5, 'the G5 price tag (as captured)');
const g6Card = mid('G6', 0, 0.08);
const SAVE_IMPORT = 'import { SaveButton } from "@/components/save-button";\n';
A(card, SAVE_IMPORT, 'import { PriceTag } from "@/components/price-tag";\nimport { formatPrice } from "@/lib/format";\n', mid('G6', 0, 0.18), beatEnd('G6', 0) - 6);
A(card, '      <SaveButton', '      <PriceTag amount={event.price} format={formatPrice} />\n', mid('G6', 1, 0.08), mid('G6', 1, 0.8), {before: true});
const cardSave6 = SV(card, mid('G6B', 0, 0.1)); // the answer to G6's pause point: the save comes only now
card.check(F.CARD_G6, 'the G6 card (as captured)');
focusLines(mid('G6B', 1, 0.05), at('G7', 0), ln(card, '<PriceTag amount'));
// G9/G10: fix one
const g9Price = mid('G9', 2, 0.1);
R(price, '{ amount: number; format: (n: number) => string }', '{ price: string; priceWithTax: string }', mid('G9', 2, 0.3), mid('G9', 2, 0.4), beatEnd('G9', 2) - 6);
R(price, '{ amount, format }', '{ price, priceWithTax }', mid('G10', 0, 0.08), mid('G10', 0, 0.14), mid('G10', 0, 0.36));
R(price, '{format(withTax ? amount * 1.18 : amount)}', '{withTax ? priceWithTax : price}', mid('G10', 0, 0.42), mid('G10', 0, 0.5), mid('G10', 0, 0.84));
const priceSave2 = SV(price, mid('G10', 0, 0.92));
price.check(F.PRICE_TAG_S6, 's6 price-tag');
const g10Card = mid('G10', 1, 0.05);
R(card, '<PriceTag amount={event.price} format={formatPrice} />', '<PriceTag\n        price={formatPrice(event.price)}\n        priceWithTax={formatPrice(event.price * 1.18)}\n      />', mid('G10', 1, 0.1), mid('G10', 1, 0.18), beatEnd('G10', 1) - 6);
const cardSave7 = SV(card, mid('G11', 0, 0.05));
card.check(F.CARD_S6, 's6 event-card');

// ---------- Chapter 7: only the fields a client needs
const h1Card = mid('H1', 1, 0.45);
const h2Data = mid('H2', 0, 0.3);
A(data, 1e9, '\nexport type PublicEvent = Pick<', mid('H2', 1, 0.5), beatEnd('H2', 1) - 6);
A(data, 1e9, '\n  EventItem,', mid('H2', 2, 0.72), beatEnd('H2', 2) - 6);
A(data, 1e9, '\n  "slug" | "title" | "city" | "date" | "seatsLeft" | "price"\n>;\n', mid('H3', 0, 0.04), beatEnd('H3', 0) - 4);
A(data, 1e9, '\nexport function getPublicEvents(): PublicEvent[] {', mid('H3', 1, 0.2), beatEnd('H3', 1) - 4);
A(data, 1e9, '\n  return events.map((event) => ({\n    slug: event.slug,\n    title: event.title,\n    city: event.city,\n    date: event.date,\n    seatsLeft: event.seatsLeft,\n    price: event.price,\n  }));\n}\n', mid('H3', 2, 0.04), beatEnd('H3', 2) - 4);
focusLines(mid('H4', 0, 0.05), at('H4', 1), ln(data, '    slug: event.slug,'), ln(data, '    price: event.price,'));
const dataSave4 = SV(data, mid('H4', 1, 0.1));
data.check(F.DATA_S7, 's7 lib/events');
const h5Evp = mid('H5', 0, 0.06);
R(evp, 'import { events } from', 'import { getPublicEvents } from', mid('H5', 0, 0.14), mid('H5', 0, 0.2), mid('H5', 0, 0.5));
A(evp, '  const list = events.filter(', '  const events = getPublicEvents();\n', mid('H5', 0, 0.62), beatEnd('H5', 0) - 6, {before: true});
const h5Card = mid('H5', 1, 0.05);
R(card, 'type { EventItem }', 'type { PublicEvent }', mid('H5', 1, 0.12), mid('H5', 1, 0.2), mid('H5', 1, 0.42));
R(card, '{ event: EventItem }', '{ event: PublicEvent }', mid('H5', 1, 0.48), mid('H5', 1, 0.55), mid('H5', 1, 0.76));
const cardSave8 = SV(card, mid('H5', 1, 0.82));
const h5Evp2 = mid('H5', 1, 0.86);
const evpSave4 = SV(evp, mid('H5', 1, 0.92));
card.check(F.CARD_S7, 's7 event-card');
evp.check(F.EVENTS_PAGE_S7, 's7 events page');
const h6Card = mid('H6', 0, 0.03);
A(card, 0, UC, mid('H6', 0, 0.07), mid('H6', 0, 0.3));
const cardSave9 = SV(card, mid('H6', 0, 0.36));
DEL(card, UC, mid('H7', 0, 0.2), mid('H7', 0, 0.36), mid('H7', 0, 0.44));
const cardSave10 = SV(card, mid('H7', 0, 0.62));
card.check(F.CARD_S7, 's7 event-card (after the H6 test)');
// Z1/Z2: the recap clicks
const z1Save = mid('Z1', 1, 0.2);
const z1Data = mid('Z1', 1, 0.62);
focusLines(z1Save + 6, z1Data - 4, 1);
focusLines(z1Data + 6, at('Z2', 0), 1);
const z2Fmt = mid('Z2', 0, 0.15);
const z2Data = mid('Z2', 0, 0.55);
focusWord(z2Data + 6, at('Z2', 1), word(data, 'PublicEvent', 0));

// =====================================================================================================================
// File tree (V02NC s22): app/(public)/events open; [slug], components, lib folded until they are needed
// =====================================================================================================================
const DIRS = ['.next', 'app', 'app/(organizer)', 'app/(organizer)/dashboard', 'app/(organizer)/dashboard/_components', PUB, `${PUB}/about`, `${PUB}/events`, `${PUB}/events/past`, NSL, `${NSL}/schedule`, `${NSL}/speakers`, `${PUB}/help`, `${PUB}/help/[[...parts]]`, 'components', 'lib', 'node_modules', 'public'];
const FILES = [
  'app/favicon.ico', 'app/globals.css', 'app/layout.tsx', 'app/not-found.tsx',
  'app/(organizer)/layout.tsx', 'app/(organizer)/dashboard/page.tsx', 'app/(organizer)/dashboard/_components/stat-card.tsx',
  `${PUB}/layout.tsx`, `${PUB}/page.tsx`, `${PUB}/about/page.tsx`, EVP, `${PUB}/events/past/page.tsx`,
  `${NSL}/error.tsx`, `${NSL}/layout.tsx`, `${NSL}/loading.tsx`, `${NSL}/not-found.tsx`, SLUG, `${NSL}/schedule/page.tsx`, `${NSL}/speakers/page.tsx`,
  `${PUB}/help/[[...parts]]/loading.tsx`, `${PUB}/help/[[...parts]]/page.tsx`,
  CARD, SAVEB, 'components/site-header.tsx', 'components/notes-box.tsx', 'components/event-tabs.tsx', 'components/nav-link.tsx', 'components/city-filter.tsx', 'components/search-box.tsx', 'components/help-trail.tsx',
  DATA, 'lib/help.ts',
  GIT, 'AGENTS.md', 'eslint.config.mjs', 'next-env.d.ts', CFG, 'package-lock.json', 'package.json', 'proxy.ts', 'README.md', 'tsconfig.json',
];
const NODES: FsNode[] = [...DIRS.map((p) => ({path: p, dir: true})), ...FILES.map((p) => ({path: p}))];
const mKey2 = mKey;
NODES.push(
  {path: MOVED, naming: mMoved},
  {path: ENV, naming: mEnv},
  {path: KEY, naming: mKey2, gone: keyGone},
  {path: LEAKY, naming: mLeaky, gone: leakyGone},
  {path: FMT, naming: mFmt},
  {path: PRICE, naming: mPrice},
);
const unfoldLib = mid('B1', 1, 0.3);
const FOLDS: Record<string, [number, boolean][]> = {
  lib: [[unfoldLib, true]],
  [NSL]: [[unfoldSlug, true]],
  app: [[foldApp, false]],
};
const TREE = makeTree(NODES, ['app', PUB, `${PUB}/events`], FOLDS);
const MENUS: TreeMenuSpec[] = [
  {m: mMoved, path: 'lib', item: 0, items: NEW_MENU},
  {m: mEnv, path: null, item: 0, items: NEW_MENU},
  {m: mKey, path: 'components', item: 0, items: NEW_MENU},
  {m: mLeaky, path: 'components', item: 0, items: NEW_MENU},
  {m: mKeyDel, path: KEY, item: 9, items: FILE_MENU},
  {m: mLeakyDel, path: LEAKY, item: 9, items: FILE_MENU},
  {m: mFmt, path: 'lib', item: 0, items: NEW_MENU},
  {m: mPrice, path: 'components', item: 0, items: NEW_MENU},
];
void FOLDER_MENU;

// =====================================================================================================================
// Tabs: Episode 3 opens with the events page; files open as the voice opens them
// =====================================================================================================================
const OPENED: [string, number][] = [
  [EVP, -1], [DATA, b1Data], [SLUG, b3Slug], [SAVEB, qoSave], [CARD, qoCard], [CFG, qoCfg], [MOVED, movedOpen], [ENV, envOpen], [GIT, f3Git],
  [KEY, keyOpen], [LEAKY, leakyOpen], [FMT, fmtOpen], [PRICE, priceOpen],
];
const CLOSED: [string, number][] = [[KEY, keyGone], [LEAKY, leakyGone]];
const ACTIVE: [number, string | null][] = [
  [0, EVP], [b1Data, DATA], [b3Slug, SLUG], [b5Evp, EVP], [qoSave, SAVEB], [qoCard, CARD], [d1Save, SAVEB], [d1Card, CARD], [d9Evp, EVP], [d9Save, SAVEB],
  [e1Card, CARD], [e1Save, SAVEB], [e3Card, CARD], [e6Data, DATA], [qoCfg, CFG], [movedOpen, MOVED], [e7bData, DATA], [e7bMoved, MOVED], [e7bData2, DATA], [e7cCfg, CFG],
  [e8Save, SAVEB], [e8Card, CARD], [e8Data, DATA], [envOpen, ENV], [f3Git, GIT], [f3Env, ENV], [keyOpen, KEY], [f5Evp, EVP], [f6Env, ENV], [leakyOpen, LEAKY],
  [f7Evp, EVP], [f10Evp, EVP], [keyGone, LEAKY], [leakyGone, EVP], [fmtOpen, FMT], [priceOpen, PRICE], [g6Card, CARD], [g9Price, PRICE], [g10Card, CARD],
  [h1Card, CARD], [h2Data, DATA], [h5Evp, EVP], [h5Card, CARD], [h5Evp2, EVP], [h6Card, CARD], [z1Save, SAVEB], [z1Data, DATA], [z2Fmt, FMT], [z2Data, DATA],
];
export const V03NA_FAST_TYPING = fastTyping(DOCS);
const TABS_M = makeTabs(DOCS, OPENED, CLOSED, ACTIVE, MODES);

const sceneOf = (f: number) => {
  let id = timing.scenes[0].id;
  for (const s of timing.scenes) if (s.from <= f) id = s.id;
  return id;
};
/** Scenes whose first words are "Save…" for an edit the previous scene typed (B4, E3, E7, F3, F5 "Save it/Save, and…";
 * G11 "Save, and reload"; H4[1] "Save the file"): the save belongs to the new scene, so it is not a spill. */
const VOICED_SAVES = ['B4', 'E3', 'E7', 'F3', 'F5', 'G6B', 'G11', 'H4'];
export const V03NA_SPILL: string[] = [];
for (const d of Object.values(DOCS)) {
  for (const s of d.list) if (sceneOf(s.selectFrom ?? s.typeFrom) !== sceneOf(s.typeTo)) V03NA_SPILL.push(`${d.name} edit @${s.typeFrom} "${s.ins.slice(0, 24).replace(/\n/g, '⏎')}" ${sceneOf(s.typeFrom)}→${sceneOf(s.typeTo)}`);
  for (const sv of d.saves) {
    const prev = d.list.filter((s) => s.typeTo <= sv).pop();
    if (prev && sceneOf(prev.selectFrom ?? prev.typeFrom) !== sceneOf(sv) && sceneOf(sv) !== sceneOf(prev.typeTo) && !VOICED_SAVES.includes(sceneOf(sv))) V03NA_SPILL.push(`${d.name} save @${sv} in ${sceneOf(sv)}, edit in ${sceneOf(prev.typeFrom)}`);
  }
}
void [dataSave1, slugSave, logSave, unlogSave, sbSave1, cardSave1, cardSave2, cardSave3, sbSave2, cardSave4, dataSave2, movedSave, dataSave3, cfgSave, sbSave3, cardSave5, envSave, keySave, evpSave1, leakySave, evpSave2, evpSave3, fmtSave, priceSave1, cardSave6, priceSave2, cardSave7, dataSave4, cardSave8, evpSave4, cardSave9, cardSave10];

// =====================================================================================================================
// The editor's terminal panel: one terminal (dev server ↔ production build and start)
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
const DEV_OUT = (banner: string) => ['', '> event-desk@0.1.0 dev', '> next dev', '', ...lines(banner)];
const START_OUT = ['', '> event-desk@0.1.0 start', '> next start', '', ...lines(F.T_START)];
const CHAIN = 'npm run build && npm run start';
const PANEL: TermStep[] = [];
const cmd = (text: string, show: number, typeFrom: number, typeTo: number, enter: number) => PANEL.push({kind: 'cmd', prompt: P1, text, show, typeFrom, typeTo, enter});
const out = (ls: string[], from: number, to?: number) => PANEL.push({kind: 'out', lines: ls, from, to});
/** A build (streamed), then, if it passed, `next start`'s banner. */
const buildRun = (enter: number, text: string, endBy: number, starts = true) => {
  out(['', ...lines(text)], enter + 6, Math.min(enter + 60, endBy - 20));
  if (starts) out(START_OUT, Math.min(enter + 64, endBy - 14));
  else cmd('', Math.min(enter + 64, endBy - 14), 1e9, 1e9, 1e9);
};
// A2: npm run dev
const a2Dev = typeSpan(mid('A2', 2, 0.42), 11, mid('A2', 2, 0.7));
const a2Enter = mid('A2', 2, 0.76);
cmd('npm run dev', at('A2', 1), a2Dev.from, a2Dev.to, a2Enter);
out(DEV_OUT(F.T_DEV), a2Enter + 8);
// B5: the server log after Events is clicked
const b5Events = mid('B5', 1, 0.3);
out(lines(F.T_B5), b5Events + 8);
// D5: ^C, the chain, the build and start
const d5Stop = mid('D5', 0, 0.76); // pre-voice: "press control C to stop the dev server"
out(['^C'], d5Stop);
const d5Type = typeSpan(mid('D5', 1, 0.3), CHAIN.length, mid('D5', 1, 0.92));
const d5Enter = mid('D5', 1, 0.96);
cmd(CHAIN, d5Stop + 3, d5Type.from, d5Type.to, d5Enter);
buildRun(d5Enter, F.T_D5, beatEnd('D5', 2));
// D8: ^C, up, enter
const d8Stop = mid('D8', 0, 0.76); // pre-voice: "Then press control C to stop the production server"
out(['^C'], d8Stop);
const d8Up = mid('D8', 1, 0.45);
const d8Enter = mid('D8', 1, 0.72);
cmd(CHAIN, d8Stop + 3, d8Up, d8Up, d8Enter);
buildRun(d8Enter, F.T_D8, beatEnd('D8', 1));
// E3: ^C, up, enter
const e3Stop = mid('E3', 1, 0.5); // pre-voice: "Press control C to stop it"
out(['^C'], e3Stop);
const e3Up = mid('E3', 1, 0.75);
const e3Enter = mid('E3', 1, 0.82);
cmd(CHAIN, e3Stop + 3, e3Up, e3Up, e3Enter);
buildRun(e3Enter, F.T_E3, beatEnd('E3', 1) + 20);
// E7: ^C, up, enter: the config fails to load
const e7Stop = mid('E7', 0, 0.22); // retake r2: "control C" now comes early in E7[0]
out(['^C'], e7Stop);
const e7Up = mid('E7', 0, 0.72);
const e7Enter = mid('E7', 0, 0.82);
cmd(CHAIN, e7Stop + 3, e7Up, e7Up, e7Enter);
buildRun(e7Enter, F.T_E7, at('E7', 1) + 30, false);
// E7C: up, enter: the import trace
const e7cUp = mid('E7C', 1, 0.2);
const e7cEnter = mid('E7C', 1, 0.28);
PANEL.pop(); // the empty prompt after E7 becomes this command
cmd(CHAIN, Math.min(e7Enter + 64, at('E7', 1) + 16), e7cUp, e7cUp, e7cEnter);
buildRun(e7cEnter, F.T_E7C, mid('E7C', 1, 0.75), false);
// E9: up, enter: passes, starts
const e9Up = mid('E9', 0, 0.25);
const e9Enter = mid('E9', 0, 0.35);
PANEL.pop();
cmd(CHAIN, Math.min(e7cEnter + 64, mid('E7C', 1, 0.75) - 14), e9Up, e9Up, e9Enter);
buildRun(e9Enter, F.T_E9, beatEnd('E9', 0));
// E10: ^C, npm run dev
const e10Stop = mid('E10', 1, 0.14); // pre-voice: "Press control C to stop the server"
out(['^C'], e10Stop);
const e10Dev = typeSpan(mid('E10', 1, 0.5), 11, mid('E10', 1, 0.8));
const e10Enter = mid('E10', 1, 0.84);
cmd('npm run dev', e10Stop + 3, e10Dev.from, e10Dev.to, e10Enter);
out(DEV_OUT(F.T_DEV), e10Enter + 8);
// F3: the env file is loaded (the save in F3[0])
out(['', ...lines(F.T_F3)], envSave + 20);
// H6: ^C, up twice, enter
const h6Stop = mid('H6', 0, 0.56); // pre-voice: "Then press control C"
out(['^C'], h6Stop);
const h6Up = mid('H6', 0, 0.76);
const h6Enter = mid('H6', 0, 0.9);
cmd(CHAIN, h6Stop + 3, h6Up, h6Up, h6Enter);
buildRun(h6Enter, F.T_H6, beatEnd('H6', 0) + 40);
// H7: ^C, npm run dev
const h7Stop = mid('H7', 1, 0.14); // pre-voice: "Press control C to stop the production server"
out(['^C'], h7Stop);
const h7Dev = typeSpan(mid('H7', 1, 0.5), 11, mid('H7', 1, 0.8));
const h7Enter = mid('H7', 1, 0.84);
cmd('npm run dev', h7Stop + 3, h7Dev.from, h7Dev.to, h7Enter);
out(DEV_OUT(F.T_DEV_ENV || F.T_DEV), h7Enter + 8);

const PANEL_COLS = 86;
const PANEL_VIS = 14;
const PANEL_TOP_ROW = 3;
const rowsOf = (ls: string[]) => ls.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / PANEL_COLS)), 0);
const scrollTo = (afterLs: string[], needleRowsBelow: number) => Math.max(0, needleRowsBelow + rowsOf(afterLs) - (PANEL_VIS - 1 - PANEL_TOP_ROW));
const below = (text: string, needle: string) => {
  const ls = ['', ...lines(text)];
  const i = ls.findIndex((l) => l.includes(needle));
  if (i < 0) throw new Error('panel: not found ' + needle);
  return rowsOf(ls.slice(i + 1)) + 1;
};
const PROMPT_AFTER = [''];
const PANEL_FOCUS: Span<string>[] = [
  {from: b5Events + 14, to: at('B6', 0), v: 'rendering events page'},
  {from: mid('E7', 1, 0.08), to: mid('E7', 1, 0.55), v: 'Failed to load next.config.ts'},
  {from: mid('E7', 1, 0.55), to: at('E7', 2), v: "Error: Cannot find module 'server-only'"},
  {from: mid('E7C', 1, 0.8), to: at('E7C', 2), v: 'You\'re importing a module that depends on "server-only"'},
  {from: mid('E7C', 2, 0.05), to: mid('E7C', 2, 0.28), v: './app/(public)/events/page.tsx [Server Component]'},
  {from: mid('E7C', 2, 0.28), to: mid('E7C', 2, 0.5), v: './components/event-card.tsx [Server Component]'},
  {from: mid('E7C', 2, 0.5), to: mid('E7C', 2, 0.72), v: './components/save-button.tsx [Client Component Browser]'},
  {from: mid('E7C', 2, 0.72), to: at('E8', 0), v: './lib/events.ts [Client Component Browser]'},
  {from: envSave + 26, to: at('F4', 0), v: 'Reload env: .env.local'},
];
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  [mid('E7', 1, 0.02), scrollTo(PROMPT_AFTER, below(F.T_E7, 'Failed to load next.config.ts'))],
  [e7cUp - 2, 0],
  [mid('E7C', 1, 0.74), scrollTo(PROMPT_AFTER, below(F.T_E7C, 'Error: You\'re importing'))],
  // the Browser list sits at the bottom of the panel, so the SSR list (same [Server Component] lines) stays out of view
  [mid('E7C', 2, 0.02), scrollTo(PROMPT_AFTER, below(F.T_E7C, 'Client Component Browser:') - 4 + 7)],
  [e9Up - 2, 0],
];

// =====================================================================================================================
// Browser: real captures, the address bar, one focus box
// =====================================================================================================================
const V = (n: string) => `lessons/V03NA/${n}.png`;
const U = 'localhost:3000';
const VS_URL = 'view-source:' + U + '/events';
const VIEW_1280: Rect = {x: 0, y: 0, w: 1280, h: 800};
const F640 = VIEW_640_FULL;
type VSKey = keyof typeof F.VIEW_SOURCE;
const VS = F.VIEW_SOURCE as unknown as Record<string, {count: number; shots: {file: string; rect: (Rect & {text: string}) | null}[]}>;
/** The crop of a view-source capture: around the match (full browser), or a narrow column (split). */
const vsView = (r: Rect | null, split = false): Rect => {
  if (split) {
    const w = 520;
    const x = r && r.x + r.w + 30 > w ? Math.max(0, Math.min(1280 - w, r.x + r.w / 2 - w / 2)) : 0;
    return {x, y: r ? Math.max(0, r.y - 180) : 0, w, h: 584};
  }
  // pre-voice review v3: zoomed ~1.45x (was 1100 × 550) so the source text reads larger; same 2:1 shape
  const w = 760;
  const h = 380;
  // keep the line starts in view (x 0) whenever the match fits; otherwise centre it
  const x = r && r.x + r.w + 40 > w ? Math.max(0, Math.min(1280 - w, r.x + r.w / 2 - w / 2)) : 0;
  return {x, y: r ? Math.max(0, Math.min(800 - h, r.y - 140)) : 0, w, h};
};
const vsShot = (k: VSKey, i: number, split = false): {src: string; view: Rect; match: Rect | null} => {
  const s = VS[k].shots[i];
  return {src: V(s.file.replace(/\.png$/, '')), view: vsView(s.rect, split), match: s.rect};
};
/** Before the search: the same real capture without a match (Chrome's own top-of-source view had Line wrap off then). */
const vsTop = (k: VSKey, split = false) => ({...vsShot(k, 0, split), match: null});
const HP = {events: {x: 100, y: 28}};
const MEETUP = {x: 120, y: 270};
const SAVES = [{x: 80, y: 358}, {x: 376, y: 358}, {x: 80, y: 525}, {x: 376, y: 525}];
const SAVE_BOX = (p: {x: number; y: number}): Rect => ({x: p.x - 34, y: p.y - 20, w: 70, h: 40});
const BADGE = {x: 92, y: 761};
const INCL_TAX = {x: 157, y: 350};

const URLS: UrlStep[] = [{at: 0, text: U + '/events'}];
const URL_TYPING: Span<boolean>[] = [];
const setUrl = (f: number, text: string) => URLS.push({at: f, text});
const SHOTS: Shot[] = [[0, 'lessons/V02NC/z1-back.png', VIEW_640, S640]];
const shot = (f: number, src: string | null, view: Rect = VIEW_640, size = S640) => SHOTS.push([f, src, view, size]);
// view-source state: [from, to) a source tab is open; find bar and match per frame
type VSState = {from: number; to: number; split?: boolean; query: string; typeFrom: number; typeTo: number; findOpen: number; steps: {at: number; count: string; match: Rect | null}[]};
const SOURCES: VSState[] = [];

// A2 b0 (fix round v3-r1, review S1): the recap on Episode 2's end state: the city chips, then React Meetup's page
// (tabs, notes box). a3-meetup is the real capture of the same page at the start of this part.
const a2Meetup = mid('A2', 0, 0.6); // "Each event got its own page"
setUrl(a2Meetup + 4, U + '/events/react-meetup');
shot(a2Meetup + 8, V('a3-meetup'));
// A3: a fresh browser, /events typed; React Meetup
shot(at('A3', 0), null);
URLS.push({at: at('A3', 0), text: ''});
const a3Type = typeSpan(mid('A3', 0, 0.22), (U + '/events').length, mid('A3', 0, 0.5));
URLS.push({at: a3Type.from, to: a3Type.to, text: U + '/events', from: ''});
URL_TYPING.push({from: at('A3', 0) + 4, to: mid('A3', 0, 0.55), v: true});
const a3Enter = mid('A3', 0, 0.55);
shot(a3Enter + 8, V('a3-events'));
const a3Meetup = mid('A3', 1, 0.6);
setUrl(a3Meetup + 4, U + '/events/react-meetup');
shot(a3Meetup + 8, V('a3-meetup'));
// B4: the venue (HMR after the save)
shot(slugSave + 15, V('b4-event-venue'));
// B5: Events in the header
setUrl(b5Events + 4, U + '/events');
shot(b5Events + 8, V('b6-events-with-log'));
// B6: DevTools, Console
const devConOpen = mid('B6', 0, 0.45);
const devConClick = mid('B6', 0, 0.8);
const devConClose = mid('B7', 0, 0.25);
// B7: right-click → View Page Source; ⌘F "React Meetup"; Enter (2/2); B8 Enter (1/2); B9 scroll
const PAGE_MENU = ['Back', 'Forward', 'Reload', '-', 'Save As…', 'Print…', 'Cast…', 'Translate to English', '-', 'View Page Source', 'Inspect'];
const VS_ITEM = 9;
type PM = {open: number; hi: number; click: number; at: {x: number; y: number}; rect: Rect};
const PMENUS: PM[] = [];
const pageMenu = (open: number, hi: number, clk: number, rect: Rect, x: number, y: number) => PMENUS.push({open, hi, click: clk, at: {x, y}, rect});
const b7Menu = {open: mid('B7', 0, 0.62), hi: mid('B7', 0, 0.78), click: mid('B7', 0, 0.88)};
pageMenu(b7Menu.open, b7Menu.hi, b7Menu.click, BR_FULL, 900, 420);
const b7Src = b7Menu.click + 4;
const B7T = vsTop('b7-src');
shot(b7Src, B7T.src, B7T.view, S1280);
const b7Find = {open: mid('B7', 1, 0.45), ...typeSpan(mid('B7', 1, 0.55), 12, mid('B7', 1, 0.92))};
const b7a = vsShot('b7-src', 0);
const b7b = vsShot('b7-src', 1);
shot(b7Find.to, b7a.src, b7a.view, S1280);
const b7Enter1 = mid('B7', 2, 0.45);
shot(b7Enter1, b7b.src, b7b.view, S1280);
const b8Enter = mid('B8', 0, 0.35);
shot(b8Enter, b7a.src, b7a.view, S1280);
const b9Up = mid('B9', 0, 0.55);
shot(b9Up, b7b.src, b7b.view, S1280);
const b9Down = mid('B9', 1, 0.3);
shot(b9Down, b7a.src, b7a.view, S1280);
const b7Close = at('C1', 0) + 2;
SOURCES.push({
  from: b7Src, to: b7Close, query: 'React Meetup', typeFrom: b7Find.from, typeTo: b7Find.to, findOpen: b7Find.open,
  steps: [{at: b7Find.to, count: '1/2', match: null}, {at: b7Enter1, count: '2/2', match: b7b.match}, {at: b8Enter, count: '1/2', match: b7a.match}, {at: b9Up, count: '1/2', match: null}, {at: b9Down, count: '1/2', match: b7a.match}],
});
SOURCES[0].steps[0].match = b7a.match;
setUrl(b7Src, VS_URL);
setUrl(b7Close, U + '/events');
shot(b7Close, V('b6-events-with-log'));
// C4: the page (s2), then View Page Source, 4 matches
shot(cardSave1 + 15, V('c4-events-s2'));
const c4Menu = {open: mid('C4', 2, 0.4), hi: mid('C4', 2, 0.5), click: mid('C4', 2, 0.58)};
pageMenu(c4Menu.open, c4Menu.hi, c4Menu.click, BR_FULL, 900, 420);
const c4Src = c4Menu.click + 4;
const C5T = vsTop('c5-src');
shot(c4Src, C5T.src, C5T.view, S1280);
const c4Find = {open: mid('C4', 2, 0.64), ...typeSpan(mid('C4', 2, 0.68), 12, mid('C4', 2, 0.97))};
const c5 = [0, 1, 2, 3].map((i) => vsShot('c5-src', i));
/** Match 2 wraps: "React" ends row 1, "Meetup" starts row 2 (the capture's rect is the union of both rows). */
const C5_U = c5[1].match!;
const C5_CH = c5[0].match!.w / 12;
// fix round v3-r1: row 1 ends with "React " (the wrapped space is the last cell), so "React" ends one cell before the
// rect's right edge (ink 870.5–907.5 on c5-src-2; before, the highlight showed "eact ")
const C5_P1: Rect = {x: C5_U.x + C5_U.w - 6 * C5_CH, y: C5_U.y, w: 5 * C5_CH, h: 15};
const C5_P2: Rect = {x: C5_U.x, y: C5_U.y + 15, w: 6 * C5_CH, h: 15};
c5[1] = {...c5[1], match: C5_P1, view: {...c5[1].view, x: 1280 - c5[1].view.w}}; // pre-voice zoom: keep the row end ("React", $Lf8, title) in view
// v3: during C4's pause point the HTML rows (with the button's aria-label, the answer) stay below the crop
const C4_VIEW: Rect = {...c5[0].view, y: Math.max(0, c5[0].match!.y - 340)};
shot(c4Find.to, c5[0].src, C4_VIEW, S1280);
const c5Enters = [mid('C5', 0, 0.2), mid('C5', 0, 0.36), mid('C5', 0, 0.72)];
shot(c5Enters[0], c5[1].src, c5[1].view, S1280);
shot(c5Enters[1], c5[2].src, c5[2].view, S1280);
shot(c5Enters[2], c5[3].src, c5[3].view, S1280);
const c6Enters = [mid('C6', 0, 0.3), mid('C6', 0, 0.7)];
shot(c6Enters[0], c5[0].src, c5[0].view, S1280);
shot(c6Enters[1], c5[1].src, c5[1].view, S1280);
const c7Close = mid('C7', 1, 0.4);
SOURCES.push({
  from: c4Src, to: c7Close, query: 'React Meetup', typeFrom: c4Find.from, typeTo: c4Find.to, findOpen: c4Find.open,
  steps: [
    {at: c4Find.to, count: '1/4', match: c5[0].match}, {at: c5Enters[0], count: '2/4', match: c5[1].match}, {at: c5Enters[1], count: '3/4', match: c5[2].match},
    {at: c5Enters[2], count: '4/4', match: c5[3].match}, {at: c6Enters[0], count: '1/4', match: c5[0].match}, {at: c6Enters[1], count: '2/4', match: c5[1].match},
  ],
});
setUrl(c4Src, VS_URL);
setUrl(c7Close, U + '/events');
shot(c7Close, V('c4-events-s2'), VIEW_640, S640);
// D4: "use client" on the card (dev; looks the same)
shot(cardSave2 + 15, V('d4-card-use-client'));
// D6: production: reload, View Page Source, 00000 (8 matches)
const d6Reload = mid('D6', 0, 0.22);
shot(d6Reload + 2, null, VIEW_1280, S1280);
shot(d6Reload + 10, V('d7-prod-network'), VIEW_1280, S1280);
const d6Menu = {open: mid('D6', 0, 0.42), hi: mid('D6', 0, 0.52), click: mid('D6', 0, 0.6)};
pageMenu(d6Menu.open, d6Menu.hi, d6Menu.click, BR_FULL, 1100, 520);
const d6Src = d6Menu.click + 4;
const D6T = vsTop('d6-src');
shot(d6Src, D6T.src, D6T.view, S1280);
const d6Find = {open: mid('D6', 0, 0.72), ...typeSpan(mid('D6', 0, 0.76), 5, mid('D6', 0, 0.96))};
const d6a = vsShot('d6-src', 0);
shot(d6Find.to, d6a.src, d6a.view, S1280);
const d7Close = mid('D7', 0, 0.3);
SOURCES.push({from: d6Src, to: d7Close, query: '00000', typeFrom: d6Find.from, typeTo: d6Find.to, findOpen: d6Find.open, steps: [{at: d6Find.to, count: `1/${VS['d6-src'].count}`, match: d6a.match}]});
setUrl(d6Src, VS_URL);
setUrl(d7Close, U + '/events');
shot(d7Close, V('d7-prod-network'), VIEW_1280, S1280);
// D7: DevTools Network, reload
const devNetOpen = mid('D7', 0, 0.45);
const d7Reload = mid('D7', 0, 0.8);
shot(d7Reload + 2, null, VIEW_1280, S1280);
shot(d7Reload + 10, V('d7-prod-network'), VIEW_1280, S1280);
const devNetClose = at('D8', 0) + 4;
// D8: View Page Source on the rebuilt page: no matches
const d8Menu = {open: mid('D8', 2, 0.08), hi: mid('D8', 2, 0.16), click: mid('D8', 2, 0.24)};
pageMenu(d8Menu.open, d8Menu.hi, d8Menu.click, BR_FULL, 1100, 520);
const d8Src = d8Menu.click + 4;
const d8a = vsShot('d8-src', 0);
shot(d8Src, d8a.src, d8a.view, S1280);
const d8Find = {open: mid('D8', 2, 0.32), ...typeSpan(mid('D8', 2, 0.36), 5, mid('D8', 2, 0.5))};
const d9Close = at('D9', 0);
SOURCES.push({from: d8Src, to: d9Close, query: '00000', typeFrom: d8Find.from, typeTo: d8Find.to, findOpen: d8Find.open, steps: [{at: d8Find.to, count: '0/0', match: null}]});
setUrl(d8Src, VS_URL);
setUrl(d9Close, U + '/events');
shot(d9Close, V('c4-events-s2'), VIEW_640, S640); // the s2 page (production looks the same; the dev badge is cropped)
// E3: production with the shortcut
// pre-voice review v3: the 2-column capture at the split width (the shortcut looks the same as s2; production, dev badge cropped as in D9)
shot(at('E3', 2), V('c4-events-s2'), VIEW_640, S640);
// E4: DevTools Search
// fix round v3-r1 (publish review v3 S2): the panel grows first (15 frames, the 640 capture scales with it), then the
// full-width capture cross-fades in; before, the 1280 capture was drawn shrunk inside the half-width panel for ~2 s
shot(mid('E4', 0, 0.2) + 16, V('e4-prod-shortcut'), VIEW_1280, S1280);
const devSearchOpen = mid('E4', 0, 0.62);
const e4Type = typeSpan(mid('E4', 1, 0.15), 5, mid('E4', 1, 0.6));
const e4Enter = mid('E4', 1, 0.72);
const devSearchClose = mid('E6', 0, 0.35);
// F5: KeyStatus (HMR after the save)
shot(evpSave1 + 15, V('f5-key-status'));
// F8: LeakyKey; View Page Source (split): test_FAKE
const f8Reload = mid('F8', 0, 0.06); // RETAKE-QUEUE: "Reload the page." (the hydration badge needs a real load)
shot(f8Reload + 2, null, VIEW_640, S640);
shot(f8Reload + 10, V('f8-leaky-key'), F640, S640); // the whole capture: the red badge is in view
const f8Menu = {open: mid('F8', 2, 0.25), hi: mid('F8', 2, 0.36), click: mid('F8', 2, 0.44)};
pageMenu(f8Menu.open, f8Menu.hi, f8Menu.click, BR_SPLIT, 320, 380);
const f8Src = f8Menu.click + 4;
const F8T = vsTop('f8-src', true);
shot(f8Src, F8T.src, F8T.view, S1280);
const f8Find = {open: mid('F8', 2, 0.52), ...typeSpan(mid('F8', 2, 0.58), 9, mid('F8', 2, 0.94))};
const f8a = vsShot('f8-src', 0, true);
shot(f8Find.to, f8a.src, f8a.view, S1280);
const f9Close = mid('F9', 0, 0.3);
SOURCES.push({from: f8Src, to: f9Close, split: true, query: 'test_FAKE', typeFrom: f8Find.from, typeTo: f8Find.to, findOpen: f8Find.open, steps: [{at: f8Find.to, count: '1/1', match: f8a.match}]});
setUrl(f8Src, VS_URL);
setUrl(f9Close, U + '/events');
shot(f9Close, V('f8-leaky-key'), F640, S640);
const f9Badge = mid('F9', 0, 0.62);
shot(f9Badge + 6, V('f9-hydration-overlay'), F640, S640);
// F10: the cards again (no overlay)
shot(evpSave3 + 15, V('f10-events-s5'));
// G6: the function prop: the dev dialog opens by itself (a runtime error while rendering)
// pre-voice review v3: zoomed ~1.23x to the message and the format={function formatPrice} line (same 0.89 shape as VIEW_640)
const G6_VIEW: Rect = {x: 50, y: 160, w: 520, h: 585};
shot(cardSave6 + 15, V('g6-function-prop'), G6_VIEW, S640);
// G11: reload, prices, Include tax
const g11Reload = mid('G11', 0, 0.7);
shot(g11Reload + 2, null, VIEW_640, S640);
shot(g11Reload + 10, V('g11-prices'));
const g11Tax = mid('G11', 1, 0.6);
shot(g11Tax + 4, V('g11-include-tax'));
// H5: s7 (HMR after the save)
shot(evpSave4 + 15, V('h5-events-s7'));
// H6: production, View Page Source: no matches
const h6Menu = {open: mid('H6B', 0, 0.2), hi: mid('H6B', 0, 0.27), click: mid('H6B', 0, 0.33)}; // the pointer starts 24 frames before: after H6's pause label
pageMenu(h6Menu.open, h6Menu.hi, h6Menu.click, BR_FULL, 900, 420);
const h6Src = h6Menu.click + 4;
const h6a = vsShot('h6-src', 0);
shot(h6Src, h6a.src, h6a.view, S1280);
const h6Find = {open: mid('H6B', 0, 0.38), ...typeSpan(mid('H6B', 0, 0.42), 5, mid('H6B', 0, 0.6))};
const h7Close = at('Z1', 0);
SOURCES.push({from: h6Src, to: h7Close, query: '00000', typeFrom: h6Find.from, typeTo: h6Find.to, findOpen: h6Find.open, steps: [{at: h6Find.to, count: '0/0', match: null}]});
setUrl(h6Src, VS_URL);
setUrl(h7Close, U + '/events');
shot(h7Close, V('h5-events-s7'));
URLS.sort((a, b) => a.at - b.at);
SHOTS.sort((a, b) => a[0] - b[0]);

const srcAt = (f: number) => SOURCES.find((s) => f >= s.from && f < s.to) ?? null;
const findState = (f: number) => {
  const s = srcAt(f);
  if (!s || f < s.findOpen) return null;
  const st = s.steps.filter((x) => f >= x.at).pop();
  return {s, query: typedPart(s.query, {from: s.typeFrom, to: s.typeTo}, f), typing: f < s.typeTo + 15, count: st ? st.count : '', match: st ? st.match : null};
};
/** The find bar outlined when it says there are no matches (D8, H6). */
const NO_MATCH_FOCUS: Span<boolean>[] = [
  {from: d8Find.to + 10, to: at('D9', 0), v: true},
  {from: h6Find.to + 10, to: at('H6B', 1) + 40, v: true},
];

const BROWSER_FOCUS: Span<Rect>[] = [
  // A2 b0 recap (fix round v3-r1): measured on z1-back.png (chips: borders y 191–224.5, x 32–385) and a3-meetup.png
  // (tabs text y 146.5–158, x 32.5–269; notes card border y 334.5–561, x 32–608)
  {from: mid('A2', 0, 0.42), to: mid('A2', 0, 0.58), v: {x: 32, y: 191, w: 353, h: 34, pad: 4} as Rect}, // "filter by city"
  {from: mid('A2', 0, 0.66), to: mid('A2', 0, 0.71), v: {x: 32, y: 146, w: 238, h: 13, pad: 4} as Rect}, // "with tabs"
  {from: mid('A2', 0, 0.71), to: mid('A2', 0, 0.86), v: {x: 32, y: 334, w: 576, h: 228, pad: 3} as Rect}, // "a box for notes"
  {from: mid('B4', 0, 0.5), to: at('B4', 1), v: {x: 28, y: 226, w: 240, h: 20}}, // the venue line
  ...[0, 1, 2, 3].map((i) => ({from: mid('C1', 1, 0.2 + i * 0.18), to: mid('C1', 1, 0.36 + i * 0.18), v: SAVE_BOX(SAVES[i])})),
  {from: mid('F5', 1, 0.3), to: at('F5', 2), v: {x: 28, y: 126, w: 210, h: 22}}, // Tickets: connected
  {from: mid('F8', 0, 0.3), to: at('F8', 1), v: {x: 28, y: 156, w: 210, h: 44}}, // Site / Key (pre-voice: 6 px lower, clear of "Tickets: connected")
  {from: mid('F9', 0, 0.8), to: at('F9', 1), v: {x: 70, y: 185, w: 500, h: 70}}, // the overlay's title
  {from: mid('F9', 1, 0.3), to: at('F9', 2), v: {x: 76, y: 670, w: 486, h: 26}}, // - sk_test_FAKE
  {from: mid('G6B', 0, 0.55), to: at('G6B', 1), v: {x: 70, y: 185, w: 490, h: 110}}, // the message and format={function formatPrice}
  {from: g11Tax + 10, to: at('G11', 2), v: {x: 44, y: 336, w: 64, h: 28}}, // ₹588.82
];
// the B7–F8 outlines on the view-source text. Fix round v3-r1 (publish review v3 M1–M5): every box is one line tall,
// measured on the capture's real pixels (2x PNGs scanned with PIL; lines are 15 px apart, the glyphs of a line whose
// box starts at y sit at y+2 … y+14, the neighbours' ink ends at y-1 and starts at y+16). Each box uses the kit's
// opt-in tight `pad` (border 4 px outside the rect), so it fits between the lines and never crosses one.
const c5m = c5.map((x) => x.match!);
const CHAR = c5m[0].w / 12; // 7.83 px: the monospace cell
/** One text line of a view-source capture: from cell x0 to cell x1, the glyph band starting at inkTop (measured). */
const VS_LINE = (x0: number, x1: number, inkTop: number): Rect & {pad: number} => ({x: x0 - 0.5, y: inkTop - 0.5, w: x1 - x0 + 1, h: 12.5, pad: 0.5});
/** A match widened by n cells to the left and m cells to the right, on its own line. */
const VS_AROUND = (r: Rect, inkTop: number, n = 0, m = 0) => VS_LINE(r.x - n * CHAR, r.x + r.w + m * CHAR, inkTop);
// B7 b2–b4: the heading match "React Meetup" (b7-src-2: glyphs 574.5–587, ink x 815.5–908)
const B7_HEAD = VS_AROUND(b7b.match!, 574.5);
// B8 b0–b1: the payload match with its key, \"children\":\"React Meetup\" (b7-src-1: 15 cells before, 2 after; glyphs 302–314)
const B8_CHILD = VS_AROUND(b7a.match!, 302, 15, 2);
// B8 b2: the same line, widened sideways only (the visible part of the row: ink x 522–1171.5; the crop starts at 520)
const B8_ROW = VS_LINE(523, 1172, 302);
/** C6: the payload row of match 2 (c5-src-2: row 1 ends with "React " (the wrapped space is the last cell, x 916.4);
 * "React" ink 870.5–907.5, so its cells end one cell before the row end; glyphs 302–313.5). */
const C6_ROW_END = C5_U.x + C5_U.w - CHAR;
const C6_REACT = C6_ROW_END - 5 * CHAR;
const C6_PROP_X = C6_REACT - '{\\"title\\":\\"'.length * CHAR; // {\"title\":\"  (13 cells)
const C6_REF_X = C6_PROP_X - '$Lf8\\",null,'.length * CHAR; // $Lf8\",null,  (12 cells)
const C6_ENTRY_X = C6_REF_X - '[\\"$\\",\\"'.length * CHAR; // [\"$\",\"  (9 cells)
const C6_ENTRY = VS_LINE(C6_ENTRY_X, C6_ROW_END, 302); // b0: the entry [\"$\",\"$Lf8\",null,{\"title\":\"React
const C6_REF = VS_LINE(C6_REF_X, C6_REF_X + 4 * CHAR, 302); // b1: $Lf8
const C6_PROP = VS_LINE(C6_PROP_X, C6_ROW_END, 302); // b1: {\"title\":\"React
// D6 b1: the whole phone value \"organizerPhone\":\"+91 00000 00001\" (d6-src-1: 25 cells before 00000, 8 after; glyphs 302–314)
const D6_PHONE = VS_AROUND(d6a.match!, 302, 25, 8);
// F8 b3: Key: <!-- -->sk_test_FAKE (f8-src-1: 16 cells before test_FAKE; glyphs 302–314)
const F8_KEY = VS_AROUND(f8a.match!, 302, 16, 0);
BROWSER_FOCUS.push(
  {from: b7Enter1 + 8, to: at('B8', 0), v: B7_HEAD},
  {from: b8Enter + 8, to: at('B8', 2), v: B8_CHILD},
  {from: mid('B8', 2, 0.15), to: at('B9', 0), v: B8_ROW},
  {from: c5Enters[1] + 8, to: c5Enters[2], v: VS_AROUND(c5m[2], 544.5)}, // c5-src-3: glyphs 544.5–557
  {from: c5Enters[2] + 8, to: at('C6', 0), v: VS_AROUND(c5m[3], 559.5)}, // c5-src-4: glyphs 559.5–571.5
  {from: c6Enters[1] + 8, to: at('C6', 1), v: C6_ENTRY},
  {from: mid('C6', 1, 0.1), to: mid('C6', 1, 0.55), v: C6_REF},
  {from: mid('C6', 1, 0.55), to: at('C6', 2), v: C6_PROP},
  {from: d6Find.to + 8, to: at('D6', 2), v: D6_PHONE},
  {from: f8Find.to + 8, to: at('F9', 0), v: F8_KEY},
);
BROWSER_FOCUS.sort((a, b) => a.from - b.from);
const URL_FOCUS: Span<boolean>[] = [{from: a3Enter + 10, to: at('A3', 1), v: true}];
const tabTitle = (f: number) => {
  const s = SHOTS.filter((x) => x[0] <= f).pop();
  if (s && s[1] && /g6-function-prop/.test(s[1])) return 'localhost:3000';
  if (s && s[1] === null && f >= at('A3', 0) && f < a3Enter + 8) return 'New Tab';
  return 'Event Desk';
};

// =====================================================================================================================
// DevTools drawn over the page: Console (B6), Network (D7), Search (E4). Lines, rows and hits are real records.
// =====================================================================================================================
const stripFmt = (s: string) => s.replace(/%c/g, '');
const CONSOLE_LINES: ConsoleLineB[] = (F.CONSOLE_B6 as {type: string; args: string[]}[]).map((c) => {
  if (c.args.length >= 3 && c.args[0].startsWith('%c%s%c')) return {kind: 'log', badge: c.args[2], text: c.args[0].replace('%c%s%c ', '')};
  return {kind: c.type === 'info' ? 'info' : 'log', text: stripFmt(c.args[0])};
});
const NET = F.NET_D7 as unknown as NetRow[];
const HITS = (F.SEARCH_E4 as {hits: SearchHit[]}).hits;
const devGeom = (f: number, h: number, tall = 0) => {
  const full = layoutAt(MODES, f).mode === 'browser';
  const ph = h - 114;
  return {k: 1, top: full ? (tall ? ph - tall : 372) : ph - (tall || 300), bottom: ph};
};
const conShown = (f: number) => f >= devConOpen && f < devConClose;
const netShown = (f: number) => f >= devNetOpen && f < devNetClose;
const searchShown = (f: number) => f >= devSearchOpen && f < devSearchClose;
const netFocus = (f: number): {focus: [number, number] | null; scroll: number} => {
  if (f >= mid('D7', 1, 0.08) && f < mid('D7', 1, 0.45)) return {focus: [0, 0], scroll: 0};
  if (f >= mid('D7', 1, 0.45) && f < at('D7', 2)) return {focus: [4, 9], scroll: 2};
  return {focus: null, scroll: f >= mid('D7', 1, 0.45) ? 2 : 0};
};
const QO_W = 720;
const qoAt = (f: number) => QOS.find((q) => f >= q.open && f < q.enter) ?? null;
const browserOverlay = (f: number, w: number, h: number) => {
  const els: React.ReactNode[] = [];
  if (conShown(f)) {
    const g = devGeom(f, h, 300);
    els.push(<DevToolsConsoleB key="con" w={w} top={g.top} bottom={g.bottom} lines={f >= devConClick ? CONSOLE_LINES : []} on={f >= devConClick ? 'Console' : 'Elements'} badgeFocus={f >= mid('B6', 1, 0.35) && f < at('B6', 3)} k={g.k} opacity={Math.min(1, (f - devConOpen) / 6)} />);
  }
  if (netShown(f)) {
    const g = devGeom(f, h);
    const nf = netFocus(f);
    els.push(<DevToolsNetwork key="net" w={w} top={g.top} bottom={g.bottom} f={f} rows={f >= d7Reload ? NET : []} rowsFrom={d7Reload + 6} focus={nf.focus} scroll={nf.scroll} k={g.k} opacity={Math.min(1, (f - devNetOpen) / 6)} />);
  }
  if (searchShown(f)) {
    const g = devGeom(f, h, 420);
    const q = typedPart('00000', e4Type, f);
    els.push(<DevToolsSearch key="search" w={w} top={g.top} bottom={g.bottom} query={q} typing={f < e4Enter} hits={f >= e4Enter + 6 ? HITS : null} needle="00000" focus={f >= mid('E4', 2, 0.35) && f < at('E5', 0) ? 2 : null} opacity={Math.min(1, (f - devSearchOpen) / 6)} />);
  }
  for (const m of PMENUS)
    if (f >= m.open && f < m.click + 2) {
      const sx = m.at.x;
      const sy = m.at.y;
      els.push(<PageMenu key={`pm${m.open}`} x={sx} y={sy} items={PAGE_MENU} hi={f >= m.hi ? VS_ITEM : undefined} opacity={Math.min(1, (f - m.open) / 4)} />);
    }
  const fsx = findState(f);
  if (fsx && fsx.match === C5_P1) {
    const s = SHOTS.filter((x) => x[0] <= f).pop()!;
    const p = shotToWindow(w, h, s[2], C5_P2.x, C5_P2.y);
    els.push(<div key="m2" style={{position: 'absolute', left: p.x - 2, top: p.y - 114 - 2, width: C5_P2.w * p.scale + 4, height: C5_P2.h * p.scale + 4, background: 'rgba(255,150,50,0.55)', borderRadius: 2}} />);
  }
  if (NO_MATCH_FOCUS.some((s) => f >= s.from && f < s.to)) els.push(<Ring key="nm" x={w - 24 - 470 - 6} y={6 - 6} w={482} h={74} />);
  return els.length ? <>{els}</> : null;
};
/** The page menu item in screen coordinates (for the pointer). */
const pageMenuItem = (m: PM) => {
  let y = 6;
  for (let i = 0; i < VS_ITEM; i++) y += PAGE_MENU[i] === '-' ? 11 : 40;
  return {x: m.rect.x + m.at.x + 140, y: m.rect.y + 114 + m.at.y + y + 20};
};

// =====================================================================================================================
// The one label
// =====================================================================================================================
const PASTE = 'Paste from the description:  ⌘ V  /  Ctrl + V';
const LABELS: Span<string>[] = [
  {from: at('A1', 0) + 4, to: at('A1', 1), v: 'Part 1 · What crosses the line'},
  {from: mid('A2', 1, 0.5), to: beatEnd('A2', 1) - 4, v: 'Ctrl + `'},
  {from: at('B1', 0), to: at('B1', 1), v: 'Chapter 1 · What the browser receives'},
  {from: b3Paste[0] - 10, to: b3Paste[2] + 30, v: PASTE},
  {from: mid('B6', 0, 0.25), to: mid('B6', 0, 0.75), v: '⌥ ⌘ I   /   Ctrl + Shift + I'},
  {from: mid('B7', 0, 0.55), to: beatEnd('B7', 0) - 4, v: 'Right-click  →  View Page Source'},
  {from: mid('B7', 1, 0.4), to: beatEnd('B7', 1) - 4, v: '⌘ F   /   Ctrl + F'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Chapter 2 · Passing data to a client component'},
  {from: mid('C1', 2, 0.5), to: beatEnd('C1', 2) - 4, v: '⌘ P   /   Ctrl + P'},
  {from: at('D1', 0), to: at('D1', 1), v: 'Chapter 3 · Where use client draws the line'},
  {from: mid('D5', 0, 0.68), to: beatEnd('D5', 0) - 4, v: 'Ctrl + C'},
  {from: mid('D8', 1, 0.35), to: beatEnd('D8', 1) - 4, v: '↑   then   Enter'},
  {from: at('E1', 0), to: at('E1', 1), v: 'Chapter 4 · Keeping server code on the server'},
  {from: mid('E3', 1, 0.66), to: beatEnd('E3', 1) - 4, v: '↑   then   Enter'},
  {from: mid('E4', 0, 0.55), to: beatEnd('E4', 0) - 4, v: '⌥ ⌘ F   /   Ctrl + Shift + F'},
  {from: cutAt - 14, to: cutAt + 22, v: '⌘ X   /   Ctrl + X'},
  {from: pasteAt - 12, to: pasteAt + 24, v: '⌘ V   /   Ctrl + V'},
  {from: at('F1', 0), to: at('F1', 1), v: 'Chapter 5 · Secrets in environment variables'},
  {from: at('G1', 0), to: at('G1', 1), v: 'Chapter 6 · What can cross'},
  {from: mid('G11', 0, 0.35), to: beatEnd('G11', 0) - 4, v: '⌘ R   /   Ctrl + R'},
  {from: at('H1', 0), to: at('H1', 1), v: 'Chapter 7 · Only the fields a client needs'},
  {from: mid('H6', 0, 0.68), to: mid('H6', 0, 0.98), v: '↑  ↑   then   Enter'},
];

// Pause points (owner rule 2026-12-23): the label appears at the START of the "Pause the video" beat, which comes only
// after the question beat has ended (sents from the timing, never a fraction), and stays until the answer scene starts. It
// wins over every other label (first in the list). The list is script.json's "pauses" (scene, pause beat, answer scene).
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'B5', beat: 3, next: 'B6'},
  {id: 'B7', beat: 4, next: 'B8'},
  {id: 'C4', beat: 4, next: 'C5'},
  {id: 'D5', beat: 4, next: 'D6'},
  {id: 'E3', beat: 4, next: 'E4'},
  {id: 'E6', beat: 4, next: 'E7'},
  {id: 'F4', beat: 5, next: 'F5'},
  {id: 'F7', beat: 4, next: 'F8'},
  {id: 'G6', beat: 3, next: 'G6B'},
  {id: 'H6', beat: 2, next: 'H6B'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
const ALL_LABELS: Span<string>[] = [...PAUSE_SPANS, ...LABELS];

// =====================================================================================================================
// The title card (T0), the diagrams (D2–D3 import graph; E5 and G7–G8 in ./Diagrams.tsx) and the review card (R1–R2)
// =====================================================================================================================
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)]; // each point on its "First, / Second, / And third," beat
const TITLE_OUT = at('A1', 0) - 12;
const TITLE_POINTS = ['What the server sends to the browser', 'What can cross to a client component', 'Keeping private data on the server'];
const D_E5 = {show: at('E5', 0), arrow: mid('E5', 1, 0.3), rows: mid('E5', 2, 0.25), phone: mid('E5', 2, 0.75), hide: mid('E5', 3, 0.7)};
const D_G7 = {show: at('G7', 0), value: mid('G7', 1, 0.12), more: mid('G7', 2, 0.4), fn: mid('G7', 3, 0.15), lists: at('G8', 0), can1: mid('G8', 0, 0.1), can2: mid('G8', 1, 0.05), cant: mid('G8', 2, 0.08), note: mid('G8', 2, 0.6), hide: mid('G8', 3, 0.7)};
// fix round v3-r1 (publish review v3 S3): F1 b1–b2 explained secret keys over a still events.ts; a note card follows the voice
const N_F1: NoteT = {
  show: at('F1', 1), hide: at('F2', 0), x: 1000, y: 170, w: 840, title: 'Secret keys',
  rows: [
    {at: at('F1', 1) + 6, text: 'A secret key lets your server use a service, like selling tickets'}, // "Real apps use secret keys…"
    {at: mid('F1', 1, 0.6), text: 'Never write it inside your code files', tone: 'no'}, // "A key must never be written inside your code files."
    {at: at('F1', 2) + 6, text: 'Code gets shared and copied, and the key would go with it'}, // "Code gets shared and copied…"
    {at: mid('F1', 2, 0.42), text: 'Keys live in environment variables: the server reads them when it starts, outside the code', tone: 'yes'}, // "So keys live in environment variables…"
  ],
};
const D_REV = {show: at('R1', 0), q: [at('R1', 1), at('R1', 3), at('R2', 0)], a: [at('R1', 2), at('R1', 4), at('R2', 1)], hide: at('Z1', 0) - 10};
const passed = (f: number, ts: number[]) => ts.filter((x) => x <= f).length;
// v3 (publish-review-v2 "diagrams opening on a blank screen"): the three boxes are there from the first frame; the arrows
// build on "It imports the event card, and the card imports the Save button" (D2[0]); the fourth box on D2[3].
const GRAPH = {
  show: at('D2', 0),
  hide: mid('D3', 3, 0.6),
  boxAt: [at('D2', 0), at('D2', 0), at('D2', 0), mid('D2', 3, 0.35)] as [number, number, number, number],
  arrowAt: [mid('D2', 0, 0.5), mid('D2', 0, 0.8), mid('D2', 3, 0.35) - 8] as [number, number, number],
  arrowFocus: {from: mid('D2', 1, 0.05), to: at('D2', 2)},
  saveBlue: mid('D2', 2, 0.35),
  serverFocus: {from: mid('D3', 0, 0.05), to: at('D3', 1)},
  tagMove: mid('D3', 1, 0.35),
  parcel: mid('D3', 2, 0.35),
};

// =====================================================================================================================
// The spec
// =====================================================================================================================
const SPEC: LessonSpec = {
  total: V03NA_TOTAL,
  project: 'event-desk',
  modes: MODES,
  docs: DOCS,
  tabs: TABS_M,
  carets: CARETS,
  tree: TREE,
  menus: MENUS,
  codeFocus: CODE_FOCUS,
  wordFocus: WORD_FOCUS,
  squiggles: SQUIGGLES,
  panels: [{name: 'node', steps: PANEL}],
  panelFocus: PANEL_FOCUS,
  panelScroll: PANEL_SCROLL,
  shots: SHOTS,
  browserFocus: BROWSER_FOCUS,
  urls: URLS,
  urlTyping: URL_TYPING,
  urlFocus: URL_FOCUS,
  urlFit: true,
  extraScroll: {
    [CFG]: [[qoCfg, Math.max(0, ln(cfg, 'import { movedSlugs }') - 2)]],
    // H3: the appended DTO block runs past the bottom (auto-scroll only sees lines that exist when typing starts)
    [DATA]: [[mid('H3', 2, 0.02), ln(data, 'export type PublicEvent') - 2]],
  },
  tabTitle,
  pointer: [],
  labels: ALL_LABELS,
  browserOverlay,
  browserExtra: (f) => {
    const s = srcAt(f);
    if (!s) return {};
    const fs = findState(f);
    return {secondTab: VS_URL, find: fs ? {query: fs.query, typing: fs.typing, count: fs.count, opacity: Math.min(1, (f - s.findOpen) / 5)} : null, match: fs ? fs.match : null};
  },
  overlay: (f) => {
    const q = qoAt(f);
    const L = layoutAt(MODES, f);
    const ed = L.editor?.rect ?? ED_FULL;
    return (
      <>
        <ImportGraph f={f} s={GRAPH} />
        <BundleDiagram f={f} t={D_E5} />
        <CrossDiagram f={f} t={D_G7} />
        <ReviewCard f={f} t={D_REV} />
        <NoteCard f={f} t={N_F1} />
        {q ? <QuickOpen x={ed.x + (ed.w - QO_W) / 2} y={ed.y + 54} w={QO_W} typed={typedPart(q.typed, q.type, f)} result={f >= q.type.to ? {name: q.name, dir: q.dir} : null} opacity={Math.min(1, (f - q.open) / 4)} /> : null}
        {f >= mKeyDel.click && f < keyGone ? <ConfirmDialog text="Are you sure you want to delete 'key-status.tsx'?" sub="You can restore this file from the Trash." button="Move to Trash" hi={f >= keyHi} opacity={Math.min(1, (f - mKeyDel.click) / 5)} /> : null}
        {f >= mLeakyDel.click && f < leakyGone ? <ConfirmDialog text="Are you sure you want to delete 'leaky-key.tsx'?" sub="You can restore this file from the Trash." button="Move to Trash" hi={f >= leakyHi} opacity={Math.min(1, (f - mLeakyDel.click) / 5)} /> : null}
      </>
    );
  },
  screenExtra: (f) => {
    const fs = findState(f);
    const q = qoAt(f);
    return [
      conShown(f) ? `con:${f >= devConClick ? 1 : 0}:${f >= mid('B6', 1, 0.35) && f < at('B6', 3) ? 1 : 0}` : '',
      netShown(f) ? `net:${f >= d7Reload ? Math.min(NET.length, Math.floor((f - d7Reload - 6) / 2) + 1) : 0}:${JSON.stringify(netFocus(f))}` : '',
      searchShown(f) ? `search:${Math.round((f - e4Type.from) / 3)}:${f >= e4Enter ? 1 : 0}` : '',
      srcAt(f) ? `src:${fs ? fs.query + fs.count : ''}` : '',
      PMENUS.some((m) => f >= m.open && f < m.click + 2) ? `pm:${f}` : '',
      q ? `qo:${typedPart(q.typed, q.type, f)}` : '',
      (f >= mKeyDel.click && f < keyGone) || (f >= mLeakyDel.click && f < leakyGone) ? 'dialog' : '',
      f < TITLE_OUT + 12 ? `title:${passed(f, TITLE_AT)}` : '',
      f >= D_E5.show && f < D_E5.hide + 15 ? `bundle:${passed(f, [D_E5.arrow, D_E5.arrow + 14, D_E5.rows, D_E5.rows + 30, D_E5.phone])}` : '',
      f >= D_G7.show && f < D_G7.hide + 15 ? `cross:${passed(f, [D_G7.value, D_G7.value + 22, D_G7.value + 44, D_G7.more, D_G7.more + 40, D_G7.fn, D_G7.fn + 30, D_G7.lists, D_G7.can1, D_G7.can2, D_G7.cant, D_G7.note])}` : '',
      f >= N_F1.show && f < N_F1.hide + 12 ? `noteF1:${passed(f, [N_F1.show, ...N_F1.rows.map((r) => r.at), N_F1.hide])}` : '',
      f >= D_REV.show && f < D_REV.hide + 15 ? `review:${passed(f, [...D_REV.q, ...D_REV.a])}` : '',
      f >= GRAPH.show && f < GRAPH.hide + 15 ? `graph:${[...GRAPH.boxAt, ...GRAPH.arrowAt, GRAPH.saveBlue, GRAPH.serverFocus.from, GRAPH.serverFocus.to, GRAPH.arrowFocus.from, GRAPH.arrowFocus.to, GRAPH.tagMove, GRAPH.parcel].filter((t) => t <= f).length}` : '',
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
const sp = (view: Rect, p: {x: number; y: number}) => inBrowser(BR_SPLIT, view, p.x, p.y);
const fb = (view: Rect, size: {w: number; h: number}, p: {x: number; y: number}) => {
  void size;
  return inBrowser(BR_FULL, view, p.x, p.y);
};
const pmMoves = (m: PM): PointerMove[] => {
  const p = {x: m.rect.x + m.at.x + 4, y: m.rect.y + 114 + m.at.y - 2};
  const it = pageMenuItem(m);
  return [
    {at: m.open - 24, x: p.x, y: p.y, dur: 22, click: true, right: true},
    {at: m.hi - 10, x: it.x, y: it.y, dur: 10},
    {at: m.click - 4, x: it.x, y: it.y, dur: 4, click: true},
  ];
};
/** A point of the editor's text (the active doc), for the pointer. */
const codeAt = (f: number, doc: Doc, needle: string) => {
  const p = lc(doc, needle);
  const L = layoutAt(MODES, f);
  const ed = L.editor?.rect ?? ED_SPLIT;
  return {x: ed.x + L.sidebar + 80 + (p.col + needle.length / 2) * 18, y: ed.y + 44 + 58 + 40 + 14 + (p.line - 1) * 46 + 23};
};
const qoMoves = (q: QO): PointerMove[] => [hide(q.open)];
const devTab = (f: number, name: string, rect: Rect, h = 300) => {
  const ph = rect.h - 114;
  const top = layoutAt(MODES, f).mode === 'browser' ? 372 : ph - h;
  return {x: rect.x + devTabX(name), y: rect.y + 114 + top + 22};
};
const deleteMoves = (dlgHiF: number, goneF: number): PointerMove[] => [
  {at: dlgHiF - 14, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 14},
  {at: goneF - 4, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 4, click: true},
];
const urlClick = (f: number, txt: string, rect: Rect = BR_SPLIT) => {
  const p = urlEnd(txt, rect);
  return click(f, {x: Math.min(p.x, rect.x + rect.w - 60), y: p.y}, 26);
};

const POINTER: PointerMove[] = [
  // A1: drift over the cards, rest on React Meetup
  {at: at('A1', 0) - 10, x: 1700, y: 940, dur: 1},
  rest(at('A1', 0) + 20, 1560, 640, 160),
  rest(mid('A1', 0, 0.6), sp(VIEW_640, SAVES[1]).x, sp(VIEW_640, SAVES[1]).y - 60, 90),
  rest(at('A1', 1) + 10, sp(VIEW_640, MEETUP).x + 20, sp(VIEW_640, MEETUP).y + 20, 60),
  // A2 b0 (fix round v3-r1): the recap in the browser: over the city chips, then click React Meetup
  rest(mid('A2', 0, 0.4), sp(VIEW_640, {x: 300, y: 250}).x, sp(VIEW_640, {x: 300, y: 250}).y, 50),
  ...click(a2Meetup, sp(VIEW_640, MEETUP), 30),
  rest(a2Meetup + 14, 1750, 900),
  hide(at('A2', 1)),
  // A3: the address bar, React Meetup
  appear(at('A3', 0) + 4, 1700, 880),
  ...urlClick(at('A3', 0) + 20, ''),
  rest(a3Enter + 6, 1700, 880),
  ...click(a3Meetup, sp(VIEW_640, MEETUP), 30),
  rest(a3Meetup + 14, 1750, 900),
  hide(at('B1', 1) - 2),
  // B1: lib, events.ts
  appear(at('B1', 1) + 2, 900, 700),
  ...click(unfoldLib, chevron(unfoldLib - 1, 'lib'), 22),
  ...click(b1Data, treeClick(b1Data - 1, DATA), 22),
  rest(b1Data + 14, 1500, 880),
  hide(b1Data + 50),
  // B3: [slug], page.tsx
  appear(at('B3', 1), 900, 700),
  ...click(unfoldSlug, chevron(unfoldSlug - 1, NSL), 22),
  ...click(b3Slug, treeClick(b3Slug - 1, SLUG), 22),
  rest(b3Slug + 14, 1500, 880),
  hide(b3Slug + 50),
  // B4: down the page
  appear(at('B4', 1), sp(VIEW_640, {x: 520, y: 200}).x, sp(VIEW_640, {x: 520, y: 200}).y),
  rest(at('B4', 1) + 6, sp(VIEW_640, {x: 520, y: 600}).x, sp(VIEW_640, {x: 520, y: 600}).y, 180),
  // B5: the events page tab, Events in the header
  ...tabClick(b5Evp, EVP),
  rest(b5Evp + 14, 1040, 880),
  ...click(b5Events, sp(VIEW_640, HP.events), 30),
  rest(b5Events + 12, 1700, 880),
  hide(mid('B5', 1, 0.48)),
  // B6: DevTools: the Console tab
  appear(at('B6', 0) + 4, 1700, 880),
  ...click(devConClick, devTab(devConClick, 'Console', BR_SPLIT), 24),
  rest(devConClick + 12, 1880, 300),
  hide(at('B6', 2)),
  // B7: right-click → View Page Source
  appear(at('B7', 0) + 10, 1200, 700),
  ...pmMoves(PMENUS[0]),
  rest(b7Menu.click + 8, 1500, 860),
  hide(b7Menu.click + 40),
  // B9: scroll up and down (the wheel)
  appear(mid('B9', 0, 0.3), 1300, 600),
  rest(mid('B9', 0, 0.4), 1300, 520, 20),
  rest(mid('B9', 1, 0.15), 1300, 640, 20),
  hide(at('B9B', 0) + 10),
  // C1: the four Save buttons; Quick Open
  appear(at('C1', 1), 1700, 880),
  ...[0, 1, 2, 3].map((i) => rest(mid('C1', 1, 0.16 + i * 0.18), sp(VIEW_640, SAVES[i]).x + 40, sp(VIEW_640, SAVES[i]).y + 30, 16)),
  ...qoMoves(QOS[0]),
  // C4: the full browser: right-click → View Page Source
  appear(at('C4', 2) + 10, 1200, 700),
  ...pmMoves(PMENUS[1]),
  rest(c4Menu.click + 8, 1500, 860),
  hide(c4Menu.click + 30),
  // D1: the save-button tab, then the event-card tab
  appear(at('D1', 1), 700, 500),
  ...tabClick(d1Save, SAVEB),
  ...tabClick(d1Card, CARD),
  rest(d1Card + 14, 1040, 880),
  hide(at('D2', 0)),
  // D4: to the props line
  appear(mid('D4', 2, 0.1), 900, 700),
  {at: mid('D4', 2, 0.15), ...codeAt(mid('D4', 2, 0.15), card, 'export function EventCard'), dur: 24},
  hide(at('D5', 0)),
  // D6: reload, right-click → View Page Source
  appear(at('D6', 0) + 6, 1600, 400),
  {at: d6Reload - 24, x: reloadBtn(BR_FULL).x + 4, y: reloadBtn(BR_FULL).y + 6, dur: 24, click: true},
  rest(d6Reload + 8, 1400, 600),
  ...pmMoves(PMENUS[2]),
  rest(d6Menu.click + 8, 1500, 860),
  hide(d6Menu.click + 30),
  // D7: the Network tab, reload
  appear(at('D7', 0) + 4, 1600, 400),
  ...click(mid('D7', 0, 0.6), {x: BR_FULL.x + devTabX('Network'), y: BR_FULL.y + 114 + 372 + 22}, 20),
  {at: d7Reload - 20, x: reloadBtn(BR_FULL).x + 4, y: reloadBtn(BR_FULL).y + 6, dur: 20, click: true},
  rest(d7Reload + 8, 1700, 300),
  hide(at('D8', 0)),
  // D8: right-click → View Page Source
  appear(at('D8', 2) + 2, 1500, 600),
  ...pmMoves(PMENUS[3]),
  rest(d8Menu.click + 8, 1500, 860),
  hide(d8Menu.click + 30),
  // D9: the events page tab, the save-button tab
  appear(at('D9', 0) + 4, 900, 600),
  ...tabClick(d9Evp, EVP),
  ...tabClick(d9Save, SAVEB),
  rest(d9Save + 14, 1040, 880),
  // E1: the card tab, to the title prop; the save-button tab
  ...tabClick(e1Card, CARD),
  {at: mid('E1', 1, 0.55), ...codeAt(mid('E1', 1, 0.55), card, 'title={event.title}'), dur: 24},
  ...tabClick(e1Save, SAVEB),
  rest(e1Save + 14, 1040, 880),
  hide(at('E2', 0)),
  // E3: the card tab
  appear(mid('E3', 0, 0.15), 900, 600),
  ...tabClick(e3Card, CARD),
  rest(e3Card + 14, 1500, 880),
  hide(at('E3', 1)),
  // E6: the events.ts tab
  appear(mid('E6', 0, 0.3), 900, 600),
  ...tabClick(e6Data, DATA),
  rest(e6Data + 14, 1500, 880),
  hide(at('E6', 1)),
  // E7B: fold app, moved-slugs.ts, the events.ts tab, the moved-slugs tab
  appear(mid('E7B', 1, 0.7), 900, 600),
  ...click(foldApp, chevron(foldApp - 1, 'app'), 18),
  ...menusFor(mMoved),
  ...tabClick(e7bData, DATA),
  rest(e7bData + 12, 1300, 760),
  ...tabClick(e7bMoved, MOVED),
  rest(e7bMoved + 12, 1300, 760),
  ...tabClick(e7bData2, DATA),
  // E7C: the config tab
  ...tabClick(e7cCfg, CFG),
  rest(e7cCfg + 14, 1500, 880),
  hide(at('E7C', 1)),
  // E8: the save-button tab, the card tab, the events.ts tab
  appear(at('E8', 0) + 2, 900, 600),
  ...tabClick(e8Save, SAVEB),
  rest(e8Save + 14, 1500, 880),
  ...tabClick(e8Card, CARD),
  rest(e8Card + 14, 1500, 880),
  ...tabClick(e8Data, DATA),
  rest(e8Data + 14, 1500, 880),
  hide(at('E9', 0)),
  // F1: drift over the tree
  appear(at('F1', 1), 300, 300),
  rest(at('F1', 1) + 6, 260, 560, 150),
  rest(mid('F1', 2, 0.2), 620, 820, 120), // fix round v3-r1: clear of the F1 note card
  // F2: .env.local
  ...menusFor(mEnv),
  rest(mEnv.enter + 8, 1500, 880),
  hide(mEnv.enter + 40),
  // F3: .gitignore, back to .env.local
  appear(at('F3', 0) + 2, 900, 600),
  ...click(f3Git, treeClick(f3Git - 1, GIT), 20),
  ...tabClick(f3Env, ENV),
  rest(f3Env + 12, 1500, 880),
  hide(at('F3', 1)),
  // F4: key-status.tsx
  appear(at('F4', 0) + 4, 900, 600),
  ...menusFor(mKey),
  rest(mKey.enter + 8, 1500, 880),
  hide(mKey.enter + 40),
  // F5: the events page tab
  appear(at('F5', 0) + 2, 900, 600),
  ...tabClick(f5Evp, EVP),
  rest(f5Evp + 14, 1500, 880),
  hide(at('F5', 1)),
  // F6: the .env.local tab
  appear(at('F6', 0) + 2, 900, 600),
  ...tabClick(f6Env, ENV),
  rest(f6Env + 14, 1040, 880),
  hide(at('F6', 2)),
  // F7: leaky-key.tsx; the events page tab
  appear(at('F7', 0) + 4, 900, 600),
  ...menusFor(mLeaky),
  rest(mLeaky.enter + 8, 1500, 880),
  ...tabClick(f7Evp, EVP),
  rest(f7Evp + 14, 1500, 880),
  hide(at('F8', 0) - 4),
  // F8: reload (the page loads fresh: the server renders LeakyKey, the hydration badge appears)
  appear(at('F8', 0), 1700, 700),
  {at: f8Reload - 16, x: reloadBtn().x + 4, y: reloadBtn().y + 6, dur: 16, click: true},
  rest(f8Reload + 10, 1890, 700),
  hide(at('F8', 1)),
  // F8: right-click → View Page Source (split)
  appear(at('F8', 2), 1700, 880),
  ...pmMoves(PMENUS[4]),
  rest(f8Menu.click + 8, 1750, 900),
  // F9: the red badge
  ...click(f9Badge, sp(F640, BADGE), 28),
  rest(f9Badge + 12, 1750, 940),
  // F10: the events page tab; delete the two files
  ...tabClick(f10Evp, EVP),
  rest(f10Evp + 14, 1040, 880),
  hide(at('F10', 2) - 2),
  appear(at('F10', 2) + 2, 900, 600),
  ...menusFor(mKeyDel),
  ...deleteMoves(keyHi, keyGone),
  ...menusFor(mLeakyDel),
  ...deleteMoves(leakyHi, leakyGone),
  rest(leakyGone + 10, 1300, 760),
  hide(at('G1', 0)),
  // G1: over the cards; format.ts
  appear(at('G1', 1), 1700, 880),
  rest(at('G1', 1) + 6, sp(VIEW_640, SAVES[0]).x + 60, sp(VIEW_640, SAVES[0]).y - 40, 90),
  rest(mid('G1', 1, 0.6), sp(VIEW_640, SAVES[1]).x + 60, sp(VIEW_640, SAVES[1]).y - 40, 90),
  hide(mid('G1', 2, 0.2)),
  appear(mid('G1', 2, 0.28), 900, 600),
  ...menusFor(mFmt),
  rest(mFmt.enter + 8, 1500, 880),
  hide(mFmt.enter + 40),
  // G3: price-tag.tsx
  appear(at('G3', 0) + 2, 900, 600),
  ...menusFor(mPrice),
  rest(mPrice.enter + 8, 1500, 880),
  hide(mPrice.enter + 40),
  // G6: the card tab
  appear(at('G6', 0) + 2, 900, 600),
  ...tabClick(g6Card, CARD),
  rest(g6Card + 14, 1040, 880),
  hide(at('G6', 1) + 10),
  // G9/G10: the price-tag tab, the card tab
  appear(mid('G9', 2, 0.02), 900, 600),
  ...tabClick(g9Price, PRICE),
  rest(g9Price + 14, 1040, 880),
  ...tabClick(g10Card, CARD),
  rest(g10Card + 14, 1040, 880),
  // G11: reload; Include tax
  {at: g11Reload - 22, x: reloadBtn().x + 4, y: reloadBtn().y + 6, dur: 22, click: true},
  rest(g11Reload + 10, 1700, 880),
  ...click(g11Tax, sp(VIEW_640, INCL_TAX), 28),
  rest(g11Tax + 12, 1750, 900),
  // H1: the card tab, the props line
  ...tabClick(h1Card, CARD),
  {at: mid('H1', 1, 0.7), ...codeAt(mid('H1', 1, 0.7), card, 'export function EventCard'), dur: 24},
  hide(at('H2', 0)),
  // H2: the events.ts tab
  appear(mid('H2', 0, 0.15), 900, 600),
  ...tabClick(h2Data, DATA),
  rest(h2Data + 14, 1500, 880),
  hide(h2Data + 50),
  // H5: the events page tab, the card tab
  appear(at('H5', 0) + 2, 900, 600),
  ...tabClick(h5Evp, EVP),
  rest(h5Evp + 12, 1040, 880),
  ...tabClick(h5Card, CARD),
  ...tabClick(h5Evp2, EVP),
  rest(h5Evp2 + 12, 1040, 880),
  ...tabClick(h6Card, CARD),
  rest(h6Card + 10, 1040, 880),
  hide(h6Card + 30),
  // H6: right-click → View Page Source
  appear(at('H6B', 0) + 4, 1500, 600),
  ...pmMoves(PMENUS[5]),
  rest(h6Menu.click + 8, 1500, 860),
  hide(h6Menu.click + 30),
  // Z1/Z2: glide in; tabs
  appear(at('Z1', 0) + 4, 1750, 900),
  rest(at('Z1', 0) + 10, 1500, 620, 90),
  ...tabClick(z1Save, SAVEB),
  ...tabClick(z1Data, DATA),
  ...tabClick(z2Fmt, FMT),
  ...tabClick(z2Data, DATA),
  rest(z2Data + 14, 1040, 880),
];
/** While the voice explains with nothing else to show, the pointer drifts gently (FORMAT §2: no long still stretch). */
const drift = (from: number, to: number, x0 = 1450, y0 = 620, x1 = 1680, y1 = 820) => {
  // a slow glide between the two points, a new leg every ~7 s at most, so no stretch stays still for 10 s
  const legs = Math.max(2, Math.ceil((to - from) / 210));
  const step = (to - from - 4) / legs;
  POINTER.push(appear(from, x1, y1));
  for (let i = 0; i < legs; i++) {
    const s = Math.round(from + 4 + i * step);
    POINTER.push(i % 2 === 0 ? rest(s, x0, y0, Math.min(150, Math.round(step) - 6)) : rest(s, x1, y1, Math.min(150, Math.round(step) - 6)));
  }
  POINTER.push(hide(to));
};
drift(at('B9B', 0) + 14, beatEnd('B9B', 1) - 10, 1200, 500, 1500, 760);
drift(at('C5', 1) + 4, beatEnd('C5', 2) - 10, 1880, 520, 1885, 760);
drift(at('C7', 0) + 4, beatEnd('C7', 0) - 6, 1880, 520, 1885, 760);
drift(at('D6', 2) + 4, beatEnd('D6', 3) - 10, 1880, 520, 1885, 760);
drift(at('D9', 2) + 4, beatEnd('D9', 3) - 10, 1100, 560, 1500, 820);
drift(at('E7B', 0) + 4, beatEnd('E7B', 0) - 10, 1100, 300, 1500, 420);
drift(at('E9', 1) + 4, beatEnd('E9', 2) - 10, 1300, 220, 1600, 300);
drift(at('F6', 1) + 4, beatEnd('F6', 3) - 10, 1100, 560, 1500, 820);
drift(at('F10', 0) + 4, beatEnd('F10', 0) - 10, 1300, 560, 1600, 820);
drift(at('G9', 0) + 4, beatEnd('G9', 1) - 10, 1100, 560, 1500, 820);
drift(at('G11', 2) + 4, beatEnd('G11', 2) - 10, 1300, 560, 1600, 820);
drift(at('H1', 2) + 4, beatEnd('H1', 2) - 10, 1100, 560, 1500, 820);
drift(at('H6B', 1) + 4, beatEnd('H6B', 1) - 10, 1880, 520, 1885, 760);
drift(at('H7', 2) + 4, beatEnd('H7', 2) - 10, 1300, 220, 1600, 300);
drift(at('Z2', 1) + 4, beatEnd('Z2', 1) - 10, 1100, 560, 1500, 820);
drift(at('E10', 0) + 4, beatEnd('E10', 0) - 10, 1300, 220, 1600, 300);
drift(at('C2', 1) + 4, beatEnd('C2', 1) - 10, 1100, 560, 1300, 820);
drift(at('C3', 1) + 4, beatEnd('C3', 1) - 10, 1100, 560, 1300, 820);
drift(at('B2', 2) + 4, beatEnd('B2', 2) - 10, 1100, 560, 1500, 820);
drift(at('B6', 2) + 4, beatEnd('B6', 2) - 10, 1300, 300, 1600, 420);
drift(mid('C2', 2, 0.6), mid('C3', 0, 0.45), 1100, 560, 1500, 820);
drift(at('C6', 2) + 4, beatEnd('C6', 2) - 10, 1880, 520, 1885, 760);
drift(at('E6', 2) + 4, beatEnd('E6', 2) - 10, 1100, 560, 1500, 820);
/** The pointer is already showing: the same glide without appear / hide. */
const wander = (from: number, to: number, x0: number, y0: number, x1: number, y1: number) => {
  const legs = Math.max(2, Math.ceil((to - from) / 210));
  const step = (to - from - 4) / legs;
  for (let i = 0; i < legs; i++) POINTER.push(rest(Math.round(from + 4 + i * step), i % 2 === 0 ? x0 : x1, i % 2 === 0 ? y0 : y1, Math.min(150, Math.round(step) - 6)));
};
wander(at('D7', 2) + 4, beatEnd('D7', 2) - 10, 1500, 260, 1700, 330);
wander(at('F8', 3) + 4, beatEnd('F8', 3) - 10, 1890, 520, 1890, 760);
POINTER.sort((a, b) => a.at - b.at);
SPEC.pointer = POINTER;
void fb;

export const V03NA_SPEC = SPEC;
export const v03naScreenKey = (f: number) => screenKey(SPEC, f);

// =====================================================================================================================
export const V03NA: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <LessonFrame spec={SPEC} scroll={SCROLL} f={f} />
      {f < TITLE_OUT + 12 ? <TitleCard episode="Next.js series · Episode 3 · Part 1" title="What Crosses the Line" points={TITLE_POINTS} at={TITLE_AT} out={TITLE_OUT} /> : null}
    </>
  );
};

/** Frames for the G7 still check (one per kind of screen). */
export const V03NA_QA: [string, number][] = [
  ['01-A1-start', 60],
  ['02-A2-dev', mid('A2', 2, 0.95)],
  ['03-A3-meetup', mid('A3', 2, 0.6)],
  ['04-B2-fields', mid('B2', 1, 0.97)],
  ['05-B4-venue', mid('B4', 0, 0.8)],
  ['06-B5-log', mid('B5', 1, 0.85)],
  ['07-B6-console', mid('B6', 1, 0.7)],
  ['08-B7-menu', mid('B7', 0, 0.84)],
  ['09-B7-heading', mid('B7', 2, 0.8)],
  ['10-B8-payload', mid('B8', 2, 0.6)],
  ['11-C1-quickopen', mid('C1', 2, 0.85)],
  ['12-C3-squiggle', mid('C3', 2, 0.85)],
  ['13-C5-button', mid('C5', 1, 0.5)],
  ['14-C6-ref', mid('C6', 1, 0.3)],
  ['15-D2-graph', mid('D2', 3, 0.9)],
  ['16-D3-parcel', mid('D3', 2, 0.9)],
  ['17-D5-build', mid('D5', 2, 0.9)],
  ['18-D6-phone', mid('D6', 1, 0.6)],
  ['19-D7-network', mid('D7', 1, 0.8)],
  ['20-D8-none', mid('D8', 2, 0.8)],
  ['21-E2-shortcut', mid('E2', 2, 0.95)],
  ['22-E4-search', mid('E4', 2, 0.8)],
  ['23-E7-config', mid('E7', 1, 0.7)],
  ['24-E7B-paste', mid('E7B', 2, 0.9)],
  ['25-E7C-trace', mid('E7C', 2, 0.6)],
  ['26-F3-env', mid('F3', 1, 0.8)],
  ['27-F8-source', mid('F8', 3, 0.5)],
  ['28-F9-hydration', mid('F9', 1, 0.6)],
  ['29-F10-delete', keyHi + 4],
  ['30-G5-pricetag', mid('G5', 1, 0.95)],
  ['31-G6-overlay', mid('G6B', 0, 0.8)],
  ['32-G11-tax', mid('G11', 1, 0.9)],
  ['33-H3-dto', mid('H3', 2, 0.97)],
  ['34-H6-none', mid('H6B', 0, 0.8)],
  ['35-Z2-end', mid('Z2', 1, 0.5)],
];

/** Rework v3 stills (tools/v03n_stills.mjs V03NA <dir> with this list): the title card, every pause label, every diagram's
 * first frame and a built state, the review card, the changed focus boxes (G6B) and the H6B answer. */
export const V03NA_V3_STILLS: [string, number][] = [
  ['v3-01-T0-title', TITLE_OUT - 6],
  ['v3-02-A1-lead', at('A1', 0) + 30],
  ...PAUSE_SPANS.map((sp, i): [string, number] => [`v3-p${String(i + 1).padStart(2, '0')}-${PAUSES[i].id}-pause`, sp.from + 30]),
  ...PAUSES.map((p, i): [string, number] => [`v3-a${String(i + 1).padStart(2, '0')}-${p.next}-answer`, beatEnd(p.next, 0) - 6]),
  ['v3-d1-D2-first', at('D2', 0) + 16],
  ['v3-d1-D3-built', mid('D3', 2, 0.95)],
  ['v3-d2-E5-first', at('E5', 0) + 16],
  ['v3-d2-E5-built', mid('E5', 3, 0.5)],
  ['v3-d3-G7-first', at('G7', 0) + 16],
  ['v3-d3-G7-value', mid('G7', 1, 0.5)],
  ['v3-d3-G7-fn', mid('G7', 3, 0.9)],
  ['v3-d3-G8-first', at('G8', 0) + 16],
  ['v3-d3-G8-built', mid('G8', 3, 0.5)],
  ['v3-r1-R1-first', at('R1', 0) + 16],
  ['v3-r2-R2-built', mid('R2', 1, 0.9)],
  ['v3-f1-G6B-focus', mid('G6B', 0, 0.85)],
  ['v3-f2-H6B-none', mid('H6B', 0, 0.85)],
  ['v3-z1-Z1', at('Z1', 0) + 20],
];

/** For tools/v03n_check-style audits (no render): every edit with the tab and mode shown while it happens. */
export const V03NA_EDITS = () =>
  Object.values(DOCS).flatMap((d) =>
    d.list.map((s) => ({doc: d.name, from: s.selectFrom ?? s.typeFrom, to: s.typeTo, ins: s.ins.slice(0, 30), activeFrom: TABS_M.activeAt(s.selectFrom ?? s.typeFrom), activeTo: TABS_M.activeAt(s.typeTo), modeFrom: layoutAt(MODES, s.selectFrom ?? s.typeFrom).mode, modeTo: layoutAt(MODES, s.typeTo).mode, scene: sceneOf(s.typeFrom)})),
  );
export const V03NA_SAVES = () => Object.values(DOCS).flatMap((d) => d.saves.map((f) => ({doc: d.name, f, active: TABS_M.activeAt(f), mode: layoutAt(MODES, f).mode, scene: sceneOf(f)})));
