/**
 * V03NC · episode 3, part 3 (Errors, hydration and browser-only values), code-along, 63 scenes, 3 chapters.
 * REWORK v3 (2026-12-24, lessons/V03NC/REWORK-PLAN.md): title card T0, 10 pause points (label from the pause beat to the
 * answer scene), three diagrams (B3, C9, D14D) and the review card R1 (./Diagrams.tsx), the opened B2 badge as proof,
 * zoomed dev dialogs. The voice-A composition is frozen in lessons/V03NC/backup-voiceA/V03NC.tsx.
 * Script: lessons/V03NC/script.json (source: script_src.py). Format: lessons/FORMAT-CODEALONG.md. Built like V03NA/V03NB on
 * the shared engine (../V02N/engine.tsx) with nothing shared changed: DevTools with the Sensors drawer (C7–C13) and the
 * browser's two-tab strip (D17) are lesson-local (./extras.tsx); the second terminal (D8–D22) is a second spec with two
 * panels (as V03NB F8–F9), and the terminal's bin icon is drawn in this file's overlay.
 *
 * Timing: ./timing.json (the shape build_lesson_audio.py writes) once the voice-C timing has the same scene ids; until
 * then ./timing.provisional.json (the voice-C ESTIMATE from lessons/V03NC/script_src.py). Every action is on a beat.
 *
 * Facts: code = where V03NB ended (s12) + the real V03NC step files s13..s15 (files.gen.ts from lessons/V03NC/make_files.py;
 * every doc's edits are checked to end on its step file, and every intermediate state on the exact text the captures
 * used); terminal text = real 16.5.2 output (captures/*.txt, facts-vis.json); every browser image = a real 16.5.2
 * screenshot of that state (captures/v-*.png, the visual pass 2026-12-23). Decisions: lessons/V03NC/NOTES.md ("Visual build").
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mode, PointerMove, Rect, Span, Squiggle, TermStep, TitleCard, layoutAt, makeClock, typeSpan} from '../../codealong';
import type {Timing} from '../../codealong';
import {
  BR_SPLIT,
  Doc,
  ED_FULL,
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
} from '../V02N/engine';
import {BrowserTabs, DevToolsSensors, browserTabCenter, sensorsPoints} from './extras';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {ErrorTreeDiagram, HydrationDiagram, NoteCard, NoteCode, NoteT, ReviewCard, SnapshotDiagram} from './Diagrams';

// Rework v3 (2026-12-24): the voice-C script has new scene ids. Until its real voice exists, the voice-A timing.json (old
// scene list; backed up in lessons/V03NC/backup-voiceA/) does not fit, so the estimate from script_src.py is used. As soon
// as build_lesson_audio.py writes a timing.json with the same scene ids, it wins (same switch as V01N).
type TimingT = Timing & {provisional?: boolean};
const real = realJson as unknown as TimingT;
const provT = provJson as unknown as TimingT;
const sameIds = (a: TimingT, b: TimingT) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: TimingT = !real.provisional && sameIds(real, provT) ? real : provT;
export const V03NC_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V03NC_TIMING = timing;
export const V03NC_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);
const M = (sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number) => menuAct(mid, sc, b, o, h, c, n0, n1, e, chars);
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
/** [offset, length] of `part` inside the (unique) `needle`, in the doc's current text. */
const inner = (d: Doc, needle: string, part: string): [number, number] => {
  const i = d.text().indexOf(needle);
  if (i < 0 || d.text().indexOf(needle, i + 1) >= 0) throw new Error(`${d.name}: needle not unique: ${needle}`);
  return [i + needle.indexOf(part), part.length];
};
/** Where a text sat on a capture (CSS px of the 640-wide page; captures/facts-vis.json, measured by the capture script). */
type ShotFacts = Record<string, {rects?: Record<string, Rect | null> | null}>;
const RF = (shot: string, needle: string): Rect => {
  const r = (F.SHOTS_FACTS as unknown as ShotFacts)[`${shot}.png`]?.rects?.[needle];
  if (!r) throw new Error(`no rect for ${needle} on ${shot}`);
  return r;
};
const pad = (r: Rect, dx: number, dy: number, w?: number, h?: number): Rect => ({x: r.x - dx, y: r.y - dy, w: w ?? r.w + 2 * dx, h: h ?? r.h + 2 * dy});
/** One text line: the focus box adds 10 px around its rect, so a thin rect keeps the box off the lines above and below. */
/** The time's rect starts on the comma after the city; start the box past it. */
const shiftR = (r: Rect): Rect => ({...r, x: r.x + 7, w: r.w - 5});
const line1 = (r: Rect, w?: number): Rect => ({x: r.x - 2, y: r.y + r.h / 2 - 6, w: w ?? r.w + 4, h: 12});

// =====================================================================================================================
// Paths (where Part 2 ended)
// =====================================================================================================================
const PUB = 'app/(public)';
const NSL = `${PUB}/events/[slug]`;
const SLUG = `${NSL}/page.tsx`;
const ERR = `${NSL}/error.tsx`;
const SB = `${NSL}/seats-boundary.tsx`;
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
const ET = 'components/event-time.tsx';
const QR = 'components/qr-code.tsx';
const SEATS = 'data/seats.json';
const LSLIB = 'lib/live-seats.ts';
const WLIB = 'lib/waitlist.ts';
const STORE = 'lib/saved-storage.ts';

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (the comment is the spoken reason; RETAKE-QUEUE where none)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'title'], // T0: the title card (owner rule 2026-12-23)
  [at('A1', 0), 'split'], // A1: React Meetup's page, as Part 2 left the project
  [at('A2', 0), 'editor'], // "Here's where we left off" (RETAKE-QUEUE: "I'll switch to the full editor.")
  [mid('A2', 2, 0.3), 'editor+term'], // "open the terminal panel"
  [at('B1', 0), 'split'], // chapter 1 (RETAKE-QUEUE: "Back to the split view.")
  [at('B3', 0), 'diagram'], // "Let's picture it."
  [at('B4', 0), 'editor'], // "Back to the code." ends B3; B4 opens "I'll switch to the full editor."
  [at('B7', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [at('C1', 0), 'editor'], // chapter 2 (RETAKE-QUEUE: "I'll switch to the full editor.")
  [at('C5', 0), 'split'], // "In the event page…" (RETAKE-QUEUE: "Back to the split view.")
  [mid('C6', 0, 0.55), 'editor+term'], // "Open the terminal panel"
  [at('C7', 0), 'split'], // "The page reloaded…" (DevTools opens at devOpen)
  [at('C9', 0), 'diagram'], // "Let's picture it."
  [at('C10', 0), 'split'], // C9 ends "Back to the code."
  [at('D2', 0), 'editor'], // "Open the saved provider." (RETAKE-QUEUE: "I'll switch to the full editor.")
  [at('D4', 0), 'split'], // "Reload the events page." (RETAKE-QUEUE: "Back to the split view.")
  [at('D5', 0), 'editor'], // RETAKE-QUEUE: "I'll switch to the full editor."
  [at('D6', 0), 'split'], // "Reload." (RETAKE-QUEUE: "Back to the split view.")
  [at('D7', 0), 'editor'], // RETAKE-QUEUE: "I'll switch to the full editor."
  [at('D8', 0), 'split'], // "Reload." (RETAKE-QUEUE: "Back to the split view.")
  [mid('D8', 1, 0.12), 'editor+term'], // "Open the terminal panel"
  [at('D10', 0), 'editor'], // RETAKE-QUEUE: "I'll hide the terminal panel."
  [at('D14D', 0), 'diagram'], // "Let's picture it."
  [at('D15', 0), 'editor'], // D14D ends "Back to the code."
  [at('D16', 2), 'editor+term'], // "In the second terminal, run…"
  [at('D17', 0), 'split'], // "Reload." (RETAKE-QUEUE: "Back to the split view.")
  [at('D19', 0), 'editor'], // "Open the saved count." (RETAKE-QUEUE: "I'll switch to the full editor.")
  [mid('D20', 0, 0.08), 'editor+term'], // "In the first terminal, stop the dev server"
  [at('D21', 0), 'editor'], // "In the site header…" (RETAKE-QUEUE: "I'll hide the terminal panel.")
  [at('D21', 1), 'editor+term'], // "Type N P M run build…"
  [at('D21', 2), 'split'], // "Reload the page."
  [at('D22', 2), 'editor+term'], // "Stop the server with control C"
  [at('Z1', 0), 'split'], // the recap (RETAKE-QUEUE: "Back to the split view.")
  [at('R1', 0), 'diagram'], // the review card ("three quick questions")
  [at('Z2', 0), 'split'], // the outro
];

// =====================================================================================================================
// Documents (staged edits, in time order per file). A doc's next edit never starts before its last one ended.
// =====================================================================================================================
const DOCS: Record<string, Doc> = {};
const mk = (p: string, base: string) => (DOCS[p] = makeDoc(p, base));
const slug = mk(SLUG, F.SLUG_PAGE);
const seats = mk(SEATS, F.SEATS);
const data = mk(DATA, F.DATA);
const card = mk(CARD, F.CARD);
const prov = mk(PROVIDER, F.PROVIDER);
const count = mk(COUNT, F.COUNT);
const header = mk(HEADER, F.HEADER);
const sb = mk(SB, '');
const et = mk(ET, '');
const store = mk(STORE, '');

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

// ---------- Chapter 1: an error box for one part
// B1: seats.json loses its closing brace
const b1Seats = mid('B1', 1, 0.22);
const bracePos = DEL(seats, [F.SEATS.lastIndexOf('}'), 1], mid('B1', 1, 0.5), mid('B1', 1, 0.62), mid('B1', 1, 0.7));
const seatsSave1 = SV(seats, mid('B1', 1, 0.85));
// B4–B6: [slug]/seats-boundary.tsx (first without "use client": the mistake)
const unfoldApp = mid('B4', 0, 0.62);
const mSb = M('B4', 1, 0.03, 0.09, 0.13, 0.16, 0.4, 0.44, 18);
const sbOpen = mSb.enter + 2;
caret(SB, sbOpen, mid('B4', 1, 0.5));
A(sb, 0, 'import { catchError, type ErrorInfo } from "next/error";\n', mid('B4', 1, 0.5), beatEnd('B4', 1) - 6);
focusLines(mid('B4', 2, 0.1), at('B5', 0), 1);
A(sb, 1e9, '\nfunction SeatsError(props: object, { retry }: ErrorInfo) {\n', mid('B5', 0, 0.3), beatEnd('B5', 0) - 6);
A(sb, 1e9, '  return (\n    <p role="alert" className="h-6">\n      Seats could not be checked.\n', mid('B5', 1, 0.06), mid('B5', 1, 0.6));
A(sb, 1e9, '      <button\n        type="button"\n        onClick={() => retry()}\n        className="ml-2 underline"\n      >\n        Try again\n      </button>\n    </p>\n  );\n}\n', mid('B5', 1, 0.97), beatEnd('B5', 2) - 1);
A(sb, 1e9, '\nexport const SeatsBoundary = catchError(SeatsError);\n', mid('B6', 0, 0.06), mid('B6', 0, 0.78));
const sbSave1 = SV(sb, mid('B6', 0, 0.9));
sb.check(F.SEATS_BOUNDARY_B7, 'the B7 boundary without "use client" (as captured)');
focusLines(mid('B6', 1, 0.05), at('B7', 0), ln(sb, 'export const SeatsBoundary'));
// B7: the event page wraps the seats Suspense; the build error; then "use client"
const b7Slug = mid('B7', 0, 0.05);
A(slug, 'import { Waitlist } from "./waitlist";\n', 'import { SeatsBoundary } from "./seats-boundary";\n', mid('B7', 0, 0.12), mid('B7', 0, 0.42));
const SEATS_SUS = '      <Suspense\n        fallback={<p className="h-6">Checking seats...</p>}\n      >\n        <LiveSeats slug={slug} />\n      </Suspense>\n';
A(slug, SEATS_SUS, '      <SeatsBoundary>\n', mid('B7', 0, 0.46), mid('B7', 0, 0.62), {before: true});
// select the five lines, Tab: each moves two spaces right at once
const b7Indent = mid('B7', 0, 0.66);
for (const l of ['      <Suspense\n        fallback={<p className="h-6">Checking', '        fallback={<p className="h-6">Checking', '      >\n        <LiveSeats', '        <LiveSeats slug', '      </Suspense>\n      <Suspense\n        fallback={<p className="h-6">Loading'])
  A(slug, l, '  ', b7Indent, 0, {before: true, instant: true});
A(slug, '        </Suspense>\n', '      </SeatsBoundary>\n', mid('B7', 0, 0.7), mid('B7', 0, 0.88));
const slugSave1 = SV(slug, mid('B7B', 0, 0.06)); // "Save the file." (B7 ends on the question; the dot shows)
slug.check(F.SLUG_PAGE_S13, 's13 event page');
const b7Sb = mid('B7B', 1, 0.42);
A(sb, 0, '"use client";\n\n', mid('B7B', 1, 0.5), mid('B7B', 1, 0.78));
const sbSave2 = SV(sb, mid('B7B', 1, 0.86));
sb.check(F.SEATS_BOUNDARY_S13, 's13 seats-boundary');
// B8: the two lines
const b8Slug = mid('B8', 1, 0.04);
focusLines(mid('B8', 1, 0.1), at('B9', 0), ln(slug, '      <SeatsBoundary>'), ln(slug, '        <Suspense'));
// B9: the brace comes back
const b9Seats = mid('B9', 1, 0.2);
A(seats, bracePos, '}', mid('B9', 1, 0.42), mid('B9', 1, 0.5));
const seatsSave2 = SV(seats, mid('B9', 1, 0.66));
seats.check(F.SEATS, 's11 seats.json');
// B10–B11: the seats-boundary tab. Fix round v3-r1 (publish review v3 S2): it opens on B10 b0 (was B11), so retry is
// in view while the voice explains it; b0 marks { retry }, b2 marks catchError (the import)
const b11Sb = mid('B10', 0, 0.12);
focusWord(mid('B10', 0, 0.22), at('B10', 1), word(sb, '{ retry }'));
focusWord(mid('B10', 2, 0.45), at('B11', 0), word(sb, 'catchError'));
focusLines(mid('B11', 0, 0.14), at('C1', 0), ln(sb, 'function SeatsError'), ln(sb, '  );\n}') + 1);

// ---------- Chapter 2: hydration errors
// C1/C2: startsAt in the type and in each event
const c1Data = mid('C1', 0, 0.55);
A(data, '  organizerPhone: string; // private: never show this\n', '  startsAt: string;\n', mid('C1', 1, 0.5), mid('C1', 1, 0.82));
const STARTS = ['2027-02-14T18:00:00+05:30', '2027-02-28T10:00:00+05:30', '2027-03-12T19:00:00+05:30', '2027-03-21T11:00:00+05:30'];
const phone = (n: number) => `organizerPhone: "+91 00000 0000${n}",`;
A(data, phone(1), `\n    startsAt: "${STARTS[0]}",`, mid('C2', 0, 0.45), beatEnd('C2', 0) - 6);
const c2Line = ln(data, `startsAt: "${STARTS[0]}"`);
const c2w = (part: string) => word(data, `startsAt: "${STARTS[0]}"`, 0, part);
focusWord(mid('C2', 1, 0.3), mid('C2', 1, 0.45), c2w('2027-02-14'));
focusWord(mid('C2', 1, 0.45), mid('C2', 1, 0.6), c2w('T'));
focusWord(mid('C2', 1, 0.6), mid('C2', 1, 0.8), c2w('18:00:00'));
// Final voice: beat 3 is 4 s, too short for 3 × 39 chars at ≤26 cps; the typing starts on "…the world's standard clock"
// (the last ~1 s of beat 2, after the offset is explained) and ends with the save before C3.
const c2More = mid('C2', 2, 0.87);
focusWord(mid('C2', 1, 0.8), c2More, c2w('+05:30'));
void c2Line;
A(data, phone(2), `\n    startsAt: "${STARTS[1]}",`, c2More, at('C2', 3) + 18);
A(data, phone(3), `\n    startsAt: "${STARTS[2]}",`, at('C2', 3) + 20, mid('C2', 3, 0.56));
A(data, phone(4), `\n    startsAt: "${STARTS[3]}",`, mid('C2', 3, 0.56) + 2, beatEnd('C2', 3) - 5);
const dataSave = SV(data, beatEnd('C2', 3) - 4);
data.check(F.DATA_S14, 's14 events.ts');
// C3–C4B: components/event-time.tsx (fold app so components is in reach)
const foldApp = mid('C3', 0, 0.06);
const mEt = M('C3', 0, 0.2, 0.28, 0.33, 0.36, 0.7, 0.75, 14);
const etOpen = mEt.enter + 2;
caret(ET, etOpen, mid('C3', 1, 0.55));
A(et, 0, '"use client";\n\n', mid('C3', 1, 0.55), mid('C3', 1, 0.85));
A(et, 1e9, 'export function EventTime({ startsAt }: { startsAt: string }) {\n', at('C3', 2), beatEnd('C3', 2) - 1);
A(et, 1e9, '  const text = new Date(startsAt).toLocaleString("en-IN", {\n', mid('C4', 0, 0.1), beatEnd('C4', 0) - 6);
focusWord(mid('C4', 1, 0.04), at('C4', 2), word(et, '"en-IN"'));
A(et, 1e9, '    day: "numeric",\n    month: "short",\n    hour: "numeric",\n    minute: "2-digit",\n  });\n', mid('C4', 2, 0.08), beatEnd('C4', 2) - 4);
A(et, 1e9, '  return <time dateTime={startsAt}>{text}</time>;\n}\n', mid('C4B', 0, 0.36), mid('C4B', 0, 0.8));
const etSave1 = SV(et, mid('C4B', 0, 0.9));
et.check(F.ET_CLIENT, 'the C5 client EventTime (as captured)');
// C5: the event page shows it
const c5Slug = mid('C5', 0, 0.04);
A(slug, 'import { SeatsBoundary } from "./seats-boundary";\n', 'import { EventTime } from "@/components/event-time";\n', mid('C5', 0, 0.1), mid('C5', 0, 0.4));
R(slug, '<p>{event.city}, {event.date}</p>', '<p>\n        {event.city}, <EventTime startsAt={event.startsAt} />\n      </p>', mid('C5', 0, 0.44), mid('C5', 0, 0.5), mid('C5', 0, 0.88));
const slugSave2 = SV(slug, mid('C5', 0, 0.94));
slug.check(F.SLUG_PAGE_S14, 's14 event page');
// C10: suppressHydrationWarning, then deleted
const c10Et = mid('C10', 1, 0.24);
A(et, '<time ', 'suppressHydrationWarning ', mid('C10', 1, 0.36), mid('C10', 1, 0.74));
const etSave2 = SV(et, mid('C10', 1, 0.86));
et.check(F.ET_SUPPRESS, 'the C10 EventTime with suppressHydrationWarning (as captured)');
DEL(et, 'suppressHydrationWarning ', mid('C10B', 1, 0.74), mid('C10B', 1, 0.82), mid('C10B', 1, 0.86));
const etSave3 = SV(et, mid('C10B', 1, 0.95));
// C11: the time zone
A(et, '    minute: "2-digit",', '\n    timeZone: "Asia/Kolkata",', mid('C11', 1, 0.24), mid('C11', 1, 0.74));
const etSave4 = SV(et, mid('C11', 1, 0.86));
et.check(F.ET_TZ_CLIENT, 'the C11 EventTime with the zone, still a client component (as captured)');
// C12: no "use client"
DEL(et, '"use client";\n\n', mid('C12', 0, 0.42), mid('C12', 0, 0.54), mid('C12', 0, 0.6));
const etSave5 = SV(et, mid('C12', 0, 0.74));
et.check(F.EVENT_TIME_S14, 's14 event-time');
// C14/C15: the whole card in a Link, and back
const c14Card = mid('C14', 0, 0.82);
const LINK_OPEN = '    <Link href={`/events/${event.slug}`}>\n';
A(card, '    <article', LINK_OPEN, mid('C14', 1, 0.2), mid('C14', 1, 0.55), {before: true});
A(card, '    </article>\n', '    </Link>\n', mid('C14', 1, 0.6), mid('C14', 1, 0.78));
const cardSave1 = SV(card, mid('C14B', 0, 0.06)); // "Save the file." (C14 ends on the question; the dot shows)
card.check(F.CARD_LINK, 'the C14 card wrapped in a Link (as captured)');
DEL(card, LINK_OPEN, mid('C15', 1, 0.16), mid('C15', 1, 0.3), mid('C15', 1, 0.36));
DEL(card, '    </Link>\n', mid('C15', 1, 0.46), mid('C15', 1, 0.6), mid('C15', 1, 0.66));
const cardSave2 = SV(card, mid('C15', 1, 0.82));
card.check(F.CARD, 'the card as Part 2 left it');

// ---------- Chapter 3: values only the browser knows
// D2/D3: the start value from localStorage; setItem in toggle
const d2Prov = mid('D2', 0, 0.72);
R(prov, inner(prov, '>([]);', '[]'), '() =>\n    JSON.parse(localStorage.getItem("saved-events") ?? "[]"),\n  ', mid('D2', 1, 0.08), mid('D2', 1, 0.16), beatEnd('D2', 1) - 6);
focusWord(mid('D2', 2, 0.05), at('D3', 0), word(prov, '?? "[]"'));
A(prov, '    setSaved(next);', '\n    localStorage.setItem("saved-events", JSON.stringify(next));', mid('D3', 0, 0.12), beatEnd('D3', 0) - 6);
const provSave1 = SV(prov, mid('D3', 1, 0.08)); // "Save the file." opens D3[1]
prov.check(F.PROV_D4, 'the D4 provider (as captured)');
// D5: typeof window
A(prov, 'JSON.parse(localStorage.getItem("saved-events") ?? "[]"),\n  );', 'typeof window === "undefined"\n      ? []\n      : ', mid('D5', 1, 0.08), mid('D5', 1, 0.84), {before: true});
const provSave2 = SV(prov, mid('D5', 1, 0.93));
prov.check(F.PROV_D6, 'the D6 provider (as captured)');
// D7: back to [], useEffect
const START_FN = '() =>\n    typeof window === "undefined"\n      ? []\n      : JSON.parse(localStorage.getItem("saved-events") ?? "[]"),\n  ';
R(prov, START_FN, '[]', mid('D7', 1, 0.04), mid('D7', 1, 0.16), mid('D7', 1, 0.24));
A(prov, 'useState } from "react";', 'useEffect, ', mid('D7', 1, 0.3), mid('D7', 1, 0.46), {before: true});
A(prov, '  const [saved, setSaved] = useState<string[]>([]);', '\n  useEffect(() => {\n  }, []);', mid('D7', 1, 0.52), beatEnd('D7', 1) - 6);
A(prov, '  useEffect(() => {\n', '    setSaved(JSON.parse(localStorage.getItem("saved-events") ?? "[]"));\n', mid('D7', 2, 0.36), mid('D7', 2, 0.84));
const provSave3 = SV(prov, mid('D7', 2, 0.92));
prov.check(F.PROV_D8, 'the D8 provider (as captured, and as the lint output shows it)');
// D10–D14: lib/saved-storage.ts (fold components so lib is in reach)
const foldComp = mid('D10', 0, 0.16);
const mStore = M('D10', 0, 0.3, 0.38, 0.43, 0.46, 0.8, 0.85, 16);
const storeOpen = mStore.enter + 2;
caret(STORE, storeOpen, mid('D10', 1, 0.62));
A(store, 0, 'import "client-only";\n\n', mid('D10', 1, 0.62), beatEnd('D10', 1) - 6);
A(store, 1e9, 'const key = "saved-events";\nconst listeners = new Set<() => void>();\n', mid('D10', 2, 0.08), mid('D10', 2, 0.8));
A(store, 1e9, '\nexport function subscribe(listener: () => void) {\n', mid('D11', 0, 0.45), beatEnd('D11', 0) - 6);
A(store, 1e9, '  listeners.add(listener);\n  window.addEventListener("storage", listener);\n', mid('D11', 1, 0.08), beatEnd('D11', 1) - 6);
A(store, 1e9, '  return () => {\n    listeners.delete(listener);\n    window.removeEventListener("storage", listener);\n  };\n}\n', mid('D11', 2, 0.03), beatEnd('D11', 2) - 4);
A(store, 1e9, '\nexport function getSnapshot() {\n  return localStorage.getItem(key);\n}\n', mid('D12', 0, 0.34), beatEnd('D12', 0) - 4);
focusLines(mid('D12', 1, 0.05), at('D12', 2), ln(store, '  return localStorage.getItem(key);'));
A(store, 1e9, '\nexport function getServerSnapshot() {\n  return null;\n}\n', mid('D13', 0, 0.3), beatEnd('D13', 0) - 6);
A(store, 1e9, '\nexport function save(list: string[]) {\n  localStorage.setItem(key, JSON.stringify(list));\n  listeners.forEach((listener) => listener());\n}\n', mid('D14', 0, 0.06), beatEnd('D14', 0) - 4);
const storeSave = SV(store, mid('D14', 1, 0.9));
store.check(F.STORAGE_S15, 's15 saved-storage');
// D15/D16: the provider reads the store
const d15Prov = mid('D15', 0, 0.06);
DEL(prov, '  const [saved, setSaved] = useState<string[]>([]);\n', mid('D15', 0, 0.3), mid('D15', 0, 0.38), mid('D15', 0, 0.42));
DEL(prov, '  useEffect(() => {\n    setSaved(JSON.parse(localStorage.getItem("saved-events") ?? "[]"));\n  }, []);\n', mid('D15', 0, 0.48), mid('D15', 0, 0.6), mid('D15', 0, 0.65));
DEL(prov, ', useEffect, useState', mid('D15', 0, 0.74), mid('D15', 0, 0.84), mid('D15', 0, 0.88));
A(prov, ' } from "react";', ', useSyncExternalStore', mid('D15', 1, 0.06), mid('D15', 1, 0.36), {before: true});
A(prov, 'import { createContext, useContext, useSyncExternalStore } from "react";\n', 'import {\n  getServerSnapshot,\n  getSnapshot,\n  save,\n  subscribe,\n} from "@/lib/saved-storage";\n', mid('D15', 1, 0.42), beatEnd('D15', 1) - 4);
A(prov, 'export function SavedProvider({ children }: Props) {\n', '  const raw = useSyncExternalStore(\n    subscribe,\n    getSnapshot,\n    getServerSnapshot,\n  );\n', mid('D15', 2, 0.3), beatEnd('D15', 2) - 4);
A(prov, '    getServerSnapshot,\n  );\n', '  const saved: string[] = raw ? JSON.parse(raw) : [];\n', mid('D16', 0, 0.1), beatEnd('D16', 0) - 6);
R(prov, '    setSaved(next);\n    localStorage.setItem("saved-events", JSON.stringify(next));\n', '    save(next);\n', mid('D16', 1, 0.16), mid('D16', 1, 0.3), mid('D16', 1, 0.56));
const provSave4 = SV(prov, mid('D16', 1, 0.8));
prov.check(F.PROVIDER_S15, 's15 saved-provider');
// D19: use(browser())
const d19Count = mid('D19', 0, 0.3);
A(count, '"use client";\n\n', 'import { use } from "react";\nimport { browser } from "react-dom";\n', mid('D19', 0, 0.4), beatEnd('D19', 0) - 6);
A(count, 'export function SavedCount() {\n', '  use(browser());\n', mid('D19', 1, 0.24), mid('D19', 1, 0.66));
const countSave = SV(count, mid('D19', 1, 0.84));
count.check(F.COUNT_S15, 's15 saved-count');
focusLines(mid('D19', 2, 0.18), at('D20', 0), ln(count, '  use(browser());'));
// D21: the Suspense around the count
const d21Header = mid('D21', 0, 0.12);
A(header, '      <SavedCount />\n', '      <Suspense fallback={<span className="ml-auto">Saved</span>}>\n', mid('D21', 0, 0.2), mid('D21', 0, 0.62), {before: true});
A(header, '<SavedCount />', '  ', mid('D21', 0, 0.65), 0, {before: true, instant: true});
A(header, '        <SavedCount />\n', '      </Suspense>\n', mid('D21', 0, 0.68), mid('D21', 0, 0.84));
const headerSave = SV(header, mid('D21', 0, 0.9));
header.check(F.HEADER_S15, 's15 site-header');

// =====================================================================================================================
// File tree (where Part 2 ended): app open down to [slug], lib and data open, components folded
// =====================================================================================================================
const DIRS = ['.next', 'app', 'app/(organizer)', 'app/(organizer)/dashboard', 'app/(organizer)/dashboard/_components', PUB, `${PUB}/about`, `${PUB}/events`, `${PUB}/events/past`, NSL, `${NSL}/schedule`, `${NSL}/speakers`, `${PUB}/help`, `${PUB}/help/[[...parts]]`, 'components', 'data', 'lib', 'node_modules', 'public'];
const FILES = [
  'app/favicon.ico', 'app/globals.css', 'app/layout.tsx', 'app/not-found.tsx',
  'app/(organizer)/layout.tsx', 'app/(organizer)/dashboard/page.tsx', 'app/(organizer)/dashboard/_components/stat-card.tsx',
  LAYOUT, `${PUB}/page.tsx`, `${PUB}/about/page.tsx`, `${PUB}/events/page.tsx`, `${PUB}/events/past/page.tsx`,
  ERR, `${NSL}/layout.tsx`, `${NSL}/not-found.tsx`, SLUG, LS, WL, `${NSL}/schedule/page.tsx`, `${NSL}/speakers/page.tsx`,
  `${PUB}/help/[[...parts]]/loading.tsx`, `${PUB}/help/[[...parts]]/page.tsx`,
  CARD, SAVEB, HEADER, SUMMARY, DRAWER, PROVIDER, COUNT, QR, 'components/notes-box.tsx', 'components/event-tabs.tsx', 'components/nav-link.tsx', 'components/city-filter.tsx', 'components/search-box.tsx', 'components/help-trail.tsx', 'components/price-tag.tsx',
  SEATS, DATA, LSLIB, WLIB, 'lib/help.ts', 'lib/format.ts', 'lib/moved-slugs.ts',
  '.env.local', '.gitignore', 'AGENTS.md', 'eslint.config.mjs', 'next-env.d.ts', 'next.config.ts', 'package-lock.json', 'package.json', 'proxy.ts', 'README.md', 'tsconfig.json',
];
const NODES: FsNode[] = [...DIRS.map((p) => ({path: p, dir: true})), ...FILES.map((p) => ({path: p}))];
NODES.push({path: SB, naming: mSb}, {path: ET, naming: mEt}, {path: STORE, naming: mStore});
// A2: the pointer shows live-seats/waitlist (app open), then folds app and opens components (reserve-drawer, provider)
const a2FoldApp = mid('A2', 0, 0.6);
const a2OpenComp = mid('A2', 0, 0.72);
const FOLDS: Record<string, [number, boolean][]> = {
  app: [[a2FoldApp, false], [unfoldApp, true], [foldApp, false]],
  components: [[a2OpenComp, true], [foldComp, false]],
};
const TREE = makeTree(NODES, ['app', PUB, `${PUB}/events`, NSL, 'lib', 'data'], FOLDS);
const MENUS: TreeMenuSpec[] = [
  {m: mSb, path: NSL, item: 0, items: NEW_MENU},
  {m: mEt, path: 'components', item: 0, items: NEW_MENU},
  {m: mStore, path: 'lib', item: 0, items: NEW_MENU},
];
const TREE_FOCUS: Span<string>[] = [];

// =====================================================================================================================
// Tabs
// =====================================================================================================================
const OPENED: [string, number][] = [
  [SLUG, -1], [SEATS, -1], [DATA, -1], [CARD, -1], [PROVIDER, -1], [COUNT, -1], [HEADER, -1],
  [SB, sbOpen], [ET, etOpen], [STORE, storeOpen],
];
const z1Slug = at('Z1', 0) + 24;
const ACTIVE: [number, string | null][] = [
  [0, SLUG], [b1Seats, SEATS], [sbOpen, SB], [b7Slug, SLUG], [b7Sb, SB], [b8Slug, SLUG], [b9Seats, SEATS], [b11Sb, SB],
  [c1Data, DATA], [etOpen, ET], [c5Slug, SLUG], [c10Et, ET], [c14Card, CARD],
  [d2Prov, PROVIDER], [storeOpen, STORE], [d15Prov, PROVIDER], [d19Count, COUNT], [d21Header, HEADER], [z1Slug, SLUG],
];
export const V03NC_FAST_TYPING = fastTyping(DOCS);
const TABS_M = makeTabs(DOCS, OPENED, [], ACTIVE, MODES);

const sceneOf = (f: number) => {
  let id = timing.scenes[0].id;
  for (const s of timing.scenes) if (s.from <= f) id = s.id;
  return id;
};
/** Scenes whose words save an edit the previous scene typed: the pause point sits between the edit and its save. */
const VOICED_SAVES: string[] = ['B7B', 'C14B'];
export const V03NC_SPILL: string[] = [];
for (const d of Object.values(DOCS)) {
  for (const s of d.list) if (sceneOf(s.selectFrom ?? s.typeFrom) !== sceneOf(s.typeTo)) V03NC_SPILL.push(`${d.name} edit @${s.typeFrom} "${s.ins.slice(0, 24).replace(/\n/g, '⏎')}" ${sceneOf(s.typeFrom)}→${sceneOf(s.typeTo)}`);
  for (const sv of d.saves) {
    const prev = d.list.filter((s) => s.typeTo <= sv).pop();
    if (prev && sceneOf(prev.selectFrom ?? prev.typeFrom) !== sceneOf(sv) && sceneOf(sv) !== sceneOf(prev.typeTo) && !VOICED_SAVES.includes(sceneOf(sv))) V03NC_SPILL.push(`${d.name} save @${sv} in ${sceneOf(sv)}, edit in ${sceneOf(prev.typeFrom)}`);
  }
}
void [seatsSave1, sbSave1, slugSave1, sbSave2, seatsSave2, dataSave, etSave1, slugSave2, etSave2, etSave3, etSave4, etSave5, cardSave1, cardSave2, provSave1, provSave2, provSave3, storeSave, provSave4, countSave, headerSave];

// =====================================================================================================================
// The editor's terminal panel: terminal 1 (dev server ↔ build and start); terminal 2 (lint) from D8 to D22
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
const DEV_OUT = (banner: string) => ['', '> event-desk@0.1.0 dev', '> next dev', '', ...lines(banner)];
const START_OUT = ['', '> event-desk@0.1.0 start', '> next start', '', ...lines(F.T_START)];
const CHAIN = 'npm run build && npm run start';
const PANEL: TermStep[] = [];
const cmd = (steps: TermStep[], text: string, show: number, typeFrom: number, typeTo: number, enter: number) => steps.push({kind: 'cmd', prompt: P1, text, show, typeFrom, typeTo, enter});
const out = (steps: TermStep[], ls0: string[], from: number, to?: number) => steps.push({kind: 'out', lines: ls0, from, to});
// A2: npm run dev
const a2Dev = typeSpan(mid('A2', 2, 0.5), 11, mid('A2', 2, 0.74));
const a2Enter = mid('A2', 2, 0.78);
cmd(PANEL, 'npm run dev', mid('A2', 2, 0.3), a2Dev.from, a2Dev.to, a2Enter);
out(PANEL, DEV_OUT(F.T_DEV), a2Enter + 8);
// C6: ^C, TZ=UTC npm run dev
const c6Stop = mid('C6', 0, 0.86);
out(PANEL, ['^C'], c6Stop);
const TZ_DEV = 'TZ=UTC npm run dev';
const c6Type = typeSpan(mid('C6', 1, 0.28), TZ_DEV.length, mid('C6', 1, 0.62));
const c6Enter = mid('C6', 1, 0.66);
cmd(PANEL, TZ_DEV, c6Stop + 3, c6Type.from, c6Type.to, c6Enter);
out(PANEL, DEV_OUT(F.T_DEV_TZ), c6Enter + 8);
// the dev server keeps logging while the panel is closed (its real last lines, seen in D20)
out(PANEL, lines(F.T_DEV_TAIL), at('D1', 0));
// D20: terminal 1, ^C, npm run build: fails
const d20Tab1 = mid('D20', 0, 0.3);
const d20Stop = mid('D20', 0, 0.46);
out(PANEL, ['^C'], d20Stop);
const d20Type = typeSpan(mid('D20', 0, 0.6), 13, mid('D20', 0, 0.88));
const d20Enter = mid('D20', 0, 0.93);
cmd(PANEL, 'npm run build', d20Stop + 3, d20Type.from, d20Type.to, d20Enter);
out(PANEL, ['', ...lines(F.T_D20)], d20Enter + 6, Math.min(d20Enter + 60, mid('D20', 1, 0.2)));
cmd(PANEL, '', Math.min(d20Enter + 64, mid('D20', 1, 0.24)), 1e9, 1e9, 1e9);
// D21: the chain: passes, starts
const d21Type = typeSpan(mid('D21', 1, 0.1), CHAIN.length, mid('D21', 1, 0.62));
const d21Enter = mid('D21', 1, 0.66);
PANEL.pop(); // the empty prompt after D20 becomes this command
cmd(PANEL, CHAIN, Math.min(d20Enter + 64, mid('D20', 1, 0.24)), d21Type.from, d21Type.to, d21Enter);
out(PANEL, ['', ...lines(F.T_D21)], d21Enter + 6, Math.min(d21Enter + 60, beatEnd('D21', 1) - 30));
out(PANEL, START_OUT, Math.min(d21Enter + 64, beatEnd('D21', 1) - 24));
// D22: ^C
const d22Stop = mid('D22', 2, 0.2);
out(PANEL, ['^C'], d22Stop);
cmd(PANEL, '', d22Stop + 3, 1e9, 1e9, 1e9);
// terminal 2: npm run lint (D8), again after the store (D16)
const d8Plus = mid('D8', 1, 0.42);
const LINT = 'npm run lint';
const d8Type = typeSpan(mid('D8', 1, 0.6), LINT.length, mid('D8', 1, 0.86));
const d8Enter = mid('D8', 1, 0.9);
const PANEL2: TermStep[] = [];
cmd(PANEL2, LINT, d8Plus + 4, d8Type.from, d8Type.to, d8Enter);
out(PANEL2, ['', ...lines(F.T_LINT_D8)], d8Enter + 6, d8Enter + 40);
const d16Up = mid('D16', 2, 0.3);
const d16Enter = mid('D16', 2, 0.46);
cmd(PANEL2, LINT, d8Enter + 44, d16Up, d16Up, d16Enter);
out(PANEL2, ['', ...lines(F.T_LINT_D16)], d16Enter + 6, d16Enter + 30);
cmd(PANEL2, '', d16Enter + 34, 1e9, 1e9, 1e9);
const d22Tab2 = mid('D22', 2, 0.45);
const d22Bin = mid('D22', 2, 0.72);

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
  {from: mid('D8', 2, 0.06), to: mid('D8', 2, 0.6), v: 'Calling setState synchronously within an effect can trigger cascading renders'},
  {from: mid('D8', 2, 0.6), to: at('D9', 0), v: 'react-hooks/set-state-in-effect'},
  {from: mid('D20', 1, 0.3), to: at('D20', 2), v: 'client rendering was requested outside a Suspense boundary'},
];
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  [mid('D8', 2, 0.02), scrollTo([''], below(F.T_LINT_D8, 'Calling setState synchronously'))],
  [mid('D8', 2, 0.56), 0],
  [mid('D20', 1, 0.26), scrollTo([''], below(F.T_D20, 'client rendering was requested'))],
  [d21Type.from - 2, 0],
];
const PANEL_ACTIVE: [number, number][] = [[0, 0], [d8Plus + 2, 1], [d20Tab1, 0], [d22Tab2, 1], [d22Bin + 2, 0]];
const PANEL_ACTIVE2: [number, number][] = [[0, 0], [d8Plus + 2, 1], [at('D16', 2), 1], [d20Tab1, 0], [d22Tab2, 1]];
void PANEL_ACTIVE;

// =====================================================================================================================
// Browser: real captures, the address bar, one focus box
// =====================================================================================================================
const V = (n: string) => `lessons/V03NC/${n}.png`;
const U = 'localhost:3000';
const MEETUP_URL = U + '/events/react-meetup';
const F640 = VIEW_640_FULL;
const S520 = {w: 640, h: 520}; // C7–C13: DevTools is docked under the page, so the page is 520 px tall
// rework v3: the dev dialogs are shown zoomed (x 60-580 of the 640-px page, about 1.46x in split): their 14-16 px text
// lands at about 20-23 px on the 1080p frame (publish-review-v2 M7/S2). Focus boxes stay in capture px (measured rects).
const DLG: Rect = {x: 60, y: 150, w: 520, h: 400};
// points on the captures (CSS px of the 640-wide page)
const HP_EVENTS = {x: 100, y: 28};
const BADGE = {x: 92, y: 762};
const BADGE520 = {x: 92, y: 482};
const NOTES_BOX = {x: 320, y: 720};
const TRY_AGAIN = {x: 274, y: 298};
const SAVE_PT = {meetup: {x: 85, y: 390}, workshop: {x: 381, y: 390}, third: {x: 85, y: 590}};
const COUNT_BOX: Rect = {x: 553, y: 18, w: 72, h: 20};
const ISSUE_PILL: Rect = {x: 58, y: 746, w: 68, h: 32};

const URLS: UrlStep[] = [{at: 0, text: MEETUP_URL}];
const setUrl = (f: number, text: string) => URLS.push({at: f, text});
const SHOTS: Shot[] = [[0, V('v-a1-meetup'), VIEW_640, S640]];
const shot = (f: number, src: string | null, view: Rect = VIEW_640, size = S640) => SHOTS.push([f, src, view, size]);
const BROWSER_FOCUS: Span<Rect>[] = [];
const bfocus = (from: number, to: number, v: Rect) => BROWSER_FOCUS.push({from, to, v});
// B2: reload: the error file's box, the red badge (no dialog by itself)
const b2Reload = mid('B2', 0, 0.1);
shot(b2Reload + 2, null, F640);
shot(b2Reload + 10, V('v-b2-error'), F640);
bfocus(mid('B2', 0, 0.42), at('B2', 1), ISSUE_PILL);
// rework v3 (new proof): "Click it. A syntax error, thrown while live seats reads the file. Press escape to close it."
// captures/nc-b2-badge-open.png (real 16.5.2, the same broken seats.json, issue badge clicked; facts-fix.json NC_B2)
const b2Badge = mid('B2', 1, 0.08);
shot(b2Badge + 6, 'lessons/V03NC/nc-b2-badge-open.png', DLG, S640);
bfocus(mid('B2', 1, 0.2), mid('B2', 1, 0.5), {x: 72, y: 186, w: 486, h: 50}); // "Expected ',' or '}' after property value in JSON…"
bfocus(mid('B2', 1, 0.5), mid('B2', 1, 0.8), {x: 86, y: 266, w: 312, h: 22}); // lib/live-seats.ts (5:46) @ getLiveSeats
const b2Esc = mid('B2', 1, 0.86);
shot(b2Esc, V('v-b2-error'), F640);
bfocus(mid('B2', 2, 0.08), at('B2', 3), {x: 32, y: 198, w: 576, h: 136}); // the error file's box
bfocus(mid('B2', 3, 0.06), mid('B2', 3, 0.36), pad(RF('v-b2-error', 'React Meetup'), 2, 2, 220)); // title
bfocus(mid('B2', 3, 0.36), mid('B2', 3, 0.66), {x: 30, y: 139, w: 246, h: 36}); // tabs
bfocus(mid('B2', 3, 0.66), at('B3', 0), {x: 32, y: 368, w: 576, h: 200}); // notes
// B7: the Build Error dialog opens by itself; after "use client" it clears (the error box stays until a reload)
shot(slugSave1 + 18, V('v-b7-overlay'), DLG);
bfocus(mid('B7B', 0, 0.3), at('B7B', 1), pad(RF('v-b7-overlay', "You're importing a module"), 4, 34, undefined, 134));
shot(sbSave2 + 18, V('v-b7-after-fix'), F640);
// B8: reload: only the seats line
const b8Reload = mid('B8', 0, 0.06);
shot(b8Reload + 2, null, F640);
shot(b8Reload + 10, V('v-b8-seats-error'), F640);
bfocus(mid('B8', 0, 0.4), at('B8', 1), line1(RF('v-b8-seats-error', 'Seats could not be checked.'), 290));
// B9: the note; the fixed file (nothing changes yet); Try again
const b9Notes = mid('B9', 0, 0.3);
shot(mid('B9', 0, 0.86), V('v-b9-note'), F640);
shot(seatsSave2 + 18, V('v-b9-fixed'), F640);
const b9Try = mid('B9B', 0, 0.18);
shot(b9Try + 6, V('v-b9-retry'), F640);
bfocus(mid('B9B', 0, 0.36), mid('B9B', 0, 0.62), line1(RF('v-b9-retry', 'Live:'), 340));
bfocus(mid('B9B', 0, 0.62), at('B10', 0), {x: 49, y: 665, w: 542, h: 60});
// C5: EventTime (HMR after the save)
shot(slugSave2 + 18, V('v-c5-event-time'), F640);
bfocus(mid('C5', 1, 0.1), at('C5', 2), shiftR(line1(RF('v-c5-event-time', '6:00 pm'))));
// C7: DevTools opens (the page is shorter above it); the page had reloaded by itself when the server restarted
// (retake r1: C7[0] now starts with that sentence, so DevTools opens at "open the developer tools", ~0.6 of the beat)
const devOpen = mid('C7', 0, 0.6); // pre-voice fixes: C7[0] now first says the badge appeared
const dotsClick = mid('C7', 0, 0.8);
const sensorsOpen = mid('C7', 0, 0.94);
const selectClick = mid('C7', 1, 0.16);
const mumbaiAt = mid('C7', 1, 0.26);
const tzFocus: [number, number] = [mid('C7', 1, 0.42), at('C7', 2)];
shot(devOpen, V('v-c7-page'), VIEW_640, S520);
// C8: reload, the badge, the dialog, the diff
const c8Reload = mid('C8', 0, 0.08);
shot(c8Reload + 2, null, VIEW_640, S520);
shot(c8Reload + 10, V('v-c8-badge'), VIEW_640, S520);
const c8Badge = mid('C8', 0, 0.5);
shot(c8Badge + 6, V('v-c8-dialog'), DLG, S520);
bfocus(mid('C8', 0, 0.62), at('C8', 1), pad(RF('v-c8-dialog', "Hydration failed because the server rendered text didn't match"), 4, 0));
const c8Scroll = mid('C8', 1, 0.08);
shot(c8Scroll + 8, V('v-c8-diff'), DLG, S520);
const C8_MINUS = RF('v-c8-diff', '14 Feb, 12:30 pm');
// the voice: "The server wrote half past twelve" (the - line), "The browser wrote six in the evening" (the + line)
bfocus(mid('C8', 1, 0.3), mid('C8', 1, 0.65), line1({x: 76, y: C8_MINUS.y, w: 484, h: 20}));
bfocus(mid('C8', 1, 0.65), at('C8', 2), line1({x: 76, y: C8_MINUS.y - 20, w: 484, h: 20}));
bfocus(mid('C8', 2, 0.4), at('C9', 0), line1({x: 76, y: 416, w: 484, h: 24})); // components/event-time.tsx (10:10) @ EventTime
// C10: Escape; the prop (HMR); reload: 12:30 pm, no red badge; the prop deleted (HMR)
const c10Esc = mid('C10', 1, 0.1);
shot(c10Esc, V('v-c10-closed'), VIEW_640, S520); // the dialog closes: back to the normal page view
shot(etSave2 + 18, V('v-c10-hmr'), VIEW_640, S520);
const c10Reload = mid('C10B', 0, 0.06);
shot(c10Reload + 2, null, VIEW_640, S520);
shot(c10Reload + 10, V('v-c10-suppress'), VIEW_640, S520);
bfocus(mid('C10B', 0, 0.45), at('C10B', 1), shiftR(line1(RF('v-c10-suppress', '12:30 pm'))));
shot(etSave3 + 18, V('v-c10-deleted'), VIEW_640, S520);
// C11: the zone (HMR); reload: 6:00 pm, no red badge
shot(etSave4 + 18, V('v-c11-hmr'), VIEW_640, S520);
const c11Reload = mid('C11', 2, 0.1);
shot(c11Reload + 2, null, VIEW_640, S520);
shot(c11Reload + 10, V('v-c11-timezone'), VIEW_640, S520);
bfocus(mid('C11', 2, 0.45), at('C12', 0), shiftR(line1(RF('v-c11-timezone', '6:00 pm'))));
// C12: a server component (HMR); Sensors back to No override
shot(etSave5 + 18, V('v-c12-server'), VIEW_640, S520);
const noOverride = mid('C12', 1, 0.72);
// C14: DevTools closes as the pointer clicks Events; the card in a Link: the badge; the dialog; its code frame
const c14Events = mid('C14', 0, 0.22); // retake r1: "Close the developer tools, and open the events page." now opens C14[0]
const devClose = c14Events + 6;
setUrl(c14Events + 4, U + '/events');
shot(c14Events + 6, V('v-c14-events'), F640);
shot(cardSave1 + 18, V('v-c14-badge'), F640);
const c14Badge = mid('C14B', 0, 0.56);
shot(c14Badge + 6, V('v-c14-dialog'), DLG);
bfocus(mid('C14B', 0, 0.7), at('C14B', 1), pad(RF('v-c14-dialog', 'cannot be a descendant of'), 4, 4));
const c14Scroll = mid('C14B', 1, 0.04);
shot(c14Scroll + 8, V('v-c14-code'), DLG);
bfocus(mid('C14B', 1, 0.2), at('C15', 0), line1({x: 74, y: 198, w: 490, h: 22})); // > 12 | <Link href=…> (the title's link), measured on the still
// C15: the Link lines deleted (HMR): the dialog and the badge clear
shot(cardSave2 + 18, V('v-c15-undone'), F640);
// D1: save one; reload: gone
const d1Save = mid('D1', 1, 0.3);
shot(d1Save + 3, V('v-d1-saved'));
bfocus(d1Save + 12, mid('D1', 1, 0.7), COUNT_BOX);
const d1Reload = mid('D1', 1, 0.76);
shot(d1Reload + 2, null);
shot(d1Reload + 10, V('v-d1-reloaded'));
bfocus(d1Reload + 16, at('D1', 2), COUNT_BOX);
// D3: the save (the browser is hidden): HMR already shows the badge
shot(provSave1 + 18, V('v-d3-after-save'), F640);
// D4: reload, badge, dialog
const d4Reload = mid('D4', 0, 0.2); // "Reload the events page. The page still shows, but a red badge appears."
shot(d4Reload + 2, null, F640);
shot(d4Reload + 10, V('v-d4-badge'), F640);
const d4Badge = mid('D4', 0, 0.68); // "Click it"
shot(d4Badge + 6, V('v-d4-dialog'), DLG);
bfocus(mid('D4', 0, 0.78), at('D4', 1), {x: 70, y: 150, w: 300, h: 64});
// D6: reload (no error), save two, reload: the badge; the dialog; the diff; back up to the causes
const d6Reload1 = mid('D6', 0, 0.36);
shot(d6Reload1 + 2, null, F640);
shot(d6Reload1 + 10, V('v-d6-first'), F640);
const d6Saves = [mid('D6', 0, 0.78), mid('D6', 0, 0.9)];
shot(d6Saves[0] + 3, V('v-d6-saved-1'), F640);
shot(d6Saves[1] + 3, V('v-d6-saved-2'), F640);
const d6Reload2 = mid('D6B', 0, 0.06);
shot(d6Reload2 + 2, null, F640);
shot(d6Reload2 + 10, V('v-d6-badge'), F640);
const d6Badge = mid('D6B', 0, 0.55);
shot(d6Badge + 6, V('v-d6-dialog'), DLG);
bfocus(mid('D6B', 0, 0.7), at('D6B', 1), pad(RF('v-d6-dialog', 'Hydration failed'), 4, 4));
const d6Scroll = mid('D6B', 1, 0.04);
shot(d6Scroll + 8, V('v-d6-diff'), DLG);
const D6_SC = RF('v-d6-diff', '<SavedCount');
bfocus(mid('D6B', 1, 0.14), at('D6B', 2), {x: 76, y: D6_SC.y, w: 484, h: 82});
const d6ScrollUp = mid('D6B', 2, 0.05);
shot(d6ScrollUp + 8, V('v-d6-dialog'), DLG);
bfocus(mid('D6B', 2, 0.2), at('D7', 0), line1({x: 76, y: RF('v-d6-dialog', 'typeof window').y - 2, w: 482, h: 24}));
// D8: reload: the server HTML (nothing saved) for a moment, then the effect fills in the two
const d8Reload = mid('D8', 0, 0.2);
shot(d8Reload + 2, null);
shot(d8Reload + 8, V('v-d8-server'));
shot(d8Reload + 20, V('v-d8-effect'));
// D17: reload; a second tab: save a third; back to the first: three, no reload
const d17Reload = mid('D17', 0, 0.24);
shot(d17Reload + 2, null);
shot(d17Reload + 10, V('v-d17-reload'));
const d17NewTab = mid('D17', 1, 0.1);
const d17Type = typeSpan(mid('D17', 1, 0.14), (U + '/events').length, mid('D17', 1, 0.42));
const d17Enter = mid('D17', 1, 0.45);
shot(d17NewTab, null);
shot(d17Enter + 8, V('v-d17-tab2'));
setUrl(d17NewTab, '');
URLS.push({at: d17Type.from, to: d17Type.to, from: '', text: U + '/events'});
const d17Save = mid('D17', 1, 0.8);
shot(d17Save + 3, V('v-d17-tab2-saved'));
const d17Back = mid('D17B', 0, 0.12);
shot(d17Back, V('v-d17-synced'));
bfocus(d17Back + 10, at('D18', 0), COUNT_BOX);
const TABS2 = {from: d17NewTab, to: at('D18', 0) + 1e6};
const tab2Active = (f: number) => f >= d17NewTab && f < d17Back;
// D18: reload: Saved: 0 for a moment, then 3
const d18Reload = mid('D18', 0, 0.3);
shot(d18Reload + 2, null);
shot(d18Reload + 8, V('v-d18-zero'));
shot(d18Reload + 22, V('v-d18-three'));
bfocus(d18Reload + 8, at('D18', 1), COUNT_BOX);
// D21: production: the word Saved, then the count
const d21Reload = mid('D21', 2, 0.2);
shot(d21Reload + 2, null);
shot(d21Reload + 8, V('v-d21-word'));
shot(d21Reload + 26, V('v-d21-prod'));
bfocus(d21Reload + 8, at('D22', 0), COUNT_BOX);
// Z1: the server was stopped in D22, so the browser keeps the last production page (/events, Saved: 3)
URLS.sort((a, b) => a.at - b.at);
SHOTS.sort((a, b) => a[0] - b[0]);
BROWSER_FOCUS.sort((a, b) => a.from - b.from);
const tabTitle = () => 'Event Desk';
void TABS2;

// DevTools state per frame (C7 → C14)
const devShown = (f: number) => f >= devOpen && f < devClose;
const sensorsAt = (f: number) => ({
  sensors: f >= sensorsOpen,
  location: f >= mumbaiAt && f < noOverride ? 'Mumbai' : 'No override',
  selectHi: (f >= selectClick - 4 && f < mumbaiAt + 6) || (f >= noOverride - 10 && f < noOverride + 6),
  tzFocus: f >= tzFocus[0] && f < tzFocus[1],
  dotsHi: f >= dotsClick - 4 && f < sensorsOpen,
});
const PAGE_H = BR_SPLIT.h - 114;
const DEV_TOP = Math.round(520 * Math.min(BR_SPLIT.w / 640, PAGE_H / 720)); // under the 520-px page
const browserOverlay = (f: number, w: number) => (devShown(f) ? <DevToolsSensors w={w} top={DEV_TOP} bottom={PAGE_H} s={sensorsAt(f)} opacity={Math.min(1, (f - devOpen) / 6)} /> : null);

// =====================================================================================================================
// The one label
// =====================================================================================================================
// Pause points (owner rule 2026-12-23): the label appears at the START of the "Pause the video" beat, which comes only
// after the question beat has ended (sents from the timing), and stays until the answer scene starts. It wins over every
// other label. The list is script.json's "pauses" (scene, pause beat, answer scene); tools/v03nc_check.mjs compares them.
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'B1B', beat: 2, next: 'B2'},
  {id: 'B7', beat: 2, next: 'B7B'},
  {id: 'B9', beat: 3, next: 'B9B'},
  {id: 'C7', beat: 3, next: 'C8'},
  {id: 'C10', beat: 3, next: 'C10B'},
  {id: 'C14', beat: 3, next: 'C14B'},
  {id: 'D3', beat: 3, next: 'D4'},
  {id: 'D6', beat: 2, next: 'D6B'},
  {id: 'D17', beat: 3, next: 'D17B'},
  {id: 'D19', beat: 4, next: 'D20'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
const LABELS: Span<string>[] = [
  ...PAUSE_SPANS,
  {from: mid('A2', 2, 0.22), to: mid('A2', 2, 0.48), v: 'Ctrl + `'},
  {from: at('B1', 0), to: at('B1', 1), v: 'Chapter 1 · An error box for one part'},
  {from: b2Reload - 14, to: mid('B2', 0, 0.4), v: '⌘ R   /   Ctrl + R'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Chapter 2 · Hydration errors'},
  {from: mid('C6', 0, 0.7), to: beatEnd('C6', 0) - 2, v: 'Ctrl + C'},
  {from: mid('C7', 0, 0.78), to: beatEnd('C7', 0) - 4, v: '⋮  →  More tools  →  Sensors'},
  {from: b2Esc - 10, to: b2Esc + 30, v: 'Esc'},
  {from: at('D1', 0), to: at('D1', 1), v: 'Chapter 3 · Values only the browser knows'},
  {from: mid('D16', 2, 0.2), to: beatEnd('D16', 2) - 4, v: '↑   then   Enter'},
  {from: d17NewTab - 10, to: d17Type.to, v: '⌘ T   /   Ctrl + T'},
  {from: mid('D20', 0, 0.4), to: mid('D20', 0, 0.58), v: 'Ctrl + C'},
];

// =====================================================================================================================
// The spec (two: the second terminal exists only from its "+" to its bin)
// =====================================================================================================================
// The title card and the three diagrams + the review card (./Diagrams.tsx): each part on the beat that names it; the
// static parts are there from the first frame (publish-review-v2 M1-M3).
const TITLE_CARD = {episode: 'Next.js series · Episode 3 · Part 3', title: 'Errors, Hydration and Browser-Only Values',
  points: ['Keep one failing part from breaking the page', 'Fix hydration errors the right way', 'Values only the browser knows']};
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)]; // each point on its "First, / Second, / And third," beat
const TITLE_OUT = at('A1', 0) - 12;
const D_B3 = {show: at('B3', 0), seats: mid('B3', 0, 0.55), fail: mid('B3', 1, 0.08), climb: mid('B3', 1, 0.22), replaced: mid('B3', 2, 0.3), small: mid('B3', 3, 0.1), hide: mid('B3', 3, 0.93)};
const D_C9 = {show: at('C9', 0), server: mid('C9', 0, 0.3), browser: mid('C9', 1, 0.05), mismatch: mid('C9', 2, 0.05), redraw: mid('C9', 2, 0.4), hide: mid('C9', 3, 0.93)};
const D_D14 = {show: at('D14D', 0), server: mid('D14D', 0, 0.3), hydrate: mid('D14D', 1, 0.08), after: mid('D14D', 2, 0.1), loop: mid('D14D', 3, 0.1), hide: mid('D14D', 3, 0.93)};
// R1: each question on its beat; its answer after the question sentence (the beat's second sentence)
// pre-voice fixes (review S6): each row is a question beat, then an answer beat; the answer appears at its beat's start
const rq = (n: number) => ({q: at('R1', 2 * n - 1), a: at('R1', 2 * n)});
// Fix round v3-r1 (publish review v3 S1–S2): note cards for two long stills where only the voice carried the idea
const N_B10: NoteT = {
  show: at('B10', 1), hide: at('B11', 0), x: 1150, y: 170, w: 730, title: 'retry or reset?',
  rows: [
    {at: at('B10', 1) + 6, text: <><NoteCode>reset()</NoteCode>: clears the error on screen, asks the server for nothing</>}, // "There's also reset…"
    {at: mid('B10', 1, 0.62), text: <>Problem on the server? <NoteCode>retry()</NoteCode> is the one that helps</>, tone: 'yes'}, // "When the problem is on the server, retry…"
    {at: at('B10', 2) + 6, text: <>Older posts: <NoteCode>unstable_catchError</NoteCode></>, tone: 'no'}, // "Older blog posts call it unstable catch error."
    {at: mid('B10', 2, 0.6), text: <>Use <NoteCode>catchError</NoteCode></>, tone: 'yes'}, // "Use catch error."
  ],
};
const N_C13: NoteT = {
  show: at('C13', 0), hide: at('C14', 0), x: 100, y: 150, w: 960, title: 'Fixing a hydration mismatch',
  rows: [
    {at: at('C13', 0) + 6, text: 'Work the value out once, on the server (what we just did)', tone: 'yes'}, // C12 b1's "best fix"
    {at: mid('C13', 0, 0.16), text: "Each viewer's own time: render that part only in the browser (next chapter)"}, // "For an online event…"
    {at: at('C13', 1) + 6, text: 'Right before the first paint, like a colour theme: a tiny inline script (rare)'}, // "And for a value that must be right…"
  ],
};
const NOTES: NoteT[] = [N_B10, N_C13];
const D_R1 = {show: at('R1', 0), rows: [rq(1), rq(2), rq(3)], hide: beatEnd('R1', 6) + 4};
const REVIEW = [
  {q: 'Why did the whole overview vanish when the seats failed?', a: 'The nearest boundary was error.tsx, so all of it was replaced.'},
  {q: 'Why is suppressHydrationWarning not a real fix?', a: 'It only hides the warning; the wrong time stays.'},
  {q: 'Why does the saved count wait for the browser?', a: "The server can't read localStorage, so its number would be wrong."},
];
const stage = (f: number, name: string, d: {show: number; hide: number}, ts: number[]) => (f >= d.show && f < d.hide ? name + ts.filter((x) => f >= x).length : '');
const diagramKey = (f: number) =>
  [
    f < TITLE_OUT + 12 ? 'title' + TITLE_AT.filter((x) => f >= x).length : '',
    stage(f, 'b3', D_B3, [D_B3.seats, D_B3.fail, D_B3.climb, D_B3.replaced, D_B3.small]),
    stage(f, 'c9', D_C9, [D_C9.server, D_C9.browser, D_C9.mismatch, D_C9.redraw]),
    stage(f, 'd14', D_D14, [D_D14.server, D_D14.hydrate, D_D14.after, D_D14.loop]),
    stage(f, 'r1', D_R1, D_R1.rows.flatMap((r) => [r.q, r.a])),
  ].join('');

const BIN = {x: ED_FULL.x + ED_FULL.w - 26 - 34 - 28 + 4, y: ED_FULL.y + ED_FULL.h - 680 + 11};
const TAB1_PT = {x: ED_FULL.x + ED_FULL.w - 26 - 34 - 28 - 97 - 28 - 54, y: ED_FULL.y + ED_FULL.h - 680 + 22};
const TAB2_PT = {x: ED_FULL.x + ED_FULL.w - 26 - 34 - 28 - 48, y: ED_FULL.y + ED_FULL.h - 680 + 22};
const twoTerms = (f: number) => f >= d8Plus + 2 && f < d22Bin + 2;
const SPEC: LessonSpec = {
  total: V03NC_TOTAL,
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
  urlTyping: [{from: d17Type.from - 2, to: d17Enter, v: true}],
  urlFit: true,
  tabTitle,
  pointer: [],
  labels: LABELS,
  browserOverlay,
  overlay: (f) => {
    const L = layoutAt(MODES, f);
    const two = twoTerms(f) && L.mode === 'editor+term';
    const tabs2 = f >= d17NewTab && L.mode === 'split'; // the second tab stays open to the end
    return (
      <>
        <ErrorTreeDiagram f={f} t={D_B3} />
        <HydrationDiagram f={f} t={D_C9} />
        <SnapshotDiagram f={f} t={D_D14} />
        <ReviewCard f={f} t={D_R1} rows={REVIEW} />
        {NOTES.map((n, i) => <NoteCard key={`note${i}`} f={f} t={n} />)}
        {f < TITLE_OUT + 12 ? <TitleCard {...TITLE_CARD} at={TITLE_AT} out={TITLE_OUT} /> : null}
        {two ? <BinIcon x={BIN.x} y={BIN.y} hi={f >= d22Bin - 14} /> : null}
        {tabs2 ? <BrowserTabs x={BR_SPLIT.x} y={BR_SPLIT.y} w={BR_SPLIT.w} titles={['Event Desk', f < d17Enter + 8 ? 'New Tab' : 'Event Desk']} active={tab2Active(f) ? 1 : 0} second={Math.min(1, (f - d17NewTab) / 4)} /> : null}
      </>
    );
  },
  screenExtra: (f) => {
    const s = sensorsAt(f);
    return [
      devShown(f) ? `dev:${s.sensors ? 1 : 0}:${s.location}:${s.selectHi ? 1 : 0}:${s.tzFocus ? 1 : 0}:${s.dotsHi ? 1 : 0}` : '',
      f >= d17NewTab ? `tabs2:${tab2Active(f) ? 1 : 0}` : '',
      diagramKey(f),
      ...NOTES.map((n, i) => (f >= n.show && f < n.hide + 12 ? `note${i}:` + [n.show, ...n.rows.map((r) => r.at), n.hide].filter((x) => f >= x).length : '')),
    ].join('/');
  },
};
/** D8–D22: the same lesson with a second terminal tab ("2: zsh") next to the dev server's. */
const SPEC2: LessonSpec = {...SPEC, panels: [{name: 'node', steps: PANEL}, {name: 'zsh', steps: PANEL2}], panelActive: PANEL_ACTIVE2};
const specAt = (f: number) => (twoTerms(f) ? SPEC2 : SPEC);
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
const sp = (view: Rect, p: {x: number; y: number}, size = S640) => {
  void size;
  return inBrowser(BR_SPLIT, view, p.x, p.y);
};
const reloadAt = (f: number, dur = 20): PointerMove => ({at: f - dur, x: reloadBtn().x + 4, y: reloadBtn().y + 6, dur, click: true});
const PARK = {x: 1890, y: 700}; // the browser's right edge (off the page text)
// DevTools points (window coordinates)
const DEV_PTS = sensorsPoints(BR_SPLIT.w, DEV_TOP);
const devPt = (p: {x: number; y: number}) => ({x: BR_SPLIT.x + p.x, y: BR_SPLIT.y + 114 + p.y});
const wheel = (f: number, x: number, y: number): PointerMove[] => [rest(f - 6, x, y + 40, 12), rest(f + 4, x, y, 10)];

const POINTER: PointerMove[] = [
  // A1: over the page
  appear(at('A1', 0) + 2, 1700, 940), // nothing before: the title card has no pointer
  rest(at('A1', 0) + 20, 1560, 640, 160),
  rest(at('A1', 1) + 4, sp(VIEW_640, {x: 400, y: 300}).x, sp(VIEW_640, {x: 400, y: 300}).y, 110),
  rest(mid('A1', 1, 0.6), PARK.x, PARK.y, 90),
  hide(at('A2', 0) + 4),
  // A2: live-seats and waitlist in the tree; fold app, open components; reserve-drawer; saved-provider
  appear(at('A2', 0) + 12, 900, 500),
  rest(mid('A2', 0, 0.12), treeClick(mid('A2', 0, 0.1), LS).x, treeClick(mid('A2', 0, 0.1), LS).y, 26),
  rest(mid('A2', 0, 0.3), treeClick(mid('A2', 0, 0.3), WL).x, treeClick(mid('A2', 0, 0.3), WL).y, 20),
  ...click(a2FoldApp, chevron(a2FoldApp - 1, 'app'), 22),
  ...click(a2OpenComp, chevron(a2OpenComp - 1, 'components'), 18),
  rest(mid('A2', 0, 0.82), treeClick(mid('A2', 0, 0.8), DRAWER).x, treeClick(mid('A2', 0, 0.8), DRAWER).y, 18),
  rest(mid('A2', 1, 0.12), treeClick(mid('A2', 1, 0.1), PROVIDER).x, treeClick(mid('A2', 1, 0.1), PROVIDER).y, 26),
  rest(mid('A2', 1, 0.7), 1500, 880, 40),
  hide(at('A2', 2)),
  // B1: the seats.json tab
  appear(at('B1', 1), 700, 500),
  ...tabClick(b1Seats, SEATS),
  rest(b1Seats + 14, 1040, 880),
  hide(at('B2', 0)),
  // B2: reload
  appear(at('B2', 0) + 2, PARK.x, PARK.y),
  reloadAt(b2Reload),
  rest(b2Reload + 10, PARK.x, PARK.y),
  ...click(b2Badge, sp(F640, BADGE), 26),
  rest(b2Badge + 10, PARK.x, PARK.y, 20),
  hide(at('B3', 0)), // the diagram
  // B4: unfold app; [slug] → New File
  appear(mid('B4', 0, 0.4), 600, 400),
  ...click(unfoldApp, chevron(unfoldApp - 1, 'app'), 16),
  ...menusFor(mSb),
  rest(mSb.enter + 8, 1500, 880),
  hide(mSb.enter + 40),
  // B7: the event page tab; the seats-boundary tab
  appear(at('B7', 0) + 2, 700, 500),
  ...tabClick(b7Slug, SLUG),
  rest(b7Slug + 14, 1040, 880),
  ...tabClick(b7Sb, SB),
  rest(b7Sb + 14, 1040, 880),
  hide(at('B8', 0)),
  // B8: reload; the event page tab
  appear(at('B8', 0) + 2, PARK.x, PARK.y),
  reloadAt(b8Reload, 16),
  rest(b8Reload + 10, PARK.x, PARK.y),
  ...tabClick(b8Slug, SLUG),
  rest(b8Slug + 14, 1040, 880),
  // B9: the notes box; the seats.json tab; Try again
  ...click(b9Notes, sp(F640, NOTES_BOX), 30),
  rest(b9Notes + 12, PARK.x, PARK.y, 20),
  ...tabClick(b9Seats, SEATS),
  rest(b9Seats + 14, 1040, 880),
  ...click(b9Try, sp(F640, TRY_AGAIN), 30),
  rest(b9Try + 10, PARK.x, PARK.y),
  // B10 (fix round v3-r1): the seats-boundary tab (was B11), then the right margin (drift below)
  ...tabClick(b11Sb, SB),
  // C1: the events.ts tab
  appear(at('C1', 0) + 4, 900, 500),
  ...tabClick(c1Data, DATA),
  rest(c1Data + 14, 1500, 880),
  hide(at('C1', 1)),
  // C3: fold app; components → New File
  appear(at('C3', 0) + 2, 600, 400),
  ...click(foldApp, chevron(foldApp - 1, 'app'), 14),
  ...menusFor(mEt),
  rest(mEt.enter + 8, 1500, 880),
  hide(mEt.enter + 40),
  // C5: the event page tab
  appear(at('C5', 0) + 2, 700, 500),
  ...tabClick(c5Slug, SLUG),
  rest(c5Slug + 14, 1040, 880),
  hide(at('C5', 1)),
  // C7: DevTools: ⋮; the Location select (Mumbai)
  appear(at('C7', 0) + 4, PARK.x, PARK.y),
  ...click(dotsClick, devPt(DEV_PTS.dots), 30),
  rest(dotsClick + 10, PARK.x, 560, 20),
  ...click(selectClick, devPt(DEV_PTS.select), 30),
  rest(mumbaiAt + 10, PARK.x, 560, 20),
  hide(at('C7', 2) + 20),
  // C8: reload; the badge; the wheel over the dialog
  appear(at('C8', 0) + 2, PARK.x, 560),
  reloadAt(c8Reload, 14),
  rest(c8Reload + 10, PARK.x, 560),
  ...click(c8Badge, sp(VIEW_640, BADGE520), 26),
  rest(c8Badge + 10, PARK.x, 560, 20),
  ...wheel(c8Scroll, sp(VIEW_640, {x: 600, y: 330}).x, sp(VIEW_640, {x: 600, y: 330}).y),
  rest(c8Scroll + 16, PARK.x, 560, 20),
  hide(at('C9', 0)), // the diagram
  // C10: the event-time tab; reload
  appear(at('C10', 1), 700, 500),
  ...tabClick(c10Et, ET),
  rest(c10Et + 14, 1040, 880),
  reloadAt(c10Reload, 16),
  rest(c10Reload + 10, PARK.x, 560),
  hide(mid('C10B', 1, 0.3)),
  // C11: reload
  appear(at('C11', 2), PARK.x, 560),
  reloadAt(c11Reload, 14),
  rest(c11Reload + 10, PARK.x, 560),
  hide(at('C12', 0) + 8),
  // C12: Sensors back to No override
  appear(at('C12', 1) + 4, PARK.x, 560),
  ...click(noOverride, devPt(DEV_PTS.select), 30),
  rest(noOverride + 12, PARK.x, 560, 20),
  hide(at('C13', 0) + 10),
  // C14: Events in the header; the card tab; the badge; the wheel
  appear(at('C14', 0) + 2, PARK.x, PARK.y),
  ...click(c14Events, sp(VIEW_640, HP_EVENTS), 30),
  rest(c14Events + 12, PARK.x, PARK.y),
  ...tabClick(c14Card, CARD),
  rest(c14Card + 14, 1040, 880),
  ...click(c14Badge, sp(F640, BADGE), 26),
  rest(c14Badge + 10, PARK.x, PARK.y, 20),
  ...wheel(c14Scroll, sp(F640, {x: 600, y: 400}).x, sp(F640, {x: 600, y: 400}).y),
  rest(c14Scroll + 16, PARK.x, PARK.y, 20),
  hide(at('C15', 0) + 20),
  // D1: Save; reload
  appear(at('D1', 1), PARK.x, PARK.y),
  ...click(d1Save, sp(VIEW_640, SAVE_PT.meetup), 30),
  rest(d1Save + 10, PARK.x, PARK.y),
  reloadAt(d1Reload, 16),
  rest(d1Reload + 10, PARK.x, PARK.y),
  hide(at('D1', 2) + 20),
  // D2: the provider tab
  appear(at('D2', 0) + 2, 900, 500),
  ...tabClick(d2Prov, PROVIDER),
  rest(d2Prov + 14, 1500, 880),
  hide(at('D2', 1)),
  // D4: reload; the badge
  appear(at('D4', 0) + 2, PARK.x, PARK.y),
  reloadAt(d4Reload, 16),
  rest(d4Reload + 10, PARK.x, PARK.y),
  ...click(d4Badge, sp(F640, BADGE), 26),
  rest(d4Badge + 12, PARK.x, 940),
  hide(at('D4', 1) + 20),
  // D6: reload; two saves; reload; the badge; the wheel down and up
  appear(at('D6', 0) + 2, PARK.x, PARK.y),
  reloadAt(d6Reload1, 12),
  ...click(d6Saves[0], sp(F640, SAVE_PT.meetup), 14),
  ...click(d6Saves[1], sp(F640, SAVE_PT.workshop), 12),
  reloadAt(d6Reload2, 14),
  rest(d6Reload2 + 6, PARK.x, PARK.y, 10),
  ...click(d6Badge, sp(F640, BADGE), 12),
  rest(d6Badge + 8, PARK.x, PARK.y, 14),
  ...wheel(d6Scroll, sp(F640, {x: 600, y: 400}).x, sp(F640, {x: 600, y: 400}).y),
  rest(d6Scroll + 16, PARK.x, PARK.y, 20),
  ...wheel(d6ScrollUp, sp(F640, {x: 600, y: 360}).x, sp(F640, {x: 600, y: 360}).y),
  rest(d6ScrollUp + 16, PARK.x, PARK.y, 20),
  hide(at('D7', 0)),
  // D8: reload; the "+" button
  appear(at('D8', 0) + 2, PARK.x, PARK.y),
  reloadAt(d8Reload, 16),
  rest(d8Reload + 10, PARK.x, PARK.y),
  hide(at('D8', 1) + 4),
  appear(mid('D8', 1, 0.2), 1500, 600),
  ...click(d8Plus, plusBtn(ED_FULL, 680), 26),
  rest(d8Plus + 12, 1700, 960),
  hide(at('D8', 2)),
  // D10: fold components; lib → New File
  appear(at('D10', 0) + 2, 600, 400),
  ...click(foldComp, chevron(foldComp - 1, 'components'), 16),
  ...menusFor(mStore),
  rest(mStore.enter + 8, 1500, 880),
  hide(mStore.enter + 40),
  // D15: the provider tab
  appear(at('D15', 0) + 2, 700, 500),
  ...tabClick(d15Prov, PROVIDER),
  rest(d15Prov + 14, 1500, 880),
  hide(at('D15', 1)),
  // D17: reload; a new tab (⌘T, the address typed); Save on the third card; the first tab
  appear(at('D17', 0) + 2, PARK.x, PARK.y),
  reloadAt(d17Reload, 16),
  rest(d17Reload + 10, PARK.x, PARK.y),
  ...click(d17Save, sp(VIEW_640, SAVE_PT.third), 26),
  rest(d17Save + 10, PARK.x, PARK.y, 16),
  ...click(d17Back, browserTabCenter(BR_SPLIT.x, BR_SPLIT.y, 0), 26),
  rest(d17Back + 12, PARK.x, PARK.y),
  hide(at('D18', 0) + 4),
  // D18: reload
  appear(at('D18', 0) + 6, PARK.x, PARK.y),
  reloadAt(d18Reload, 16),
  rest(d18Reload + 10, PARK.x, PARK.y),
  hide(at('D18', 1) + 10),
  // D19: the saved-count tab
  appear(at('D19', 0) + 2, 700, 500),
  ...tabClick(d19Count, COUNT),
  rest(d19Count + 14, 1500, 880),
  hide(at('D19', 1)),
  // D20: terminal 1's tab
  appear(mid('D20', 0, 0.2), 1500, 600),
  ...click(d20Tab1, TAB1_PT, 22),
  rest(d20Tab1 + 12, 1500, 960),
  hide(at('D20', 1)),
  // D21: the site-header tab; reload in production
  appear(at('D21', 0) + 2, 700, 500),
  ...tabClick(d21Header, HEADER),
  rest(d21Header + 14, 1500, 880),
  hide(at('D21', 1)),
  appear(at('D21', 2) + 2, PARK.x, PARK.y),
  reloadAt(d21Reload, 16),
  rest(d21Reload + 10, PARK.x, 940), // below the header: the voice is about to read it
  hide(at('D22', 0) + 10),
  // D22: terminal 2's tab; the bin
  appear(mid('D22', 2, 0.3), 1500, 600),
  ...click(d22Tab2, TAB2_PT, 20),
  ...click(d22Bin, {x: BIN.x + 6, y: BIN.y + 6}, 22),
  rest(d22Bin + 12, 1700, 960),
  hide(at('Z1', 0)),
  // Z1 (the server is stopped): the event page's tab; its SeatsBoundary lines; its EventTime line; the header count
  appear(at('Z1', 0) + 2, 700, 500),
  ...tabClick(z1Slug, SLUG),
  rest(mid('Z1', 0, 0.3), 520, 590, 40),
  rest(mid('Z1', 1, 0.3), 700, 345, 40),
  rest(mid('Z1', 2, 0.3), sp(VIEW_640, {x: 590, y: 44}).x, sp(VIEW_640, {x: 590, y: 44}).y, 40),
  hide(at('R1', 0)), // the review card
];
/** While the voice explains with nothing else to show, the pointer drifts gently (FORMAT §2: no long still stretch). */
const drift = (from: number, to: number, x0 = 1450, y0 = 620, x1 = 1680, y1 = 820, glideIn = false) => {
  const legs = Math.max(2, Math.ceil((to - from) / 210));
  const step = (to - from - 4) / legs;
  POINTER.push(glideIn ? rest(from - 20, x1, y1, 22) : appear(from, x1, y1));
  for (let i = 0; i < legs; i++) {
    const s = Math.round(from + 4 + i * step);
    POINTER.push(i % 2 === 0 ? rest(s, x0, y0, Math.min(150, Math.round(step) - 6)) : rest(s, x1, y1, Math.min(150, Math.round(step) - 6)));
  }
  POINTER.push(hide(to));
};
// the browser's right margin (not over text) in split; the editor's empty right side otherwise
const RM = [1880, 520, 1885, 760] as const;
drift(at('B1B', 0) + 4, beatEnd('B1B', 1) - 10, ...RM, true);
drift(b11Sb + 30, beatEnd('B10', 2) - 10, ...RM, true); // fix round v3-r1: after the tab click
drift(mid('C5', 1, 0.3), beatEnd('C5', 2) - 10, ...RM);
const ED_R = [1300, 560, 1600, 820] as const; // the full editor's empty right side (no code there)
drift(at('C2', 2) + 4, beatEnd('C2', 2) - 10, ...ED_R);
drift(at('D2', 2) + 4, beatEnd('D2', 2) - 10, ...ED_R);
drift(at('D3', 1) + 4, beatEnd('D3', 1) - 10, ...ED_R);
drift(at('D7', 0) + 24, beatEnd('D7', 0) - 10, ...ED_R);
drift(at('D19', 2) + 4, beatEnd('D19', 2) - 10, ...ED_R);
drift(at('C6', 2) + 4, beatEnd('C6', 2) - 10, 1550, 220, 1800, 300);
drift(at('C10', 0) + 4, beatEnd('C10', 0) - 10, 1880, 200, 1885, 420);
drift(at('C11', 0) + 4, beatEnd('C11', 0) - 10, 1880, 200, 1885, 420);
drift(at('C13', 0) + 14, beatEnd('C13', 1) - 10, 1880, 200, 1885, 420);
drift(at('C15', 0) + 24, beatEnd('C15', 0) - 10, ...RM);
drift(at('C15', 2) + 4, beatEnd('C15', 2) - 10, ...RM);
drift(at('D1', 2) + 24, beatEnd('D1', 2) - 10, ...RM);
drift(at('D4', 1) + 24, beatEnd('D4', 2) - 10, 1880, 120, 1885, 260);
drift(at('D9', 0) + 4, beatEnd('D9', 2) - 10, 1550, 220, 1800, 300);
drift(at('D13', 1) + 4, beatEnd('D13', 1) - 10, 1300, 560, 1600, 820);
drift(at('D18', 1) + 14, beatEnd('D18', 1) - 10, ...RM);
drift(at('D20', 2) + 4, beatEnd('D20', 2) - 10, 1550, 220, 1800, 300);
drift(at('D22', 0) + 14, beatEnd('D22', 1) - 10, ...RM);
drift(at('Z2', 0) + 34, beatEnd('Z2', 1) - 10, ...RM);
POINTER.sort((a, b) => a.at - b.at);
SPEC.pointer = POINTER;
SPEC2.pointer = POINTER;

export const V03NC_SPEC = SPEC;
export const v03ncScreenKey = (f: number) => screenKey(specAt(f), f);

// =====================================================================================================================
export const V03NC: React.FC = () => {
  const f = useCurrentFrame();
  return <LessonFrame spec={specAt(f)} scroll={SCROLL} f={f} />;
};

/** Frames for the v3 still check (rework 2026-12-24): the title card, every pause label, every diagram's first frame and
 * build, the new proof (B2's opened badge), every zoomed dialog and every new or moved focus box. */
export const V03NC_QA: [string, number][] = [
  ['01-T0-head', at('T0', 0) + 30],
  ['02-T0-points', at('A1', 0) - 16],
  ['03-A1-split', at('A1', 0) + 30],
  ...PAUSES.map((p, i): [string, number] => [`p${String(i + 1).padStart(2, '0')}-${p.id}-pause`, at(p.id, p.beat) + 40]),
  ['10-B2-badge-msg', mid('B2', 1, 0.4)],
  ['11-B2-badge-file', mid('B2', 1, 0.7)],
  ['12-B2-box', mid('B2', 2, 0.5)],
  ['13-B3-first', at('B3', 0) + 16],
  ['14-B3-climb', mid('B3', 1, 0.8)],
  ['15-B3-replaced', mid('B3', 2, 0.8)],
  ['16-B3-small', mid('B3', 3, 0.7)],
  ['17-B7B-overlay', mid('B7B', 0, 0.7)],
  ['18-B9B-retry', mid('B9B', 0, 0.5)],
  ['19-B9B-note', mid('B9B', 0, 0.85)],
  ['20-C8-dialog', mid('C8', 0, 0.85)],
  ['21-C8-diff', mid('C8', 1, 0.5)],
  ['22-C8-stack', mid('C8', 2, 0.7)],
  ['23-C9-first', at('C9', 0) + 16],
  ['24-C9-redraw', mid('C9', 2, 0.8)],
  ['25-C10B-suppress', mid('C10B', 0, 0.7)],
  ['26-C14B-dialog', mid('C14B', 0, 0.85)],
  ['27-C14B-code', mid('C14B', 1, 0.6)],
  ['28-D4-dialog', mid('D4', 0, 0.9)],
  ['29-D6B-dialog', mid('D6B', 0, 0.9)],
  ['30-D6B-diff', mid('D6B', 1, 0.6)],
  ['31-D6B-causes', mid('D6B', 2, 0.6)],
  ['32-D14D-first', at('D14D', 0) + 16],
  ['33-D14D-loop', mid('D14D', 3, 0.7)],
  ['34-D17B-synced', mid('D17B', 0, 0.6)],
  ['35-D20-error', mid('D20', 1, 0.7)],
  ['36-R1-first', at('R1', 0) + 16],
  ['37-R1-answers', mid('R1', 6, 0.9)],
  ['38-Z2-end', mid('Z2', 1, 0.6)],
];

/** For audits (no render): every edit with the tab and mode shown while it happens. */
export const V03NC_EDITS = () =>
  Object.values(DOCS).flatMap((d) =>
    d.list.map((s) => ({doc: d.name, from: s.selectFrom ?? s.typeFrom, to: s.typeTo, ins: s.ins.slice(0, 30), activeFrom: TABS_M.activeAt(s.selectFrom ?? s.typeFrom), activeTo: TABS_M.activeAt(s.typeTo), modeFrom: layoutAt(MODES, s.selectFrom ?? s.typeFrom).mode, modeTo: layoutAt(MODES, s.typeTo).mode, scene: sceneOf(s.typeFrom)})),
  );
export const V03NC_SAVES = () => Object.values(DOCS).flatMap((d) => d.saves.map((f) => ({doc: d.name, f, active: TABS_M.activeAt(f), mode: layoutAt(MODES, f).mode, scene: sceneOf(f)})));
