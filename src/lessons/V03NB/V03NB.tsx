/**
 * V03NB · episode 3, part 2 (Composition, the prepared shell and streaming), code-along, 66 scenes, 5 chapters.
 * Script: lessons/V03NB/script.json (source: script_src.py). Format: lessons/FORMAT-CODEALONG.md. Built like V03NA on the
 * shared engine (../V02N/engine.tsx) with nothing shared changed: the two diagrams (B13 donut, F7 stream timeline) are
 * lesson-local (./diagrams.tsx), the second terminal (F8–F9) is a second spec with two panels, and the terminal's bin
 * icon is drawn in this file's overlay.
 *
 * Timing: ./timing.json (the shape build_lesson_audio.py writes). Until the voice exists it is the ESTIMATE from
 * lessons/V03NB/timing.provisional.json; every action is placed on a beat (at / mid / beatEnd).
 *
 * Facts: code = V03NA's last step (s7) + the real V03NB step files s8..s12 (files.gen.ts from lessons/V03NB/make_files.py;
 * every doc's edits are checked to end on its step file, and every intermediate state on the exact text the captures
 * used); terminal text = real 16.5.2 output (captures/*.txt, facts.json, facts-vis.json); every browser image = a real
 * 16.5.2 screenshot of that state (captures/, the visual pass 2026-12-22). Decisions: lessons/V03NB/NOTES.md
 * ("Visual build").
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mode, PointerMove, Rect, Span, Squiggle, TermStep, layoutAt, makeClock, typeSpan} from '../../codealong';
import type {Timing} from '../../codealong';
import {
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
  plusBtn,
  reloadBtn,
  rest,
  rowCenter,
  screenKey,
  typedPart,
} from '../V02N/engine';
import {QuickOpen} from '../V03N/extras';
import {TitleCard} from '../../codealong/TitleCard';
import {Code, Donut, DrawerSketch, DrawerSketchT, NoteCard, NoteT, ProviderTank, Recall, ShellLanes, StreamTimeline} from './diagrams';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';

// Rework 2026-12-24 (lessons/V03NB/REWORK-PLAN.md): the voice-C script has new scene ids. Until its real voice exists, the
// builder's old timing.json (voice A, old scene list; backed up in lessons/V03NB/backup-voiceA/) does not fit, so the
// estimate from script_src.py is used. As soon as build_lesson_audio.py writes a timing.json with the same scene ids, it wins.
const real = realJson as unknown as Timing;
const provT = provJson as unknown as Timing;
const sameIds = (a: Timing, b: Timing) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: Timing = !real.provisional && sameIds(real, provT) ? real : provT;
export const V03NB_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V03NB_TIMING = timing;
export const V03NB_TOTAL = timing.total;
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
/** [offset, length] of `part` inside the (unique) `needle`, in the doc's current text (for a replace of one word). */
const inner = (d: Doc, needle: string, part: string): [number, number] => {
  const i = d.text().indexOf(needle);
  if (i < 0 || d.text().indexOf(needle, i + 1) >= 0) throw new Error(`${d.name}: needle not unique: ${needle}`);
  return [i + needle.indexOf(part), part.length];
};

// =====================================================================================================================
// Paths (V03NA s7 = Episode 2's end + Part 1)
// =====================================================================================================================
const PUB = 'app/(public)';
const NSL = `${PUB}/events/[slug]`;
const SLUG = `${NSL}/page.tsx`;
const LOADING = `${NSL}/loading.tsx`;
const LS = `${NSL}/live-seats.tsx`;
const WL = `${NSL}/waitlist.tsx`;
const LAYOUT = `${PUB}/layout.tsx`;
const DATA = 'lib/events.ts';
const CARD = 'components/event-card.tsx';
const SAVEB = 'components/save-button.tsx';
const SUMMARY = 'components/ticket-summary.tsx';
const DRAWER = 'components/reserve-drawer.tsx';
const PROVIDER = 'components/saved-provider.tsx';
const COUNT = 'components/saved-count.tsx';
const HEADER = 'components/site-header.tsx';
const QR = 'components/qr-code.tsx';
const SEATS = 'data/seats.json';
const LSLIB = 'lib/live-seats.ts';
const WLIB = 'lib/waitlist.ts';

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (the comment is the spoken reason; RETAKE-QUEUE where none)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'title'], // T0: the title card (owner rule 2026-12-23)
  [at('A1', 0) - 12, 'split'], // A1: React Meetup's page, as Part 1 left the project (the card fades into it)
  [at('A2', 0), 'editor'], // "Here's where we left off" (RETAKE-QUEUE: "I'll switch to the full editor.")
  [mid('A2', 2, 0.3), 'editor+term'], // "open the terminal panel"
  [at('B1', 0), 'split'], // chapter 1 (RETAKE-QUEUE: "Back to the split view.")
  [mid('B4', 0, 0.3), 'editor'], // "I'll switch to the full editor."
  [at('B9', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [at('B13', 0), 'diagram'], // "Let's picture why that works."
  [mid('B13', 3, 0.8), 'split'], // "Back to the code."
  [at('C2', 0), 'diagram'], // C2: "Let's picture it." (the provider as a water tank)
  [at('C3', 0), 'editor'], // "In components, create…" (the tree; RETAKE-QUEUE: "I'll switch to the full editor.")
  [mid('C8', 2, 0.04), 'split'], // "Back to the split view. The Save buttons reset…" (the page)
  [at('C12', 0), 'editor'], // "create saved dash count" (the tree; RETAKE-QUEUE)
  [at('C13', 0), 'split'], // "Back to the browser."
  [mid('D2', 0, 0.12), 'editor+term'], // "Open the terminal panel"
  [at('D3', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [at('D5', 0), 'editor'], // "In components, create…" (the tree; RETAKE-QUEUE)
  [at('D6', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [at('E2', 0), 'editor'], // "In the project's top folder, create a folder" (the tree; RETAKE-QUEUE)
  [at('E6', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [mid('E7', 0, 0.42), 'editor+term'], // "Open the terminal panel"
  [at('E8', 0), 'split'], // "Open React Meetup in the browser"
  [mid('E8B', 0, 0.72), 'editor+term'], // "And the terminal prints nothing"
  [at('E10', 0), 'editor'], // RETAKE-QUEUE: "I'll hide the terminal panel."
  [mid('E11', 0, 0.2), 'editor+term'], // "stop the production server, and run…"
  [at('E13', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [at('E10D', 0), 'diagram'], // E10D (pre-voice fix M1: after E13): "Let's picture it." (the prepared shell)
  [mid('E10D', 2, 0.9), 'split'], // "Back to the code." (the split view E13 left)
  [at('E14', 0), 'editor+term'], // "Build and start again."
  [mid('E14', 1, 0.08), 'split'], // "Back in the browser"
  [at('E14B', 1), 'editor+term'], // "And the terminal now prints…"
  [at('E15', 0), 'editor'], // RETAKE-QUEUE: "I'll hide the terminal panel."
  [at('E16', 0), 'editor+term'], // "Stop the server and build again."
  [mid('E17', 0, 0.45), 'split'], // "In the browser, reload the page"
  [mid('F1', 1, 0.08), 'editor+term'], // "Stop the production server…"
  [at('F2', 0), 'editor'], // RETAKE-QUEUE: "I'll hide the terminal panel."
  [at('F4', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [at('F7', 0), 'diagram'], // "Let's picture what the server sends."
  [mid('F7', 2, 0.86), 'editor'], // "Back to the code."
  [at('F8', 0) + 12, 'editor+term'], // "Open the terminal panel"
  [at('R1', 0), 'diagram'], // R1: the review card ("Before we finish, three quick questions.")
  [at('Z1', 0), 'split'], // the recap ("Back to the app." ends R1)
];

// =====================================================================================================================
// Documents (staged edits, in time order per file). A doc's next edit never starts before its last one ended.
// =====================================================================================================================
const DOCS: Record<string, Doc> = {};
const mk = (p: string, base: string) => (DOCS[p] = makeDoc(p, base));
const slug = mk(SLUG, F.SLUG_PAGE);
const data = mk(DATA, F.DATA);
const saveb = mk(SAVEB, F.SAVE_BUTTON);
const card = mk(CARD, F.CARD);
const summary = mk(SUMMARY, '');
const drawer = mk(DRAWER, '');
const prov = mk(PROVIDER, '');
const layout = mk(LAYOUT, F.PUB_LAYOUT);
const count = mk(COUNT, '');
const header = mk(HEADER, F.SITE_HEADER);
const qr = mk(QR, '');
const seats = mk(SEATS, '');
const lslib = mk(LSLIB, '');
const ls = mk(LS, '');
const wlib = mk(WLIB, '');
const wl = mk(WL, '');

const lastEnd = new Map<Doc, number>();
const bump = (d: Doc) => lastEnd.set(d, d.list[d.list.length - 1].typeTo);
const after = (d: Doc, f: number) => Math.max(f, (lastEnd.get(d) ?? -1e9) + 2);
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
const FILE_MENU = ['Open to the Side', '-', 'Cut', 'Copy', 'Paste', '-', 'Copy Path', '-', 'Rename…', 'Delete'];
/** Quick Open (⌘P): the box opens, the name is typed, Enter opens the file. */
type QO = {open: number; type: {from: number; to: number}; enter: number; name: string; dir: string; typed: string};
const QOS: QO[] = [];
const quickOpen = (open: number, enter: number, path: string, typed: string) => {
  const q = {open, type: typeSpan(open + 6, typed.length, enter - 6), enter, name: path.slice(path.lastIndexOf('/') + 1), dir: path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '', typed};
  QOS.push(q);
  return q.enter + 2;
};

// ---------- Chapter 1: server content inside a client part
const a2Data = mid('A2', 0, 0.62);
focusLines(mid('A2', 1, 0.08), at('A2', 2), 1); // import "server-only";
const b1Slug = mid('B1', 0, 0.45);
// B2: the details element under the seats line
const SEATS_LINE = '      <p className="mt-4 font-semibold">{event.seatsLeft} seats left</p>\n';
A(slug, SEATS_LINE, '      <details className="mt-4">\n        <summary>Refund policy</summary>\n', mid('B2', 0, 0.42), beatEnd('B2', 0) - 6);
A(slug, '        <summary>Refund policy</summary>\n', '        <p>Full refund until two days before the event.</p>\n      </details>\n', mid('B2', 1, 0.28), mid('B2', 1, 0.82));
const slugSave1 = SV(slug, mid('B2', 1, 0.9));
// B4/B5: ticket-summary.tsx
const mSum = M('B4', 0, 0.36, 0.44, 0.5, 0.54, 0.86, 0.92, 18);
const sumOpen = mSum.enter + 2;
caret(SUMMARY, sumOpen, mid('B4', 1, 0.1));
A(summary, 0, 'import { getEvent } from "@/lib/events";\nimport { formatPrice } from "@/lib/format";\n', mid('B4', 1, 0.1), beatEnd('B4', 1) - 6);
A(summary, 1e9, '\nexport function TicketSummary({ slug }: { slug: string }) {\n  const event = getEvent(slug);\n  if (!event) return null;\n', mid('B4', 2, 0.1), beatEnd('B4', 2) - 6);
A(summary, 1e9, '\n  return (\n    <div className="mt-3">\n      <p>Ticket: {formatPrice(event.price)}</p>\n      <p>Venue: {event.venue}</p>\n    </div>\n', mid('B5', 0, 0.06), beatEnd('B5', 0) - 4);
A(summary, 1e9, '  );\n}\n', mid('B5', 1, 0.15), mid('B5', 1, 0.6));
const sumSave = SV(summary, mid('B5', 1, 0.75));
summary.check(F.TICKET_SUMMARY_S8, 's8 ticket-summary');
// B6–B8: reserve-drawer.tsx (first with the summary imported: the mistake)
const mDrawer = M('B6', 0, 0.04, 0.12, 0.17, 0.2, 0.42, 0.46, 18);
const drawerOpen = mDrawer.enter + 2;
caret(DRAWER, drawerOpen, mid('B6', 0, 0.52));
A(drawer, 0, '"use client";\n\nimport { useState } from "react";\n', mid('B6', 0, 0.52), beatEnd('B6', 0) - 6);
A(drawer, 1e9, '\nexport function ReserveDrawer() {\n  const [open, setOpen] = useState(false);\n  const [seats, setSeats] = useState(1);\n', mid('B6', 1, 0.06), beatEnd('B6', 1) - 6);
A(drawer, 1e9, '\n  return (\n    <div className="mt-6">\n      <button\n        type="button"\n        aria-expanded={open}\n        onClick={() => setOpen(!open)}\n        className="rounded-lg border px-3 py-1"\n      >\n        Reserve a seat\n      </button>\n', mid('B6', 2, 0.04), beatEnd('B6', 2) - 6);
focusLines(mid('B6', 3, 0.05), at('B7', 0), ln(drawer, 'aria-expanded={open}'));
A(drawer, 1e9, '      {open && (\n', mid('B7', 0, 0.3), beatEnd('B7', 0) - 6);
focusLines(mid('B7', 1, 0.05), at('B7', 2), ln(drawer, '{open && ('));
A(drawer, 1e9, '        <div className="mt-3 rounded-xl border p-4">\n          <p>Seats: {seats}</p>\n          <button type="button" onClick={() => setSeats(seats + 1)}>\n            Add a seat\n          </button>\n', mid('B7', 2, 0.04), beatEnd('B7', 2) - 6);
A(drawer, 'import { useState } from "react";\n', 'import { TicketSummary } from "@/components/ticket-summary";\n', mid('B8', 0, 0.45), beatEnd('B8', 0) - 6);
A(drawer, 'export function ReserveDrawer(', '{ slug }: { slug: string }', mid('B8', 1, 0.06), mid('B8', 1, 0.42));
A(drawer, '            Add a seat\n          </button>\n', '          <TicketSummary slug={slug} />\n', mid('B8', 1, 0.5), beatEnd('B8', 1) - 6);
A(drawer, 1e9, '        </div>\n      )}\n    </div>\n  );\n}\n', mid('B8', 2, 0.12), mid('B8', 2, 0.78));
const drawerSave1 = SV(drawer, mid('B8', 2, 0.9));
drawer.check(F.DRAWER_B8, 'the B8 drawer (as captured)');
// B9: the event page renders the drawer
const b9Slug = mid('B9', 0, 0.08);
A(slug, 'import { getEvent } from "@/lib/events";\n', 'import { ReserveDrawer } from "@/components/reserve-drawer";\n', mid('B9', 0, 0.14), mid('B9', 0, 0.52));
A(slug, '      </details>\n', '      <ReserveDrawer slug={slug} />\n', mid('B9', 0, 0.58), mid('B9', 0, 0.86));
const slugSave2 = SV(slug, mid('B9B', 0, 0.06));
slug.check(F.PAGE_B9, 'the B9 event page (as captured)');
// B10: the drawer's import line
const b10Drawer = mid('B10', 1, 0.42);
focusLines(b10Drawer + 8, at('B10', 2), ln(drawer, 'import { TicketSummary }'));
// B11: children instead of the import (split: the drawer tab)
DEL(drawer, 'import { TicketSummary } from "@/components/ticket-summary";\n', mid('B11', 0, 0.2), mid('B11', 0, 0.45), mid('B11', 0, 0.52));
DEL(drawer, '{ slug }: { slug: string }', mid('B11', 0, 0.6), mid('B11', 0, 0.82), mid('B11', 0, 0.9));
A(drawer, 'export function ReserveDrawer(', 'type Props = { children: React.ReactNode };\n\n', mid('B11', 1, 0.2), beatEnd('B11', 1) - 8, {before: true});
A(drawer, 'export function ReserveDrawer(', '{ children }: Props', mid('B11', 2, 0.06), mid('B11', 2, 0.36));
R(drawer, '<TicketSummary slug={slug} />', '{children}', mid('B11', 2, 0.44), mid('B11', 2, 0.56), mid('B11', 2, 0.78));
const drawerSave2 = SV(drawer, mid('B11', 2, 0.88));
drawer.check(F.DRAWER_S8, 's8 reserve-drawer');
// B12: the summary as children
const b12Slug = mid('B12', 0, 0.06);
A(slug, 'import { ReserveDrawer } from "@/components/reserve-drawer";\n', 'import { TicketSummary } from "@/components/ticket-summary";\n', mid('B12', 0, 0.12), mid('B12', 0, 0.48));
R(slug, '<ReserveDrawer slug={slug} />', '<ReserveDrawer>', mid('B12', 0, 0.52), mid('B12', 0, 0.58), mid('B12', 0, 0.7));
A(slug, '      <ReserveDrawer>', '\n        <TicketSummary slug={slug} />\n      </ReserveDrawer>', mid('B12', 0, 0.72), beatEnd('B12', 0) - 4);
const slugSave3 = SV(slug, mid('B12', 1, 0.08));
slug.check(F.SLUG_PAGE_S8, 's8 event page');
// B14: the summary tag inside the drawer
const b14Slug = at('B14', 0) + 4;
focusLines(mid('B14', 0, 0.1), at('B15', 0), ln(slug, '<TicketSummary slug={slug} />'));

// ---------- Chapter 2: context
// C3–C7: saved-provider.tsx
const mProv = M('C3', 0, 0.04, 0.11, 0.16, 0.19, 0.4, 0.44, 18);
const provOpen = mProv.enter + 2;
caret(PROVIDER, provOpen, mid('C3', 0, 0.5));
A(prov, 0, '"use client";\n\nimport { createContext, useContext, useState } from "react";\n', mid('C3', 0, 0.5), beatEnd('C3', 0) - 6);
A(prov, 1e9, '\ntype Saved = {\n  saved: string[];\n  toggle: (slug: string) => void;\n};\n', mid('C3', 1, 0.2), beatEnd('C3', 1) - 6);
focusWord(mid('C3', 2, 0.04), at('C4', 0), word(prov, 'void'));
A(prov, 1e9, '\nconst SavedContext = createContext<Saved | null>(null);\n', mid('C4', 0, 0.08), beatEnd('C4', 0) - 6);
focusWord(mid('C4', 1, 0.05), at('C4', 2), word(prov, '(null)', 0, 'null'));
A(prov, 1e9, '\ntype Props = { children: React.ReactNode };\n\nexport function SavedProvider({ children }: Props) {\n', mid('C4', 2, 0.06), beatEnd('C4', 2) - 4);
A(prov, 1e9, '  const [saved, setSaved] = useState<string[]>([]);\n', mid('C4', 3, 0.12), beatEnd('C4', 3) - 6);
A(prov, 1e9, '\n  function toggle(slug: string) {\n    const next = saved.includes(slug)\n', mid('C5', 0, 0.06), beatEnd('C5', 0) - 6);
A(prov, 1e9, '      ? saved.filter((s) => s !== slug)\n', mid('C5', 1, 0.04), mid('C5', 1, 0.42));
focusLines(mid('C5', 1, 0.45), at('C5', 2), ln(prov, '? saved.filter'));
A(prov, 1e9, '      : [...saved, slug];\n', mid('C5', 2, 0.2), mid('C5', 2, 0.6));
A(prov, 1e9, '    setSaved(next);\n  }\n', mid('C5', 3, 0.06), beatEnd('C5', 3) - 4);
A(prov, 1e9, '\n  return (\n    <SavedContext value={{ saved, toggle }}>\n      {children}\n    </SavedContext>\n  );\n}\n', mid('C6', 0, 0.04), beatEnd('C6', 0) - 4);
focusLines(mid('C6', 1, 0.05), at('C7', 0), ln(prov, '<SavedContext value'));
A(prov, 1e9, '\nexport function useSaved() {\n  const value = useContext(SavedContext);\n', mid('C7', 0, 0.12), beatEnd('C7', 0) - 6);
A(prov, 1e9, '  if (!value) throw new Error("useSaved needs a SavedProvider");\n  return value;\n}\n', mid('C7', 1, 0.04), beatEnd('C7', 1) - 4);
const provSave = SV(prov, mid('C7', 2, 0.82));
prov.check(F.SAVED_PROVIDER_S9, 's9 saved-provider');
// C8: the public layout (Quick Open), the provider around the header and the pages
const qoLayout = quickOpen(mid('C8', 0, 0.55), mid('C8', 0, 0.94), LAYOUT, '(public)/layout');
A(layout, 'import { SiteHeader } from "@/components/site-header";\n', 'import { SavedProvider } from "@/components/saved-provider";\n', mid('C8', 1, 0.06), mid('C8', 1, 0.5));
R(layout, '<>', '<SavedProvider>', mid('C8', 1, 0.52), mid('C8', 1, 0.57), mid('C8', 1, 0.7));
R(layout, '</>', '</SavedProvider>', mid('C8', 1, 0.72), mid('C8', 1, 0.77), mid('C8', 1, 0.88));
const layoutSave = SV(layout, mid('C8', 1, 0.94));
layout.check(F.PUB_LAYOUT_S9, 's9 (public)/layout');
focusLines(mid('C9', 0, 0.05), at('C9', 1), ln(layout, '{children}'));
// C10/C11: the Save button reads the context
const c10Save = mid('C10', 0, 0.06);
A(saveb, 'export function SaveButton(', 'type Props = { slug: string; title: string };\n\n', mid('C10', 0, 0.3), mid('C10', 0, 0.68), {before: true});
R(saveb, '{ title }: { title: string }', '{ slug, title }: Props', mid('C10', 0, 0.72), mid('C10', 0, 0.78), beatEnd('C10', 0) - 4);
DEL(saveb, 'import { useState } from "react";\n', mid('C10', 1, 0.04), mid('C10', 1, 0.14), mid('C10', 1, 0.18));
DEL(saveb, '  const [saved, setSaved] = useState(false);\n', mid('C10', 1, 0.22), mid('C10', 1, 0.32), mid('C10', 1, 0.36));
A(saveb, '"use client";\n\n', 'import { useSaved } from "@/components/saved-provider";\n', mid('C10', 1, 0.44), beatEnd('C10', 1) - 4);
A(saveb, '{ slug, title }: Props) {\n', '  const { saved, toggle } = useSaved();\n  const on = saved.includes(slug);\n', mid('C10', 2, 0.2), beatEnd('C10', 2) - 6);
focusLines(mid('C10', 3, 0.05), at('C11', 0), ln(saveb, 'const on ='));
R(saveb, inner(saveb, 'aria-pressed={saved}', 'saved'), 'on', mid('C11', 0, 0.06), mid('C11', 0, 0.12), mid('C11', 0, 0.18));
R(saveb, inner(saveb, '{saved ? "Saved" : "Save"}', 'saved'), 'on', mid('C11', 0, 0.22), mid('C11', 0, 0.28), mid('C11', 0, 0.34));
R(saveb, 'setSaved(!saved)', 'toggle(slug)', mid('C11', 0, 0.4), mid('C11', 0, 0.5), mid('C11', 0, 0.8));
const sbSave = SV(saveb, mid('C11', 0, 0.9));
saveb.check(F.SAVE_BUTTON_S9, 's9 save-button');
const c11Card = mid('C11', 1, 0.08);
A(card, '      <SaveButton ', 'slug={event.slug} ', mid('C11', 1, 0.3), mid('C11', 1, 0.75));
const cardSave = SV(card, mid('C11', 1, 0.88));
card.check(F.CARD_S9, 's9 event-card');
// C12: saved-count.tsx, then the header
const mCount = M('C12', 0, 0.06, 0.16, 0.22, 0.26, 0.56, 0.6, 14);
const countOpen = mCount.enter + 2;
caret(COUNT, countOpen, mid('C12', 0, 0.66));
A(count, 0, '"use client";\n\n', mid('C12', 0, 0.66), beatEnd('C12', 0) - 4);
A(count, 1e9, 'import { useSaved } from "@/components/saved-provider";\n\nexport function SavedCount() {\n  const { saved } = useSaved();\n  return <span className="ml-auto">Saved: {saved.length}</span>;\n}\n', mid('C12', 1, 0.04), mid('C12', 1, 0.86));
const countSave = SV(count, mid('C12', 1, 0.93));
count.check(F.SAVED_COUNT_S9, 's9 saved-count');
const c12Header = mid('C12', 2, 0.06);
A(header, 'import { NavLink } from "@/components/nav-link";\n', 'import { SavedCount } from "@/components/saved-count";\n', mid('C12', 2, 0.14), mid('C12', 2, 0.5));
A(header, '      </Suspense>\n', '      <SavedCount />\n', mid('C12', 2, 0.56), mid('C12', 2, 0.8));
const headerSave = SV(header, mid('C12', 2, 0.9));
header.check(F.SITE_HEADER_S9, 's9 site-header');
focusLines(mid('C12', 3, 0.05), at('C13', 0), ln(header, '<SavedCount />'));

// ---------- Chapter 3: a package component
const d3Slug = at('D3', 0) + 4;
A(slug, 'import { TicketSummary } from "@/components/ticket-summary";\n', 'import { QRCodeCanvas } from "qrcode.react";\n', mid('D3', 0, 0.3), beatEnd('D3', 0) - 6);
A(slug, '      </ReserveDrawer>\n', '      <QRCodeCanvas\n        value={`https://example.com/events/${slug}`}\n        className="mt-6"\n      />\n', mid('D3', 1, 0.2), beatEnd('D3', 1) - 6);
const slugSave4 = SV(slug, mid('D3B', 0, 0.03));
slug.check(F.PAGE_D3, 'the D3 event page (as captured)');
// D5: qr-code.tsx (the wrapper)
const mQr = M('D5', 0, 0.06, 0.14, 0.2, 0.24, 0.46, 0.5, 10);
const qrOpen = mQr.enter + 2;
caret(QR, qrOpen, mid('D5', 0, 0.62));
A(qr, 0, '"use client";\n\n', mid('D5', 0, 0.62), beatEnd('D5', 0) - 6);
A(qr, 1e9, 'export { QRCodeCanvas as QrCode } from "qrcode.react";\n', mid('D5', 1, 0.1), mid('D5', 1, 0.82));
const qrSave = SV(qr, mid('D5', 1, 0.9));
qr.check(F.QR_CODE_S10, 's10 qr-code');
focusLines(mid('D5', 2, 0.05), at('D6', 0), 3);
// D6: the page uses the wrapper
const d6Slug = at('D6', 0) + 4;
R(slug, '{ QRCodeCanvas } from "qrcode.react"', '{ QrCode } from "@/components/qr-code"', mid('D6', 0, 0.12), mid('D6', 0, 0.2), mid('D6', 0, 0.62));
R(slug, inner(slug, '      <QRCodeCanvas\n', 'QRCodeCanvas'), 'QrCode', mid('D6', 0, 0.66), mid('D6', 0, 0.72), mid('D6', 0, 0.84));
const slugSave5 = SV(slug, mid('D6', 0, 0.92));
slug.check(F.SLUG_PAGE_S10, 's10 event page');
focusLines(mid('D6', 2, 0.05), at('D7', 0), ln(slug, 'value={`https://example.com'));

// ---------- Chapter 4: prepared ahead, or made per visit
// E2: data/seats.json (fold components and lib, so the empty area under the tree can be right-clicked)
const foldComp = mid('E2', 0, 0.06);
const foldLib = mid('E2', 0, 0.12);
const mData = M('E2', 0, 0.2, 0.27, 0.31, 0.34, 0.46, 0.5, 4);
const mSeats = M('E2', 0, 0.56, 0.63, 0.67, 0.7, 0.92, 0.96, 10);
const seatsOpen = mSeats.enter + 2;
caret(SEATS, seatsOpen, mid('E2', 1, 0.5));
A(seats, 0, '{\n  "react-meetup": 42,\n', mid('E2', 1, 0.5), beatEnd('E2', 1) - 6);
A(seats, 1e9, '  "nextjs-workshop": 18,\n  "typescript-night": 30,\n  "web-accessibility": 45\n}\n', mid('E2', 2, 0.04), mid('E2', 2, 0.8));
const seatsSave1 = SV(seats, mid('E2', 2, 0.9));
seats.check(F.SEATS_S11, 's11 seats.json');
// E3/E4: lib/live-seats.ts
const mLsLib = M('E3', 0, 0.3, 0.4, 0.46, 0.5, 0.82, 0.88, 13);
const lslibOpen = mLsLib.enter + 2;
caret(LSLIB, lslibOpen, mid('E3', 1, 0.06));
A(lslib, 0, 'import { readFileSync } from "node:fs";\n', mid('E3', 1, 0.06), mid('E3', 1, 0.6));
A(lslib, 1e9, '\nexport function getLiveSeats(slug: string) {\n  const text = readFileSync("data/seats.json", "utf8");\n', mid('E3', 2, 0.06), beatEnd('E3', 2) - 6);
focusWord(mid('E3B', 0, 0.03), at('E4', 0), word(lslib, '"utf8"'));
A(lslib, 1e9, '  const seats: Record<string, number> = JSON.parse(text);\n', mid('E4', 0, 0.06), mid('E4', 0, 0.6));
A(lslib, 1e9, '  console.log("reading seats");\n', mid('E4', 1, 0.06), beatEnd('E4', 1) - 4);
A(lslib, 1e9, '  return seats[slug] ?? 0;\n}\n', mid('E4', 2, 0.06), mid('E4', 2, 0.4));
const lslibSave1 = SV(lslib, mid('E4', 2, 0.92));
lslib.check(F.HELPER_LOG, 'the E4 helper with the log (as captured)');
// E5: [slug]/live-seats.tsx (unfold app)
const unfoldApp1 = mid('E5', 0, 0.05);
const mLs = M('E5', 0, 0.16, 0.24, 0.29, 0.32, 0.84, 0.9, 14);
const lsOpen = mLs.enter + 2;
caret(LS, lsOpen, mid('E5', 1, 0.04));
A(ls, 0, 'import { getLiveSeats } from "@/lib/live-seats";\n\nexport async function LiveSeats({ slug }: { slug: string }) {\n  const seats = getLiveSeats(slug);\n', mid('E5', 1, 0.04), beatEnd('E5', 1) - 4);
A(ls, 1e9, '  return (\n    <p className="h-6">\n      Live: {seats} seats left\n    </p>\n  );\n}\n', mid('E5', 2, 0.04), mid('E5', 2, 0.82));
const lsSave1 = SV(ls, mid('E5', 2, 0.9));
ls.check(F.LS_E6, 'the E5 LiveSeats (as captured, no io)');
// E6: the event page shows LiveSeats; 42 → 41
const e6Slug = at('E6', 0) + 4;
A(slug, 'import { QrCode } from "@/components/qr-code";\n', 'import { LiveSeats } from "./live-seats";\n', mid('E6', 0, 0.1), mid('E6', 0, 0.38));
R(slug, '<p className="mt-4 font-semibold">{event.seatsLeft} seats left</p>', '<LiveSeats slug={slug} />', mid('E6', 0, 0.42), mid('E6', 0, 0.48), mid('E6', 0, 0.66));
const slugSave6 = SV(slug, mid('E6', 0, 0.94));
slug.check(F.PAGE_E6, 'the E6 event page (as captured)');
const e6Seats = mid('E6', 1, 0.36);
R(seats, inner(seats, '"react-meetup": 42', '42'), '41', mid('E6', 1, 0.44), mid('E6', 1, 0.5), mid('E6', 1, 0.58));
const seatsSave2 = SV(seats, mid('E6', 1, 0.64));
// E8: 41 → 40 (production)
const e8Seats = mid('E8', 0, 0.5);
R(seats, inner(seats, '"react-meetup": 41', '41'), '40', mid('E8', 0, 0.62), mid('E8', 0, 0.68), mid('E8', 0, 0.76));
const seatsSave3 = SV(seats, mid('E8', 0, 0.86));
// E10: await io()
const e10Ls = mid('E10', 0, 0.2);
A(ls, 0, 'import { io } from "next/cache";\n', mid('E10', 1, 0.1), mid('E10', 1, 0.46));
A(ls, '{ slug: string }) {\n', '  await io();\n', mid('E10', 1, 0.62), beatEnd('E10', 1) - 6);
focusLines(mid('E10', 2, 0.04), at('E11', 0), ln(ls, 'await io();'));
const lsSave2 = SV(ls, mid('E11', 0, 0.06));
// E11/E12: loading.tsx (tree focus), then deleted
const mLoadDel = M0('E12', 0, 0.3, 0.4, 0.46);
const loadHi = mid('E12', 0, 0.62);
const loadGone = mid('E12', 0, 0.7);
// E13: the Suspense boundary
const e13Slug = at('E13', 0) + 4;
A(slug, 0, 'import { Suspense } from "react";\n', mid('E13', 0, 0.08), mid('E13', 0, 0.3));
A(slug, '      <LiveSeats slug={slug} />\n', '      <Suspense\n        fallback={<p className="h-6">Checking seats...</p>}\n      >\n', mid('E13', 0, 0.34), mid('E13', 0, 0.78), {before: true});
A(slug, '<LiveSeats slug={slug} />', '  ', mid('E13', 0, 0.8), mid('E13', 0, 0.83), {before: true});
A(slug, '<LiveSeats slug={slug} />\n', '      </Suspense>\n', mid('E13', 0, 0.85), beatEnd('E13', 0) - 4);
const e13Ls = mid('E13', 1, 0.42);
const e13Slug2 = mid('E13', 1, 0.78);
focusLines(mid('E13', 1, 0.04), mid('E13', 1, 0.38), ln(slug, 'fallback={<p className="h-6">Checking'));
focusLines(e13Ls + 8, e13Slug2 - 2, ln(ls, '<p className="h-6">'));
const slugSave7 = SV(slug, mid('E13', 1, 0.88));
slug.check(F.SLUG_PAGE_S11, 's11 event page');
// E14: 40 → 39 → 38 (production)
const e14Seats = mid('E14', 1, 0.3);
R(seats, inner(seats, '"react-meetup": 40', '40'), '39', mid('E14', 1, 0.48), mid('E14', 1, 0.54), mid('E14', 1, 0.64));
const seatsSave4 = SV(seats, mid('E14', 1, 0.8));
R(seats, inner(seats, '"react-meetup": 39', '39'), '38', mid('E14B', 0, 0.36), mid('E14B', 0, 0.41), mid('E14B', 0, 0.48));
const seatsSave5 = SV(seats, mid('E14B', 0, 0.53));
seats.check(F.SEATS_S11.replace('42', '38'), 's11 seats.json (with the voiced value 38)');
// E15: the time, above io() (the mistake)
const e15Ls = mid('E15', 0, 0.14);
const TIME_LINE = '  const time = new Date().toLocaleTimeString("en-IN");\n';
A(ls, '  await io();\n', TIME_LINE, mid('E15', 0, 0.52), beatEnd('E15', 0) - 6, {before: true});
A(ls, 'Live: {seats} seats left', ', checked at {time}', mid('E15', 1, 0.2), mid('E15', 1, 0.62));
const lsSave3 = SV(ls, mid('E15', 1, 0.8));
ls.check(F.LS_TIME_ABOVE, 'the E15 LiveSeats, time above io (as the E16 build saw it)');
// E16: cut, paste under the seats line (the code above the panel is scrolled to these lines)
const e16Cut = mid('E16', 2, 0.5);
DEL(ls, TIME_LINE, mid('E16', 2, 0.36), mid('E16', 2, 0.46), e16Cut);
const e16Paste = mid('E16', 2, 0.66);
A(ls, '  const seats = getLiveSeats(slug);\n', TIME_LINE, e16Paste, 0, {instant: true});
const lsSave4 = SV(ls, mid('E16', 2, 0.84));
ls.check(F.LIVE_SEATS_TYPED, 's11 LiveSeats (minus the step file\'s empty line, see NOTES)');
// E17: delete the log
const e17Lib = mid('E17', 2, 0.1);
DEL(lslib, '  console.log("reading seats");\n', mid('E17', 2, 0.22), mid('E17', 2, 0.42), mid('E17', 2, 0.5));
const lslibSave2 = SV(lslib, mid('E17', 2, 0.72));
lslib.check(F.LIVE_SEATS_LIB_S11, 's11 live-seats helper');

// ---------- Chapter 5: streaming
// F2: lib/waitlist.ts (fold app so lib is reachable)
const foldApp = mid('F2', 0, 0.3);
const mWLib = M('F2', 0, 0.38, 0.46, 0.51, 0.55, 0.8, 0.86, 11);
const wlibOpen = mWLib.enter + 2;
caret(WLIB, wlibOpen, mid('F2', 1, 0.06));
A(wlib, 0, 'export async function getWaitlist(slug: string) {\n  // A slow service.\n', mid('F2', 1, 0.06), beatEnd('F2', 1) - 4);
A(wlib, 1e9, '  await new Promise((resolve) => setTimeout(resolve, 2500));\n', mid('F2', 2, 0.25), beatEnd('F2', 2) - 6);
A(wlib, 1e9, '  return slug === "react-meetup" ? 7 : 0;\n}\n', mid('F2', 3, 0.04), mid('F2', 3, 0.84));
const wlibSave = SV(wlib, mid('F2', 3, 0.92));
wlib.check(F.WAITLIST_LIB_S12, 's12 waitlist helper');
// F3: [slug]/waitlist.tsx (unfold app)
const unfoldApp2 = mid('F3', 0, 0.04);
const mWl = M('F3', 0, 0.07, 0.12, 0.16, 0.18, 0.34, 0.38, 12);
const wlOpen = mWl.enter + 2;
caret(WL, wlOpen, mid('F3', 0, 0.42));
A(wl, 0, 'import { io } from "next/cache";\nimport { getWaitlist } from "@/lib/waitlist";\n', mid('F3', 0, 0.42), beatEnd('F3', 0) - 4);
A(wl, 1e9, '\nexport async function Waitlist({ slug }: { slug: string }) {\n  await io();\n  const people = await getWaitlist(slug);\n', mid('F3', 1, 0.04), beatEnd('F3', 1) - 6);
A(wl, 1e9, '  return <p className="h-6">Waitlist: {people} people</p>;\n}\n', mid('F3', 2, 0.06), mid('F3', 2, 0.8));
const wlSave = SV(wl, mid('F3', 2, 0.9));
wl.check(F.WAITLIST_S12, 's12 waitlist');
// F4: Waitlist inside the same Suspense
const f4Slug = at('F4', 0) + 4;
A(slug, 'import { LiveSeats } from "./live-seats";\n', 'import { Waitlist } from "./waitlist";\n', mid('F4', 0, 0.1), mid('F4', 0, 0.42));
A(slug, '        <LiveSeats slug={slug} />\n', '        <Waitlist slug={slug} />\n', mid('F4', 0, 0.48), mid('F4', 0, 0.78));
const slugSave8 = SV(slug, mid('F4', 0, 0.9));
slug.check(F.PAGE_F4, 'the F4 event page (as captured)');
focusLines(mid('F4B', 1, 0.05), at('F5', 0), ln(slug, '      <Suspense'), ln(slug, '      </Suspense>'));
// F5: Waitlist moves into its own Suspense (cut, type, paste, type)
const WAIT_LINE = '        <Waitlist slug={slug} />\n';
const f5Cut = mid('F5', 1, 0.12);
DEL(slug, WAIT_LINE, mid('F5', 1, 0.02), mid('F5', 1, 0.08), f5Cut);
A(slug, '      </Suspense>\n', '      <Suspense\n        fallback={<p className="h-6">Loading waitlist...</p>}\n      >\n', mid('F5', 1, 0.18), mid('F5', 1, 0.62));
const f5Paste = mid('F5', 1, 0.66);
A(slug, '      >\n', WAIT_LINE, f5Paste, 0, {instant: true, nth: 1});
A(slug, WAIT_LINE, '      </Suspense>\n', mid('F5', 1, 0.7), mid('F5', 1, 0.86));
const slugSave9 = SV(slug, mid('F5', 1, 0.93));
slug.check(F.SLUG_PAGE_S12, 's12 event page');
const sus1 = [ln(slug, '      <Suspense'), ln(slug, '      </Suspense>')];
const sus2 = [ln(slug, '      <Suspense', 1), ln(slug, '      </Suspense>', 1)];
focusLines(mid('F6', 0, 0.05), mid('F6', 0, 0.5), sus1[0], sus1[1]);
focusLines(mid('F6', 0, 0.52), at('F6', 1), sus2[0], sus2[1]);

// =====================================================================================================================
// File tree (V03NA's end): app folded with (public)/events/[slug] open inside, components folded, lib open
// =====================================================================================================================
const DIRS = ['.next', 'app', 'app/(organizer)', 'app/(organizer)/dashboard', 'app/(organizer)/dashboard/_components', PUB, `${PUB}/about`, `${PUB}/events`, `${PUB}/events/past`, NSL, `${NSL}/schedule`, `${NSL}/speakers`, `${PUB}/help`, `${PUB}/help/[[...parts]]`, 'components', 'lib', 'node_modules', 'public'];
const FILES = [
  'app/favicon.ico', 'app/globals.css', 'app/layout.tsx', 'app/not-found.tsx',
  'app/(organizer)/layout.tsx', 'app/(organizer)/dashboard/page.tsx', 'app/(organizer)/dashboard/_components/stat-card.tsx',
  LAYOUT, `${PUB}/page.tsx`, `${PUB}/about/page.tsx`, `${PUB}/events/page.tsx`, `${PUB}/events/past/page.tsx`,
  `${NSL}/error.tsx`, `${NSL}/layout.tsx`, `${NSL}/not-found.tsx`, SLUG, `${NSL}/schedule/page.tsx`, `${NSL}/speakers/page.tsx`,
  `${PUB}/help/[[...parts]]/loading.tsx`, `${PUB}/help/[[...parts]]/page.tsx`,
  CARD, SAVEB, HEADER, 'components/notes-box.tsx', 'components/event-tabs.tsx', 'components/nav-link.tsx', 'components/city-filter.tsx', 'components/search-box.tsx', 'components/help-trail.tsx', 'components/price-tag.tsx',
  DATA, 'lib/help.ts', 'lib/format.ts', 'lib/moved-slugs.ts',
  '.env.local', '.gitignore', 'AGENTS.md', 'eslint.config.mjs', 'next-env.d.ts', 'next.config.ts', 'package-lock.json', 'package.json', 'proxy.ts', 'README.md', 'tsconfig.json',
];
const NODES: FsNode[] = [...DIRS.map((p) => ({path: p, dir: true})), ...FILES.map((p) => ({path: p}))];
NODES.push(
  {path: LOADING, gone: loadGone},
  {path: SUMMARY, naming: mSum},
  {path: DRAWER, naming: mDrawer},
  {path: PROVIDER, naming: mProv},
  {path: COUNT, naming: mCount},
  {path: QR, naming: mQr},
  {path: 'data', dir: true, naming: mData},
  {path: SEATS, naming: mSeats},
  {path: LSLIB, naming: mLsLib},
  {path: LS, naming: mLs},
  {path: WLIB, naming: mWLib},
  {path: WL, naming: mWl},
);
const FOLDS: Record<string, [number, boolean][]> = {
  components: [[foldComp, false]],
  lib: [[foldLib, false]],
  app: [[unfoldApp1, true], [foldApp, false], [unfoldApp2, true]],
};
const TREE = makeTree(NODES, ['lib', PUB, `${PUB}/events`, NSL], FOLDS);
const MENUS: TreeMenuSpec[] = [
  {m: mSum, path: 'components', item: 0, items: NEW_MENU},
  {m: mDrawer, path: 'components', item: 0, items: NEW_MENU},
  {m: mProv, path: 'components', item: 0, items: NEW_MENU},
  {m: mCount, path: 'components', item: 0, items: NEW_MENU},
  {m: mQr, path: 'components', item: 0, items: NEW_MENU},
  {m: mData, path: null, item: 1, items: NEW_MENU},
  {m: mSeats, path: 'data', item: 0, items: NEW_MENU},
  {m: mLsLib, path: 'lib', item: 0, items: NEW_MENU},
  {m: mLs, path: NSL, item: 0, items: NEW_MENU},
  {m: mLoadDel, path: LOADING, item: 9, items: FILE_MENU},
  {m: mWLib, path: 'lib', item: 0, items: NEW_MENU},
  {m: mWl, path: NSL, item: 0, items: NEW_MENU},
];
const TREE_FOCUS: Span<string>[] = [{from: mid('E11', 2, 0.42), to: mLoadDel.open - 2, v: LOADING}];

// =====================================================================================================================
// Tabs: the files Part 1 left open; new files open as the voice opens them
// =====================================================================================================================
const c12HeaderOpen = c12Header;
const OPENED: [string, number][] = [
  [DATA, -1], [SLUG, -1], [SAVEB, -1], [CARD, -1],
  [SUMMARY, sumOpen], [DRAWER, drawerOpen], [PROVIDER, provOpen], [LAYOUT, qoLayout], [COUNT, countOpen], [HEADER, c12HeaderOpen], [QR, qrOpen],
  [SEATS, seatsOpen], [LSLIB, lslibOpen], [LS, lsOpen], [WLIB, wlibOpen], [WL, wlOpen],
];
const f8Lib = 0; // (no editor tab change in F8/F9)
void f8Lib;
const z1Slug = at('Z1', 0) + 4;
const ACTIVE: [number, string | null][] = [
  [0, SLUG], [a2Data, DATA], [b1Slug, SLUG], [sumOpen, SUMMARY], [drawerOpen, DRAWER], [b9Slug, SLUG], [b10Drawer, DRAWER], [b12Slug, SLUG], [b14Slug, SLUG],
  [provOpen, PROVIDER], [qoLayout, LAYOUT], [c10Save, SAVEB], [c11Card, CARD], [countOpen, COUNT], [c12Header, HEADER],
  [d3Slug, SLUG], [qrOpen, QR], [d6Slug, SLUG],
  [seatsOpen, SEATS], [lslibOpen, LSLIB], [lsOpen, LS], [e6Slug, SLUG], [e6Seats, SEATS], [e8Seats, SEATS], [e10Ls, LS], [e13Slug, SLUG], [e13Ls, LS], [e13Slug2, SLUG],
  [e14Seats, SEATS], [e15Ls, LS], [e17Lib, LSLIB],
  [wlibOpen, WLIB], [wlOpen, WL], [f4Slug, SLUG], [z1Slug, SLUG],
];
export const V03NB_FAST_TYPING = fastTyping(DOCS);
const TABS_M = makeTabs(DOCS, OPENED, [], ACTIVE, MODES);

const sceneOf = (f: number) => {
  let id = timing.scenes[0].id;
  for (const s of timing.scenes) if (s.from <= f) id = s.id;
  return id;
};
/** Scenes whose first words save an edit the previous scene typed ("Save. Our error file…", D3[2] is in the same scene;
 * E11 "Save, stop the production server…"). */
const VOICED_SAVES = ['E11', 'B9B', 'D3B']; // rework: the save is the first word of a pause point's answer scene
export const V03NB_SPILL: string[] = [];
for (const d of Object.values(DOCS)) {
  for (const s of d.list) if (sceneOf(s.selectFrom ?? s.typeFrom) !== sceneOf(s.typeTo)) V03NB_SPILL.push(`${d.name} edit @${s.typeFrom} "${s.ins.slice(0, 24).replace(/\n/g, '⏎')}" ${sceneOf(s.typeFrom)}→${sceneOf(s.typeTo)}`);
  for (const sv of d.saves) {
    const prev = d.list.filter((s) => s.typeTo <= sv).pop();
    if (prev && sceneOf(prev.selectFrom ?? prev.typeFrom) !== sceneOf(sv) && sceneOf(sv) !== sceneOf(prev.typeTo) && !VOICED_SAVES.includes(sceneOf(sv))) V03NB_SPILL.push(`${d.name} save @${sv} in ${sceneOf(sv)}, edit in ${sceneOf(prev.typeFrom)}`);
  }
}
void [slugSave1, sumSave, drawerSave1, slugSave2, drawerSave2, slugSave3, provSave, layoutSave, sbSave, cardSave, countSave, headerSave, slugSave4, qrSave, slugSave5, seatsSave1, lslibSave1, lsSave1, slugSave6, seatsSave2, seatsSave3, lsSave2, slugSave7, seatsSave4, seatsSave5, lsSave3, lsSave4, lslibSave2, wlibSave, wlSave, slugSave8, slugSave9];

// =====================================================================================================================
// The editor's terminal panel: terminal 1 (dev server ↔ production build and start); terminal 2 (curl) in F8–F9
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
const DEV_OUT = (banner: string) => ['', '> event-desk@0.1.0 dev', '> next dev', '', ...lines(banner)];
const START_OUT = ['', '> event-desk@0.1.0 start', '> next start', '', ...lines(F.T_START)];
const CHAIN = 'npm run build && npm run start';
const PANEL: TermStep[] = [];
const cmd = (text: string, show: number, typeFrom: number, typeTo: number, enter: number) => PANEL.push({kind: 'cmd', prompt: P1, text, show, typeFrom, typeTo, enter});
const out = (ls0: string[], from: number, to?: number) => PANEL.push({kind: 'out', lines: ls0, from, to});
/** A build (streamed), then, if it passed, `next start`'s banner; if it failed, an empty prompt. */
const buildRun = (enter: number, text: string, endBy: number, starts = true) => {
  out(['', ...lines(text)], enter + 6, Math.min(enter + 60, endBy - 20));
  if (starts) out(START_OUT, Math.min(enter + 64, endBy - 14));
  else cmd('', Math.min(enter + 64, endBy - 14), 1e9, 1e9, 1e9);
};
// A2: npm run dev
const a2Dev = typeSpan(mid('A2', 2, 0.5), 11, mid('A2', 2, 0.74));
const a2Enter = mid('A2', 2, 0.78);
cmd('npm run dev', mid('A2', 2, 0.3), a2Dev.from, a2Dev.to, a2Enter);
out(DEV_OUT(F.T_DEV), a2Enter + 8);
// D2: ^C, npm install qrcode.react (the real output streams in), npm run dev
const d2Stop = mid('D2', 0, 0.22); // retake r1: D2[0] = panel, control C, install, "Ignore the yellow warnings…"
out(['^C'], d2Stop);
const NPM_I = 'npm install qrcode.react';
const d2Type = typeSpan(mid('D2', 0, 0.36), NPM_I.length, mid('D2', 0, 0.7));
const d2Enter = mid('D2', 0, 0.74);
cmd(NPM_I, d2Stop + 3, d2Type.from, d2Type.to, d2Enter);
out(['', ...lines(F.T_NPM)], d2Enter + 6, beatEnd('D2', 0) + 20);
const d2Dev = typeSpan(mid('D2', 1, 0.24), 11, mid('D2', 1, 0.6));
const d2DevEnter = mid('D2', 1, 0.66);
cmd('npm run dev', beatEnd('D2', 0) + 22, d2Dev.from, d2Dev.to, d2DevEnter);
out(DEV_OUT(F.T_DEV_D2), d2DevEnter + 8);
// E7: ^C, the chain: the build prints "reading seats" while it prepares the pages
const e7Stop = mid('E7', 0, 0.62);
out(['^C'], e7Stop);
const e7Type = typeSpan(mid('E7', 0, 0.66), CHAIN.length, mid('E7', 0, 0.94));
const e7Enter = mid('E7', 0, 0.97);
cmd(CHAIN, e7Stop + 3, e7Type.from, e7Type.to, e7Enter);
buildRun(e7Enter, F.T_E7, at('E7', 1) + 40);
// E11: ^C, up, Enter: ◐
const e11Stop = mid('E11', 0, 0.34);
out(['^C'], e11Stop);
const e11Up = mid('E11', 0, 0.66);
const e11Enter = mid('E11', 0, 0.78);
cmd(CHAIN, e11Stop + 3, e11Up, e11Up, e11Enter);
buildRun(e11Enter, F.T_E11, at('E11', 1) + 30);
// E12: ^C, up, Enter: the build fails
const e12Stop = mid('E12', 1, 0.15);
out(['^C'], e12Stop);
const e12Up = mid('E12', 1, 0.35);
const e12Enter = mid('E12', 1, 0.45);
cmd(CHAIN, e12Stop + 3, e12Up, e12Up, e12Enter);
buildRun(e12Enter, F.T_E12, beatEnd('E12', 1) + 30, false);
// E14: up, Enter: passes, starts; two reloads print "reading seats"
const e14Up = mid('E14', 0, 0.1);
const e14Enter = mid('E14', 0, 0.18);
PANEL.pop(); // the empty prompt after E12 becomes this command
cmd(CHAIN, Math.min(e12Enter + 64, beatEnd('E12', 1) + 16), e14Up, e14Up, e14Enter);
buildRun(e14Enter, F.T_E14, mid('E14', 0, 0.6) + 20);
const e14Reloads = [mid('E14B', 0, 0.06), mid('E14B', 0, 0.72)];
out(['reading seats'], e14Reloads[0] + 6);
out(['reading seats'], e14Reloads[1] + 6);
// E16: ^C, up, Enter: the time above io() fails the build
const e16Stop = mid('E16', 0, 0.2);
out(['^C'], e16Stop);
const e16Up = mid('E16', 0, 0.34);
const e16Enter = mid('E16', 0, 0.42);
cmd(CHAIN, e16Stop + 3, e16Up, e16Up, e16Enter);
buildRun(e16Enter, F.T_E16, at('E16', 1) + 10, false);
// E17: up, Enter: passes, starts; three reloads
const e17Up = mid('E17', 0, 0.06);
const e17Enter = mid('E17', 0, 0.12);
PANEL.pop();
cmd(CHAIN, Math.min(e16Enter + 64, at('E16', 1) - 4), e17Up, e17Up, e17Enter);
buildRun(e17Enter, F.T_E17, mid('E17', 0, 0.44));
const e17Reloads = [mid('E17', 0, 0.55), mid('E17', 0, 0.75), mid('E17', 0, 0.95)];
// F1: ^C, npm run dev; the dev log of the F4/F5 reloads (real, with the URL-data insight)
const f1Stop = mid('F1', 1, 0.16); // pre-voice fix M2: "Press control C" now opens the beat
out(['^C'], f1Stop);
const f1Dev = typeSpan(mid('F1', 1, 0.62), 11, mid('F1', 1, 0.84)); // "Then start the dev server again with N P M run dev."
const f1Enter = mid('F1', 1, 0.88);
cmd('npm run dev', f1Stop + 3, f1Dev.from, f1Dev.to, f1Enter);
out(DEV_OUT(F.T_DEV_F1), f1Enter + 8);
const DEV_F_TAIL = lines(F.T_DEV_F.slice(F.T_DEV_F.indexOf(' GET ')));
const f4Reload = mid('F4B', 0, 0.08);
const f5Reload = mid('F5B', 0, 0.06);
out(DEV_F_TAIL, f4Reload + 10, f5Reload + 90);
// terminal 2 (F8): curl -N
const CURL = 'curl -N http://localhost:3000/events/react-meetup';
const f8Plus = mid('F8', 0, 0.62);
const f8Type = typeSpan(mid('F8', 1, 0.3), CURL.length, mid('F8', 1, 0.8));
const f8Enter = mid('F8', 1, 0.84);
const PANEL2: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: CURL, show: f8Plus + 4, typeFrom: f8Type.from, typeTo: f8Type.to, enter: f8Enter},
  {kind: 'out', lines: lines(F.T_CURL), from: f8Enter + 6},
  {kind: 'cmd', prompt: P1, text: '', show: f8Enter + 6 + 75, typeFrom: 1e9, typeTo: 1e9, enter: 1e9},
];
const f9Bin = mid('F9', 2, 0.5);
// the curl output streams: the shell first, the waitlist piece 2.5 s later
PANEL2[1] = {kind: 'out', lines: lines(F.T_CURL).slice(0, 1), from: f8Enter + 6};
PANEL2.splice(2, 0, {kind: 'out', lines: lines(F.T_CURL).slice(1), from: f8Enter + 6 + 75});

const PANEL_COLS = 86;
const PANEL_VIS = 14;
const PANEL_TOP_ROW = 3;
const rowsOf = (ls0: string[]) => ls0.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / PANEL_COLS)), 0);
const scrollTo = (afterLs: string[], needleRowsBelow: number) => Math.max(0, needleRowsBelow + rowsOf(afterLs) - (PANEL_VIS - 1 - PANEL_TOP_ROW));
const below = (text: string, needle: string) => {
  const ls0 = ['', ...lines(text)];
  const i = ls0.findIndex((l) => l.includes(needle));
  if (i < 0) throw new Error('panel: not found ' + needle);
  return rowsOf(ls0.slice(i + 1)) + 1;
};
const PANEL_FOCUS: Span<string>[] = [
  {from: mid('E7', 1, 0.12), to: at('E7', 2), v: 'reading seats'},
  {from: mid('E7', 2, 0.06), to: at('E8', 0), v: '=│ ├ ○ /events/react-meetup'},
  {from: mid('E11', 1, 0.08), to: at('E11', 2), v: '=│ ├ ◐ /events/react-meetup'},
  {from: mid('E12', 2, 0.04), to: at('E12', 3), v: 'Next.js encountered uncached or runtime data during prerendering.'},
  {from: mid('E14', 0, 0.66), to: mid('E14', 1, 0.08), v: '=│ ├ ◐ /events/react-meetup'},
  {from: mid('E14B', 1, 0.08), to: at('E15', 0), v: '=reading seats'},
  {from: mid('E16', 0, 0.75), to: at('E16', 1), v: 'encountered the unstable value `new Date()`'},
  {from: mid('F8', 2, 0.3), to: at('F9', 0), v: '$RC("B:1","S:1")'},
];
const START_ROWS = rowsOf(START_OUT);
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  // E7: the reading-seats lines, then the route row (the start banner follows the build)
  [mid('E7', 1, 0.08), scrollTo(START_OUT, below(F.T_E7, '✓ Generating static pages'))],
  [mid('E7', 2, 0.02), scrollTo(START_OUT, below(F.T_E7, '○ /events/nextjs-workshop'))],
  [mid('E8B', 0, 0.7), 0],
  [mid('E11', 1, 0.04), scrollTo(START_OUT, below(F.T_E11, '◐ /events/nextjs-workshop'))],
  [mid('E12', 1, 0.3), 0],
  [mid('E12', 2, 0.02), scrollTo([''], below(F.T_E12, 'uncached or runtime data during prerendering'))],
  [e14Up - 2, 0],
  [mid('E14', 0, 0.62), scrollTo(START_OUT, below(F.T_E14, '◐ /events/nextjs-workshop'))],
  [mid('E14', 1, 0.08), 0],
  [mid('E16', 0, 0.7), scrollTo([''], below(F.T_E16, 'This value can change'))],
  [e17Up - 2, 0],
];
void START_ROWS;
const PANEL_ACTIVE: [number, number][] = [[0, 0], [f8Plus + 2, 1], [f9Bin + 2, 0]];

// =====================================================================================================================
// Browser: real captures, the address bar, one focus box
// =====================================================================================================================
const V = (n: string) => `lessons/V03NB/${n}.png`;
const U = 'localhost:3000';
const MEETUP_URL = U + '/events/react-meetup';
const F640 = VIEW_640_FULL;
// points on the captures (CSS px of the 640-wide page)
const HP_EVENTS = {x: 100, y: 28};
const SUMMARY_PT = {x: 92, y: 354};
const RESERVE = {x: 99, y: 406}; // the s8–s10 event page (no live line)
const RESERVE_S12 = {x: 99, y: 414};
const ADD_SEAT = {x: 88, y: 488};
const BADGE = {x: 92, y: 761};
const SAVE_PT = {meetup: {x: 85, y: 390}, workshop: {x: 381, y: 390}};
const MEETUP_LINK = {x: 131, y: 269};
const COUNT_BOX: Rect = {x: 552, y: 14, w: 76, h: 28};

const URLS: UrlStep[] = [{at: 0, text: MEETUP_URL}];
const setUrl = (f: number, text: string) => URLS.push({at: f, text});
const SHOTS: Shot[] = [[0, V('a1-meetup'), VIEW_640, S640]];
const shot = (f: number, src: string | null, view: Rect = VIEW_640, size = S640) => SHOTS.push([f, src, view, size]);
// B2: the details element (HMR after the save); open, close
shot(slugSave1 + 15, V('b2-details-closed'));
const b2Open = mid('B2B', 0, 0.12);
const b2Close = mid('B2B', 0, 0.45);
shot(b2Open + 3, V('b2-details-open'));
shot(b2Close + 3, V('b2-details-closed'));
// B9: the Build Error dialog opens by itself; B9[2] the dialog is scrolled to the client import trace
// pre-voice fix: the dev overlay is zoomed (about 1.5x the split-view scale) so its text is >= 18 px on the 1080p frame;
// the views are measured on the captures (message CSS x 74-555, y 188-280; trace block x 75-560)
const ZOOM_MSG: Rect = {x: 64, y: 150, w: 500, h: 560};
const ZOOM_TRACE: Rect = {x: 68, y: 250, w: 500, h: 560}; // from "Import traces:" (CSS x 75) to the trace lines' end (x 560)
shot(slugSave2 + 18, V('b9-overlay'), ZOOM_MSG);
const b9Scroll = mid('B9B', 1, 0.1);
shot(b9Scroll + 8, V('b9-trace'), ZOOM_TRACE);
// B11: the drawer takes children: the build error clears by itself (real capture)
shot(drawerSave2 + 18, V('b11-after-drawer-save'), F640);
// B12: save (no change), reload, Reserve a seat, Add a seat
const b12Reload = mid('B12', 1, 0.6);
shot(b12Reload + 2, null);
shot(b12Reload + 10, V('b12-reloaded'));
const b12Open = mid('B12', 2, 0.2);
const b12Add = mid('B12', 2, 0.68);
shot(b12Open + 3, V('b12-drawer-open'));
shot(b12Add + 3, V('b12-add-seat'));
// B15: closes, opens (Seats stays 2)
const b15Close = mid('B15', 1, 0.42);
const b15Open = mid('B15', 1, 0.72);
shot(b15Close + 3, V('b15-closed'));
shot(b15Open + 3, V('b15-reopened'));
// C1: Events in the header; two Save buttons (each keeps its own state)
const c1Events = mid('C1', 1, 0.1);
setUrl(c1Events + 4, U + '/events');
shot(c1Events + 8, V('c1-events'));
const c1Save = [mid('C1', 1, 0.5), mid('C1', 1, 0.66)];
shot(c1Save[0] + 3, V('c1-saved-1'));
shot(c1Save[1] + 3, V('c1-saved-2'));
// C8: the provider in the layout: the Save buttons reset (the layout's children remount; real capture)
shot(layoutSave + 18, V('c8-events'));
// C11/C12: the header count (HMR after the saves; the browser is hidden in the full editor)
shot(headerSave + 18, V('c13-events'));
// C13: two saves, React Meetup, reload
const c13Save = [mid('C13', 0, 0.3), mid('C13', 0, 0.62)];
shot(c13Save[0] + 3, V('c13-saved-1'));
shot(c13Save[1] + 3, V('c13-saved-2'));
const c13Meetup = mid('C13B', 0, 0.1);
setUrl(c13Meetup + 4, MEETUP_URL);
shot(c13Meetup + 8, V('c13-event-page'));
const c13Reload = mid('C13C', 0, 0.05);
shot(c13Reload + 2, null);
shot(c13Reload + 10, V('c13-after-reload'));
// D2: the dev server restarts (the page looks the same)
shot(at('D3', 0), V('d2-after-restart'));
// D3: the error file's box and the red issue badge (no dialog by itself); the badge clicked: the dialog
shot(slugSave4 + 20, V('d3-error'), F640);
const d3Badge = mid('D3B', 0, 0.62);
shot(d3Badge + 6, V('d3-badge-open'), ZOOM_MSG);
// D6: the wrapper saved (the error box stays until a reload), reload: the QR code
shot(slugSave5 + 18, V('d6-after-save'), F640);
const d6Reload = mid('D6', 1, 0.08);
shot(d6Reload + 2, null);
shot(d6Reload + 10, V('d6-qr'));
// E6: Live 42 (HMR), 41 after the reload
shot(slugSave6 + 18, V('e6-42'));
const e6Reload = mid('E6', 1, 0.78);
shot(e6Reload + 2, null);
shot(e6Reload + 10, V('e6-41'));
// E8: production: 41 on the first load, then 41 after the file says 40, and again
const e8Load = mid('E8', 0, 0.2);
shot(e8Load + 2, null);
shot(e8Load + 10, V('e8-prod-still-41'));
const e8Reload = [mid('E8B', 0, 0.06), mid('E8B', 0, 0.4)];
for (const r of e8Reload) {
  shot(r + 2, null);
  shot(r + 10, V('e8-prod-still-41'));
}
// E14: 39, 38 (production)
const e14Shots = ['e14-39', 'e14-38'];
e14Reloads.forEach((r, i) => {
  shot(r + 2, null);
  shot(r + 10, V(e14Shots[i]));
});
// E17: three reloads, three times
e17Reloads.forEach((r, i) => {
  shot(r + 2, null);
  shot(r + 10, V(`e17-time-${i + 1}`));
});
// F4: one boundary: Checking seats…, then both lines at 2.5 s (dev)
shot(f4Reload + 2, null);
shot(f4Reload + 10, V('f4-loading'));
shot(f4Reload + 10 + 75, V('f4-one-boundary'));
// F5: siblings: the seats at once, the waitlist at 2.5 s
shot(f5Reload + 2, null);
shot(f5Reload + 10, V('f5-loading'));
shot(f5Reload + 10 + 75, V('f5-siblings'));
// Z1: the finished page; Reserve a seat
shot(at('Z1', 0), V('z1-meetup'));
const z1Open = mid('Z1', 0, 0.62);
shot(z1Open + 3, V('z1-drawer-open'));
URLS.sort((a, b) => a.at - b.at);
SHOTS.sort((a, b) => a[0] - b[0]);

const BROWSER_FOCUS: Span<Rect & {pad?: number}>[] = [
  {from: mid('B9B', 0, 0.42), to: at('B9B', 1), v: {x: 70, y: 186, w: 490, h: 98}}, // the dialog's message (inside the zoomed view)
  {from: b9Scroll + 14, to: at('B10', 0), v: {x: 102, y: 464, w: 460, h: 48}}, // lib/events.ts ← ticket-summary ← reserve-drawer
  {from: b12Open + 12, to: b12Add - 4, v: {x: 40, y: 510, w: 230, h: 54}}, // Ticket / Venue
  {from: c13Save[1] + 12, to: at('C13', 1), v: COUNT_BOX},
  {from: c13Meetup + 16, to: at('C13B', 1), v: COUNT_BOX},
  {from: c13Reload + 16, to: at('D1', 0), v: COUNT_BOX},
  {from: d3Badge + 14, to: at('D4', 0), v: {x: 70, y: 182, w: 490, h: 98}}, // useRef only works in Client Components…
  {from: d6Reload + 18, to: at('D6', 2), v: {x: 26, y: 441, w: 140, h: 140}}, // the QR code
  {from: mid('E6', 2, 0.06), to: at('E7', 0), v: {x: 26, y: 293, w: 150, h: 10, pad: 4}}, // Live: 41 seats left
  // rework: the pause-point answers on the production page (the same line, same capture layout)
  {from: e8Reload[0] + 16, to: mid('E8B', 0, 0.7), v: {x: 26, y: 293, w: 150, h: 10, pad: 4}}, // still 41 after the file says 40
  {from: e14Reloads[0] + 16, to: mid('E14B', 0, 0.34), v: {x: 26, y: 293, w: 150, h: 10, pad: 4}}, // 39: fresh per visit
];
BROWSER_FOCUS.sort((a, b) => a.from - b.from);
const tabTitle = () => 'Event Desk';

// =====================================================================================================================
// The one label
// =====================================================================================================================
// Pause points (owner rule 2026-12-23): the label appears at the START of the "Pause the video" beat, which comes only
// after the question beat has ended (sents from the timing), and stays until the answer scene starts. It wins over every
// other label (it comes first in LABELS). The list is script.json's "pauses" (scene, pause beat, answer scene).
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'B2', beat: 3, next: 'B2B'},
  {id: 'B9', beat: 2, next: 'B9B'},
  {id: 'C13', beat: 2, next: 'C13B'},
  {id: 'C13B', beat: 2, next: 'C13C'},
  {id: 'D3', beat: 3, next: 'D3B'},
  {id: 'E8', beat: 2, next: 'E8B'},
  {id: 'E14', beat: 3, next: 'E14B'},
  {id: 'E15', beat: 3, next: 'E16'},
  {id: 'F4', beat: 2, next: 'F4B'},
  {id: 'F5', beat: 3, next: 'F5B'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
const LABELS: Span<string>[] = [
  ...PAUSE_SPANS,
  {from: at('A1', 0), to: at('A1', 1), v: 'Part 2 · Composition, prepared shells and streaming'},
  {from: mid('A2', 2, 0.22), to: mid('A2', 2, 0.48), v: 'Ctrl + `'},
  {from: at('B1', 0), to: at('B1', 1), v: 'Chapter 1 · Server content inside a client part'},
  {from: mid('B12', 1, 0.3), to: beatEnd('B12', 1) - 4, v: '⌘ R   /   Ctrl + R'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Chapter 2 · Sharing state with context'},
  {from: mid('C8', 0, 0.48), to: beatEnd('C8', 0) - 4, v: '⌘ P   /   Ctrl + P'},
  {from: at('D1', 0), to: at('D1', 1), v: 'Chapter 3 · Components from packages'},
  {from: mid('D2', 0, 0.14), to: mid('D2', 0, 0.32), v: 'Ctrl + C'},
  {from: at('E1', 0), to: at('E1', 1), v: 'Chapter 4 · Prepared ahead, or made per visit'},
  {from: mid('E11', 0, 0.56), to: beatEnd('E11', 0) - 4, v: '↑   then   Enter'},
  {from: e16Cut - 14, to: e16Cut + 22, v: '⌘ X   /   Ctrl + X'},
  {from: e16Paste - 12, to: e16Paste + 24, v: '⌘ V   /   Ctrl + V'},
  {from: at('F1', 0), to: at('F1', 1), v: 'Chapter 5 · Streaming slow parts'},
  {from: f5Cut - 14, to: f5Cut + 22, v: '⌘ X   /   Ctrl + X'},
  {from: f5Paste - 12, to: f5Paste + 24, v: '⌘ V   /   Ctrl + V'},
];

// =====================================================================================================================
// The two diagrams
// =====================================================================================================================
const DONUT = {
  show: at('B13', 0) - 4,
  hide: mid('B13', 3, 0.8) - 2,
  page: at('B13', 0), // fix (review v2 M1 pattern): the page box is there from the first frame
  arrow: mid('B13', 1, 0.12),
  slide: mid('B13', 1, 0.55),
  donut: mid('B13', 2, 0.15),
  blink: [mid('B13', 3, 0.18), mid('B13', 3, 0.42)] as [number, number],
  focus: [{from: mid('B13', 0, 0.55), to: at('B13', 1), what: 'summaryTag' as const}],
};
const STREAM = {
  show: at('F7', 0) - 4,
  hide: mid('F7', 2, 0.86) - 2,
  shell: at('F7', 0), // the time line and the shell from the first frame
  seats: mid('F7', 1, 0.1),
  seatsDrop: mid('F7', 1, 0.45),
  waitlist: mid('F7', 2, 0.12),
  waitlistDrop: mid('F7', 2, 0.3),
  end: mid('F7', 2, 0.55),
};

const TANK = {show: at('C2', 0), hide: beatEnd('C2', 3) - 6, provider: mid('C2', 0, 0.3), tank: mid('C2', 1, 0.2), count: mid('C2', 2, 0.35), buttons: mid('C2', 2, 0.65), client: mid('C2', 3, 0.3)};
const SHELL = {show: at('E10D', 0), hide: mid('E10D', 2, 0.9), rows: mid('E10D', 0, 0.45), hole: mid('E10D', 1, 0.12), label: mid('E10D', 1, 0.6), copy: mid('E10D', 2, 0.15), fill: mid('E10D', 2, 0.5)};
// Fix round v3-r1 (publish review v3 S1–S3): cards for the three long stills where only the voice carried the idea.
// S1, B3: a sketch of the drawer the voice describes (it doesn't exist yet), built on the words that name each part.
const SKETCH: DrawerSketchT = {
  show: at('B3', 0), hide: at('B4', 0) + 6,
  panel: mid('B3', 0, 0.17), // "It opens a panel where you choose how many seats you want"
  clicks: [mid('B3', 0, 0.58), mid('B3', 0, 0.66)], // "and that number changes with every click"
  state: mid('B3', 0, 0.76), // "That's state, so the drawer must be a client component."
  summary: mid('B3', 1, 0.08), // "Inside the panel, we also want a ticket summary, with the price and the venue."
  server: mid('B3', 1, 0.6), // "That comes from our events data, which lives on the server."
};
// S3, D7: b0 packages, b1 the price of each pattern
const N_D7A: NoteT = {
  show: at('D7', 0), hide: at('D7', 1), x: 110, y: 150, w: 960, title: 'Package components',
  rows: [
    {at: at('D7', 0) + 8, text: <>Many packages already put <Code>use client</Code> in their files: check before you write a wrapper</>},
    {at: mid('D7', 0, 0.56), text: 'No hooks or browser features, like a date library? It works on the server', tone: 'yes'},
  ],
};
const N_D7B: NoteT = {
  show: at('D7', 1), hide: at('E1', 0), x: 110, y: 150, w: 960, title: 'Each pattern has a price',
  rows: [
    {at: mid('D7', 1, 0.2), text: <><Code>children</Code>: no JavaScript for what's inside them</>}, // "Children add no JavaScript…"
    {at: mid('D7', 1, 0.47), text: 'A provider: one small client file'}, // "A provider is one small client file."
    {at: mid('D7', 1, 0.66), text: 'A package: its size, only on the pages that use it'}, // "A package costs its size…"
  ],
};
// S2, E8B b1–E9: why the build baked 41 in, over the still terminal and seats.json
const N_E9: NoteT = {
  show: at('E8B', 1), hide: at('E10', 0), x: 1000, y: 60, w: 870, title: 'A prepared page',
  rows: [
    {at: at('E8B', 1) + 8, text: 'The build ran LiveSeats, read 41, and baked it into the page'}, // "The build ran our component, read forty one…"
    {at: mid('E9', 0, 0.42), text: <><Code>cookies()</Code>, search params: only inside a request, so Next.js knows they need a visit</>, tone: 'yes'},
    {at: mid('E9', 1, 0.08), text: <><Code>readFileSync</Code>: looks like any function call, so Next.js can't tell</>, tone: 'no'},
    {at: mid('E9', 2, 0.08), text: 'A prepared page is fast and cheap: keep it'}, // "And a prepared page is usually what you want"
    {at: mid('E9', 2, 0.68), text: 'Mark only the spot that must be fresh: the seat count', tone: 'yes'}, // "A seat count must be fresh, so we mark that one spot."
  ],
};
const NOTES: NoteT[] = [N_D7A, N_D7B, N_E9];
const RECALL = {show: at('R1', 0), hide: beatEnd('R1', 5) - 6, at: [0, 1, 2, 3, 4, 5].map((b) => at('R1', b) + (b === 0 ? 0 : 4))};
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)]; // each point on its "First, / Second, / And third," beat
const TITLE_OUT = at('A1', 0) - 12;
const TITLE_CARD = {episode: 'Next.js series · Episode 3 · Part 2', title: 'Composition, Prepared Shells and Streaming', points: ['Server content inside client parts', 'Context and package components', 'Prepared shells and streaming']};

// =====================================================================================================================
// The spec (two: the second terminal exists only from its "+" to its bin)
// =====================================================================================================================
const BIN = {x: ED_FULL.x + ED_FULL.w - 26 - 34 - 28 + 4, y: ED_FULL.y + ED_FULL.h - 680 + 11};
const SPEC: LessonSpec = {
  total: V03NB_TOTAL,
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
  panels: [{name: 'node', steps: PANEL}],
  panelFocus: PANEL_FOCUS,
  panelScroll: PANEL_SCROLL,
  shots: SHOTS,
  browserFocus: BROWSER_FOCUS,
  urls: URLS,
  urlFit: true,
  extraScroll: {
    // E16[2]: the four lines around the move stay in the rows above the terminal panel
    [LS]: [[mid('E16', 2, 0.3), 3], [e16Paste - 9, 4]],
  },
  tabTitle,
  pointer: [],
  labels: LABELS,
  overlay: (f) => {
    const q = QOS.find((x) => f >= x.open && f < x.enter);
    const L = layoutAt(MODES, f);
    const ed = L.editor?.rect ?? ED_FULL;
    const two = f >= f8Plus + 2 && f < f9Bin + 2 && L.mode === 'editor+term';
    return (
      <>
        {f < TITLE_OUT + 12 ? <TitleCard {...TITLE_CARD} at={TITLE_AT} out={TITLE_OUT} /> : null}
        <Donut f={f} s={DONUT} />
        <ProviderTank f={f} s={TANK} />
        <ShellLanes f={f} s={SHELL} />
        <Recall f={f} s={RECALL} />
        <StreamTimeline f={f} s={STREAM} />
        <DrawerSketch f={f} t={SKETCH} x={100} y={120} />
        {NOTES.map((n, i) => <NoteCard key={`note${i}`} f={f} t={n} />)}
        {q ? <QuickOpen x={ed.x + (ed.w - 720) / 2} y={ed.y + 54} w={720} typed={typedPart(q.typed, q.type, f)} result={f >= q.type.to ? {name: q.name, dir: q.dir} : null} opacity={Math.min(1, (f - q.open) / 4)} /> : null}
        {f >= mLoadDel.click && f < loadGone ? <ConfirmDialog text="Are you sure you want to delete 'loading.tsx'?" sub="You can restore this file from the Trash." button="Move to Trash" hi={f >= loadHi} opacity={Math.min(1, (f - mLoadDel.click) / 5)} /> : null}
        {two ? <BinIcon x={BIN.x} y={BIN.y} hi={f >= f9Bin - 14} /> : null}
      </>
    );
  },
  screenExtra: (f) => {
    const q = QOS.find((x) => f >= x.open && f < x.enter);
    return [
      q ? `qo:${typedPart(q.typed, q.type, f)}` : '',
      f >= mLoadDel.click && f < loadGone ? 'dialog' : '',
      f >= DONUT.show && f < DONUT.hide + 15 ? `donut:${[DONUT.page, DONUT.arrow, DONUT.slide, DONUT.donut, ...DONUT.blink].filter((t) => t <= f).length}:${Math.floor(f / 8)}` : '',
      f >= STREAM.show && f < STREAM.hide + 15 ? `stream:${Math.floor(f / 8)}` : '',
      f < TITLE_OUT + 12 ? 'title' + TITLE_AT.filter((x) => f >= x).length : '',
      f >= TANK.show && f < TANK.hide + 15 ? 'tank' + [TANK.provider, TANK.tank, TANK.count, TANK.buttons, TANK.client].filter((x) => f >= x).length : '',
      f >= SHELL.show && f < SHELL.hide + 15 ? 'shell' + [SHELL.rows, SHELL.hole, SHELL.label, SHELL.copy, SHELL.fill].filter((x) => f >= x).length : '',
      f >= SKETCH.show && f < SKETCH.hide + 12 ? 'sketch' + [SKETCH.show, SKETCH.panel, ...SKETCH.clicks, SKETCH.state, SKETCH.summary, SKETCH.server, SKETCH.hide].filter((x) => f >= x).length : '',
      ...NOTES.map((n, i) => (f >= n.show && f < n.hide + 12 ? `note${i}:` + [n.show, ...n.rows.map((r) => r.at), n.hide].filter((x) => f >= x).length : '')),
      f >= RECALL.show && f < RECALL.hide + 15 ? 'recall' + RECALL.at.filter((x) => f >= x).length : '',
    ].join('/');
  },
};
/** F8–F9: the same lesson with a second terminal tab ("2: zsh") next to the dev server's. */
const SPEC2: LessonSpec = {...SPEC, panels: [{name: 'node', steps: PANEL}, {name: 'zsh', steps: PANEL2}], panelActive: PANEL_ACTIVE};
const specAt = (f: number) => (f >= f8Plus + 2 && f < f9Bin + 2 ? SPEC2 : SPEC);
const SCROLL = buildScroll(SPEC);

/** VS Code's "Kill Terminal" bin, next to the terminal tabs. */
const BinIcon: React.FC<{x: number; y: number; hi?: boolean}> = ({x, y, hi}) => (
  <div style={{position: 'absolute', left: x - 6, top: y - 4, width: 30, height: 30, borderRadius: 6, background: hi ? 'rgba(255,255,255,0.14)' : undefined, zIndex: 9}}>
    <svg width={30} height={30} viewBox="0 0 30 30">
      <path d="M10 9 h10 M13 9 v-2 h4 v2 M11 11 l1 12 h6 l1 -12" fill="none" stroke="#C5C8CE" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  </div>
);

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
const deleteMoves = (dlgHiF: number, goneF: number): PointerMove[] => [
  {at: dlgHiF - 14, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 14},
  {at: goneF - 4, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 4, click: true},
];
const reloadAt = (f: number, dur = 20): PointerMove => ({at: f - dur, x: reloadBtn().x + 4, y: reloadBtn().y + 6, dur, click: true});
const PARK = {x: 1890, y: 700}; // the browser's right edge (off the page text)

const POINTER: PointerMove[] = [
  // A1: over the page
  {at: at('A1', 0) + 6, x: 1700, y: 940, dur: 1}, // nothing before: the title card has no pointer
  rest(at('A1', 0) + 20, 1560, 640, 160),
  rest(at('A1', 1) + 4, sp(VIEW_640, {x: 400, y: 300}).x, sp(VIEW_640, {x: 400, y: 300}).y, 110),
  rest(mid('A1', 1, 0.6), sp(VIEW_640, RESERVE).x + 260, sp(VIEW_640, RESERVE).y + 40, 90),
  hide(at('A2', 0) + 4),
  // A2: lib/events.ts in the tree
  appear(at('A2', 0) + 12, 300, 300),
  ...click(a2Data, treeClick(a2Data - 1, DATA), 30),
  rest(a2Data + 14, 1500, 880),
  hide(at('A2', 2)),
  // B1: the event page tab; under the description
  appear(at('B1', 0) + 6, 700, 500),
  ...tabClick(b1Slug, SLUG),
  rest(b1Slug + 14, 1040, 880),
  rest(mid('B1', 1, 0.3), sp(VIEW_640, {x: 260, y: 236}).x, sp(VIEW_640, {x: 260, y: 236}).y, 40),
  hide(at('B2', 0)),
  // B2: Refund policy: open, close
  appear(at('B2B', 0), PARK.x, PARK.y),
  ...click(b2Open, sp(VIEW_640, SUMMARY_PT), 26),
  rest(b2Open + 8, PARK.x, PARK.y, 20),
  ...click(b2Close, sp(VIEW_640, SUMMARY_PT), 24),
  rest(b2Close + 10, PARK.x, PARK.y),
  hide(at('B3', 0) + 20),
  // B4: ticket-summary.tsx
  appear(mid('B4', 0, 0.32), 900, 600),
  ...menusFor(mSum),
  rest(mSum.enter + 8, 1500, 880),
  hide(mSum.enter + 40),
  // B6: reserve-drawer.tsx
  appear(at('B6', 0) + 2, 900, 600),
  ...menusFor(mDrawer),
  rest(mDrawer.enter + 8, 1500, 880),
  hide(mDrawer.enter + 40),
  // B9: the event page tab; the dialog scrolled to the trace (the wheel)
  appear(at('B9', 0) + 2, 700, 500),
  ...tabClick(b9Slug, SLUG),
  rest(b9Slug + 14, PARK.x, PARK.y),
  rest(b9Scroll - 6, sp(F640, {x: 560, y: 600}).x, sp(F640, {x: 560, y: 600}).y, 12),
  rest(b9Scroll + 4, sp(F640, {x: 560, y: 560}).x, sp(F640, {x: 560, y: 560}).y, 10),
  rest(b9Scroll + 24, PARK.x, PARK.y, 20),
  // B10: the drawer tab
  ...tabClick(b10Drawer, DRAWER),
  rest(b10Drawer + 14, 1040, 880),
  hide(at('B11', 0) + 8),
  // B12: the event page tab; reload; Reserve a seat; Add a seat
  appear(at('B12', 0) + 2, 700, 500),
  ...tabClick(b12Slug, SLUG),
  rest(b12Slug + 14, 1040, 880),
  rest(b12Reload + 10, PARK.x, PARK.y),
  ...click(b12Open, sp(VIEW_640, RESERVE), 26),
  rest(b12Open + 10, PARK.x, PARK.y - 100, 20),
  ...click(b12Add, sp(VIEW_640, ADD_SEAT), 24),
  rest(b12Add + 10, PARK.x, PARK.y),
  hide(at('B13', 0)),
  // B14: the event page (code)
  // B15: Reserve a seat twice
  appear(at('B15', 1), PARK.x, PARK.y),
  ...click(b15Close, sp(VIEW_640, RESERVE), 26),
  ...click(b15Open, sp(VIEW_640, RESERVE), 20),
  rest(b15Open + 10, PARK.x, PARK.y),
  // C1: Events in the header; two Save buttons; the header
  ...click(c1Events, sp(VIEW_640, HP_EVENTS), 30),
  rest(c1Events + 12, PARK.x, PARK.y),
  ...click(c1Save[0], sp(VIEW_640, SAVE_PT.meetup), 26),
  ...click(c1Save[1], sp(VIEW_640, SAVE_PT.workshop), 20),
  rest(mid('C1', 1, 0.82), sp(VIEW_640, {x: 560, y: 40}).x, sp(VIEW_640, {x: 560, y: 40}).y, 26),
  hide(at('C2', 0) + 30),
  // C3: saved-provider.tsx
  appear(at('C3', 0) + 2, 900, 600),
  ...menusFor(mProv),
  rest(mProv.enter + 8, 1500, 880),
  hide(mProv.enter + 40),
  // C8: Quick Open (the pointer hides)
  // C10: the save-button tab; C11: the card tab
  appear(at('C10', 0) + 2, 700, 500),
  ...tabClick(c10Save, SAVEB),
  rest(c10Save + 14, 1040, 880),
  ...tabClick(c11Card, CARD),
  rest(c11Card + 14, 1040, 880),
  hide(at('C12', 0)),
  // C12: saved-count.tsx; the site header in the tree
  appear(at('C12', 0) + 2, 900, 600),
  ...menusFor(mCount),
  rest(mCount.enter + 8, 1500, 880),
  ...click(c12Header, treeClick(c12Header - 1, HEADER), 26),
  rest(c12Header + 14, 1500, 880),
  hide(at('C13', 0)),
  // C13: two saves; React Meetup; reload
  appear(at('C13', 0) + 2, PARK.x, PARK.y),
  ...click(c13Save[0], sp(VIEW_640, SAVE_PT.meetup), 26),
  ...click(c13Save[1], sp(VIEW_640, SAVE_PT.workshop), 22),
  rest(c13Save[1] + 10, PARK.x, PARK.y),
  ...click(c13Meetup, sp(VIEW_640, MEETUP_LINK), 30),
  rest(c13Meetup + 10, PARK.x, PARK.y),
  reloadAt(c13Reload),
  rest(c13Reload + 10, PARK.x, PARK.y),
  hide(at('D1', 0) + 20),
  // D3: the event page tab; the red badge
  appear(at('D3', 0) + 2, 700, 500),
  ...tabClick(d3Slug, SLUG),
  rest(d3Slug + 14, 1040, 880),
  ...click(d3Badge, sp(F640, BADGE), 30),
  rest(d3Badge + 12, PARK.x, 940),
  hide(at('D4', 0) + 30),
  // D5: qr-code.tsx
  appear(at('D5', 0) + 2, 900, 600),
  ...menusFor(mQr),
  rest(mQr.enter + 8, 1500, 880),
  hide(mQr.enter + 40),
  // D6: the event page tab; reload
  appear(at('D6', 0) + 2, 700, 500),
  ...tabClick(d6Slug, SLUG),
  rest(d6Slug + 14, 1040, 880),
  reloadAt(d6Reload),
  rest(d6Reload + 10, PARK.x, PARK.y),
  hide(at('D7', 0)),
  // E2: fold components and lib; data, seats.json
  appear(at('E2', 0) + 2, 600, 400),
  ...click(foldComp, chevron(foldComp - 1, 'components'), 16),
  ...click(foldLib, chevron(foldLib - 1, 'lib'), 14),
  ...menusFor(mData, mSeats),
  rest(mSeats.enter + 8, 1500, 880),
  hide(mSeats.enter + 40),
  // E3: lib/live-seats.ts
  appear(at('E3', 0) + 2, 900, 600),
  ...menusFor(mLsLib),
  rest(mLsLib.enter + 8, 1500, 880),
  hide(mLsLib.enter + 40),
  // E5: unfold app; [slug]/live-seats.tsx
  appear(at('E5', 0) + 2, 600, 400),
  ...click(unfoldApp1, chevron(unfoldApp1 - 1, 'app'), 14),
  ...menusFor(mLs),
  rest(mLs.enter + 8, 1500, 880),
  hide(mLs.enter + 40),
  // E6: the event page tab; the seats.json tab; reload
  appear(at('E6', 0) + 2, 700, 500),
  ...tabClick(e6Slug, SLUG),
  rest(e6Slug + 14, 1040, 880),
  ...tabClick(e6Seats, SEATS),
  rest(e6Seats + 14, 1040, 880),
  reloadAt(e6Reload),
  rest(e6Reload + 10, PARK.x, PARK.y),
  hide(at('E7', 0) + 10),
  // E8: reload; the seats.json tab; reload; reload
  appear(at('E8', 0) + 2, PARK.x, PARK.y),
  reloadAt(e8Load),
  rest(e8Load + 10, PARK.x, PARK.y),
  ...tabClick(e8Seats, SEATS),
  rest(e8Seats + 14, 1040, 880),
  reloadAt(e8Reload[0]),
  rest(e8Reload[0] + 10, PARK.x, PARK.y),
  reloadAt(e8Reload[1], 16),
  rest(e8Reload[1] + 10, PARK.x, PARK.y),
  hide(mid('E8B', 0, 0.68)),
  // E10: the live-seats.tsx tab
  appear(at('E10', 0) + 2, 700, 500),
  ...tabClick(e10Ls, LS),
  rest(e10Ls + 14, 1500, 880),
  hide(at('E10', 1)),
  // E11: loading.tsx in the tree; E12: Delete
  appear(mLoadDel.open - 44, 1600, 250),
  ...menusFor(mLoadDel),
  ...deleteMoves(loadHi, loadGone),
  rest(loadGone + 10, 1300, 300),
  hide(at('E12', 1)),
  // E13: the event page tab; the live-seats tab; back
  appear(at('E13', 0) + 2, 700, 500),
  ...tabClick(e13Slug, SLUG),
  rest(e13Slug + 14, 1040, 880),
  ...tabClick(e13Ls, LS),
  rest(e13Ls + 14, 1040, 880),
  ...tabClick(e13Slug2, SLUG),
  rest(e13Slug2 + 14, 1040, 880),
  hide(at('E10D', 0)),
  // E14: the seats.json tab; reload; reload
  appear(mid('E14', 1, 0.08) + 2, 700, 500),
  ...tabClick(e14Seats, SEATS),
  rest(e14Seats + 10, 1040, 880),
  reloadAt(e14Reloads[0], 18),
  rest(e14Reloads[0] + 10, 1040, 880, 10),
  reloadAt(e14Reloads[1], 18),
  rest(e14Reloads[1] + 10, PARK.x, PARK.y),
  hide(at('E14B', 1)),
  // E15: the live-seats tab
  appear(at('E15', 0) + 2, 700, 500),
  ...tabClick(e15Ls, LS),
  rest(e15Ls + 14, 1500, 880),
  hide(at('E15', 1)),
  // E17: reloads; the helper's tab
  appear(mid('E17', 0, 0.46), PARK.x, PARK.y),
  ...e17Reloads.map((r) => reloadAt(r, 14)),
  rest(e17Reloads[2] + 10, PARK.x, PARK.y),
  ...tabClick(e17Lib, LSLIB),
  rest(e17Lib + 14, 1040, 880),
  hide(at('F1', 0)),
  // F2: fold app; lib/waitlist.ts
  appear(at('F2', 0) + 4, 600, 400),
  ...click(foldApp, chevron(foldApp - 1, 'app'), 16),
  ...menusFor(mWLib),
  rest(mWLib.enter + 8, 1500, 880),
  hide(mWLib.enter + 40),
  // F3: unfold app; [slug]/waitlist.tsx
  appear(at('F3', 0) + 2, 600, 400),
  ...click(unfoldApp2, chevron(unfoldApp2 - 1, 'app'), 12),
  ...menusFor(mWl),
  rest(mWl.enter + 8, 1500, 880),
  hide(mWl.enter + 40),
  // F4: the event page tab; reload
  appear(at('F4', 0) + 2, 700, 500),
  ...tabClick(f4Slug, SLUG),
  rest(f4Slug + 14, 1040, 880),
  reloadAt(f4Reload),
  rest(f4Reload + 10, PARK.x, PARK.y),
  hide(at('F4B', 1)),
  // F5: reload
  appear(at('F5B', 0), PARK.x, PARK.y),
  reloadAt(f5Reload, 18),
  rest(f5Reload + 10, PARK.x, PARK.y),
  hide(at('F6', 0) + 20),
  // F8: the "+" button; F9: the bin
  appear(at('F8', 0) + 20, 1500, 600),
  ...click(f8Plus, plusBtn(ED_FULL, 680), 30),
  rest(f8Plus + 12, 1700, 960),
  hide(at('F8', 1)),
  appear(mid('F9', 2, 0.05), 1500, 600),
  ...click(f9Bin, {x: BIN.x + 6, y: BIN.y + 6}, 30),
  rest(f9Bin + 12, 1700, 960),
  hide(at('R1', 0)),
  // Z1: Reserve a seat; the live line; the waitlist line
  appear(at('Z1', 0) + 6, PARK.x, PARK.y),
  ...click(z1Open, sp(VIEW_640, RESERVE_S12), 30),
  rest(z1Open + 10, PARK.x, PARK.y, 20),
  rest(mid('Z1', 1, 0.3), sp(VIEW_640, {x: 380, y: 297}).x, sp(VIEW_640, {x: 380, y: 297}).y, 40),
  rest(mid('Z1', 1, 0.7), sp(VIEW_640, {x: 200, y: 321}).x, sp(VIEW_640, {x: 200, y: 321}).y + 2, 40),
  hide(at('Z2', 0) + 30),
];
/** While the voice explains with nothing else to show, the pointer drifts gently (FORMAT §2: no long still stretch). */
const drift = (from: number, to: number, x0 = 1450, y0 = 620, x1 = 1680, y1 = 820) => {
  const legs = Math.max(2, Math.ceil((to - from) / 210));
  const step = (to - from - 4) / legs;
  POINTER.push(appear(from, x1, y1));
  for (let i = 0; i < legs; i++) {
    const s = Math.round(from + 4 + i * step);
    POINTER.push(i % 2 === 0 ? rest(s, x0, y0, Math.min(150, Math.round(step) - 6)) : rest(s, x1, y1, Math.min(150, Math.round(step) - 6)));
  }
  POINTER.push(hide(to));
};
// the browser's right margin (not over text) in split; the editor's empty right side otherwise
drift(at('B3', 0) + 24, beatEnd('B3', 1) - 10, 1880, 520, 1885, 760);
drift(at('B10', 0) + 4, mid('B10', 1, 0.3), 1880, 520, 1885, 760);
drift(at('B14', 1) + 4, beatEnd('B14', 1) - 10, 1880, 520, 1885, 760);
drift(at('B15', 0) + 4, beatEnd('B15', 0) - 10, 1880, 520, 1885, 760);
drift(at('C9', 0) + 4, beatEnd('C9', 1) - 10, 1880, 520, 1885, 760);
drift(at('D1', 1) + 4, beatEnd('D1', 2) - 10, 1880, 520, 1885, 760);
drift(at('D4', 0) + 34, beatEnd('D4', 2) - 10, 1880, 520, 1885, 760);
drift(at('D7', 0) + 4, beatEnd('D7', 1) - 10, 1880, 520, 1885, 760);
drift(at('E1', 0) + 4, beatEnd('E1', 1) - 10, 1880, 520, 1885, 760);
drift(at('E8B', 1) + 4, beatEnd('E9', 2) - 10, 640, 200, 860, 250); // fix round v3-r1: clear of the E9 note card
drift(at('E16', 1) + 4, beatEnd('E16', 1) - 10, 1550, 220, 1800, 300);
drift(at('E17', 1) + 4, beatEnd('E17', 1) - 10, 1880, 520, 1885, 760);
drift(at('F1', 2) + 4, beatEnd('F1', 3) - 10, 1550, 220, 1800, 300);
drift(at('F5', 0) + 4, beatEnd('F5', 0) - 10, 1880, 520, 1885, 760);
drift(at('F6', 1) + 4, beatEnd('F6', 2) - 10, 1880, 520, 1885, 760);
drift(at('F9', 0) + 4, mid('F9', 2, 0.02), 1300, 120, 1600, 200);
drift(at('Z2', 0) + 34, beatEnd('Z2', 0) - 10, 1880, 520, 1885, 760);
drift(at('B1', 1) + 50, beatEnd('B1', 2) - 10, 1880, 520, 1885, 760);
drift(at('C1', 2) + 4, beatEnd('C1', 2) - 10, 1880, 520, 1885, 760);
drift(at('E7', 2) + 4, beatEnd('E7', 2) - 10, 1550, 220, 1800, 300);
drift(at('E10', 2) + 4, beatEnd('E10', 2) - 10, 1300, 560, 1600, 640);
drift(at('E12', 2) + 4, beatEnd('E12', 2) - 10, 1550, 220, 1800, 300);
drift(at('E3B', 0) + 4, beatEnd('E3B', 0) - 10, 1300, 560, 1600, 820);
drift(at('C7', 2) + 4, beatEnd('C7', 2) - 10, 1300, 560, 1600, 820);
POINTER.sort((a, b) => a.at - b.at);
SPEC.pointer = POINTER;
SPEC2.pointer = POINTER;

export const V03NB_SPEC = SPEC;
export const v03nbScreenKey = (f: number) => screenKey(specAt(f), f);

// =====================================================================================================================
export const V03NB: React.FC = () => {
  const f = useCurrentFrame();
  return <LessonFrame spec={specAt(f)} scroll={SCROLL} f={f} />;
};

/** Frames for the still check (rework v3, 2026-12-24): the title card, every pause label (and its answer), every diagram's
 * first frame and its built state, the review card, the moved answer beats and their focus boxes. */
export const V03NB_QA: [string, number][] = [
  ['01-T0-card-start', at('T0', 0) + 20],
  ['02-T0-card-3points', at('T0', 3) + 40],
  ['03-A1-split', at('A1', 0) + 30],
  ...PAUSE_SPANS.map((p, i): [string, number] => [`p${String(i + 1).padStart(2, '0')}-${PAUSES[i].id}-pause`, p.from + 20]),
  ['a01-B2B-open', b2Open + 30],
  ['a02-B9B-dialog', mid('B9B', 0, 0.8)],
  ['a02b-B9B-trace', mid('B9B', 1, 0.7)],
  ['a03-C13B-still2', mid('C13B', 0, 0.8)],
  ['a04-C13C-zero', mid('C13C', 0, 0.6)],
  ['a05-D3B-badge', mid('D3B', 0, 0.9)],
  ['a06-E8B-41', mid('E8B', 0, 0.3)],
  ['a06b-E8B-panel', mid('E8B', 1, 0.5)],
  ['a07-E14-39save', mid('E14', 1, 0.95)],
  ['a07b-E14B-39', mid('E14B', 0, 0.3)],
  ['a07c-E14B-reading', mid('E14B', 1, 0.6)],
  ['a08-E16-error', mid('E16', 0, 0.9)],
  ['a09-F4B-loading', f4Reload + 40],
  ['a09b-F4B-both', f4Reload + 120],
  ['a10-F5B-loading', f5Reload + 40],
  ['d01-B13-first', DONUT.show + 16],
  ['d01b-B13-built', mid('B13', 2, 0.8)],
  ['d02-C2-first', TANK.show + 16],
  ['d02b-C2-built', mid('C2', 3, 0.7)],
  ['d03-E10D-first', SHELL.show + 16],
  ['d03b-E10D-built', mid('E10D', 2, 0.8)],
  ['d04-F7-first', STREAM.show + 16],
  ['d04b-F7-built', mid('F7', 2, 0.7)],
  ['r01-R1-first', RECALL.show + 16],
  ['r01b-R1-all', mid('R1', 5, 0.8)],
  ['z01-Z1', mid('Z1', 0, 0.5)],
  // pre-voice fixes
  ['f01-A2-editor', at('A2', 0) + 60],
  ['f02-E10D-hole', mid('E10D', 1, 0.8)],
  ['f03-F1-ctrlc', mid('F1', 1, 0.45)],
  ['f04-F1-dev', mid('F1', 1, 0.97)],
  ['f05-E6-box', mid('E6', 2, 0.5)],
];

/** For tools/v03n_check-style audits (no render): every edit with the tab and mode shown while it happens. */
export const V03NB_EDITS = () =>
  Object.values(DOCS).flatMap((d) =>
    d.list.map((s) => ({doc: d.name, from: s.selectFrom ?? s.typeFrom, to: s.typeTo, ins: s.ins.slice(0, 30), activeFrom: TABS_M.activeAt(s.selectFrom ?? s.typeFrom), activeTo: TABS_M.activeAt(s.typeTo), modeFrom: layoutAt(MODES, s.selectFrom ?? s.typeFrom).mode, modeTo: layoutAt(MODES, s.typeTo).mode, scene: sceneOf(s.typeFrom)})),
  );
export const V03NB_SAVES = () => Object.values(DOCS).flatMap((d) => d.saves.map((f) => ({doc: d.name, f, active: TABS_M.activeAt(f), mode: layoutAt(MODES, f).mode, scene: sceneOf(f)})));
void ED_SPLIT;
