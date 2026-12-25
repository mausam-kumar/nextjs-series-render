/**
 * V02NA · episode 2, part 1 (Pages, dynamic routes and layouts), code-along, 93 scenes, 4 chapters.
 * REWORK for voice C (2026-12-24, lessons/REWORK-V3-BRIEF.md, lessons/V02NA/REWORK-PLAN.md): title card T0, 10 pause points,
 * diagrams B18D / C5D / D6D, the review card R1–R2. The voice-A file is backed up in lessons/V02NA/backup-voiceA/.
 * Script: lessons/V02NA/script.json (source: script_src.py). Format: lessons/FORMAT-CODEALONG.md. Reference: ../V01N/V01N.tsx.
 * Engine: ../V02N/engine.tsx (V01N's machinery, made reusable for the three parts of episode 2).
 *
 * Timing: ./timing.json (the shape build_lesson_audio.py writes). Until the voice exists it is the ESTIMATE from
 * lessons/V02NA/timing.provisional.json; the builder overwrites it and every action follows, because each one is placed
 * on a beat (at / mid / beatEnd). Audio: add <Audio src={staticFile('lessons/V02NA/voice.wav')} /> once the voice exists.
 *
 * Facts: code = the end of V01N + the real V02NA step files (files.gen.ts from lessons/V02NA/make_files.py; every doc's
 * edits are checked to end on its step file); terminal text = real 16.5.2 build output (lessons/V02NA/captures/*.txt);
 * every browser image = a real 16.5.2 screenshot of the matching step (lessons/V02NA/captures/facts*.json).
 * Squiggle / hover texts: lessons/V02NA/NOTES.md §1 (tsc on the step copies) and captures/facts-builds.json.
 * Episode-1 continuity: A1 starts as V01N ends (package.json tab, dev server running, React Meetup "Saved"), with the
 * 2027 weekday labels the V02NA steps use (captures a1-*.png, lesson NOTES §6).
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mode, PointerMove, Rect, Span, Squiggle, TermStep, makeClock} from '../../codealong';
import type {Timing} from '../../codealong';
import {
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
  codePoint,
  emptyY,
  fastTyping,
  hide,
  inSplit,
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
  urlEnd,
} from '../V02N/engine';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {NestedLayoutDiagram, ReviewCard, RouteMatchDiagram, SuspenseDiagram, TermExcerpt} from './Diagrams';
// C16 b2: the real error line of a build whose generateStaticParams returned an empty list (lessons/V02NA/captures/c16-build-empty-gsp.txt)
const C16_ERR = ['Error: When using Cache Components, all', '`generateStaticParams` functions must return', 'at least one result.'];
import {TitleCard} from '../../codealong';

// Rework 2026-12-24 (as V01N): the voice-C script has new scene ids. Until its real voice exists, the voice-A timing.json
// (old scene list; backed up in lessons/V02NA/backup-voiceA/) does not fit, so the estimate from script_src.py is used.
// As soon as build_lesson_audio.py writes a timing.json with the same scene ids, it wins.
type TimingT = Timing & {provisional?: boolean};
const real = realJson as unknown as TimingT;
const prov = provJson as unknown as TimingT;
const sameIds = (a: TimingT, b: TimingT) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: TimingT = !real.provisional && sameIds(real, prov) ? real : prov;
export const V02NA_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V02NA_TIMING = timing;
export const V02NA_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);
const M = (sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number, sc2?: string, b2?: number) => menuAct(mid, sc, b, o, h, c, n0, n1, e, chars, sc2, b2);
/** A menu act with no name to type (Delete, Copy, Paste). */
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
// Paths
// =====================================================================================================================
const PKG = 'package.json';
const HOME = 'app/page.tsx';
const EVP = 'app/events/page.tsx';
const LAY = 'app/layout.tsx';
const CSS = 'app/globals.css';
const DATA = 'lib/events.ts';
const CARD = 'components/event-card.tsx';
const SAVEB = 'components/save-button.tsx';
const ABOUT = 'app/about/page.tsx';
const PAST = 'app/events/past/page.tsx';
const HELP = 'app/contact/helpers.ts';
const CLAY = 'app/contact/layout.tsx';
const HDR = 'components/site-header.tsx';
const CFG = 'next.config.ts';
const SLUG = 'app/events/[slug]/page.tsx';
const LOAD = 'app/events/[slug]/loading.tsx';
const NF = 'app/events/[slug]/not-found.tsx';
const SCHED = 'app/events/[slug]/schedule/page.tsx';
const SPK = 'app/events/[slug]/speakers/page.tsx';
const NOTES = 'components/notes-box.tsx';
const SLAY = 'app/events/[slug]/layout.tsx';
const TABS = 'components/event-tabs.tsx';

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (each change has a spoken reason in the script)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'title'], // T0: the title card (owner rule 2026-12-23)
  [at('A1', 0), 'split'], // A1: exactly as episode 1 ended
  [at('A3', 0) + 40, 'editor'], // "I'll switch to the full editor, to see the file tree"
  [at('A5', 0), 'split'], // "Back to the split view"
  [mid('A6', 0, 0.78), 'editor'], // "I'll switch to the full editor"
  [at('A7', 0), 'split'], // "In the split view…"
  [at('A11', 0) + 30, 'editor'], // "I'll switch to the full editor"
  [at('A16', 0), 'split'], // "In the split view…"
  [mid('B2', 0, 0.62), 'editor'], // "so I'll switch to the full editor"
  [at('B6', 0), 'split'], // "Back in the split view"
  [mid('B6', 1, 0.6), 'editor'], // "so I'll switch to the full editor"
  [at('B11', 0), 'split'], // "In the split view…"
  [at('B18', 0), 'editor'], // fix round v3-r1 (review S4): "The events folder now has a fixed folder, past, and the slug folder" (the tree shows both)
  [at('B18D', 0), 'diagram'], // "Let's picture it" (which folder answers an address)
  [at('C1', 0), 'editor+term'], // "Back to the code": chapter 3 starts in the terminal panel
  [mid('C3', 0, 0.3), 'editor'], // "I'll hide the terminal, and open next.config.ts"
  [at('C4', 0), 'editor+term'], // "Back in the terminal"
  [mid('C5', 2, 0.72), 'editor'], // "I'll hide the terminal panel"
  [at('C5D', 0), 'diagram'], // "Let's picture it" (shell, fallback, streamed in)
  [at('C6', 0), 'editor'], // "Back to the code"
  [mid('C8', 2, 0.3), 'split'], // "what will we see when we open React Meetup?" (the browser beside the code)
  [at('C10', 0), 'editor+term'], // "Back to the second terminal"
  [at('C11', 0), 'split'], // "In the browser, open…"
  [at('C12', 0) + 30, 'editor'], // "I'll switch to the full editor"
  [at('C13', 0), 'split'], // "In the browser…"
  [at('C15', 0), 'editor+term'], // "Build again"
  [mid('C16', 1, 0.8), 'editor'], // "I'll hide the terminal panel"
  [at('C17B', 0), 'split'], // "Click Events, then React Meetup" (not earlier: the browser still shows our not-found page, which would give the answer away)
  [mid('D3', 0, 0.3), 'editor'], // "I'll switch to the full editor"
  [at('D6', 0), 'split'], // "In the split view…"
  [at('D6D', 0), 'diagram'], // "Let's picture it" (layouts inside layouts)
  [at('D7', 0), 'editor'], // "Back to the code. I'll switch to the full editor"
  [at('D16', 0), 'split'], // "In the split view…"
  [at('D17', 0) + 20, 'editor'], // new files for the tabs (the tree is needed)
  [at('D21', 0), 'split'], // "In the split view…"
  [at('D24', 0), 'editor+term'], // "In the second terminal…"
  [mid('D24', 2, 0.85), 'split'], // "I'll hide the terminal panel"
  [at('R1', 0), 'diagram'], // the review card (full screen, like a diagram)
  [at('Z1', 0), 'split'], // the recap, beside the browser
];

// =====================================================================================================================
// Documents (staged edits, in time order per file)
// =====================================================================================================================
const pkg = makeDoc(PKG, F.PACKAGE_JSON);
const home = makeDoc(HOME, F.HOME);
const evp = makeDoc(EVP, F.EVENTS_PAGE);
const css = makeDoc(CSS, F.GLOBALS_CSS);
const sb = makeDoc(SAVEB, F.SAVE_BUTTON);
const lay = makeDoc(LAY, F.LAYOUT_S11);
const data = makeDoc(DATA, F.DATA_S11);
const card = makeDoc(CARD, F.CARD_S11);
const cfg = makeDoc(CFG, F.NEXT_CONFIG);
const about = makeDoc(ABOUT, '');
const past = makeDoc(PAST, '');
const helpers = makeDoc(HELP, '');
const clay = makeDoc(CLAY, '');
const hdr = makeDoc(HDR, '');
const slug = makeDoc(SLUG, '');
const load = makeDoc(LOAD, '');
const nf = makeDoc(NF, '');
const sched = makeDoc(SCHED, '');
const spk = makeDoc(SPK, F.SCHEDULE_S14); // pasted copy of the schedule page (D5)
const notes = makeDoc(NOTES, '');
const slay = makeDoc(SLAY, '');
const tabsDoc = makeDoc(TABS, '');

const CODE_FOCUS: Span<[number, number]>[] = [];
const WORD_FOCUS: Span<Squiggle>[] = [];
const SQUIGGLES: LessonSpec['squiggles'] = [];
const HOVERS: LessonSpec['hovers'] = [];
const CARETS: LessonSpec['carets'] = [];
const TAB_FOCUS: Span<boolean>[] = [];
const CRUMB_FOCUS: Span<boolean>[] = [];
const focusLines = (from: number, to: number, a: number, b = a) => CODE_FOCUS.push({from, to, v: [a, b]});
const focusWord = (from: number, to: number, v: Squiggle) => WORD_FOCUS.push({from, to, v});

// ---------- Chapter 1: about, past, contact test, site header
// A3: New Folder "about" in app, New File "page.tsx" in about; A4: the page is typed
const mAbout = M('A3', 1, 0.3, 0.48, 0.6, 0.66, 0.9, 0.95, 5);
const mAboutPage = M('A3', 2, 0.04, 0.12, 0.18, 0.22, 0.42, 0.46, 8);
const aboutOpen = mAboutPage.enter + 2;
CARETS.push({doc: ABOUT, from: aboutOpen, to: mid('A4', 0, 0.08), pos: {line: 0, col: 0}});
about.add(0, 'export default function AboutPage() {', mid('A4', 0, 0.08), beatEnd('A4', 0) - 4);
about.add(about.text().length, '\n  return (\n    <main className="p-8">', mid('A4', 1, 0.08), beatEnd('A4', 1) - 4);
about.add(about.text().length, '\n      <h1 className="text-3xl font-bold">About Event Desk</h1>', mid('A4', 2, 0.25), beatEnd('A4', 2) - 4);
about.add(about.text().length, '\n      <p className="mt-4">Event Desk lists tech events near you.</p>\n    </main>\n  );\n}\n', mid('A4', 3, 0.02), mid('A4', 3, 0.9));
const aboutSave = mid('A4', 3, 0.95);
about.save(aboutSave);
about.check(F.ABOUT_S12, 's12 about');

// A6: New Folder "past" in events, New File "page.tsx" in past, typed
const mPast = M('A6', 1, 0.03, 0.1, 0.15, 0.19, 0.3, 0.34, 4);
const mPastPage = M('A6', 1, 0.48, 0.56, 0.62, 0.66, 0.86, 0.9, 8);
const pastOpen = mPastPage.enter + 2;
CARETS.push({doc: PAST, from: pastOpen, to: mid('A6', 2, 0.03), pos: {line: 0, col: 0}});
past.add(0, 'export default function PastEventsPage() {\n  return (\n    <main className="p-8">', mid('A6', 2, 0.03), beatEnd('A6', 2) - 40);
past.add(past.text().length, '\n      <h1 className="text-3xl font-bold">Past events</h1>', beatEnd('A6', 2) - 36, mid('A6', 3, 0.3));
past.add(past.text().length, '\n      <p className="mt-4">Nothing here yet.</p>\n    </main>\n  );\n}\n', mid('A6', 3, 0.32), beatEnd('A6', 3) - 30);
const pastSave = beatEnd('A6', 3) - 12;
past.save(pastSave);
past.check(F.PAST_S12, 's12 past');

// A8: contact/helpers.ts; A9: contact/layout.tsx (a test, deleted in A11)
const mContact = M('A8', 1, 0.03, 0.1, 0.15, 0.19, 0.36, 0.4, 7);
const mHelpers = M('A8', 1, 0.5, 0.58, 0.64, 0.68, 0.9, 0.94, 10);
const helpersOpen = mHelpers.enter + 2;
CARETS.push({doc: HELP, from: helpersOpen, to: mid('A8', 2, 0.03), pos: {line: 0, col: 0}});
helpers.add(0, 'export const greeting = "hello";\n', mid('A8', 2, 0.03), mid('A8', 2, 0.45));
const helpersSave = mid('A8', 2, 0.52);
helpers.save(helpersSave);
const mCLay = M('A9', 0, 0.06, 0.14, 0.2, 0.24, 0.44, 0.48, 10);
const clayOpen = mCLay.enter + 2;
CARETS.push({doc: CLAY, from: clayOpen, to: mid('A9', 1, 0.05), pos: {line: 0, col: 0}});
clay.add(0, 'export default function ContactLayout({ children }: LayoutProps', mid('A9', 1, 0.05), beatEnd('A9', 1) + 30);
clay.add(clay.text().length, '<"/contact">) {', mid('A9', 2, 0.3), mid('A9', 2, 0.62));
focusLines(mid('A9', 2, 0.7), at('A9', 3), 1);
clay.add(clay.text().length, '\n  return children;\n}\n', mid('A9', 3, 0.05), beatEnd('A9', 3) - 30);
const claySave = beatEnd('A9', 3) - 10;
clay.save(claySave);
clay.check('export default function ContactLayout({ children }: LayoutProps<"/contact">) {\n  return children;\n}\n', 'A9 (contact test)');

// A11: the root layout read; A12: what belongs in it
const a11Lay = mid('A11', 1, 0.45);
focusLines(at('A11', 2), mid('A11', 2, 0.5), ln(lay, '<html'));
focusLines(mid('A11', 2, 0.5), at('A11', 3), ln(lay, '<body'));
focusLines(at('A11', 3), at('A12', 0), ln(lay, 'export const metadata'), ln(lay, 'export const metadata') + 3);
focusLines(mid('A12', 1, 0.05), mid('A12', 1, 0.3), ln(lay, 'const geistSans'), ln(lay, 'const geistMono') + 3);
focusLines(mid('A12', 1, 0.3), mid('A12', 1, 0.5), ln(lay, 'import "./globals.css"'));
focusLines(mid('A12', 1, 0.5), mid('A12', 1, 0.75), ln(lay, 'title: "Event Desk"'));
focusLines(mid('A12', 1, 0.75), at('A12', 2), ln(lay, '<header'), ln(lay, '</header>'));
focusLines(at('A12', 2), at('A13', 0), ln(lay, '<header'), ln(lay, '</header>'));

// A13: components/site-header.tsx
const mHdr = M('A13', 0, 0.42, 0.52, 0.6, 0.64, 0.9, 0.95, 15);
const hdrOpen = mHdr.enter + 2;
hdr.add(0, 'import Link from "next/link";\n\n', mid('A13', 1, 0.06), beatEnd('A13', 1) - 4);
hdr.add(hdr.text().length, 'export function SiteHeader() {\n  return (', mid('A13', 2, 0.06), mid('A13', 2, 0.7));
// A14: cut the header out of the layout, paste it under return, add About
const HEADER_BLOCK = '        <header className="flex gap-4 border-b p-4">\n          <Link href="/">Home</Link>\n          <Link href="/events">Events</Link>\n        </header>\n';
const a14Lay = mid('A14', 0, 0.3);
lay.del(HEADER_BLOCK, mid('A14', 0, 0.5), mid('A14', 0, 0.85), mid('A14', 1, 0.45));
const a14Hdr = mid('A14', 2, 0.08);
hdr.paste(hdr.text().length, '\n    <header className="flex gap-4 border-b p-4">\n      <Link href="/">Home</Link>\n      <Link href="/events">Events</Link>\n    </header>', mid('A14', 2, 0.3));
hdr.add(hdr.text().length, '\n  );\n}\n', mid('A14', 2, 0.6), beatEnd('A14', 2) - 4);
hdr.add('<Link href="/events">Events</Link>', '\n      <Link href="/about">About</Link>', mid('A14', 3, 0.05), mid('A14', 3, 0.72));
const hdrSave = mid('A14', 3, 0.85);
hdr.save(hdrSave);
hdr.check(F.HEADER_S12, 's12 site-header');
// A15: the layout uses SiteHeader
const a15Lay = mid('A15', 0, 0.06);
lay.del('import Link from "next/link";\n', mid('A15', 0, 0.62), mid('A15', 0, 0.8), mid('A15', 0, 0.88));
lay.add('import { Geist, Geist_Mono } from "next/font/google";\n', 'import { SiteHeader } from "@/components/site-header";\n', mid('A15', 1, 0.12), beatEnd('A15', 1) - 4);
lay.add('<body className="min-h-full flex flex-col">', '\n        <SiteHeader />', mid('A15', 2, 0.4), mid('A15', 2, 0.75));
const laySave12 = mid('A15', 2, 0.85);
lay.save(laySave12);
lay.check(F.LAYOUT_S12, 's12 layout');
CARETS.push({doc: LAY, from: mid('A15', 2, 0.25), to: mid('A15', 2, 0.4), pos: {line: lc(lay, '<body').line - 1, col: '      <body className="min-h-full flex flex-col">'.length}});

// ---------- Chapter 2: the data, the dynamic route
// B2: description in the type -> squiggles on the three events
const b2Data = mid('B2', 0, 0.85);
data.add('  seatsLeft: number;', '\n  description: string;', mid('B2', 1, 0.05), beatEnd('B2', 1) - 2);
const objLines = (d: Doc, slugName: string) => {
  const a = ln(d, `slug: "${slugName}"`) - 1;
  const t = d.text().split('\n');
  let b = a;
  while (!t[b - 1].startsWith('  },')) b++;
  return [a, b] as [number, number];
};
// B3: the descriptions (first typed, two pasted), the fourth event typed, its description pasted
const d1 = mid('B3', 0, 0.85);
const pasteB3a = mid('B3', 1, 0.35);
const pasteB3b = mid('B3', 1, 0.62);
HOVERS.push({
  doc: DATA,
  from: mid('B2', 2, 0.35),
  to: at('B3', 0),
  v: {line: ln(data, 'slug: "react-meetup"') - 1, col: 2, text: "Property 'description' is missing in type '{ slug: string; title: string; city: string; date: string; seatsLeft: number; }' but required in type 'EventItem'.", code: 'ts(2741)'},
});
data.add('    seatsLeft: 42,', '\n    description: "Talks and snacks for people who build with React.",', mid('B3', 0, 0.1), d1);
data.paste('    seatsLeft: 18,', '\n    description: "A hands-on day: build and ship a small app.",', pasteB3a);
data.paste('    seatsLeft: 30,', '\n    description: "Short talks on types that make code safer.",', pasteB3b);
data.add('    description: "Short talks on types that make code safer.",\n  },', '\n  {\n    slug: "accessibility-workshop",\n    title: "Accessibility Workshop",\n    city: "Hyderabad",\n    date: "Sun 21 Mar",\n    seatsLeft: 45,', mid('B3', 2, 0.04), beatEnd('B3', 2) + 10);
const pasteB3c = mid('B3', 3, 0.22);
data.paste('    seatsLeft: 45,', '\n    description: "Learn to build pages that everyone can use.",', pasteB3c);
data.add('    description: "Learn to build pages that everyone can use.",', '\n  },', mid('B3', 3, 0.3), mid('B3', 3, 0.45));
focusLines(mid('B3', 3, 0.5), mid('B3', 3, 0.85), ln(data, 'slug: "accessibility-workshop"'));
const dataSave13a = mid('B3', 3, 0.8);
data.save(dataSave13a);
// B4/B5: getEvent
data.add(data.text().length, '\n', at('B4', 0) + 30, 0, {instant: true});
data.add(data.text().length, 'export function getEvent(slug: string) {', mid('B4', 1, 0.15), beatEnd('B4', 1) - 4);
data.add(data.text().length, '\n  return events.find(', mid('B4', 2, 0.05), mid('B4', 2, 0.5));
data.add(data.text().length, '(event) => event.slug === slug', mid('B5', 0, 0.12), beatEnd('B5', 0) + 20);
focusWord(mid('B5', 1, 0.1), at('B5', 2), word(data, '===', 0));
data.add(data.text().length, ');\n}\n', mid('B5', 3, 0.1), mid('B5', 3, 0.5));
const dataSave13 = mid('B5', 3, 0.7);
data.save(dataSave13);
data.check(F.DATA_S13, 's13 data');

// B7: [slug] folder + page.tsx; B8–B10: the first version of the page ("You asked for …")
const mSlugDir = M('B7', 0, 0.3, 0.42, 0.5, 0.55, 0.8, 0.86, 6);
const mSlugPage = M('B7', 2, 0.5, 0.6, 0.66, 0.7, 0.9, 0.95, 8);
const slugOpen = mSlugPage.enter + 2;
CARETS.push({doc: SLUG, from: slugOpen, to: mid('B8', 0, 0.06), pos: {line: 0, col: 0}});
slug.add(0, 'export default async function EventPage(', mid('B8', 0, 0.06), beatEnd('B8', 0) + 20);
focusWord(mid('B8', 1, 0.15), at('B8', 2), word(slug, 'async'));
slug.add(slug.text().length, '{', mid('B8', 2, 0.14), mid('B8', 2, 0.24));
slug.add(slug.text().length, '\n  params,', mid('B8', 2, 0.3), mid('B8', 2, 0.5));
slug.add(slug.text().length, '\n}: PageProps', mid('B8', 2, 0.56), beatEnd('B8', 2) - 4);
slug.add(slug.text().length, '<"/events/[slug]">) {', mid('B8', 3, 0.25), beatEnd('B8', 3) - 4);
focusLines(at('B9', 0), at('B9', 1), 3);
HOVERS.push({doc: SLUG, from: mid('B9', 2, 0.25), to: at('B10', 0), v: {line: 2, col: 2, text: '(parameter) params: Promise<{ slug: string; }>'}});
slug.add(slug.text().length, '\n  const { slug } = await params;', mid('B10', 0, 0.3), beatEnd('B10', 0) - 4);
focusWord(at('B10', 1), mid('B10', 1, 0.5), word(slug, 'await params', 0, 'await'));
focusWord(mid('B10', 1, 0.5), at('B10', 2), word(slug, 'async'));
slug.add(slug.text().length, '\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">You asked for {slug}</h1>\n    </main>\n  );\n}\n', mid('B10', 3, 0.05), mid('B10', 3, 0.88));
const slugSave1 = mid('B10', 3, 0.94);
slug.save(slugSave1);
// B13: the real version: getEvent; B14: notFound; B15: the details
slug.add(0, 'import { getEvent } from "@/lib/events";\n\n', mid('B13', 0, 0.55), beatEnd('B13', 0) - 4);
slug.add('  const { slug } = await params;', '\n  const event = getEvent(slug);', mid('B13', 1, 0.3), beatEnd('B13', 1) - 4);
slug.replace('You asked for {slug}', '{event.title}', mid('B14', 0, 0.04), mid('B14', 0, 0.12), mid('B14', 0, 0.3));
const evTitle = word(slug, '{event.title}', 0, 'event');
const b14If = slug.add('  const event = getEvent(slug);', '\n  if (!event) notFound();\n', mid('B14', 2, 0.55), beatEnd('B14', 2) - 4);
const b14Imp = slug.add(0, 'import { notFound } from "next/navigation";\n', mid('B14', 3, 0.3), mid('B14', 3, 0.72));
HOVERS.push({doc: SLUG, from: mid('B14', 0, 0.55), to: at('B14', 1) + 40, v: {line: evTitle.line, col: evTitle.from, text: "'event' is possibly 'undefined'.", code: 'ts(18048)'}});
focusLines(at('B15', 0), at('B15', 1), ln(slug, 'if (!event)'));
slug.add('{event.title}</h1>', '\n      <p className="mt-2">{event.city}, {event.date}</p>\n      <p className="mt-4">{event.description}</p>\n      <p className="mt-4 font-semibold">{event.seatsLeft} seats left</p>', mid('B15', 1, 0.04), beatEnd('B15', 1) + 10);
const slugSave2 = mid('B15', 2, 0.06);
slug.save(slugSave2);
// B16/B17: the card title becomes a Link
const b16Card = mid('B16', 0, 0.3);
card.add(0, 'import Link from "next/link";\n', mid('B16', 0, 0.55), beatEnd('B16', 0) - 4);
const b16Open = card.add('<h2 className="font-semibold">', '\n        <Link href={``}>', mid('B16', 1, 0.3), beatEnd('B16', 1) - 4);
card.add(card.find('{``}') + 2, '/events/${event.slug}', mid('B16', 2, 0.25), beatEnd('B16', 2) - 6);
void b16Open;
focusWord(at('B16', 3), at('B17', 0), word(card, 'href={`/events/${event.slug}`}'));
card.add('{event.title}', '</Link>\n      ', mid('B17', 0, 0.05), mid('B17', 0, 0.3));
const cardSave13 = mid('B17', 0, 0.36);
focusWord(mid('B17', 2, 0.35), at('B18', 0), word(card, '/events/${event.slug}')); // "a link always holds a real address"
card.save(cardSave13);
card.check(F.CARD_S13, 's13 card');

// ---------- Chapter 3: build, loading, not-found, generateStaticParams, the missing await
// C3: next.config.ts
const c3Cfg = mid('C3', 0, 0.55);
focusLines(mid('C3', 0, 0.62), at('C3', 3), ln(cfg, 'cacheComponents: true,'));
// C6/C6b: loading.tsx
const mLoad = M('C6', 0, 0.5, 0.58, 0.64, 0.68, 0.9, 0.95, 11);
const loadOpen = mLoad.enter + 2;
CARETS.push({doc: LOAD, from: loadOpen, to: mid('C6', 1, 0.05), pos: {line: 0, col: 0}});
load.add(0, 'export default function Loading() {\n  return (\n    <main className="animate-pulse p-8">', mid('C6', 1, 0.05), beatEnd('C6', 1) + 20);
load.add(load.text().length, '\n      <div className="h-9 w-64 rounded bg-gray-200" />', mid('C6', 2, 0.35), beatEnd('C6', 2) - 4);
load.add(load.text().length, '\n      <div className="mt-4 h-5 w-40 rounded bg-gray-200" />', mid('C6b', 0, 0.02), beatEnd('C6b', 0) + 40);
load.add(load.text().length, '\n    </main>\n  );\n}\n', mid('C6b', 1, 0.6), mid('C6b', 1, 0.86));
const loadSave = mid('C6b', 1, 0.92);
load.save(loadSave);
load.check(F.LOADING_S13, 's13 loading');
focusLines(mid('C7', 0, 0.1), at('C7', 1), 1, 8);
// C8: the 3-second test line; C9: deleted
const c8Slug = mid('C8', 0, 0.06);
const WAIT = '\n  await new Promise((resolve) => setTimeout(resolve, 3000));';
slug.add('  const { slug } = await params;', WAIT, mid('C8', 0, 0.3), beatEnd('C8', 0) - 4);
focusLines(at('C8', 1), at('C8', 2), ln(slug, 'await new Promise'));
focusLines(mid('C9', 0, 0.1), at('C9', 1), ln(slug, 'await new Promise')); // the event still took three seconds
const slugSaveWait = mid('C8', 2, 0.1);
slug.save(slugSaveWait);
slug.del(WAIT, mid('C9', 2, 0.6), mid('C9', 2, 0.72), mid('C9', 2, 0.8));
const slugSaveNoWait = mid('C9', 2, 0.9);
slug.save(slugSaveNoWait);
// C12: not-found.tsx
const mNf = M('C12', 0, 0.3, 0.4, 0.46, 0.5, 0.74, 0.8, 13);
const nfOpen = mNf.enter + 2;
CARETS.push({doc: NF, from: nfOpen, to: mid('C12', 1, 0.03), pos: {line: 0, col: 0}});
const nfA = nf.add(0, 'import Link from "next/link";\n\nexport default function EventNotFound() {\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Event not found</h1>', mid('C12', 1, 0.03), beatEnd('C12', 1) - 4);
nf.add(nf.text().length, '\n      <Link className="mt-4 inline-block underline" href="/events">\n        Back to all events\n      </Link>\n    </main>\n  );\n}\n', Math.max(mid('C12', 2, 0.0), nfA.typeTo + 2), mid('C12', 2, 0.95)); // voice C: ≤26 cps
const nfSave = mid('C12', 2, 0.975);
nf.save(nfSave);
nf.check(F.NOT_FOUND_S13, 's13 not-found');
// C14: generateStaticParams; import events
const c14Slug = mid('C14', 0, 0.3);
slug.add('export default async function EventPage({', 'export function generateStaticParams() {\n', mid('C14', 1, 0.2), beatEnd('C14', 1) - 4, {before: true});
slug.add('export function generateStaticParams() {\n', '  return events.map((event) => ({ slug: event.slug }));\n}\n\n', mid('C14', 2, 0.05), beatEnd('C14', 2) - 4);
focusWord(at('C14', 3), mid('C14', 3, 0.45), word(slug, '({ slug: event.slug })'));
slug.add('import { ', 'events, ', mid('C14', 3, 0.55), mid('C14', 3, 0.75), {nth: 1});
const slugSave13 = mid('C14', 3, 0.86);
slug.save(slugSave13);
slug.check(F.SLUG_PAGE_S13, 's13 slug page');
focusLines(mid('C16', 1, 0.85), at('C16', 2) + 40, ln(slug, 'export function generateStaticParams'), ln(slug, 'export function generateStaticParams') + 2);
// C17: forget await, then put it back
const awaitPos = slug.find('await params');
slug.del([awaitPos, 6], mid('C17', 0, 0.62), mid('C17', 0, 0.74), mid('C17', 0, 0.8));
const slugSaveNoAwait = mid('C17', 0, 0.92);
slug.save(slugSaveNoAwait);
const sqSlug = word(slug, 'const { slug } = params;', 0, 'slug');
slug.add(awaitPos, 'await ', mid('C17B', 1, 0.08), mid('C17B', 1, 0.22));
const slugSaveAwait = mid('C17B', 1, 0.28);
slug.save(slugSaveAwait);
slug.check(F.SLUG_PAGE_S13, 's13 slug page (after C17)');
HOVERS.push({doc: SLUG, from: mid('C17', 1, 0.3), to: at('C17', 2), v: {line: sqSlug.line, col: sqSlug.from, text: "Property 'slug' does not exist on type 'Promise<{ slug: string; }>'.", code: 'ts(2339)'}});

// ---------- Chapter 4: schedule + speakers, notes box, event layout, tabs
const d1Data = mid('D1', 1, 0.3);
data.add('  description: string;', '\n  schedule: string[];', mid('D1', 1, 0.62), beatEnd('D1', 1) - 4);
data.add('  schedule: string[];', '\n  speakers: string[];', mid('D1', 2, 0.04), beatEnd('D1', 2) - 4);
const pasteD2 = mid('D2', 1, 0.75);
data.add('    description: "Talks and snacks for people who build with React.",', '\n    schedule: ["6:00 PM - Doors open", "6:30 PM - Server components"],', mid('D2', 0, 0.12), beatEnd('D2', 0) + 30);
data.add('    schedule: ["6:00 PM - Doors open", "6:30 PM - Server components"],', '\n    speakers: ["Asha Rao", "Vikram Shah"],', mid('D2', 1, 0.15), mid('D2', 1, 0.6));
data.paste('    description: "A hands-on day: build and ship a small app.",', '\n    schedule: ["11:00 AM - Routing", "1:00 PM - Caching"],\n    speakers: ["Meera Iyer"],', pasteD2);
data.paste('    description: "Short talks on types that make code safer.",', '\n    schedule: ["7:00 PM - Types that scale"],\n    speakers: ["Kabir Singh", "Nisha Patel"],', pasteD2 + 6);
data.paste('    description: "Learn to build pages that everyone can use.",', '\n    schedule: ["10:00 AM - Accessible forms"],\n    speakers: ["Lena Gomez"],', pasteD2 + 12);
const dataSave14 = mid('D2', 2, 0.45);
data.save(dataSave14);
data.check(F.DATA_S14, 's14 data');
// D3/D4: schedule/page.tsx
const mSchedDir = M('D3', 0, 0.42, 0.5, 0.56, 0.6, 0.72, 0.76, 8);
const mSchedPage = M('D3', 0, 0.8, 0.85, 0.88, 0.9, 0.97, 0.99, 8);
const schedOpen = mSchedPage.enter + 2;
CARETS.push({doc: SCHED, from: schedOpen, to: mid('D3', 2, 0.04), pos: {line: 0, col: 0}});
sched.add(0, 'export default async function SchedulePage({\n  params,\n}: PageProps<"/events/[slug]/schedule">) {', mid('D3', 2, 0.04), beatEnd('D3', 2) - 4);
sched.add(sched.text().length, '\n  const { slug } = await params;\n  const event = getEvent(slug);\n  if (!event) notFound();\n', mid('D4', 0, 0.06), mid('D4', 0, 0.62));
sched.add(0, 'import { notFound } from "next/navigation";\nimport { getEvent } from "@/lib/events";\n\n', mid('D4', 0, 0.64), beatEnd('D4', 0) + 10);
sched.add(sched.text().length, '\n  return (\n    <ul className="space-y-2">', mid('D4', 1, 0.08), beatEnd('D4', 1) - 2);
sched.add(sched.text().length, '\n      {event.schedule.map((item) => (\n        <li key={item}>{item}</li>\n      ))}', mid('D4', 2, 0.04), beatEnd('D4', 2) + 10);
sched.add(sched.text().length, '\n    </ul>\n  );\n}\n', mid('D4', 3, 0.1), mid('D4', 3, 0.7));
const schedSave = mid('D4', 3, 0.9);
sched.save(schedSave);
sched.check(F.SCHEDULE_S14, 's14 schedule');
// D5: copy the schedule page, paste it into speakers, three edits
const mCopy = M0('D5', 0, 0.45, 0.62, 0.72);
const mSpkDir = M('D5', 1, 0.04, 0.12, 0.18, 0.22, 0.42, 0.46, 8);
const mPaste = M0('D5', 1, 0.58, 0.7, 0.78);
const spkOpen = mPaste.click + 4;
spk.replace('SchedulePage', 'SpeakersPage', mid('D5', 2, 0.38), mid('D5', 2, 0.42), mid('D5', 2, 0.55));
spk.replace('/schedule">', '/speakers">', mid('D5', 2, 0.6), mid('D5', 2, 0.64), mid('D5', 2, 0.76));
spk.replace('event.schedule', 'event.speakers', mid('D5', 2, 0.8), mid('D5', 2, 0.84), mid('D5', 2, 0.98));
const spkSave = mid('D5', 3, 0.3);
spk.save(spkSave);
spk.check(F.SPEAKERS_S14, 's14 speakers');
// D8–D10b: components/notes-box.tsx
const mNotes = M('D8', 0, 0.12, 0.22, 0.3, 0.34, 0.58, 0.62, 13);
const notesOpen = mNotes.enter + 2;
CARETS.push({doc: NOTES, from: notesOpen, to: mid('D8', 0, 0.68), pos: {line: 0, col: 0}});
notes.add(0, '"use client";', mid('D8', 0, 0.68), beatEnd('D8', 0) - 2);
notes.add(notes.text().length, '\n\nimport { useState } from "react";\n\nexport function NotesBox() {', mid('D8', 1, 0.04), beatEnd('D8', 1) - 2);
notes.add(notes.text().length, '\n  const [notes, setNotes] = useState("");', mid('D8', 2, 0.2), beatEnd('D8', 2) - 6);
notes.add(notes.text().length, '\n\n  return (\n    <aside className="rounded-xl border p-4">', mid('D9', 0, 0.06), beatEnd('D9', 0) - 2);
notes.add(notes.text().length, '\n      <label className="font-semibold">\n        Your notes', mid('D9', 1, 0.04), beatEnd('D9', 1) + 10);
notes.add(notes.text().length, '\n        <textarea', mid('D9', 2, 0.2), mid('D9', 2, 0.45));
notes.add(notes.text().length, '\n          className="mt-2 block w-full rounded border p-2 font-normal"\n          rows={5}', mid('D10', 0, 0.04), beatEnd('D10', 0) - 2);
notes.add(notes.text().length, '\n          value={notes}\n          onChange={(e) => setNotes(e.target.value)}\n        />\n      </label>', mid('D10', 1, 0.02), beatEnd('D10', 1) + 30);
focusWord(mid('D10b', 0, 0.06), at('D10b', 1), word(notes, 'e.target.value'));
notes.add(notes.text().length, '\n      <p className="mt-1 text-sm">{notes.length} characters</p>\n    </aside>\n  );\n}\n', mid('D10b', 1, 0.05), mid('D10b', 1, 0.88));
const notesSave = mid('D10b', 1, 0.94);
notes.save(notesSave);
notes.check(F.NOTES_S14, 's14 notes-box');
// D11–D14: [slug]/layout.tsx
const mSlay = M('D11', 0, 0.06, 0.14, 0.2, 0.24, 0.4, 0.44, 10);
const slayOpen = mSlay.enter + 2;
CARETS.push({doc: SLAY, from: slayOpen, to: mid('D11', 0, 0.5), pos: {line: 0, col: 0}});
slay.add(0, 'export default function EventLayout({', mid('D11', 0, 0.5), beatEnd('D11', 0) - 2);
slay.add(slay.text().length, '\n  children,\n  params,\n}: LayoutProps<"/events/[slug]">) {', mid('D11', 1, 0.04), beatEnd('D11', 1) - 2);
focusWord(at('D11', 2), mid('D11', 2, 0.5), word(slay, 'children'));
focusWord(mid('D11', 2, 0.5), at('D12', 0), word(slay, 'params'));
slay.add(slay.text().length, '\n  return (\n    <main className="grid gap-8 p-8 md:grid-cols-3">', mid('D12', 0, 0.04), beatEnd('D12', 0) + 20);
slay.add(slay.text().length, '\n      <div className="md:col-span-2">\n        {children}\n      </div>', mid('D12', 1, 0.04), beatEnd('D12', 1) - 2);
slay.add(slay.text().length, '\n      <NotesBox />\n    </main>\n  );\n}\n', mid('D12', 2, 0.04), mid('D12', 2, 0.5));
slay.add(0, 'import { NotesBox } from "@/components/notes-box";\n\n', mid('D12', 2, 0.52), beatEnd('D12', 2) + 10);
slay.add(slay.text().length, '\nasync function EventHeader({\n  params,', mid('D13', 0, 0.2), beatEnd('D13', 0) - 2);
slay.add(slay.text().length, '\n}: ', mid('D13', 1, 0.02), mid('D13', 1, 0.12));
slay.add(slay.text().length, '{\n  params: Promise<{ slug: string }>', mid('D13', 1, 0.16), mid('D13', 1, 0.66));
slay.add(slay.text().length, ';', mid('D13', 1, 0.68), mid('D13', 1, 0.72));
slay.add(slay.text().length, '\n}) {', mid('D13', 1, 0.76), beatEnd('D13', 1) - 2);
slay.add(slay.text().length, '\n  const { slug } = await params;\n  const event = getEvent(slug);', mid('D13b', 0, 0.02), mid('D13b', 0, 0.3));
slay.add(0, 'import { getEvent } from "@/lib/events";\n', mid('D13b', 0, 0.32), mid('D13b', 0, 0.5));
slay.add('  const event = getEvent(slug);', '\n  if (!event) return null;\n', mid('D13b', 0, 0.52), beatEnd('D13b', 0) + 10);
slay.add(slay.text().length, '\n  return (\n    <div className="mb-6">\n      <h1 className="text-3xl font-bold">{event.title}</h1>\n    </div>\n  );\n}\n', mid('D13b', 1, 0.05), beatEnd('D13b', 1) - 4);
slay.add('        {children}', '        <EventHeader params={params} />\n', mid('D14', 0, 0.35), beatEnd('D14', 0) - 2, {before: true});
focusLines(at('D14', 1), at('D14', 2), ln(slay, '<EventHeader params'));
slay.add('        <EventHeader params={params} />', '        <Suspense fallback={<div className="h-24" />}>\n', mid('D14', 3, 0.28), mid('D14', 3, 0.62), {before: true});
slay.add('<EventHeader params={params} />', '  ', mid('D14', 3, 0.64), 0, {before: true, instant: true});
slay.add('          <EventHeader params={params} />', '\n        </Suspense>', mid('D14', 3, 0.66), mid('D14', 3, 0.78));
slay.add(0, 'import { Suspense } from "react";\n', mid('D14', 3, 0.8), beatEnd('D14', 3) + 6);
const slaySave1 = beatEnd('D14', 3) + 10;
slay.save(slaySave1);
// D15: page, loading and not-found: main -> section
const d15Slug = mid('D15', 0, 0.2);
slug.del('      <h1 className="text-3xl font-bold">{event.title}</h1>\n', mid('D15', 0, 0.5), mid('D15', 0, 0.7), mid('D15', 0, 0.8));
slug.replace('<main className="p-8">', '<section>', mid('D15', 1, 0.6), mid('D15', 1, 0.66), mid('D15', 1, 0.78));
slug.replace('</main>', '</section>', mid('D15', 1, 0.8), mid('D15', 1, 0.84), mid('D15', 1, 0.94));
const slugSaveSection = mid('D15', 2, 0.04);
slug.save(slugSaveSection);
const d15Load = mid('D15', 2, 0.08);
load.replace('<main className="animate-pulse p-8">', '<section className="animate-pulse">', mid('D15', 2, 0.12), mid('D15', 2, 0.16), mid('D15', 2, 0.32));
load.replace('</main>', '</section>', mid('D15', 2, 0.34), mid('D15', 2, 0.37), mid('D15', 2, 0.44));
const loadSave14 = mid('D15', 2, 0.48);
load.save(loadSave14);
load.check(F.LOADING_S14, 's14 loading');
const d15Nf = mid('D15', 2, 0.54);
nf.replace('<main className="p-8">', '<section>', mid('D15', 2, 0.6), mid('D15', 2, 0.64), mid('D15', 2, 0.74));
nf.replace('</main>', '</section>', mid('D15', 2, 0.76), mid('D15', 2, 0.79), mid('D15', 2, 0.88));
const nfSave14 = mid('D15', 2, 0.93);
nf.save(nfSave14);
nf.check(F.NOT_FOUND_S14, 's14 not-found');
// fix round v3-r1 (review S1, the 18 s D17 still): the event layout is opened while the voice says a layout isn't drawn
// again when its page changes; {children} (the page slot) is lit, then the header the tabs will go into.
const d17Slay = mid('D17', 0, 0.15);
CODE_FOCUS.push({from: mid('D17', 0, 0.5), to: at('D17', 1), v: [ln(slay, '{children}'), ln(slay, '{children}')]});
CODE_FOCUS.push({from: at('D17', 1), to: mid('D17', 1, 0.6), v: [ln(slay, '<EventHeader params={params} />'), ln(slay, '<EventHeader params={params} />')]});
// D17–D20b: components/event-tabs.tsx
const mTabs = M('D17', 2, 0.1, 0.2, 0.26, 0.3, 0.58, 0.62, 14);
const tabsOpen = mTabs.enter + 2;
CARETS.push({doc: TABS, from: tabsOpen, to: mid('D17', 2, 0.66), pos: {line: 0, col: 0}});
tabsDoc.add(0, '"use client";', mid('D17', 2, 0.66), beatEnd('D17', 2) - 2);
tabsDoc.add(tabsDoc.text().length, '\n\nimport Link from "next/link";\nimport { useSelectedLayoutSegment } from "next/navigation";', mid('D18', 0, 0.02), beatEnd('D18', 0) + 50);
tabsDoc.add(tabsDoc.text().length, '\n\nconst tabs = [', mid('D18', 1, 0.2), mid('D18', 1, 0.45));
tabsDoc.add(tabsDoc.text().length, '\n  { label: "Overview", path: "", segment: null },\n  { label: "Schedule", path: "/schedule", segment: "schedule" },\n  { label: "Speakers", path: "/speakers", segment: "speakers" },\n];', mid('D18', 2, 0.02), beatEnd('D18', 2) - 4);
tabsDoc.add(tabsDoc.text().length, '\n\nexport function EventTabs({ slug }: { slug: string }) {', mid('D19', 0, 0.15), beatEnd('D19', 0) - 2);
tabsDoc.add(tabsDoc.text().length, '\n  const segment = useSelectedLayoutSegment();', mid('D19', 1, 0.04), mid('D19', 1, 0.45));
focusWord(mid('D19', 1, 0.5), at('D19', 2), word(tabsDoc, 'useSelectedLayoutSegment()', 0));
tabsDoc.add(tabsDoc.text().length, '\n\n  return (\n    <nav className="mt-4 flex gap-4 border-b">\n      {tabs.map((tab) => (\n        <Link', mid('D19', 2, 0.04), beatEnd('D19', 2) + 20);
tabsDoc.add(tabsDoc.text().length, '\n          key={tab.label}\n          href={`/events/${slug}${tab.path}`}', mid('D20', 0, 0.12), beatEnd('D20', 0) + 4);
tabsDoc.add(tabsDoc.text().length, '\n          aria-current={tab.segment === segment ? "page" : undefined}', mid('D20', 1, 0.15), mid('D20', 1, 0.8));
tabsDoc.add(tabsDoc.text().length, '\n          className="pb-2 aria-[current=page]:font-bold"\n        >\n          {tab.label}\n        </Link>\n      ))}\n    </nav>\n  );\n}\n', mid('D20b', 0, 0.05), mid('D20b', 0, 0.9));
const tabsSave = mid('D20b', 0, 0.95);
tabsDoc.save(tabsSave);
tabsDoc.check(F.TABS_S14, 's14 event-tabs');
// D21: EventTabs in the layout
const d21Slay = mid('D21', 0, 0.12);
slay.add('{event.title}</h1>', '\n      <EventTabs slug={event.slug} />', mid('D21', 0, 0.2), mid('D21', 0, 0.55));
slay.add('import { getEvent } from "@/lib/events";\n', 'import { EventTabs } from "@/components/event-tabs";\n', mid('D21', 0, 0.58), mid('D21', 0, 0.86));
const slaySave2 = mid('D21', 0, 0.92);
slay.save(slaySave2);
// D23: generateStaticParams moves from the page to the layout
const d23Slug = mid('D23', 0, 0.3);
const GSP = 'export function generateStaticParams() {\n  return events.map((event) => ({ slug: event.slug }));\n}\n\n';
focusLines(mid('D23', 0, 0.4), at('D23', 1), ln(slug, 'export function generateStaticParams'), ln(slug, 'export function generateStaticParams') + 2);
slug.del(GSP, mid('D23', 1, 0.05), mid('D23', 1, 0.3), mid('D23', 1, 0.45));
slug.del('events, ', mid('D23', 1, 0.62), mid('D23', 1, 0.72), mid('D23', 1, 0.78));
const d23Slay = mid('D23', 2, 0.08);
slay.paste('export default function EventLayout({', GSP, mid('D23', 2, 0.3), {before: true});
slay.add(slay.find('import { getEvent }') + 'import { '.length, 'events, ', mid('D23', 2, 0.42), mid('D23', 2, 0.6));
const slaySave3 = mid('D23', 2, 0.7);
slay.save(slaySave3);
const d23SlugBack = mid('D23', 2, 0.78);
const slugSave14 = mid('D23', 2, 0.88);
slug.save(slugSave14);
slug.check(F.SLUG_PAGE_S14, 's14 slug page');
slay.check(F.SLUG_LAYOUT_S14, 's14 event layout');

/**
 * Red squiggles, worked out from the text on screen (so they follow the lines as code is typed above them):
 * B2–B3 every event without a description, D1–D2 every event without schedule/speakers (TS2741, facts-builds.json);
 * B13–B14 `event` possibly undefined and `notFound` not imported; C17 `slug` on a promise (NOTES §1).
 */
const blocks = (text: string) => {
  const ls = text.split('\n');
  const out: {a: number; b: number; body: string}[] = [];
  for (let i = 0; i < ls.length; i++)
    if (ls[i] === '  {') {
      let j = i;
      while (j < ls.length && ls[j] !== '  },') j++;
      if (j < ls.length) out.push({a: i + 1, b: j + 1, body: ls.slice(i, j + 1).join('\n')});
    }
  return out;
};
const lineSquiggles = (text: string, a: number, b: number): Squiggle[] => {
  const ls = text.split('\n');
  const out: Squiggle[] = [];
  for (let l = a; l <= b; l++) out.push({line: l, from: ls[l - 1].search(/\S/), to: ls[l - 1].length});
  return out;
};
const wordIn = (text: string, needle: string, part: string): Squiggle | null => {
  const i = text.indexOf(needle);
  if (i < 0) return null;
  const head = text.slice(0, i).split('\n');
  const col = head[head.length - 1].length + needle.indexOf(part);
  return {line: head.length, from: col, to: col + part.length};
};
const squiggleFn = (d: string, f: number, text: string): Squiggle[] => {
  const out: Squiggle[] = [];
  if (d === DATA && f >= mid('B2', 2, 0.05) && f < at('B4', 0) && text.includes('  description: string;'))
    for (const k of blocks(text)) if (!k.body.includes('description:') && !k.body.includes('accessibility')) out.push(...lineSquiggles(text, k.a, k.b));
  if (d === DATA && f >= beatEnd('D1', 2) - 2 && f < dataSave14)
    for (const k of blocks(text)) if (!k.body.includes('speakers: [')) out.push(...lineSquiggles(text, k.a, k.b));
  if (d === SLUG && f >= mid('B14', 0, 0.34) && f < b14Imp.typeTo) {
    const e = wordIn(text, '{event.title}', 'event');
    if (e) out.push(e);
    if (f >= b14If.typeTo) {
      const n = wordIn(text, 'if (!event) notFound();', 'notFound');
      if (n) out.push(n);
    }
  }
  if (d === SLUG && f >= slugSaveNoAwait - 10 && f < at('C18', 0)) {
    const q = wordIn(text, 'const { slug } = params;', 'slug');
    if (q) out.push(q);
  }
  return out;
};

// =====================================================================================================================
// File tree
// =====================================================================================================================
const FOLDER_MENU = ['New File…', 'New Folder…', '-', 'Cut', 'Copy', 'Paste', '-', 'Rename…', 'Delete'];
const FILE_MENU = ['Open to the Side', '-', 'Cut', 'Copy', 'Paste', '-', 'Copy Path', '-', 'Rename…', 'Delete'];
const mDel = M0('A11', 0, 0.5, 0.6, 0.66);
const dlgHi = mid('A11', 0, 0.8);
const contactGone = mid('A11', 0, 0.86);
const SL = 'app/events/[slug]';
const NODES: FsNode[] = [
  ...['.next', 'app', 'app/events', 'components', 'lib', 'node_modules', 'public'].map((p) => ({path: p, dir: true})),
  ...['app/events/page.tsx', 'app/favicon.ico', 'app/globals.css', 'app/layout.tsx', 'app/page.tsx', 'components/event-card.tsx', 'components/save-button.tsx', 'lib/events.ts'].map((p) => ({path: p})),
  ...['.gitignore', 'AGENTS.md', 'eslint.config.mjs', 'next-env.d.ts', 'next.config.ts', 'package-lock.json', 'package.json', 'README.md', 'tsconfig.json'].map((p) => ({path: p})),
  {path: 'app/about', dir: true, naming: mAbout},
  {path: ABOUT, naming: mAboutPage},
  {path: 'app/events/past', dir: true, naming: mPast},
  {path: PAST, naming: mPastPage},
  {path: 'app/contact', dir: true, naming: mContact, gone: contactGone},
  {path: HELP, naming: mHelpers, gone: contactGone},
  {path: CLAY, naming: mCLay, gone: contactGone},
  {path: HDR, naming: mHdr},
  {path: SL, dir: true, naming: mSlugDir},
  {path: SLUG, naming: mSlugPage},
  {path: LOAD, naming: mLoad},
  {path: NF, naming: mNf},
  {path: `${SL}/schedule`, dir: true, naming: mSchedDir},
  {path: SCHED, naming: mSchedPage},
  {path: `${SL}/speakers`, dir: true, naming: mSpkDir},
  {path: SPK, from: mPaste.click + 2},
  {path: NOTES, naming: mNotes},
  {path: SLAY, naming: mSlay},
  {path: TABS, naming: mTabs},
];
// folds (each is a pointer click on the folder): keep the rows we click in view
const foldAbout = mid('A8', 0, 0.3);
const foldPast = mid('A8', 0, 0.6);
const foldApp = mid('C3', 0, 0.45);
const unfoldApp = mid('C6', 0, 0.05);
const foldSched = mid('D7', 0, 0.45);
const foldSpk = mid('D7', 0, 0.7);
const TREE = makeTree(NODES, ['app', 'app/events', 'components', 'lib'], {
  'app/about': [[foldAbout, false]],
  'app/events/past': [[foldPast, false]],
  app: [[foldApp, false], [unfoldApp, true]],
  [`${SL}/schedule`]: [[foldSched, false]],
  [`${SL}/speakers`]: [[foldSpk, false]],
});
const MENUS: TreeMenuSpec[] = [
  {m: mAbout, path: 'app', item: 1, items: NEW_MENU},
  {m: mAboutPage, path: 'app/about', item: 0, items: NEW_MENU},
  {m: mPast, path: 'app/events', item: 1, items: NEW_MENU},
  {m: mPastPage, path: 'app/events/past', item: 0, items: NEW_MENU},
  {m: mContact, path: 'app', item: 1, items: NEW_MENU},
  {m: mHelpers, path: 'app/contact', item: 0, items: NEW_MENU},
  {m: mCLay, path: 'app/contact', item: 0, items: NEW_MENU},
  {m: mDel, path: 'app/contact', item: 8, items: FOLDER_MENU},
  {m: mHdr, path: 'components', item: 0, items: NEW_MENU},
  {m: mSlugDir, path: 'app/events', item: 1, items: NEW_MENU},
  {m: mSlugPage, path: SL, item: 0, items: NEW_MENU},
  {m: mLoad, path: SL, item: 0, items: NEW_MENU},
  {m: mNf, path: SL, item: 0, items: NEW_MENU},
  {m: mSchedDir, path: SL, item: 1, items: NEW_MENU},
  {m: mSchedPage, path: `${SL}/schedule`, item: 0, items: NEW_MENU},
  {m: mCopy, path: SCHED, item: 3, items: FILE_MENU},
  {m: mSpkDir, path: SL, item: 1, items: NEW_MENU},
  {m: mPaste, path: `${SL}/speakers`, item: 5, items: FOLDER_MENU},
  {m: mNotes, path: 'components', item: 0, items: NEW_MENU},
  {m: mSlay, path: SL, item: 0, items: NEW_MENU},
  {m: mTabs, path: 'components', item: 0, items: NEW_MENU},
];
const TREE_FOCUS: Span<string>[] = [
  {from: mAbout.enter + 2, to: mAboutPage.open, v: 'app/about'},
  {from: mSlugDir.enter + 2, to: mSlugPage.open, v: SL},
  {from: at('C7', 1), to: at('C7', 2), v: SL},
  {from: at('D7', 1), to: mid('D7', 1, 0.5), v: SL},
  {from: mid('D7', 1, 0.5), to: at('D7', 2), v: LAY},
  {from: at('D7', 2), to: at('D8', 0), v: 'components'},
  {from: at('D14', 2), to: mid('D14', 2, 0.5), v: LOAD},
  {from: mid('D14', 2, 0.5), to: at('D14', 3), v: SLAY},
  // fix round v3-r1 (review S4): B18 names the two folders, then asks which answers /events/past; the folder stays lit
  // through the pause point (no change inside the pause window)
  {from: mid('B18', 0, 0.45), to: mid('B18', 0, 0.75), v: 'app/events/past'},
  {from: mid('B18', 0, 0.75), to: at('B18', 1), v: SL},
  {from: at('B18', 1), to: at('B18D', 0), v: 'app/events'},
  // fix round v3-r1 (review S1): D17 "a layout isn't drawn again when its page changes" (the event layout is opened)
  {from: d17Slay, to: mid('D17', 0, 0.5), v: SLAY},
];

// =====================================================================================================================
// Tabs and the active document
// =====================================================================================================================
const a7Past = mid('A7', 0, 0.2);
const a16Hdr = mid('A16', 2, 0.15);
const c5Slug = mid('C5', 1, 0.25);
const OPENED: [string, number][] = [
  [PKG, -1], [HOME, -1], [EVP, -1], [LAY, -1], [DATA, -1], [CARD, -1], [CSS, -1], [SAVEB, -1],
  [ABOUT, aboutOpen], [PAST, pastOpen], [HELP, helpersOpen], [CLAY, clayOpen], [HDR, hdrOpen], [SLUG, slugOpen], [CFG, c3Cfg],
  [LOAD, loadOpen], [NF, nfOpen], [SCHED, schedOpen], [SPK, spkOpen], [NOTES, notesOpen], [SLAY, slayOpen], [TABS, tabsOpen],
];
const CLOSED: [string, number][] = [[HELP, contactGone], [CLAY, contactGone]];
const ACTIVE: [number, string | null][] = [
  [0, PKG], [aboutOpen, ABOUT], [pastOpen, PAST], [helpersOpen, HELP], [clayOpen, CLAY], [a7Past, PAST], [contactGone, PAST], [a11Lay, LAY],
  [hdrOpen, HDR], [a14Lay, LAY], [a14Hdr, HDR], [a15Lay, LAY], [a16Hdr, HDR], [b2Data, DATA], [slugOpen, SLUG], [b16Card, CARD], [c3Cfg, CFG],
  [c5Slug, SLUG], [loadOpen, LOAD], [c8Slug, SLUG], [nfOpen, NF], [c14Slug, SLUG], [d1Data, DATA], [schedOpen, SCHED], [spkOpen, SPK],
  [notesOpen, NOTES], [slayOpen, SLAY], [d15Slug, SLUG], [d15Load, LOAD], [d15Nf, NF], [d17Slay, SLAY], [tabsOpen, TABS], [d21Slay, SLAY], [d23Slug, SLUG],
  [d23Slay, SLAY], [d23SlugBack, SLUG],
];
const DOCS: Record<string, Doc> = {
  [PKG]: pkg, [HOME]: home, [EVP]: evp, [LAY]: lay, [CSS]: css, [DATA]: data, [CARD]: card, [SAVEB]: sb, [CFG]: cfg, [ABOUT]: about, [PAST]: past,
  [HELP]: helpers, [CLAY]: clay, [HDR]: hdr, [SLUG]: slug, [LOAD]: load, [NF]: nf, [SCHED]: sched, [SPK]: spk, [NOTES]: notes, [SLAY]: slay, [TABS]: tabsDoc,
};
export const V02NA_FAST_TYPING = fastTyping(DOCS);
const TABS_M = makeTabs(DOCS, OPENED, CLOSED, ACTIVE, MODES);

// =====================================================================================================================
// The editor's terminal panel: 1 = the dev server (running since episode 1), 2 = a second terminal for builds (C1 on)
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
const plusClick = mid('C1', 1, 0.62);
const build1 = typeSpanOf(mid('C1', 2, 0.45), 13, mid('C1', 2, 0.85));
const build1Enter = mid('C2', 0, 0.06);
const up10 = mid('C10', 0, 0.55);
const enter10 = mid('C10', 0, 0.8);
const up15 = mid('C15', 0, 0.45);
const enter15 = mid('C15', 0, 0.75);
const up24 = mid('D24', 0, 0.45);
const enter24 = mid('D24', 0, 0.8);
function typeSpanOf(from: number, chars: number, latest: number) {
  return {from, to: Math.min(from + Math.ceil((chars / 14) * 30), Math.max(from + chars, latest))};
}
const PANEL_DEV: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: -3, typeFrom: -3, typeTo: -2, enter: -2},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 dev', '> next dev', '', ...lines(F.T_DEV)], from: -1},
];
const PANEL_BUILD: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: plusClick + 4, typeFrom: build1.from, typeTo: build1.to, enter: build1Enter},
  {kind: 'out', lines: ['', ...lines(F.T_C2)], from: build1Enter + 6, to: build1Enter + 30},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: build1Enter + 34, typeFrom: up10, typeTo: up10, enter: enter10},
  {kind: 'out', lines: ['', ...lines(F.T_C10)], from: enter10 + 6, to: enter10 + 40},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: enter10 + 46, typeFrom: up15, typeTo: up15, enter: enter15},
  {kind: 'out', lines: ['', ...lines(F.T_C15)], from: enter15 + 6, to: enter15 + 40},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: enter15 + 46, typeFrom: up24, typeTo: up24, enter: enter24},
  {kind: 'out', lines: ['', ...lines(F.T_D24)], from: enter24 + 6, to: enter24 + 40},
  {kind: 'cmd', prompt: P1, text: '', show: enter24 + 46, typeFrom: 1e9, typeTo: 1e9, enter: 1e9},
];
const PANEL_FOCUS: Span<string>[] = [
  {from: build1Enter + 44, to: at('C2', 2), v: 'Error: Route "/events/[slug]"'},
  {from: at('C2', 2), to: at('C2', 3), v: 'accessed outside of `<Suspense>`'},
  {from: at('C4', 0) + 16, to: at('C4', 1), v: '  - ['},
  {from: at('C4', 1), to: mid('C4', 1, 0.33), v: '[stream]'},
  {from: mid('C4', 1, 0.33), to: mid('C4', 1, 0.66), v: '[cache]'},
  {from: mid('C4', 1, 0.66), to: at('C4', 2), v: '[block]'},
  {from: at('C4', 2), to: mid('C5', 1, 0.25), v: '[stream]'},
  {from: at('C10', 1), to: at('C10', 2), v: '○ /'},
  {from: at('C10', 2), to: mid('C10', 2, 0.5), v: '◐ /events/[slug]'},
  {from: mid('C10', 2, 0.5), to: at('C10', 3), v: '◐  (Partial Prerender)'},
  {from: at('C15', 1), to: mid('C15', 1, 0.5), v: '○ /events/react-meetup'},
  {from: mid('C15', 1, 0.5), to: at('C15', 2), v: '○ /events/nextjs-workshop'},
  {from: at('C15', 2), to: mid('C15', 2, 0.5), v: '[+2 more paths]'},
  {from: mid('C15', 2, 0.5), to: at('C15', 3), v: '◐ /events/[slug]'},
  {from: at('C16', 0), to: at('C16', 1), v: '[+2 more paths]'},
  {from: at('D24', 1), to: at('D24', 2), v: '○ /events/react-meetup/'},
  {from: at('D24', 2), to: mid('D24', 2, 0.85), v: '◐ /events'},
];
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  [build1Enter + 32, 12], // the "Error: Route" line at the top (rows below it: 26, the panel shows 14)
  [at('C10', 0), 0],
  [at('C15', 0) + 50, 3], // "Route (app)" at the top
  [at('D24', 0) + 50, 7], // the three slug groups (lines 23–36 of the output)
  [mid('D24', 2, 0.9), 0],
];
const PANEL_ACTIVE: [number, number][] = [[0, 0], [plusClick + 2, 1]];

// =====================================================================================================================
// Browser: real captures (640 px wide, dpr 2), the address bar, one focus box
// =====================================================================================================================
const V = (n: string) => `lessons/V02NA/${n}.png`;
const U = 'localhost:3000';
const HP = {home: {x: 37, y: 28}, events: {x: 99, y: 28}, about: {x: 160, y: 28}};
const CARD_PT = {meetup: {x: 101, y: 170}, workshop: {x: 412, y: 170}};
const TAB_PT = {overview: {x: 67, y: 157}, schedule: {x: 152, y: 157}, speakers: {x: 236, y: 157}};
const sp = (view: Rect, p: {x: number; y: number}) => inSplit(view, p.x, p.y);

// address bar steps
const URLS: UrlStep[] = [{at: 0, text: U + '/events'}];
const URL_TYPING: Span<boolean>[] = [];
let curUrl = U + '/events';
const setUrl = (f: number, text: string) => {
  URLS.push({at: f, text});
  curUrl = text;
};
/** Delete back to `keep`, then type `add`; Enter at `enter`. */
const editUrl = (delFrom: number, keep: string, typeFrom: number, add: string, enter: number) => {
  if (keep !== curUrl) URLS.push({at: delFrom, to: delFrom + Math.max(6, Math.round((curUrl.length - keep.length) * 1.2)), text: keep, from: curUrl});
  const t = typeSpanOf(typeFrom, add.length, enter - 4);
  URLS.push({at: t.from, to: t.to, text: keep + add, from: keep});
  URL_TYPING.push({from: delFrom - 6, to: enter, v: true});
  curUrl = keep + add;
  return enter;
};
const a1Home = mid('A1', 1, 0.3);
const a1Events = mid('A1', 1, 0.75);
setUrl(a1Home + 4, U);
setUrl(a1Events + 4, U + '/events');
const a5Enter = editUrl(mid('A5', 0, 0.45), U, mid('A5', 0, 0.62), '/about', mid('A5', 0, 0.92));
const a7Enter = editUrl(mid('A7', 0, 0.45), U, mid('A7', 0, 0.55), '/events/past', mid('A7', 0, 0.9));
const a10Enter1 = editUrl(at('A10', 0) + 4, U, at('A10', 0) + 16, '/contact', mid('A10', 1, 0.1));
const a10Enter2 = editUrl(mid('A10', 1, 0.45), U + '/contact', mid('A10', 1, 0.5), '/helpers', mid('A10', 1, 0.72));
const a16About = mid('A16', 0, 0.75);
setUrl(a16About + 4, U + '/about');
const b6Events = mid('B6', 0, 0.3);
setUrl(b6Events + 4, U + '/events');
const b11Enter1 = editUrl(mid('B11', 0, 0.12), U + '/events', mid('B11', 0, 0.16), '/react-meetup', mid('B11', 0, 0.62));
const b11Enter2 = editUrl(mid('B11', 1, 0.3), U + '/events/', mid('B11', 1, 0.42), 'hello', mid('B11B', 0, 0.12));
// B12: ?city=Pune typed (not entered), then deleted
URLS.push({at: mid('B12', 2, 0.55), to: mid('B12', 2, 0.75), text: curUrl + '?city=Pune', from: curUrl});
URLS.push({at: mid('B12', 2, 0.88), to: mid('B12', 2, 0.98), text: curUrl, from: curUrl + '?city=Pune'});
URL_TYPING.push({from: mid('B12', 2, 0.5), to: mid('B12', 2, 0.99), v: true});
const b15Enter = editUrl(mid('B15', 2, 0.35), U + '/events/', mid('B15', 2, 0.45), 'react-meetup', mid('B15', 2, 0.75));
const b17Events = mid('B17', 0, 0.62);
setUrl(b17Events + 4, U + '/events');
const b17Ws = mid('B17', 1, 0.35);
setUrl(b17Ws + 4, U + '/events/nextjs-workshop');
const b18Enter = editUrl(mid('B18B', 0, 0.04), U + '/events/', mid('B18B', 0, 0.1), 'past', mid('B18B', 0, 0.28));
const c8Events = mid('C8B', 0, 0.35);
setUrl(c8Events + 4, U + '/events');
const c8Meetup = mid('C8B', 0, 0.85);
setUrl(c8Meetup + 4, U + '/events/react-meetup');
const c11Enter = editUrl(mid('C11', 0, 0.45), U + '/events/', mid('C11', 0, 0.55), 'does-not-exist', mid('C11B', 0, 0.1));
// C13: view-source is named by the tab title and the label; the address bar keeps the page URL (the full view-source URL wraps in the 758 px bar)
const c17Events = mid('C17B', 0, 0.1);
setUrl(c17Events + 4, U + '/events');
const c17Meetup = mid('C17B', 0, 0.24);
setUrl(c17Meetup + 4, U + '/events/react-meetup');
const c17Events2 = mid('C17B', 1, 0.45);
setUrl(c17Events2 + 4, U + '/events');
const c17Meetup2 = mid('C17B', 1, 0.62);
setUrl(c17Meetup2 + 4, U + '/events/react-meetup');
const d6Enter1 = editUrl(mid('D6', 0, 0.1), U + '/events/react-meetup', mid('D6', 0, 0.14), '/schedule', mid('D6', 0, 0.42));
const d6Enter2 = editUrl(mid('D6', 0, 0.62), U + '/events/react-meetup/', mid('D6', 0, 0.7), 'speakers', mid('D6', 0, 0.9));
const d16Enter = editUrl(mid('D16', 0, 0.2), U + '/events/react-meetup', mid('D16', 0, 0.6), '', mid('D16', 0, 0.85));
const noteType = {from: mid('D21', 2, 0.18), to: mid('D21', 2, 0.6)};
const d21Sched = mid('D21B', 0, 0.3);
setUrl(d21Sched + 4, U + '/events/react-meetup/schedule');
const d21Spk = mid('D21B', 0, 0.55);
setUrl(d21Spk + 4, U + '/events/react-meetup/speakers');
const d21Ov = mid('D21B', 0, 0.8);
setUrl(d21Ov + 4, U + '/events/react-meetup');
const d22Reload = mid('D22', 0, 0.3);
const d22Sched = mid('D22', 1, 0.3);
setUrl(d22Sched + 4, U + '/events/react-meetup/schedule');
const d22Ov = mid('D22', 1, 0.7);
setUrl(d22Ov + 4, U + '/events/react-meetup');
const z1About = mid('Z1', 0, 0.45);
setUrl(z1About + 4, U + '/about');
const z1Events = mid('Z1', 0, 0.8);
setUrl(z1Events + 4, U + '/events');
const z1Card = mid('Z1', 1, 0.6);
setUrl(z1Card + 4, U + '/events/react-meetup');
const z1Sched = mid('Z1', 2, 0.35);
setUrl(z1Sched + 4, U + '/events/react-meetup/schedule');
const z1Ov = mid('Z1', 2, 0.7);
setUrl(z1Ov + 4, U + '/events/react-meetup');
URLS.sort((a, b) => a.at - b.at);

const F640 = VIEW_640_FULL;
const Z_BADGE: Rect = {x: 0, y: 311, w: 420, h: 489}; // the bottom-left of the page, where the dev badge sits
const Z_SRC: Rect = {x: 110, y: 0, w: 420, h: 489}; // the view-source line with the robots tag (13 px -> ~23 px)
const Z_NOTE: Rect = {x: 0, y: 240, w: 480, h: 557}; // the notes box (its empty right edge is cropped) // the whole 640×800 capture, where the dev badge in the bottom corner matters (B11–B17, C17)
const SHOTS: Shot[] = [
  [0, V('a1-saved'), VIEW_640, S640],
  [a1Home + 6, V('a1-home'), VIEW_640, S640],
  [a1Events + 6, V('a1-events'), VIEW_640, S640],
  [a5Enter + 8, V('a5-about'), VIEW_640, S640],
  [a7Enter + 8, V('a7-past'), VIEW_640, S640],
  [a10Enter1 + 8, V('a10-contact'), VIEW_640, S640],
  [a10Enter2 + 8, V('a10-contact-helpers'), VIEW_640, S640],
  [laySave12 + 15, V('a16-header-on-404'), VIEW_640, S640],
  [a16About + 6, V('a16-about'), VIEW_640, S640],
  [b6Events + 6, V('b6-four-cards'), VIEW_640, S640],
  [b11Enter1 + 8, V('b11-react-meetup'), F640, S640],
  [b11Enter2 + 8, V('b11-hello'), F640, S640],
  [at('B11B', 2), V('b11-hello'), Z_BADGE, S640], // zoom: the "1 Issue" badge the voice talks about (13 px -> ~23 px)
  [at('B12', 0), V('b11-hello'), F640, S640],
  [b15Enter + 8, V('b15-event-page'), F640, S640],
  [b17Events + 6, V('b17-linked-cards'), F640, S640],
  [b17Ws + 6, V('b17-nextjs-workshop'), F640, S640],
  [b18Enter + 8, V('b18-past'), VIEW_640, S640],
  [c8Events + 6, V('b17-linked-cards'), VIEW_640, S640],
  [c8Meetup + 4, V('c8-loading'), VIEW_640, S640],
  [c8Meetup + 4 + 90, V('c8-event'), VIEW_640, S640], // three seconds later (recorded: bars at 0.5 s, the event at 4.5 s)
  [c11Enter + 8, V('c11-default-404'), VIEW_640, S640],
  [nfSave + 15, V('c13-event-not-found'), VIEW_640, S640],
  [mid('C13', 1, 0.12), V('c13-view-source'), Z_SRC, S640], // view-source, scrolled to the robots tag (captures/facts-c13.json)
  [at('C13', 2), V('c13-event-not-found'), VIEW_640, S640],
  [c17Events + 6, V('b17-linked-cards'), VIEW_640, S640],
  [c17Meetup + 6, V('c17-forgot-await'), VIEW_640, S640],
  [slugSaveAwait + 15, V('c17-await-back'), VIEW_640, S640],
  [c17Events2 + 6, V('b17-linked-cards'), VIEW_640, S640],
  [c17Meetup2 + 6, V('c17b-await-back-click-again'), VIEW_640, S640],
  [d6Enter1 + 8, V('d6-schedule'), VIEW_640, S640],
  [d6Enter2 + 8, V('d6-speakers'), VIEW_640, S640],
  [d16Enter + 8, V('d16-event-layout'), VIEW_640, S640],
  [slaySave2 + 15, V('d21-tabs'), VIEW_640, S640],
  [noteType.from - 4, V('d21-tabs'), Z_NOTE, S640], // zoom: the notes box while the note is typed (14-17 px -> ~22-27 px)
  [noteType.to, V('d21-note-kept'), Z_NOTE, S640],
  [at('D21B', 0), V('d21-note-kept'), VIEW_640, S640], // zoom out as the answer starts (before the Schedule click)
  [d21Sched + 6, V('d21-schedule'), VIEW_640, S640],
  [d21Spk + 6, V('d21-speakers'), VIEW_640, S640],
  [d21Ov + 6, V('d21-note-kept'), VIEW_640, S640],
  [d22Reload, null, VIEW_640, S640],
  [d22Reload + 8, V('d22-after-reload'), Z_NOTE, S640], // zoom: "0 characters" is the proof
  [at('D22', 1), V('d22-after-reload'), VIEW_640, S640],
  [d22Sched + 6, V('d22-schedule-empty'), VIEW_640, S640],
  [d22Ov + 6, V('d22-overview-empty'), VIEW_640, S640],
  [z1About + 6, V('a16-about'), VIEW_640, S640],
  [z1Events + 6, V('b17-linked-cards'), VIEW_640, S640],
  [z1Card + 6, V('d22-overview-empty'), VIEW_640, S640],
  [z1Sched + 6, V('d22-schedule-empty'), VIEW_640, S640],
  [z1Ov + 6, V('d22-overview-empty'), VIEW_640, S640],
];
const BROWSER_FOCUS: Span<Rect>[] = [
  {from: a5Enter + 14, to: at('A5', 2), v: {x: 28, y: 88, w: 262, h: 36}}, // About Event Desk
  {from: at('A10', 2), to: mid('A10', 2, 0.5), v: {x: 172, y: 440, w: 290, h: 32}}, // 404 · This page could not be found.
  {from: b6Events + 14, to: at('B6', 1), v: {x: 328, y: 309, w: 280, h: 151}}, // the fourth card
  {from: at('B11B', 2) + 6, to: at('B12', 0), v: {x: 20, y: 744, w: 146, h: 36}}, // the red "1 Issue" badge
  {from: b15Enter + 14, to: at('B16', 0), v: {x: 28, y: 88, w: 356, h: 146}}, // the event's details
  {from: b18Enter + 14, to: at('B18B', 1), v: {x: 28, y: 88, w: 240, h: 36}}, // Past events
  {from: c11Enter + 14, to: at('C11B', 1), v: {x: 172, y: 440, w: 290, h: 32}},
  {from: nfSave + 20, to: at('C13', 1), v: {x: 28, y: 88, w: 236, h: 76}}, // Event not found + the link
  {from: mid('C13', 1, 0.3), to: at('C13', 2), v: {x: 166, y: 19, w: 309, h: 19}}, // <meta name="robots" content="noindex"/>
  {from: at('C13', 2), to: at('C13', 3), v: {x: 28, y: 142, w: 134, h: 22}}, // Back to all events
  {from: at('D6', 1), to: at('D6', 2), v: {x: 6, y: 58, w: 214, h: 54}}, // the bare list, straight under the header
  {from: mid('D16', 1, 0.02), to: mid('D16', 1, 0.33), v: {x: 28, y: 90, w: 200, h: 36}}, // title
  {from: mid('D16', 1, 0.33), to: mid('D16', 1, 0.66), v: {x: 28, y: 150, w: 356, h: 98}}, // details
  {from: mid('D16', 1, 0.66), to: at('D17', 0), v: {x: 28, y: 280, w: 584, h: 236}}, // notes box
  {from: slaySave2 + 20, to: at('D21', 2), v: {x: 28, y: 136, w: 250, h: 42}}, // the tabs
  {from: at('D21B', 1), to: at('D21B', 2), v: {x: 28, y: 330, w: 584, h: 236}}, // the notes box with the note
];
const URL_FOCUS: Span<boolean>[] = [
  {from: at('A7', 1), to: mid('A7', 1, 0.5), v: true},
  {from: at('B12', 0), to: at('B12', 3), v: true},
  {from: b17Ws + 10, to: at('B17', 2), v: true},
];
// B12: the domain, then the path, then its two segments (the square-bracket folder matches the second one)
const URL_UNDERLINE: Span<[number, number]>[] = [
  {from: mid('B12', 0, 0.3), to: mid('B12', 0, 0.55), v: [0, U.length]},
  {from: mid('B12', 0, 0.55), to: at('B12', 1), v: [U.length, (U + '/events/hello').length]},
  {from: at('B12', 1), to: mid('B12', 1, 0.45), v: [U.length + 1, U.length + 7]},
  {from: mid('B12', 1, 0.45), to: at('B12', 2), v: [U.length + 8, (U + '/events/hello').length]},
];
CRUMB_FOCUS.push({from: mid('A7', 1, 0.5), to: at('A7', 2), v: true}, {from: mid('A16', 2, 0.25), to: at('A16', 3), v: true});
const tabTitle = (f: number) => {
  const s = SHOTS.filter((x) => x[0] <= f).pop();
  if (s && s[1] && /c13-view-source/.test(s[1])) return 'view-source:localhost:3000/events/does-not-exist';
  return s && s[1] && /a10-contact|a16-header-on-404|c11-default-404/.test(s[1]) ? '404: This page could not be found.' : 'Event Desk';
};

// =====================================================================================================================
// The one label
// =====================================================================================================================
const PASTE = 'Paste from the description:  ⌘ V  /  Ctrl + V';
const LABELS: Span<string>[] = [
  {from: at('A1', 0) + 8, to: at('A1', 1), v: 'Chapter 1 · Pages are folders'},
  {from: at('A14', 1), to: at('A14', 2) + 6, v: '⌘ X   /   Ctrl + X'},
  {from: mid('A14', 2, 0.12), to: mid('A14', 2, 0.55), v: '⌘ V   /   Ctrl + V'},
  {from: at('B1', 0), to: at('B1', 1), v: 'Chapter 2 · One page for every event'},
  {from: at('B3', 1), to: at('B3', 2), v: PASTE},
  {from: at('B3', 3), to: mid('B3', 3, 0.3), v: PASTE},
  {from: at('C1', 0), to: at('C1', 1), v: 'Chapter 3 · Ready for real visitors'},
  {from: at('C10', 0) + 10, to: at('C10', 1), v: '↑   then   Enter'},
  {from: at('C13', 1), to: at('C13', 2), v: 'Right-click → View Page Source'},
  {from: at('C15', 0) + 4, to: at('C15', 1), v: '↑   then   Enter'},
  {from: at('D1', 0), to: at('D1', 1), v: 'Chapter 4 · Tabs that share a layout'},
  {from: mid('D2', 1, 0.62), to: at('D2', 2) + 20, v: PASTE},
  {from: at('D22', 0), to: at('D22', 1), v: '⌘ R   /   Ctrl + R'},
  {from: mid('D23', 1, 0.05), to: mid('D23', 1, 0.5), v: '⌘ X   /   Ctrl + X'},
  {from: mid('D23', 2, 0.2), to: mid('D23', 2, 0.42), v: '⌘ V   /   Ctrl + V'},
  {from: at('D24', 0) + 4, to: at('D24', 1), v: '↑   then   Enter'},
  // fix round v3-r1 (review M1): the voice says "the notes box is on the right", but this real capture is the narrow
  // (640 px) window, where md:grid-cols-3 does not apply and the box sits below. No wide capture of this app state (s14,
  // before the tabs) exists, so the label says what the screen shows.
  {from: mid('D16', 1, 0.6), to: at('D17', 0), v: 'Narrow window: the notes box drops below  ·  wide screens: on the right'},
];

// Pause points (owner rule 2026-12-23, as V01N): the label appears at the START of the "Pause the video" beat, which comes
// only after the question beat has ended (sents from the timing), and stays until the answer scene starts. It wins over
// every other label. The list is script.json's "pauses" (scene, pause beat, answer scene); tools/v02na_check.mjs compares.
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'A10Q', beat: 2, next: 'A10'},
  {id: 'B11', beat: 3, next: 'B11B'},
  {id: 'B13', beat: 3, next: 'B14'},
  {id: 'B18', beat: 2, next: 'B18B'},
  {id: 'C1', beat: 4, next: 'C2'},
  {id: 'C8', beat: 3, next: 'C8B'},
  {id: 'C11', beat: 2, next: 'C11B'},
  {id: 'C17', beat: 3, next: 'C17B'},
  {id: 'D21', beat: 4, next: 'D21B'},
  {id: 'D21B', beat: 3, next: 'D22'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));
LABELS.unshift(...PAUSE_SPANS);

// The title card, the three diagrams and the review card (Diagrams.tsx): each part on the beat that names it; static parts
// from the first frame. Each screen fades out over the last 15 frames of its scene (the next scene's mode takes over).
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)];
const TITLE_OUT = at('A1', 0) - 12;
const D_B18 = {show: at('B18D', 0), r1: mid('B18D', 1, 0.05), r2: mid('B18D', 2, 0.05), r3: mid('B18D', 3, 0.05), hide: at('C1', 0) - 15};
const D_C5 = {show: at('C5D', 0), shell: mid('C5D', 1, 0.08), fallback: mid('C5D', 2, 0.25), content: mid('C5D', 3, 0.08), hide: at('C6', 0) - 15};
const D_D6 = {show: at('D6D', 0), inner: mid('D6D', 1, 0.15), pages: [mid('D6D', 2, 0.1), mid('D6D', 2, 0.4), mid('D6D', 2, 0.62)] as [number, number, number], notes: mid('D6D', 3, 0.05), hide: at('D7', 0) - 15};
const D_R = {
  show: at('R1', 0),
  q: [at('R1', 1), at('R1', 3), at('R2', 0)] as [number, number, number],
  a: [at('R1', 2), at('R1', 4), at('R2', 1)] as [number, number, number],
  hide: at('Z1', 0) - 15,
};
const stage = (f: number, xs: number[]) => xs.filter((x) => f >= x).length;
const screensExtra = (f: number) =>
  [
    f < TITLE_OUT + 12 ? 'title' + stage(f, TITLE_AT) : '',
    f >= D_B18.show && f < D_B18.hide ? 'b18d' + stage(f, [D_B18.r1, D_B18.r2, D_B18.r3]) : '',
    f >= D_C5.show && f < D_C5.hide ? 'c5d' + stage(f, [D_C5.shell, D_C5.fallback, D_C5.content]) : '',
    f >= D_D6.show && f < D_D6.hide ? 'd6d' + stage(f, [D_D6.inner, ...D_D6.pages, D_D6.notes]) : '',
    f >= D_R.show && f < D_R.hide ? 'rev' + stage(f, [...D_R.q, ...D_R.a]) : '',
    f >= at('C16', 2) + 30 && f < at('C17', 0) ? 'c16err' : '',
  ].join('');
const screensOverlay = (f: number) => (
  <>
    <TermExcerpt f={f} show={at('C16', 2) + 30} hide={at('C17', 0) - 8} title="A build with an empty list (captured, 16.5.2)" lines={C16_ERR} />
    <RouteMatchDiagram f={f} t={D_B18} />
    <SuspenseDiagram f={f} t={D_C5} />
    <NestedLayoutDiagram f={f} t={D_D6} />
    <ReviewCard f={f} t={D_R} />
    {f < TITLE_OUT + 12 ? <TitleCard episode="Next.js series · Episode 2 · Part 1" title="Pages, Dynamic Routes and Layouts" points={['Folders and page files make addresses', 'One dynamic route for every event', 'Nested layouts: shared tabs and notes']} at={TITLE_AT} out={TITLE_OUT} /> : null}
  </>
);

// =====================================================================================================================
// The spec (the pointer is added below: it needs the scroll positions for hovers)
// =====================================================================================================================
const SPEC: LessonSpec = {
  total: V02NA_TOTAL,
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
  squiggles: SQUIGGLES,
  squiggleFn,
  crumbFocus: CRUMB_FOCUS,
  hovers: HOVERS,
  panels: [
    {name: 'node', steps: PANEL_DEV},
    {name: 'zsh', steps: PANEL_BUILD},
  ],
  panelActive: PANEL_ACTIVE,
  panelFocus: PANEL_FOCUS,
  panelScroll: PANEL_SCROLL,
  panelGlyphs: true, // fix round v3-r1 (publish-review-v3 S3): the build legend's half circle drawn as an SVG
  urlFit: true, // fix round v3-r1 (publish-review-v3 S2): long addresses (…/speakers) stay on one line
  shots: SHOTS,
  browserFocus: BROWSER_FOCUS,
  urls: URLS,
  urlTyping: URL_TYPING,
  urlFocus: URL_FOCUS,
  urlUnderline: URL_UNDERLINE,
  tabTitle,
  pointer: [],
  labels: LABELS,
  overlay: (f) => (
    <>
      {f >= mDel.click && f < contactGone ? <ConfirmDialog text="Are you sure you want to delete 'contact' and its contents?" button="Move to Trash" hi={f >= dlgHi} opacity={Math.min(1, (f - mDel.click) / 5)} /> : null}
      {screensOverlay(f)}
    </>
  ),
  screenExtra: screensExtra,
};
const SCROLL = buildScroll(SPEC);

// =====================================================================================================================
// The mouse pointer
// =====================================================================================================================
const treeClick = (f: number, path: string) => rowCenter(TREE(f), path);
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
const tabClick = (f: number, d: string) => click(f, TABS_M.tabCenter(f, d));
const codeAt = (f: number, line: number, col: number) => codePoint(SPEC, SCROLL, f, line, col);
const hoverAt = (from: number, line: number, col: number): PointerMove => {
  const p = codeAt(from, line, col);
  return {at: from - 20, x: p.x + 14, y: p.y + 4, dur: 18};
};
const menusFor = (...ms: MenuAct[]) => MENUS.filter((x) => ms.includes(x.m)).flatMap(menuMoves);
const PANEL_PLUS = plusBtn(ED_FULL, 680);
const urlClick = (f: number, txt: string) => click(f, urlEnd(txt), 26);

const POINTER: PointerMove[] = [
  // A1: from the bottom right to the header links
  hide(0), // nothing on the title card
  appear(at('A1', 0) + 2, 1700, 940),
  rest(at('A1', 0) + 20, 1560, 760, 120),
  ...click(a1Home, sp(VIEW_640, HP.home), 40),
  ...click(a1Events, sp(VIEW_640, HP.events), 34),
  rest(at('A1', 2) + 6, 1700, 860, 60),
  rest(mid('A1', 2, 0.5), 1520, 640, 90),
  // A3: New Folder about, New File page.tsx
  rest(at('A3', 0) + 60, 900, 640, 50),
  ...menusFor(mAbout, mAboutPage),
  rest(mAboutPage.enter + 10, 1500, 860),
  hide(mAboutPage.enter + 60),
  // A5: the address bar
  appear(mid('A5', 0, 0.3), 1600, 700),
  ...urlClick(mid('A5', 0, 0.45), U + '/events'),
  rest(a5Enter + 10, 1700, 880),
  rest(mid('A5', 2, 0.2), 1400, 600, 120),
  rest(mid('A5', 2, 0.6), 1650, 820, 120),
  // A6: past (folder + page)
  rest(mid('A6', 0, 0.85), 900, 620, 30),
  ...menusFor(mPast, mPastPage),
  rest(mPastPage.enter + 10, 1500, 880),
  hide(mPastPage.enter + 60),
  // A8: fold about and past (room in the tree), then contact + helpers.ts
  appear(at('A8', 0) + 10, 1000, 600),
  ...click(foldAbout, treeClick(foldAbout - 1, 'app/about'), 26),
  ...click(foldPast, treeClick(foldPast - 1, 'app/events/past'), 26),
  rest(foldPast + 10, 1200, 700),
  ...menusFor(mContact, mHelpers),
  rest(mHelpers.enter + 10, 1500, 880),
  ...menusFor(mCLay),
  rest(mCLay.enter + 10, 1500, 880),
  hide(mCLay.enter + 50),
  // A7: the past tab, the address bar, then the Back button
  appear(at('A7', 0) + 4, 1300, 700),
  ...tabClick(a7Past, PAST),
  ...urlClick(mid('A7', 0, 0.45), U + '/about'),
  rest(a7Enter + 8, 1700, 860),
  ...tabClick(mid('A7', 1, 0.5), PAST),
  rest(mid('A7', 1, 0.5) + 20, 1040, 860),
  {at: at('A7', 3) + 6, x: backBtn().x + 6, y: backBtn().y + 8, dur: 60},
  // A10Q: the pointer goes to the address bar before the pause point (the click in A10 then needs no move)
  {at: at('A10Q', 0) + 10, x: urlEnd(U + '/events/past').x + 4, y: urlEnd(U + '/events/past').y + 6, dur: 40},
  // A10: the address bar
  ...urlClick(at('A10', 0) + 4, U + '/events/past'),
  rest(a10Enter1 + 6, 1700, 880),
  ...urlClick(mid('A10', 1, 0.45), U + '/contact'),
  rest(a10Enter2 + 6, 1700, 880),
  rest(mid('A10', 3, 0.1), 1450, 640, 120),
  // A11: delete contact (menu + confirm), then open the root layout
  rest(at('A11', 0) + 50, 900, 620, 40),
  ...menusFor(mDel),
  {at: dlgHi - 14, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 14},
  {at: contactGone - 4, x: CONFIRM_BTN.x, y: CONFIRM_BTN.y, dur: 4, click: true},
  rest(contactGone + 10, 900, 700),
  ...click(a11Lay, treeClick(a11Lay, LAY), 30),
  rest(a11Lay + 20, 1500, 880),
  hide(a11Lay + 80),
  // A12: the pointer drifts while the layout is explained
  appear(at('A12', 0), 1700, 860),
  rest(at('A12', 0) + 4, 1450, 520, 150),
  rest(mid('A12', 0, 0.7), 1700, 760, 120),
  // A13: site-header.tsx
  rest(at('A13', 0) + 10, 1100, 640),
  ...menusFor(mHdr),
  rest(mHdr.enter + 10, 1500, 880),
  // A14: the layout tab (select the header), back to site-header (paste)
  ...tabClick(a14Lay, LAY),
  rest(a14Lay + 20, 1500, 880),
  ...tabClick(a14Hdr, HDR),
  rest(a14Hdr + 20, 1500, 880),
  ...tabClick(a15Lay, LAY),
  rest(a15Lay + 20, 1500, 880),
  hide(a15Lay + 70),
  // A16: About in the header, then the site-header tab
  appear(at('A16', 0) + 4, 1700, 860),
  ...click(a16About, sp(VIEW_640, HP.about), 40),
  rest(a16About + 10, 1700, 860),
  ...tabClick(a16Hdr, HDR),
  rest(a16Hdr + 20, 1040, 860),
  // B1: the address bar
  {at: mid('B1', 1, 0.1), x: urlEnd(U + '/about').x - 60, y: urlEnd(U).y + 10, dur: 60},
  rest(mid('B1', 1, 0.7), 1600, 700, 90),
  hide(at('B2', 0)),
];
// the B2 tree click happens in the full editor (after the switch)
POINTER.push(appear(mid('B2', 0, 0.66), 1100, 640), ...click(b2Data, treeClick(b2Data, DATA), 24), rest(b2Data + 10, 1500, 880));
{
  const h = HOVERS.find((x) => x.from === mid('B2', 2, 0.35))!;
  POINTER.push(hoverAt(h.from, h.v.line, h.v.col), rest(at('B3', 0) + 4, 1700, 880), hide(at('B3', 0) + 50));
}
// B6: Events in the header (browser on /about); B7: [slug] + page.tsx
POINTER.push(
  appear(at('B6', 0) + 4, 1700, 860),
  ...click(b6Events, sp(VIEW_640, HP.events), 30),
  rest(b6Events + 10, 1700, 880),
  rest(mid('B6', 1, 0.7), 1000, 600, 40),
  ...menusFor(mSlugDir, mSlugPage),
  rest(mSlugPage.enter + 10, 1500, 880),
  hide(mSlugPage.enter + 60),
);
{
  const h = HOVERS.find((x) => x.from === mid('B9', 2, 0.25))!;
  POINTER.push(appear(mid('B9', 2, 0.05), 1500, 880), hoverAt(h.from, h.v.line, h.v.col + 2), rest(at('B10', 0) + 4, 1700, 880), hide(at('B10', 0) + 40));
}
// B11: the address bar twice; B12: the address; B14: hover; B15: the address
POINTER.push(
  appear(at('B11', 0) + 4, 1700, 860),
  ...urlClick(mid('B11', 0, 0.12), U + '/events'),
  rest(b11Enter1 + 6, 1700, 880),
  ...urlClick(mid('B11', 1, 0.3), U + '/events/react-meetup'),
  rest(b11Enter2 + 6, 1700, 880),
  rest(mid('B11B', 2, 0.05), sp(F640, {x: 200, y: 700}).x, sp(F640, {x: 200, y: 700}).y, 30),
  rest(at('B12', 0) + 10, urlEnd(U).x - 120, urlEnd(U).y + 40, 40),
  ...urlClick(mid('B12', 2, 0.52), U + '/events/hello'),
  rest(mid('B12', 3, 0.1), 1700, 880),
);
{
  const h = HOVERS.find((x) => x.from === mid('B14', 0, 0.55))!;
  POINTER.push(hoverAt(h.from, h.v.line, h.v.col + 2), rest(at('B14', 1) + 50, 1700, 880));
}
POINTER.push(
  ...urlClick(mid('B15', 2, 0.35), U + '/events/hello'),
  rest(b15Enter + 6, 1700, 880),
  ...tabClick(b16Card, CARD),
  rest(b16Card + 20, 1040, 860),
  ...click(b17Events, sp(F640, HP.events), 30),
  ...click(b17Ws, sp(F640, CARD_PT.workshop), 30),
  rest(b17Ws + 12, 1700, 880),
  // B18: to the address bar during the question (the click in B18B then needs no move)
  {at: at('B18', 1) + 10, x: urlEnd(U + '/events/nextjs-workshop').x + 4, y: urlEnd(U + '/events/nextjs-workshop').y + 6, dur: 40},
  ...urlClick(mid('B18B', 0, 0.04), U + '/events/nextjs-workshop'),
  rest(b18Enter + 6, 1700, 880),
  hide(at('B18D', 0)), // no pointer on the diagram
  // C1: the panel's "+" button
  appear(mid('C1', 1, 0.3), 1500, 600),
  ...click(plusClick, PANEL_PLUS, 34),
  rest(plusClick + 12, 1300, 360),
  hide(plusClick + 60),
  // C3: fold app, open next.config.ts
  appear(mid('C3', 0, 0.32), 1100, 600),
  ...click(foldApp, treeClick(foldApp - 1, 'app'), 26),
  ...click(c3Cfg, treeClick(c3Cfg, CFG), 26),
  rest(c3Cfg + 14, 1500, 860),
  rest(at('C3', 1) + 10, 1300, 520, 150),
  rest(mid('C3', 2, 0.2), 1650, 760, 120),
  hide(at('C4', 0)),
  // C5: the event page tab above the panel
  appear(mid('C5', 1, 0.05), 1300, 400),
  ...tabClick(c5Slug, SLUG),
  rest(c5Slug + 14, 1500, 300),
  hide(mid('C5', 2, 0.9)),
  // C6: unfold app, then loading.tsx in [slug]
  appear(at('C6', 0), 1100, 640),
  ...click(unfoldApp, treeClick(unfoldApp - 1, 'app'), 20),
  ...menusFor(mLoad),
  rest(mLoad.enter + 10, 1500, 880),
  hide(mLoad.enter + 50),
  // C8: the event page tab, then Events and React Meetup in the browser
  appear(at('C8', 0) + 4, 1300, 700),
  ...tabClick(c8Slug, SLUG),
  rest(c8Slug + 14, 1040, 860),
  ...click(c8Events, sp(VIEW_640, HP.events), 30),
  ...click(c8Meetup, sp(VIEW_640, CARD_PT.meetup), 30),
  rest(c8Meetup + 20, 1700, 880),
  hide(at('C10', 0)),
  // C11: the address bar
  appear(at('C11', 0) + 4, 1700, 860),
  ...urlClick(mid('C11', 0, 0.45), U + '/events/react-meetup'),
  rest(c11Enter + 6, 1700, 880),
  // C12: not-found.tsx
  rest(at('C12', 0) + 50, 1100, 640),
  ...menusFor(mNf),
  rest(mNf.enter + 10, 1500, 880),
  hide(mNf.enter + 50),
  // C13 / C14
  appear(at('C13', 0) + 4, 1700, 860),
  ...tabClick(c14Slug, SLUG),
  rest(c14Slug + 14, 1040, 860),
  hide(at('C15', 0)),
  // C17: Events, React Meetup (twice)
  appear(at('C17', 0) + 4, 1700, 860),
);
{
  const h = HOVERS.find((x) => x.v.code === 'ts(2339)')!;
  POINTER.push(hoverAt(h.from, h.v.line, h.v.col + 2));
  // C17: to Events in the header during the question (the click in C17B then needs no move)
  const ev = sp(VIEW_640, HP.events);
  POINTER.push({at: at('C17', 2) + 10, x: ev.x + 4, y: ev.y + 6, dur: 40});
}
POINTER.push(
  ...click(c17Events, sp(VIEW_640, HP.events), 30),
  ...click(c17Meetup, sp(VIEW_640, CARD_PT.meetup), 24),
  rest(c17Meetup + 12, 1700, 880),
  ...click(c17Events2, sp(VIEW_640, HP.events), 30),
  ...click(c17Meetup2, sp(VIEW_640, CARD_PT.meetup), 24),
  rest(c17Meetup2 + 12, 1700, 880),
  rest(at('C18', 0) + 10, 1450, 600, 150),
  rest(at('C18', 1) + 10, 1700, 820, 120),
  // D1: the events.ts tab
  ...tabClick(d1Data, DATA),
  rest(d1Data + 14, 1040, 860),
  hide(at('D2', 2) + 30),
  // D3: schedule folder + page
  appear(mid('D3', 0, 0.32), 1100, 600),
  ...menusFor(mSchedDir, mSchedPage),
  rest(mSchedPage.enter + 8, 1500, 880),
  hide(mSchedPage.enter + 50),
  // D5: Copy, speakers folder, Paste
  appear(at('D5', 0) + 4, 1100, 640),
  ...menusFor(mCopy, mSpkDir, mPaste),
  rest(mPaste.click + 10, 1500, 880),
  hide(at('D6', 0)),
  // D6: the address bar twice
  appear(at('D6', 0) + 2, 1700, 860),
  ...urlClick(mid('D6', 0, 0.1), U + '/events/react-meetup'),
  rest(d6Enter1 + 4, 1700, 880),
  ...urlClick(mid('D6', 0, 0.62), U + '/events/react-meetup/schedule'),
  rest(d6Enter2 + 6, 1700, 880),
  rest(mid('D6', 2, 0.15), 1450, 640, 150),
  rest(mid('D6', 2, 0.6), 1700, 840, 120),
  hide(at('D6D', 0)), // no pointer on the diagram
  // D7: fold schedule and speakers (room in the tree)
  appear(at('D7', 0) + 4, 1700, 840),
  rest(at('D7', 0) + 10, 1100, 600, 24),
  ...click(foldSched, treeClick(foldSched - 1, `${SL}/schedule`), 24),
  ...click(foldSpk, treeClick(foldSpk - 1, `${SL}/speakers`), 24),
  rest(foldSpk + 10, 1500, 880),
  ...menusFor(mNotes),
  rest(mNotes.enter + 10, 1500, 880),
  hide(mNotes.enter + 50),
  appear(at('D11', 0), 1100, 600),
  ...menusFor(mSlay),
  rest(mSlay.enter + 10, 1500, 880),
  hide(mSlay.enter + 50),
  // D15: three tabs
  appear(at('D15', 0), 1200, 600),
  ...tabClick(d15Slug, SLUG),
  rest(d15Slug + 14, 1500, 880),
  ...tabClick(d15Load, LOAD),
  rest(d15Load + 10, 1500, 880),
  ...tabClick(d15Nf, NF),
  rest(d15Nf + 14, 1500, 880),
  // D16: the address bar
  ...urlClick(mid('D16', 0, 0.2), U + '/events/react-meetup/speakers'),
  rest(d16Enter + 6, 1700, 880),
  hide(at('D17', 0) + 10),
  // D17: event-tabs.tsx
  appear(at('D17', 1), 1600, 820),
  rest(at('D17', 1) + 4, 1250, 560, 160),
  rest(mid('D17', 1, 0.6), 1500, 760, 120),
  ...menusFor(mTabs),
  rest(mTabs.enter + 10, 1500, 880),
  hide(mTabs.enter + 50),
  // D21: the layout tab, the note, the tabs in the page
  appear(at('D21', 0), 1200, 600),
  ...tabClick(d21Slay, SLAY),
  rest(d21Slay + 14, 1040, 860),
  ...click(noteType.from - 2, sp(VIEW_640, {x: 320, y: 450}), 30),
  ...click(d21Sched, sp(VIEW_640, TAB_PT.schedule), 24),
  ...click(d21Spk, sp(VIEW_640, TAB_PT.speakers), 20),
  ...click(d21Ov, sp(VIEW_640, TAB_PT.overview), 20),
  rest(d21Ov + 12, 1750, 900),
  // D22: reload, then Schedule and Overview
  rest(d22Reload + 10, 1700, 880),
  ...click(d22Sched, sp(VIEW_640, TAB_PT.schedule), 26),
  ...click(d22Ov, sp(VIEW_640, TAB_PT.overview), 24),
  rest(d22Ov + 12, 1700, 880),
  rest(mid('D22', 2, 0.1), 1450, 620, 150),
  // D23: the page tab, the layout tab, back to the page
  ...tabClick(d23Slug, SLUG),
  rest(d23Slug + 14, 1040, 860),
  ...tabClick(d23Slay, SLAY),
  rest(d23Slay + 14, 1040, 860),
  ...tabClick(d23SlugBack, SLUG),
  rest(d23SlugBack + 14, 1500, 880),
  hide(at('D24', 0)),
  // Z1: the recap clicks
  appear(at('Z1', 0) + 4, 1750, 900),
  ...click(z1About, sp(VIEW_640, HP.about), 40),
  ...click(z1Events, sp(VIEW_640, HP.events), 30),
  ...click(z1Card, sp(VIEW_640, CARD_PT.meetup), 40),
  ...click(z1Sched, sp(VIEW_640, TAB_PT.schedule), 30),
  ...click(z1Ov, sp(VIEW_640, TAB_PT.overview), 30),
  rest(z1Ov + 14, 1700, 880),
);
POINTER.sort((a, b) => a.at - b.at);
SPEC.pointer = POINTER;

export const V02NA_SPEC = SPEC;
export const v02naScreenKey = (f: number) => screenKey(SPEC, f);

// =====================================================================================================================
export const V02NA: React.FC = () => {
  const f = useCurrentFrame();
  return <LessonFrame spec={SPEC} scroll={SCROLL} f={f} />;
};

/** Frames for the rework stills (lessons/REWORK-V3-BRIEF.md "Done means"): the title card, every pause label, every
 * diagram's first frame and its last part, the review card, and every new or moved focus box. */
export const V02NA_QA: [string, number][] = [
  ['01-T0-title-start', at('T0', 0) + 20],
  ['02-T0-title-all', at('T0', 3) + 30],
  ['03-A1-continuity', at('A1', 0) + 30],
  ...PAUSES.map((p, i): [string, number] => [`p${String(i + 1).padStart(2, '0')}-${p.id}-pause`, at(p.id, p.beat) + 20]),
  ['20-B11B-badge', at('B11B', 2) + 40],
  ['21-B14-hover-undefined', mid('B14', 0, 0.8)],
  ['22-B18B-past', b18Enter + 30],
  ['30-B18D-first', D_B18.show + 16],
  ['31-B18D-all', mid('B18D', 3, 0.8)],
  ['32-C2-error-line', build1Enter + 60],
  ['33-C5D-first', D_C5.show + 16],
  ['34-C5D-fallback', mid('C5D', 2, 0.9)],
  ['35-C5D-content', mid('C5D', 3, 0.8)],
  ['36-C8B-loading', c8Meetup + 30],
  ['37-C11B-404', c11Enter + 30],
  ['38-C17B-not-found', c17Meetup + 30],
  ['40-D6D-first', D_D6.show + 16],
  ['41-D6D-pages', mid('D6D', 2, 0.8)],
  ['42-D6D-notes', mid('D6D', 3, 0.6)],
  ['43-D21B-note-kept', at('D21B', 1) + 30],
  ['50-R1-first', D_R.show + 16],
  ['51-R2-all', mid('R2', 1, 0.8)],
  ['52-Z1-end', mid('Z1', 3, 0.5)],
  ['60-B11B-badge-zoom', at('B11B', 2) + 30],
  ['61-C13-view-source', mid('C13', 1, 0.6)],
  ['62-C16-empty-list-error', mid('C16', 2, 0.7)],
  ['63-D21-note-zoom', mid('D21', 2, 0.9)],
  ['64-D22-reload-zoom', mid('D22', 0, 0.8)],
];
