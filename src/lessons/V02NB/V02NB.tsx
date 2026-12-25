/**
 * V02NB · episode 2, part 2 (Links, filters in the address, catch-all routes), code-along, 69 scenes, 5 chapters.
 * Script: lessons/V02NB/script.json (source: script_src.py). Format: lessons/FORMAT-CODEALONG.md. Built like ../V02NA/V02NA.tsx
 * on the shared episode-2 engine (../V02N/engine.tsx) plus the episode-2 screen pieces in ../V02N/extras.tsx
 * (DevTools Network panel from real recorded rows, Chrome's link menu, the private window, the history plates).
 *
 * REWORK 2026-12-24 (voice C, the V01N v3 standard; lessons/V02NB/REWORK-PLAN.md): title card T0, 10 pause points
 * (PAUSES), three new diagrams (./Diagrams.tsx: A7D, B4D, D3D) besides D20, the review card R1, the E14B build proof.
 * Timing: ./timing.provisional.json (the voice-C estimate from lessons/V02NB/script_src.py) until a real timing.json with
 * the same scene ids exists; the voice-A timing.json (old scene list) stays untouched (backup in lessons/V02NB/backup-voiceA/).
 * Every action is placed on a beat (at / mid / beatEnd), so the real timing moves everything.
 *
 * Facts: code = the end of V02NA + the real V02NB step files (files.gen.ts from lessons/V02NB/make_files.py; every doc's
 * edits are checked to end on its step file); terminal text = real 16.5.2 output (lessons/V02NB/captures/*.txt);
 * every browser image = a real 16.5.2 screenshot (lessons/V02NB/captures/facts*.json; A1/C1 reuse V02NA's s14 captures);
 * DevTools rows = the real CDP Network rows (captures/facts.json → files.gen.ts NET). Decisions: lessons/V02NB/NOTES.md
 * ("Visual build").
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Mode, PointerMove, Rect, Span, Squiggle, TermStep, TitleCard, layoutAt, makeClock} from '../../codealong';
import type {Timing} from '../../codealong';
import {
  BR_FULL,
  BR_SPLIT,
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
import {ChromeLinkMenu, DevToolsNetwork, IncognitoWindow, NetRow, PlatesDiagram, PlateEvent, devClearBtn} from '../V02N/extras';
import realJson from './timing.json';
import provJson from './timing.provisional.json';
import * as F from './files.gen';
import {LinkVsAnchorDiagram, PartialPrefetchDiagram, ReviewCard, SearchParamsDiagram} from './Diagrams';

// Rework 2026-12-24: the voice-C script has new scene ids. Until its real voice exists, the builder's voice-A timing.json
// (old scene list) does not fit, so the estimate from script_src.py is used. A timing.json with the same scene ids wins.
const real = realJson as unknown as Timing;
const prov = provJson as unknown as Timing;
const sameIds = (a: Timing, b: Timing) => a.scenes.map((x) => x.id).join(',') === b.scenes.map((x) => x.id).join(',');
const timing: Timing = !real.provisional && sameIds(real, prov) ? real : prov;
export const V02NB_TIMING_SOURCE = timing === real ? 'timing.json (voice)' : 'timing.provisional.json (estimate)';
export const V02NB_TIMING = timing;
export const V02NB_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);
const M = (sc: string, b: number, o: number, h: number, c: number, n0: number, n1: number, e: number, chars: number) => menuAct(mid, sc, b, o, h, c, n0, n1, e, chars);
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
const HDR = 'components/site-header.tsx';
const CFG = 'next.config.ts';
const SL = 'app/events/[slug]';
const SLUG = `${SL}/page.tsx`;
const LOAD = `${SL}/loading.tsx`;
const NF = `${SL}/not-found.tsx`;
const SCHED = `${SL}/schedule/page.tsx`;
const SPK = `${SL}/speakers/page.tsx`;
const NOTES = 'components/notes-box.tsx';
const SLAY = `${SL}/layout.tsx`;
const TABS = 'components/event-tabs.tsx';
const NAV = 'components/nav-link.tsx';
const CITY = 'components/city-filter.tsx';
const SBOX = 'components/search-box.tsx';
const HDIR = 'app/help';
const PA = 'app/help/[...parts]';
const PB = 'app/help/[[...parts]]';
const HPA = `${PA}/page.tsx`;
const HPB = `${PB}/page.tsx`;
const HLOAD = `${PB}/loading.tsx`;
const HLIB = 'lib/help.ts';
const TRAIL = 'components/help-trail.tsx';

// =====================================================================================================================
// Layout: one mode at a time, changed only on a beat (the comment is the spoken reason)
// =====================================================================================================================
const MODES: [number, Mode][] = [
  [0, 'title'], // T0: the title card (owner rule 2026-12-23)
  [at('A1', 0), 'split'], // A1: exactly as part 1 ended
  [mid('A4', 0, 0.6), 'browser'], // "I'll show the browser full screen to make room"
  [at('A6', 0), 'split'], // "Back in the split view"
  [at('A7D', 0), 'diagram'], // "Let's picture it" (normal link vs Link)
  [at('A7', 0), 'split'], // "Back to the code"
  [at('B1', 1), 'editor+term'], // "So in the first terminal…"
  [at('B2', 0), 'browser'], // "In the browser, with the network tab open…"
  [at('B4D', 0), 'diagram'], // "Let's picture it" (partial prefetching)
  [at('B4', 0), 'editor'], // "I'll switch to the editor, to the card's Link"
  [at('B7', 0), 'editor+term'], // "In the terminal, stop the production server"
  [at('C1', 0), 'split'], // chapter 3 starts beside the browser (the panel closes: "close the developer tools now" ends B7)
  [mid('C1', 2, 0.25), 'editor'], // "I'll switch to the full editor"
  [at('C5', 0), 'split'], // "Now the site header, beside the browser"
  [at('D3D', 0), 'diagram'], // "Let's picture it" (the address and its search params)
  [at('D3', 0), 'editor'], // "Back to the code": a new file, so the full editor with the tree
  [at('D7', 0), 'split'], // "In the events page…" (the result shows in the browser)
  [at('D8', 0) + 30, 'editor+term'], // "Open the terminal panel"
  [at('D9', 0), 'split'], // "We'll stream again" (edit + save beside the browser)
  [at('D9', 1), 'editor+term'], // "Build again in the second terminal"
  [mid('D9', 2, 0.15), 'split'], // the panel closes once the build is read
  [at('D14B', 2), 'editor+term'], // "Build once more"
  [at('D15', 0), 'split'], // "A word on search engines" (the address bar)
  [mid('D16', 0, 0.12), 'editor'], // a new file: the tree is needed
  [at('D19', 0), 'split'], // "In the browser…"
  [at('D20', 0), 'diagram'], // "Let's picture the history"
  [at('D21', 0), 'editor'], // "Back to the code" (end of D20)
  [at('D24', 0), 'split'], // "In the browser…"
  [mid('E2', 0, 0.12), 'editor'], // "I'll switch to the full editor"
  [at('E4', 0), 'split'], // "In the split view…"
  [mid('E5', 0, 0.6), 'editor'], // "I'll switch to the full editor"
  [at('E11', 0), 'split'], // "In the split view…"
  [mid('E12', 0, 0.06), 'editor'], // a new file: the tree is needed
  [at('E14', 0), 'split'], // the result shows in the browser
  [at('E14B', 0), 'editor+term'], // "Open the terminal panel, and build again"
  [mid('E14B', 2, 0.8), 'editor'], // "I'll hide the terminal panel" (E15 points at the tree)
  [at('R1', 0), 'diagram'], // the review card
  [at('Z1', 0), 'split'], // the recap clicks
];

// =====================================================================================================================
// Documents (staged edits, in time order per file). seq: a doc's next edit never starts before its last one ended.
// =====================================================================================================================
const pkg = makeDoc(PKG, F.PACKAGE_JSON);
const home = makeDoc(HOME, F.HOME);
const evp = makeDoc(EVP, F.EVENTS_PAGE);
const css = makeDoc(CSS, F.GLOBALS_CSS);
const sb = makeDoc(SAVEB, F.SAVE_BUTTON);
const lay = makeDoc(LAY, F.LAYOUT);
const data = makeDoc(DATA, F.DATA);
const card = makeDoc(CARD, F.CARD);
const cfg = makeDoc(CFG, F.NEXT_CONFIG);
const about = makeDoc(ABOUT, F.ABOUT);
const past = makeDoc(PAST, F.PAST);
const hdr = makeDoc(HDR, F.HEADER_S12);
const slug = makeDoc(SLUG, F.SLUG_PAGE);
const load = makeDoc(LOAD, F.LOADING);
const nf = makeDoc(NF, F.NOT_FOUND);
const sched = makeDoc(SCHED, F.SCHEDULE);
const spk = makeDoc(SPK, F.SPEAKERS);
const notes = makeDoc(NOTES, F.NOTES);
const slay = makeDoc(SLAY, F.SLUG_LAYOUT);
const tabsDoc = makeDoc(TABS, F.TABS);
const nav = makeDoc(NAV, '');
const city = makeDoc(CITY, '');
const sbox = makeDoc(SBOX, '');
const helpA = makeDoc(HPA, '');
const hlib = makeDoc(HLIB, '');
const trail = makeDoc(TRAIL, '');
const hload = makeDoc(HLOAD, '');

const lastEnd = new Map<Doc, number>();
const bump = (d: Doc) => lastEnd.set(d, d.list[d.list.length - 1].typeTo);
const after = (d: Doc, f: number) => Math.max(f, (lastEnd.get(d) ?? -1e9) + 2);
/** Type `ins` at `anchor` (after it, or before with {before: true}). */
const A = (d: Doc, anchor: string | number, ins: string, from: number, latest: number, opt: {before?: boolean; nth?: number; instant?: boolean} = {}) => {
  const s = d.add(typeof anchor === 'number' && anchor >= 1e9 ? d.text().length : anchor, ins, after(d, from), latest, opt);
  bump(d);
  return s;
};
const P = (d: Doc, anchor: string | number, ins: string, f: number, opt: {before?: boolean; nth?: number} = {}) => {
  const s = d.paste(typeof anchor === 'number' && anchor >= 1e9 ? d.text().length : anchor, ins, after(d, f), opt);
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
const caret = (doc: string, from: number, to: number) => CARETS.push({doc, from, to, pos: {line: 0, col: 0}});

// ---------- Chapter 1: what a click does (anchor test on event-tabs.tsx)
const a2Tabs = mid('A2', 0, 0.2);
focusLines(mid('A2', 0, 0.4), at('A2', 1), ln(tabsDoc, '        <Link'));
{
  const p1 = tabsDoc.find('<Link') + 1;
  R(tabsDoc, [p1, 4], 'a', mid('A2', 1, 0.5), mid('A2', 1, 0.56), mid('A2', 1, 0.62));
  const p2 = tabsDoc.find('</Link>') + 2;
  R(tabsDoc, [p2, 4], 'a', mid('A2', 1, 0.74), mid('A2', 1, 0.8), mid('A2', 1, 0.86));
}
const a2Save = SV(tabsDoc, mid('A2', 2, 0.12));
// A6: back to Link (A6B: the answer to the second pause point)
{
  const p1 = tabsDoc.find('        <a\n') + 9;
  R(tabsDoc, [p1, 1], 'Link', mid('A6', 0, 0.42), mid('A6', 0, 0.48), mid('A6', 0, 0.56));
  const p2 = tabsDoc.find('</a>') + 2;
  R(tabsDoc, [p2, 1], 'Link', mid('A6', 0, 0.62), mid('A6', 0, 0.68), mid('A6', 0, 0.76));
}
const a6Save = SV(tabsDoc, mid('A6', 0, 0.86));
tabsDoc.check(F.TABS, 's14 event-tabs (after the anchor test)');

// ---------- Chapter 2: prefetch / scroll options on the card's Link (test edits, undone)
const b4Card = mid('B4', 0, 0.3);
const LINK_LINE = '<Link href={`/events/${event.slug}`}>';
focusLines(mid('B4', 0, 0.55), at('B5', 0), ln(card, LINK_LINE));
A(card, '<Link href={`/events/${event.slug}`}', ' prefetch={false}', mid('B5', 0, 0.55), mid('B5', 0, 0.95));
R(card, 'prefetch={false}', 'scroll={false}', mid('B6', 0, 0.55), mid('B6', 0, 0.62), mid('B6', 0, 0.9));
const b6Undo = mid('B6', 1, 0.72);
DEL(card, ' scroll={false}', b6Undo - 1, b6Undo - 1, b6Undo);
card.save(b6Undo + 3); // back on the saved text: the dot goes (VS Code does the same after undo)
card.check(F.CARD, 's13 card (after undo)');

// ---------- Chapter 3: nav-link.tsx, the header
const mNav = M('C1', 2, 0.42, 0.5, 0.56, 0.6, 0.76, 0.8, 12);
const navOpen = mNav.enter + 2;
caret(NAV, navOpen, mid('C1', 2, 0.84));
A(nav, 0, '"use client";', mid('C1', 2, 0.84), beatEnd('C1', 2) - 4);
A(nav, 1e9, '\n\nimport Link from "next/link";\nimport { usePathname } from "next/navigation";', mid('C2', 0, 0.04), beatEnd('C2', 0) - 6);
A(nav, 1e9, '\n\nexport function NavLink({\n  href,\n  children,', mid('C2', 1, 0.04), beatEnd('C2', 1) - 4);
A(nav, 1e9, '\n}: {\n  href: string;\n  children: React.ReactNode;\n}) {', mid('C2', 2, 0.25), beatEnd('C2', 2) - 4);
A(nav, 1e9, '\n  const pathname = usePathname();', mid('C3', 0, 0.06), beatEnd('C3', 0) + 10);
A(nav, 1e9, '\n  const active = pathname === href || pathname.startsWith(`${href}/`);', mid('C3', 1, 0.15), mid('C3', 1, 0.95));
focusWord(at('C3', 2), at('C4', 0), word(nav, '`${href}/`'));
A(nav, 1e9, '\n\n  return (\n    <Link\n      href={href}\n      aria-current={active ? "page" : undefined}', mid('C4', 0, 0.04), beatEnd('C4', 0) - 4);
A(nav, 1e9, '\n      className="aria-[current=page]:font-bold"\n    >\n      {children}\n    </Link>\n  );\n}\n', mid('C4', 1, 0.04), mid('C4', 1, 0.86));
const navSave = SV(nav, mid('C4', 1, 0.92));
nav.check(F.NAV_LINK_S15, 's15 nav-link');
// C5: the header uses NavLink
const c1Hdr = mid('C1', 0, 0.6);
const c5Hdr = mid('C5', 0, 0.08);
A(hdr, 'import Link from "next/link";\n', 'import { NavLink } from "@/components/nav-link";\n', mid('C5', 0, 0.16), mid('C5', 0, 0.5));
{
  const e1 = hdr.find('<Link href="/events">') + 1;
  A(hdr, e1, 'Nav', mid('C5', 0, 0.54), mid('C5', 0, 0.6));
  const e2 = hdr.find('Events</Link>') + 'Events</'.length;
  A(hdr, e2, 'Nav', mid('C5', 0, 0.62), mid('C5', 0, 0.68));
  const a1 = hdr.find('<Link href="/about">') + 1;
  A(hdr, a1, 'Nav', mid('C5', 0, 0.74), mid('C5', 0, 0.8));
  const a2 = hdr.find('About</Link>') + 'About</'.length;
  A(hdr, a2, 'Nav', mid('C5', 0, 0.82), mid('C5', 0, 0.88));
}
focusLines(mid('C5', 1, 0.05), at('C5', 2), ln(hdr, 'export function SiteHeader'));
focusLines(mid('C5', 2, 0.45), at('C6', 0), ln(hdr, '<NavLink href="/events">'), ln(hdr, '<NavLink href="/about">'));
// C6: Suspense around the NavLinks, its fallback, the fragment
A(hdr, '      <NavLink href="/events">', '      <Suspense\n      >\n', mid('C6', 0, 0.08), mid('C6', 0, 0.3), {before: true});
A(hdr, '<NavLink href="/events">', '  ', mid('C6', 0, 0.32), 0, {before: true, instant: true});
A(hdr, '<NavLink href="/about">', '  ', mid('C6', 0, 0.34), 0, {before: true, instant: true});
A(hdr, '<NavLink href="/about">About</NavLink>', '\n      </Suspense>', mid('C6', 0, 0.36), mid('C6', 0, 0.58));
A(hdr, 0, 'import { Suspense } from "react";\n', mid('C6', 0, 0.62), beatEnd('C6', 0) - 4);
A(hdr, '      <Suspense', '\n        fallback={\n            <Link href="/events">Events</Link>\n            <Link href="/about">About</Link>\n        }', mid('C6', 1, 0.04), beatEnd('C6', 1) - 4);
A(hdr, '        fallback={', '\n          <>', mid('C6', 2, 0.42), mid('C6', 2, 0.52));
A(hdr, '            <Link href="/about">About</Link>', '\n          </>', mid('C6', 2, 0.56), mid('C6', 2, 0.68));
focusLines(mid('C6', 2, 0.75), at('C7', 0), ln(hdr, '          <>'), ln(hdr, '          </>'));
const hdrSave15 = SV(hdr, mid('C7', 0, 0.15));
hdr.check(F.HEADER_S15, 's15 site-header');
focusLines(at('C8', 0), at('C8', 1), ln(hdr, '      <Suspense'));
// C9: delete "use client", save, put it back
const c9Nav = mid('C9', 0, 0.3);
DEL(nav, '"use client";\n\n', mid('C9', 0, 0.5), mid('C9', 0, 0.66), mid('C9', 0, 0.72));
const navSaveBroken = SV(nav, mid('C9B', 0, 0.04));
A(nav, 0, '"use client";\n\n', mid('C9B', 1, 0.5), mid('C9B', 1, 0.78));
const navSaveFixed = SV(nav, mid('C9B', 1, 0.88));
nav.check(F.NAV_LINK_S15, 's15 nav-link (after C9)');

// ---------- Chapter 4: filters in the address
const d2Evp = mid('D2', 2, 0.2);
focusLines(mid('D2', 2, 0.3), at('D3D', 0), ln(evp, 'export default function EventsPage()'));
// D4–D6: city-filter.tsx
const mCity = M('D4', 0, 0.03, 0.1, 0.15, 0.18, 0.34, 0.38, 15);
const cityOpen = mCity.enter + 2;
caret(CITY, cityOpen, mid('D4', 0, 0.42));
A(city, 0, '"use client";\n\nimport Link from "next/link";\nimport { useSearchParams } from "next/navigation";\n', mid('D4', 0, 0.42), beatEnd('D4', 0) - 4);
A(city, 1e9, '\nconst cities = ["Bengaluru", "Pune", "Delhi", "Hyderabad"];\n', mid('D4', 1, 0.1), beatEnd('D4', 1) - 4);
A(city, 1e9, '\nexport function CityFilter() {\n  const searchParams = useSearchParams();\n  const selected = searchParams.get("city");', mid('D4', 2, 0.1), beatEnd('D4', 2) - 4);
focusWord(mid('D5', 0, 0.05), at('D5', 1), word(city, 'searchParams.get("city")'));
A(city, 1e9, '\n\n  return (\n    <nav className="mt-4 flex gap-2">\n      {cities.map((city) => (\n        <Link', mid('D5', 1, 0.05), beatEnd('D5', 1) - 4);
A(city, 1e9, '\n          key={city}\n          href={`/events?city=${city}`}', mid('D5', 2, 0.1), beatEnd('D5', 2) - 4);
A(city, 1e9, '\n          aria-current={city === selected ? "true" : undefined}\n          className="rounded-full border px-3 py-1 aria-[current=true]:font-bold"', mid('D6', 0, 0.04), beatEnd('D6', 0) - 4);
A(city, 1e9, '\n        >\n          {city}\n        </Link>\n      ))}\n    </nav>\n  );\n}\n', mid('D6', 1, 0.08), mid('D6', 1, 0.84));
const citySave = SV(city, mid('D6', 1, 0.9));
city.check(F.CITY_FILTER_S16, 's16 city-filter');
// D7: CityFilter in the events page
const d7Evp = mid('D7', 0, 0.08);
A(evp, 'import { EventCard } from "@/components/event-card";\n', 'import { CityFilter } from "@/components/city-filter";\n', mid('D7', 0, 0.16), mid('D7', 0, 0.52));
A(evp, '<h1 className="text-3xl font-bold">Events</h1>', '\n      <CityFilter />', mid('D7', 0, 0.56), mid('D7', 0, 0.76));
const evpSave1 = SV(evp, mid('D7', 0, 0.86));
// D9: Suspense around CityFilter
A(evp, '      <CityFilter />', '      <Suspense fallback={<div className="h-24" />}>\n', mid('D9', 0, 0.3), mid('D9', 0, 0.56), {before: true});
A(evp, '<CityFilter />', '  ', mid('D9', 0, 0.58), 0, {before: true, instant: true});
A(evp, '<CityFilter />', '\n      </Suspense>', mid('D9', 0, 0.6), mid('D9', 0, 0.68));
A(evp, 0, 'import { Suspense } from "react";\n', mid('D9', 0, 0.72), mid('D9', 0, 0.86));
const evpSave2 = SV(evp, mid('D9', 0, 0.92));
// D10–D12: EventList below the page
A(evp, 1e9, '\nasync function EventList({\n  searchParams,', mid('D10', 0, 0.45), beatEnd('D10', 0) - 4);
A(evp, 1e9, '\n}: {\n  searchParams: Promise', mid('D10', 1, 0.1), beatEnd('D10', 1) - 4);
A(evp, 1e9, '<{ city?: string | string[] }>', mid('D10b', 0, 0.3), beatEnd('D10b', 0) - 4);
A(evp, 1e9, ';\n}) {', mid('D10b', 1, 0.3), mid('D10b', 1, 0.8));
focusWord(at('D10b', 2), at('D10b', 3), word(evp, 'city?: string | string[]'));
A(evp, 1e9, '\n  const { city } = await searchParams;', mid('D10b', 3, 0.15), beatEnd('D10b', 3) - 2);
A(evp, 1e9, '\n  const wanted = typeof city === "string"', mid('D11', 0, 0.15), beatEnd('D11', 0) - 4);
A(evp, 1e9, ' ? city.toLowerCase() : "";', mid('D11', 1, 0.35), beatEnd('D11', 1) - 4);
focusLines(at('D11', 2), at('D11b', 0), ln(evp, 'const wanted ='));
A(evp, 1e9, '\n  const list = events.filter(', mid('D11b', 0, 0.3), beatEnd('D11b', 0) - 4);
A(evp, 1e9, '\n    (event) => !wanted || event.city.toLowerCase() === wanted,\n  );', mid('D11b', 1, 0.1), mid('D11b', 1, 0.9));
A(evp, 1e9, '\n\n  if (list.length === 0) {\n    return <p className="mt-4">No events in {city}.</p>;\n  }', mid('D12', 0, 0.04), beatEnd('D12', 0) + 20);
const UL = '      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">\n        {events.map((event) => (\n          <li key={event.slug}>\n            <EventCard event={event} />\n          </li>\n        ))}\n      </ul>\n';
const d12Cut = mid('D12', 1, 0.42);
const cutPos = DEL(evp, UL, mid('D12', 1, 0.16), mid('D12', 1, 0.36), d12Cut);
A(evp, 1e9, '\n\n  return (', mid('D12', 1, 0.46), mid('D12', 1, 0.58));
const d12Paste = mid('D12', 1, 0.64);
P(evp, 1e9, '\n    <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">\n      {events.map((event) => (\n        <li key={event.slug}>\n          <EventCard event={event} />\n        </li>\n      ))}\n    </ul>', d12Paste);
R(evp, [evp.find('{events.map('), 7], '{list', mid('D12', 1, 0.7), mid('D12', 1, 0.74), mid('D12', 1, 0.82));
A(evp, 1e9, '\n  );\n}\n', mid('D12', 1, 0.86), beatEnd('D12', 1) - 2);
A(evp, cutPos, '      <EventList searchParams={searchParams} />\n', mid('D12', 2, 0.3), beatEnd('D12', 2) - 4);
// D13: the page's prop, a Suspense for EventList, save
A(evp, 'export default function EventsPage(', '{\n  searchParams,\n}: PageProps<"/events">', mid('D13', 0, 0.3), beatEnd('D13', 0) - 4);
A(evp, '      <EventList', '      <Suspense fallback={<p className="mt-4">Loading events…</p>}>\n', mid('D13', 1, 0.2), mid('D13', 1, 0.72), {before: true});
A(evp, '<EventList', '  ', mid('D13', 1, 0.74), 0, {before: true, instant: true});
A(evp, '<EventList searchParams={searchParams} />', '\n      </Suspense>', mid('D13', 1, 0.76), beatEnd('D13', 1) - 4);
const evpSave3 = SV(evp, mid('D13', 2, 0.08));
// D16–D18: search-box.tsx (first version: push)
const mSbox = M('D16', 1, 0.03, 0.1, 0.15, 0.18, 0.34, 0.38, 14);
const sboxOpen = mSbox.enter + 2;
caret(SBOX, sboxOpen, mid('D16', 1, 0.42));
A(sbox, 0, '"use client";\n\nimport { useRouter, useSearchParams } from "next/navigation";\n', mid('D16', 1, 0.42), beatEnd('D16', 1) - 4);
focusWord(mid('D16', 2, 0.35), at('D17', 0), word(sbox, '"next/navigation"'));
focusWord(mid('D17', 0, 0.05), at('D17', 1), word(sbox, 'useRouter'));
A(sbox, 1e9, '\nexport function SearchBox() {\n  const router = useRouter();\n  const searchParams = useSearchParams();', mid('D17', 1, 0.04), beatEnd('D17', 1) - 2);
A(sbox, 1e9, '\n\n  return (\n    <input\n      type="search"\n      aria-label="Search by city"\n      placeholder="Search by city"\n      className="mt-4 rounded border px-3 py-1"', mid('D17', 2, 0.04), beatEnd('D17', 2) - 4);
A(sbox, '      className="mt-4', '      defaultValue={searchParams.get("city") ?? ""}\n', mid('D17b', 0, 0.04), mid('D17b', 0, 0.55), {before: true});
focusWord(mid('D17b', 0, 0.6), at('D18', 0), word(sbox, '??'));
A(sbox, 1e9, '\n      onChange={(e) => router.push(`/events?city=${e.target.value}`)}\n    />\n  );\n}\n', mid('D18', 0, 0.06), beatEnd('D18', 0) - 4);
const sboxSave1 = SV(sbox, mid('D18', 1, 0.7));
const d18Evp = mid('D18', 2, 0.05);
A(evp, '        <CityFilter />', '        <SearchBox />\n', mid('D18', 2, 0.14), mid('D18', 2, 0.42), {before: true});
A(evp, 'import { CityFilter } from "@/components/city-filter";\n', 'import { SearchBox } from "@/components/search-box";\n', mid('D18', 2, 0.46), mid('D18', 2, 0.84));
const evpSave4 = SV(evp, mid('D18', 2, 0.92));
evp.check(F.EVENTS_S16, 's16 events page');
// D21–D23: debounce + replace
const d21Sbox = mid('D21', 0, 0.06);
A(sbox, '"use client";\n\n', 'import { useRef } from "react";\n', mid('D21', 0, 0.2), mid('D21', 0, 0.5));
A(sbox, '  const searchParams = useSearchParams();', '\n  const timer = useRef(0);', mid('D21', 0, 0.56), beatEnd('D21', 0) - 4);
focusLines(mid('D21', 1, 0.05), at('D21', 2), ln(sbox, 'const timer = useRef(0);'));
const onPos = DEL(sbox, 'onChange={(e) => router.push(`/events?city=${e.target.value}`)}', mid('D21', 2, 0.2), mid('D21', 2, 0.34), mid('D21', 2, 0.4));
A(sbox, onPos, 'onChange={(e) => {\n        const city = e.target.value.trim();', mid('D21', 2, 0.44), beatEnd('D21', 2) - 4);
A(sbox, 'const city = e.target.value.trim();', '\n        window.clearTimeout(timer.current);', mid('D22', 0, 0.12), beatEnd('D22', 0) - 4);
A(sbox, 'window.clearTimeout(timer.current);', '\n        timer.current = window.setTimeout(() => {\n\n        }, 300);', mid('D22', 1, 0.08), beatEnd('D22', 1) - 4);
focusLines(at('D22', 2), at('D23', 0), ln(sbox, 'window.clearTimeout'), ln(sbox, 'window.setTimeout'));
A(sbox, 'window.setTimeout(() => {\n', '          const href = city\n            ? `/events?city=${encodeURIComponent(city)}`\n            : "/events";', mid('D23', 0, 0.25), beatEnd('D23', 0) - 4);
focusWord(mid('D23', 1, 0.05), at('D23', 2), word(sbox, 'encodeURIComponent'));
A(sbox, '            : "/events";', '\n          router.replace(href, { scroll: false });', mid('D23', 2, 0.3), mid('D23', 2, 0.74));
A(sbox, '        }, 300);', '\n      }}', mid('D23', 2, 0.77), mid('D23', 2, 0.86));
const sboxSave2 = SV(sbox, mid('D23', 2, 0.93));
sbox.check(F.SEARCH_BOX_S16, 's16 search-box');
// D25 / D26: pointing back at the code
const d25City = mid('D25', 0, 0.3);
focusLines(mid('D25', 0, 0.4), at('D25', 1), ln(city, '        <Link'));
const d25Sbox = mid('D25', 1, 0.05);
focusLines(mid('D25', 1, 0.15), at('D26', 0), ln(sbox, 'router.replace('));
const d26Evp = mid('D26', 0, 0.05);
focusLines(mid('D26', 0, 0.14), at('D26', 1), ln(evp, '  searchParams,'));
const d26City = mid('D26', 1, 0.05);
focusWord(mid('D26', 1, 0.14), at('D26', 2), word(city, 'searchParams.get("city")'));

// ---------- Chapter 5: the help center
// E2: help, [...parts], page.tsx
const mHelp = M('E2', 0, 0.24, 0.3, 0.34, 0.37, 0.46, 0.5, 4);
const mParts = M('E2', 0, 0.56, 0.62, 0.66, 0.69, 0.86, 0.9, 10);
const mHelpPage = M('E2', 2, 0.42, 0.5, 0.56, 0.6, 0.86, 0.9, 8);
const helpOpen = mHelpPage.enter + 2;
caret(HPA, helpOpen, mid('E3', 0, 0.04));
A(helpA, 0, 'export default async function HelpPage({\n  params,\n}: PageProps<"/help/[...parts]">) {', mid('E3', 0, 0.04), beatEnd('E3', 0) - 4);
A(helpA, 1e9, '\n  const { parts } = await params;', mid('E3', 1, 0.04), beatEnd('E3', 1) + 12);
A(helpA, 1e9, '\n\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Parts: {parts.join(", ")}</h1>\n    </main>\n  );\n}\n', mid('E3', 2, 0.05), mid('E3', 2, 0.88));
const helpSave1 = SV(helpA, mid('E3', 2, 0.94));
// E5: rename [...parts] → [[...parts]] (the tab follows), fix the route in PageProps, parts = []
const FOLDER_MENU = ['New File…', 'New Folder…', '-', 'Cut', 'Copy', 'Paste', '-', 'Rename…', 'Delete'];
const mRename = M('E5', 1, 0.08, 0.2, 0.28, 0.34, 0.72, 0.82, 12);
const renamed = mRename.enter;
const helpB = makeDoc(HPB, helpA.text());
const fixOpen = A(helpB, '<"/help/', '[', mid('E5', 2, 0.5), mid('E5', 2, 0.56));
const fixClose = A(helpB, '...parts]', ']', mid('E5', 2, 0.62), mid('E5', 2, 0.68));
void fixOpen;
A(helpB, 'const { parts', ' = []', mid('E5', 3, 0.42), mid('E5', 3, 0.62));
const helpSave2 = SV(helpB, mid('E5', 3, 0.82));
// E6/E7: lib/help.ts
const foldComp = mid('E6', 0, 0.04);
const mLib = M('E6', 0, 0.1, 0.16, 0.2, 0.23, 0.33, 0.37, 7);
const libOpen = mLib.enter + 2;
caret(HLIB, libOpen, mid('E6', 0, 0.4));
A(hlib, 0, 'export type HelpEntry = {\n  parts: string[];\n  title: string;\n  body: string;\n};\n', mid('E6', 0, 0.4), beatEnd('E6', 0) - 4);
A(hlib, 1e9, '\nexport const helpPages: HelpEntry[] = [\n  {\n    parts: [],\n    title: "Help center",\n    body: "Pick a topic below.",\n  },', mid('E6', 1, 0.04), beatEnd('E6', 1) - 4);
const e6Paste = mid('E6', 2, 0.42);
P(hlib, 1e9, '\n  {\n    parts: ["tickets"],\n    title: "Tickets",\n    body: "Buying and changing tickets.",\n  },\n  {\n    parts: ["tickets", "refunds"],\n    title: "Refunds",\n    body: "Cancel up to a day before the event.",\n  },\n  {\n    parts: ["tickets", "transfers"],\n    title: "Transfers",\n    body: "Send your seat to a friend.",\n  },\n  {\n    parts: ["organizers"],\n    title: "Organizers",\n    body: "Running an event of your own.",\n  },\n];\n', e6Paste);
A(hlib, 1e9, '\nexport function getHelpPage(parts: string[]) {', mid('E7', 0, 0.08), beatEnd('E7', 0) - 4);
A(hlib, 1e9, '\n  const path = parts.join("/");\n  return helpPages.find((page) => page.parts.join("/") === path);\n}\n', mid('E7', 1, 0.06), mid('E7', 1, 0.92));
const libSave = SV(hlib, mid('E7', 2, 0.04)); // not voiced: RETAKE-QUEUE V02NB E7
focusLines(mid('E7', 2, 0.1), at('E8', 0), ln(hlib, 'return helpPages.find'));
hlib.check(F.HELP_LIB_S17, 's17 lib/help');
// E8–E10: the real help page
const e8Help = mid('E8', 0, 0.05);
A(helpB, 0, 'import Link from "next/link";\nimport { notFound } from "next/navigation";\nimport { getHelpPage, helpPages } from "@/lib/help";\n\n', mid('E8', 0, 0.14), beatEnd('E8', 0) - 4);
A(helpB, '  const { parts = [] } = await params;', '\n  const page = getHelpPage(parts);\n  if (!page) notFound();', mid('E8', 1, 0.2), beatEnd('E8', 1) - 4);
R(helpB, 'Parts: {parts.join(", ")}', '{page.title}', mid('E8', 2, 0.12), mid('E8', 2, 0.22), mid('E8', 2, 0.45));
A(helpB, '{page.title}</h1>', '\n      <p className="mt-4">{page.body}</p>', mid('E8', 2, 0.5), beatEnd('E8', 2) - 4);
A(helpB, '{page.body}</p>', '\n      {parts.length === 0 && (', mid('E9', 0, 0.45), beatEnd('E9', 0) - 4);
focusWord(mid('E9', 1, 0.05), at('E9', 2), word(helpB, '&&'));
A(helpB, '{parts.length === 0 && (', '\n        <ul className="mt-4 space-y-1">\n          {helpPages.slice(1).map((topic) => (\n            <li key={topic.title}>\n              <Link\n                className="underline"\n                href={`/help/${topic.parts.join("/")}`}\n              >\n                {topic.title}\n              </Link>\n            </li>\n          ))}\n        </ul>\n      )}', mid('E9', 2, 0.03), beatEnd('E9', 2) - 4);
A(helpB, 'export default async function HelpPage', 'export function generateStaticParams() {\n', mid('E10', 0, 0.55), beatEnd('E10', 0) - 4, {before: true});
A(helpB, 'export function generateStaticParams() {\n', '  return helpPages.map((page) => ({ parts: page.parts }));\n}\n\n', mid('E10', 1, 0.04), mid('E10', 1, 0.72));
const helpSave3 = SV(helpB, mid('E10', 1, 0.84));
const mHLoad = M('E10', 2, 0.04, 0.1, 0.14, 0.17, 0.3, 0.33, 11);
const hloadOpen = mHLoad.enter + 2;
caret(HLOAD, hloadOpen, mid('E10', 2, 0.36));
A(hload, 0, 'export default function Loading() {\n  return <p className="p-8">Loading help…</p>;\n}\n', mid('E10', 2, 0.36), mid('E10', 2, 0.9));
const hloadSave = SV(hload, mid('E10', 2, 0.95));
hload.check(F.HELP_LOADING_S17, 's17 help loading');
// fix round v3-r1 (review S1, the 22 s E12 still): while the voice explains why HelpTrail needs a hook, the help page is
// shown: the <main> the trail goes into, then the page's own params (a page gets them; HelpTrail is not a page), then
// the `await params` a client component can't do.
const e12Help = mid('E12', 0, 0.35);
focusLines(e12Help + 12, at('E12', 1), ln(helpB, '<main className="p-8">'));
focusLines(at('E12', 1), mid('E12', 1, 0.38), ln(helpB, 'export default async function HelpPage'), ln(helpB, '}: PageProps<"/help/[[...parts]]">'));
focusLines(mid('E12', 1, 0.38), mid('E12', 1, 0.8), ln(helpB, 'const { parts = [] } = await params;'));
// E12/E13: help-trail.tsx
const mTrail = M('E12', 2, 0.04, 0.1, 0.15, 0.18, 0.36, 0.4, 14);
const trailOpen = mTrail.enter + 2;
caret(TRAIL, trailOpen, mid('E12', 2, 0.42));
A(trail, 0, '"use client";\n\nimport { useParams } from "next/navigation";\n', mid('E12', 2, 0.42), beatEnd('E12', 2) - 4);
A(trail, 1e9, '\nexport function HelpTrail() {\n  const { parts = [] } = useParams', mid('E13', 0, 0.06), beatEnd('E13', 0) - 4);
A(trail, 1e9, '<{ parts?: string[] }>();', mid('E13', 1, 0.3), beatEnd('E13', 1) - 4);
A(trail, 1e9, '\n\n  return <p className="mb-4 text-sm">{["help", ...parts].join(" > ")}</p>;\n}\n', mid('E13', 2, 0.1), mid('E13', 2, 0.88));
const trailSave = SV(trail, mid('E13', 2, 0.94));
trail.check(F.HELP_TRAIL_S17, 's17 help-trail');
focusWord(mid('E13', 3, 0.05), at('E14', 0), word(trail, '...parts'));
// E14: HelpTrail in the page; Help in the header
const e14Help = mid('E14', 0, 0.04);
A(helpB, '<main className="p-8">', '\n      <HelpTrail />', mid('E14', 0, 0.1), mid('E14', 0, 0.26));
A(helpB, 'import { getHelpPage, helpPages } from "@/lib/help";\n', 'import { HelpTrail } from "@/components/help-trail";\n', mid('E14', 0, 0.28), mid('E14', 0, 0.56));
const helpSave4 = SV(helpB, mid('E14', 0, 0.6));
helpB.check(F.HELP_PAGE_S17, 's17 help page');
const e14Hdr = mid('E14', 1, 0.04);
// fix round v3-r1 (review S2, the 27 s E14B → E15 still): "a fixed name first, then single square brackets, then a
// catch-all" opens past, [slug] and [[...parts]] in turn (with the existing tree highlights); "typed routes … check every
// Link address" lights the help page's Link href. Back on site-header.tsx under the review card (continuity with V02NC).
const e15Past = mid('E15', 0, 0.5) + 6;
const e15Slug = mid('E15', 0, 0.68) + 6;
const e15Help = mid('E15', 0, 0.84) + 6;
focusLines(at('E15', 2) + 10, beatEnd('E15', 2) - 4, ln(helpB, '<Link'), ln(helpB, 'href={`/help/${topic.parts.join("/")}`}'));
A(hdr, '        <NavLink href="/about">About</NavLink>', '\n        <NavLink href="/help">Help</NavLink>', mid('E14', 1, 0.1), mid('E14', 1, 0.36));
A(hdr, '            <Link href="/about">About</Link>', '\n            <Link href="/help">Help</Link>', mid('E14', 1, 0.4), mid('E14', 1, 0.62));
const hdrSave17 = SV(hdr, mid('E14', 1, 0.7));
hdr.check(F.HEADER_S17, 's17 site-header');

/** Red squiggles worked out from the text on screen: E5, the route in PageProps no longer matches the renamed folder. */
const wordIn = (text: string, needle: string): Squiggle | null => {
  const i = text.indexOf(needle);
  if (i < 0) return null;
  const head = text.slice(0, i).split('\n');
  const col = head[head.length - 1].length;
  return {line: head.length, from: col, to: col + needle.length};
};
const squiggleFn = (d: string, f: number, text: string): Squiggle[] => {
  if (d === HPB && f >= renamed + 10 && f < fixClose.typeTo) {
    const q = wordIn(text, '"/help/[...parts]"') ?? wordIn(text, '"/help/[[...parts]"');
    return q ? [q] : [];
  }
  return [];
};

// =====================================================================================================================
// File tree (part 1's tree; [slug] folds at C1, components at E6)
// =====================================================================================================================
const NODES: FsNode[] = [
  ...['.next', 'app', 'app/about', 'app/events', 'app/events/past', SL, `${SL}/schedule`, `${SL}/speakers`, 'components', 'lib', 'node_modules', 'public'].map((p) => ({path: p, dir: true})),
  ...[ABOUT, PAST, SLUG, LOAD, NF, SCHED, SPK, SLAY, EVP, 'app/favicon.ico', CSS, LAY, HOME, CARD, SAVEB, HDR, NOTES, TABS, DATA].map((p) => ({path: p})),
  ...['.gitignore', 'AGENTS.md', 'eslint.config.mjs', 'next-env.d.ts', 'next.config.ts', 'package-lock.json', 'package.json', 'README.md', 'tsconfig.json'].map((p) => ({path: p})),
  {path: NAV, naming: mNav},
  {path: CITY, naming: mCity},
  {path: SBOX, naming: mSbox},
  {path: HDIR, dir: true, naming: mHelp},
  {path: PA, dir: true, naming: mParts, gone: mRename.click},
  {path: HPA, naming: mHelpPage, gone: mRename.click},
  {path: PB, dir: true, naming: mRename},
  {path: HPB, from: mRename.click},
  {path: HLIB, naming: mLib},
  {path: HLOAD, naming: mHLoad},
  {path: TRAIL, naming: mTrail},
];
const foldSlug = mid('C1', 2, 0.34);
const TREE = makeTree(NODES, ['app', 'app/events', SL, 'components', 'lib'], {
  [SL]: [[foldSlug, false]],
  components: [[foldComp, false]],
});
const MENUS: TreeMenuSpec[] = [
  {m: mNav, path: 'components', item: 0, items: NEW_MENU},
  {m: mCity, path: 'components', item: 0, items: NEW_MENU},
  {m: mSbox, path: 'components', item: 0, items: NEW_MENU},
  {m: mHelp, path: 'app', item: 1, items: NEW_MENU},
  {m: mParts, path: HDIR, item: 1, items: NEW_MENU},
  {m: mHelpPage, path: PA, item: 0, items: NEW_MENU},
  {m: mRename, path: PA, item: 7, items: FOLDER_MENU},
  {m: mLib, path: 'lib', item: 0, items: NEW_MENU},
  {m: mHLoad, path: PB, item: 0, items: NEW_MENU},
  {m: mTrail, path: 'components', item: 0, items: NEW_MENU},
];
const TREE_FOCUS: Span<string>[] = [
  {from: mParts.enter + 4, to: at('E2', 2), v: PA},
  {from: mid('E15', 0, 0.5), to: mid('E15', 0, 0.68), v: 'app/events/past'},
  {from: mid('E15', 0, 0.68), to: mid('E15', 0, 0.84), v: SL},
  {from: mid('E15', 0, 0.84), to: at('E15', 2), v: PB},
];

// =====================================================================================================================
// Tabs and the active document (the tab list is the one part 1 ended with)
// =====================================================================================================================
const OPENED: [string, number][] = [
  [PKG, -1], [HOME, -1], [EVP, -1], [LAY, -1], [DATA, -1], [CARD, -1], [CSS, -1], [SAVEB, -1], [ABOUT, -1], [PAST, -1], [HDR, -1], [SLUG, -1],
  [CFG, -1], [LOAD, -1], [NF, -1], [SCHED, -1], [SPK, -1], [NOTES, -1], [SLAY, -1], [TABS, -1],
  [NAV, navOpen], [CITY, cityOpen], [SBOX, sboxOpen], [HPA, helpOpen], [HPB, renamed], [HLIB, libOpen], [HLOAD, hloadOpen], [TRAIL, trailOpen],
];
const CLOSED: [string, number][] = [[HPA, renamed]];
const ACTIVE: [number, string | null][] = [
  [0, SLUG], [a2Tabs, TABS], [b4Card, CARD], [c1Hdr, HDR], [navOpen, NAV], [c5Hdr, HDR], [c9Nav, NAV], [d2Evp, EVP], [cityOpen, CITY],
  [d7Evp, EVP], [sboxOpen, SBOX], [d18Evp, EVP], [d21Sbox, SBOX], [d25City, CITY], [d25Sbox, SBOX], [d26Evp, EVP], [d26City, CITY],
  [helpOpen, HPA], [renamed, HPB], [libOpen, HLIB], [e8Help, HPB], [hloadOpen, HLOAD], [trailOpen, TRAIL], [e14Help, HPB], [e14Hdr, HDR],
  [e12Help, HPB], [e15Past, PAST], [e15Slug, SLUG], [e15Help, HPB], [at('R1', 0), HDR],
];
const DOCS: Record<string, Doc> = {
  [PKG]: pkg, [HOME]: home, [EVP]: evp, [LAY]: lay, [CSS]: css, [DATA]: data, [CARD]: card, [SAVEB]: sb, [CFG]: cfg, [ABOUT]: about, [PAST]: past,
  [HDR]: hdr, [SLUG]: slug, [LOAD]: load, [NF]: nf, [SCHED]: sched, [SPK]: spk, [NOTES]: notes, [SLAY]: slay, [TABS]: tabsDoc,
  [NAV]: nav, [CITY]: city, [SBOX]: sbox, [HPA]: helpA, [HPB]: helpB, [HLIB]: hlib, [HLOAD]: hload, [TRAIL]: trail,
};
export const V02NB_FAST_TYPING = fastTyping(DOCS);
const TABS_M = makeTabs(DOCS, OPENED, CLOSED, ACTIVE, MODES);

/** Typing or a save that runs past the end of the scene it started in (G7 r1 of V02NA: nothing may spill). */
const sceneOf = (f: number) => {
  let id = timing.scenes[0].id;
  for (const s of timing.scenes) if (s.from <= f) id = s.id;
  return id;
};
export const V02NB_SPILL: string[] = [];
for (const d of Object.values(DOCS)) {
  for (const s of d.list) if (sceneOf(s.selectFrom ?? s.typeFrom) !== sceneOf(s.typeTo)) V02NB_SPILL.push(`${d.name} edit @${s.typeFrom} "${s.ins.slice(0, 24).replace(/\n/g, '⏎')}" ${sceneOf(s.typeFrom)}→${sceneOf(s.typeTo)}`);
  for (const sv of d.saves) {
    const prev = d.list.filter((s) => s.typeTo <= sv).pop();
    if (prev && sv !== hdrSave15 && sv !== navSaveBroken /* C9 → C9B: the save is the pause point's answer */ && sceneOf(prev.selectFrom ?? prev.typeFrom) !== sceneOf(sv) && sceneOf(sv) !== sceneOf(prev.typeTo)) V02NB_SPILL.push(`${d.name} save @${sv} in ${sceneOf(sv)}, edit in ${sceneOf(prev.typeFrom)}`);
  }
}

// =====================================================================================================================
// The editor's terminal panel: 1 = the dev server (stopped for production in B1, back in B7), 2 = builds (D8 on)
// =====================================================================================================================
const P1 = '~/projects/event-desk $ ';
const lines = (t: string) => t.replace(/\n+$/, '').split('\n');
function typeSpanOf(from: number, chars: number, latest: number) {
  return {from, to: Math.min(from + Math.ceil((chars / 14) * 30), Math.max(from + chars, latest))};
}
// Fix round v3-r1 (publish-review-v3 M1): only the real dev banner (T_DEV up to its first blank line). The rest of T_DEV is
// part 1's old request/error log; showing it after `npm run dev` made the app look broken (B7, C1, D8).
const DEV_BANNER = lines(F.T_DEV).slice(0, lines(F.T_DEV).indexOf(''));
const DEV_HEAD = ['', '> event-desk@0.1.0 dev', '> next dev', ''];
const DEV_OUT = [...DEV_HEAD, ...DEV_BANNER];
const b1Stop = mid('B1', 1, 0.72);
const b1Build = typeSpanOf(mid('B1', 2, 0.04), 13, mid('B1', 2, 0.2));
const b1BuildEnter = mid('B1', 2, 0.24);
const b1Start = typeSpanOf(mid('B1', 2, 0.6), 13, mid('B1', 2, 0.74));
const b1StartEnter = mid('B1', 2, 0.78);
const b7Stop = mid('B7', 0, 0.25);
const b7Dev = typeSpanOf(mid('B7', 0, 0.42), 11, mid('B7', 0, 0.62));
const b7DevEnter = mid('B7', 0, 0.68);
const PANEL_DEV: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: -3, typeFrom: -3, typeTo: -2, enter: -2},
  {kind: 'out', lines: DEV_OUT, from: -1},
  {kind: 'out', lines: ['^C'], from: b1Stop},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: b1Stop + 3, typeFrom: b1Build.from, typeTo: b1Build.to, enter: b1BuildEnter},
  {kind: 'out', lines: ['', ...lines(F.T_B1)], from: b1BuildEnter + 6, to: mid('B1', 2, 0.52)},
  {kind: 'cmd', prompt: P1, text: 'npm run start', show: mid('B1', 2, 0.55), typeFrom: b1Start.from, typeTo: b1Start.to, enter: b1StartEnter},
  {kind: 'out', lines: ['', '> event-desk@0.1.0 start', '> next start', '', ...lines(F.T_START)], from: b1StartEnter + 8},
  {kind: 'out', lines: ['^C'], from: b7Stop},
  {kind: 'cmd', prompt: P1, text: 'npm run dev', show: b7Stop + 3, typeFrom: b7Dev.from, typeTo: b7Dev.to, enter: b7DevEnter},
  {kind: 'out', lines: DEV_HEAD, from: b7DevEnter + 6},
  {kind: 'out', lines: DEV_BANNER, from: b7DevEnter + 18, to: b7DevEnter + 30},
];
const d8Build = typeSpanOf(mid('D8', 0, 0.5), 13, mid('D8', 0, 0.72));
const d8Enter = at('D8B', 0) + 8; // "Press enter" (after the pause point)
const d9Up = mid('D9', 1, 0.18);
const d9Enter = mid('D9', 1, 0.3);
const d14Up = mid('D14B', 2, 0.08);
const d14Enter = mid('D14B', 2, 0.16);
const e14bUp = mid('E14B', 0, 0.5);
const e14bEnter = mid('E14B', 0, 0.58);
const PANEL_BUILD: TermStep[] = [
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: -3, typeFrom: d8Build.from, typeTo: d8Build.to, enter: d8Enter},
  {kind: 'out', lines: ['', ...lines(F.T_D8)], from: d8Enter + 6, to: d8Enter + 50},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: d8Enter + 54, typeFrom: d9Up, typeTo: d9Up, enter: d9Enter},
  {kind: 'out', lines: ['', ...lines(F.T_D9)], from: d9Enter + 6, to: d9Enter + 40},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: d9Enter + 46, typeFrom: d14Up, typeTo: d14Up, enter: d14Enter},
  {kind: 'out', lines: ['', ...lines(F.T_D14)], from: d14Enter + 6, to: d14Enter + 40},
  {kind: 'cmd', prompt: P1, text: 'npm run build', show: d14Enter + 46, typeFrom: e14bUp, typeTo: e14bUp, enter: e14bEnter},
  {kind: 'out', lines: ['', ...lines(F.T_S17)], from: e14bEnter + 6, to: e14bEnter + 44},
  {kind: 'cmd', prompt: P1, text: '', show: e14bEnter + 50, typeFrom: 1e9, typeTo: 1e9, enter: 1e9},
];
const b1Node = mid('B1', 1, 0.22);
const d8Zsh = mid('D8', 0, 0.3);
const PANEL_ACTIVE: [number, number][] = [[0, 1], [b1Node, 0], [d8Zsh, 1]];
/** Rows under the line containing `needle` (wrapped at the panel's width), plus the prompt that follows. */
const PANEL_COLS = 86;
const rowsBelow = (text: string, needle: string, exact = false) => {
  const ls = ['', ...lines(text)];
  const i = ls.findIndex((l) => (exact ? l.trim() === needle.trim() : l.includes(needle)));
  return ls.slice(i + 1).reduce((n, l) => n + Math.max(1, Math.ceil(l.length / PANEL_COLS)), 0) + 1;
};
const PANEL_TOP_ROW = 3; // the line we talk about sits this many rows under the panel's top
const PANEL_VIS = 14;
const scrollFor = (text: string, needle: string, exact = false) => Math.max(0, rowsBelow(text, needle, exact) - (PANEL_VIS - 1 - PANEL_TOP_ROW));
const PANEL_FOCUS: Span<string>[] = [
  {from: at('B7', 1) + 6, to: mid('B7', 1, 0.7), v: '- Local:'},
  {from: mid('D8B', 0, 0.45), to: at('D8B', 2), v: 'Error: Route "/events"'},
  {from: at('D8B', 2), to: mid('D8B', 2, 0.5), v: '[stream]'},
  {from: mid('D8B', 2, 0.5), to: beatEnd('D8B', 2), v: '[block]'},
  {from: mid('D9', 1, 0.55), to: mid('D9', 2, 0.15), v: '=├ ○ /events'},
  {from: mid('D14B', 2, 0.35), to: at('D15', 0), v: '=├ ◐ /events'},
  {from: at('E14B', 1), to: mid('E14B', 1, 0.5), v: '├ ○ /help'}, // both /help and /help/tickets (contains-match)
  {from: mid('E14B', 1, 0.5), to: at('E14B', 2), v: '[+3 more paths]'}, // + the other three = five
  {from: at('E14B', 2), to: mid('E14B', 2, 0.75), v: '◐ /help/[[...parts]]'},
];
const PANEL_SCROLL: [number, number][] = [
  [0, 0],
  [d8Enter + 52, scrollFor(F.T_D8, 'Error: Route "/events"')],
  [at('D9', 1), 0],
  [d9Enter + 44, scrollFor(F.T_D9, '├ ○ /events', true)],
  [at('D14B', 2), 0],
  [d14Enter + 44, scrollFor(F.T_D14, '├ ◐ /events', true)],
  [at('D15', 0) + 20, 0],
  [at('E14B', 0), 0],
  [e14bEnter + 42, scrollFor(F.T_S17, '◐ /help/[[...parts]]')],
  [at('E15', 0) + 20, 0],
];

// =====================================================================================================================
// Browser: real captures, the address bar, one focus box
// =====================================================================================================================
const V = (n: string) => `lessons/V02NB/${n}.png`;
const VA = (n: string) => `lessons/V02NA/${n}.png`; // part 1's s14 captures (the same app state)
const U = 'localhost:3000';
const VIEW_1280: Rect = {x: 0, y: 0, w: 1280, h: 800};
const F640 = VIEW_640_FULL; // the whole 640×800 capture, where the dev badge or the dev overlay matters
const HP = {home: {x: 37, y: 28}, events: {x: 100, y: 28}, about: {x: 162, y: 28}, help: {x: 217, y: 28}};
const TAB_PT = {overview: {x: 67, y: 157}, schedule: {x: 152, y: 157}, speakers: {x: 236, y: 157}};
const TAB_REST = {x: 360, y: 152}; // empty space right of the tabs (the pointer waits there during a pause point)
const CARD_PT = {meetup: {x: 101, y: 170}};
const CARD_PT16 = {meetup: {x: 120, y: 270}}; // with the chips and the search box (s16, s17)
const CHIP = {pune: {x: 170, y: 158}};
const CHIP16 = {pune: {x: 170, y: 208}}; // under the search box
const BOX = {x: 128, y: 158};
const sp = (view: Rect, p: {x: number; y: number}) => inSplit(view, p.x, p.y);
/** C9B: the overlay's message and code frame (640 coordinates of the 2x capture c9-overlay.png). */
const VIEW_TRAIL: Rect = {x: 0, y: 0, w: 320, h: 360}; // the help trail + topic, 2x (E14, Z1)
const VIEW_CARD: Rect = {x: 0, y: 0, w: 400, h: 450}; // the private window's chips + card, 1.6x (D14B)
const VIEW_404: Rect = {x: 100, y: 330, w: 440, h: 140}; // the 404 line of a 640 capture (E4B, E11B)
const C9_VIEW: Rect = {x: 50, y: 140, w: 540, h: 560};
const C9_MSG: Rect = {x: 68, y: 180, w: 496, h: 104}; // the red message, measured from the capture pixels (2x: 148–1110 × 372–560)
const fb = (p: {x: number; y: number}) => inBrowser(BR_FULL, VIEW_1280, p.x, p.y);

const URLS: UrlStep[] = [{at: 0, text: U + '/events/react-meetup'}];
const URL_TYPING: Span<boolean>[] = [];
let curUrl = U + '/events/react-meetup';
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
// A1
const a1Sched = mid('A1', 1, 0.4);
setUrl(a1Sched + 4, U + '/events/react-meetup/schedule');
const a1Ov = mid('A1', 1, 0.75);
setUrl(a1Ov + 4, U + '/events/react-meetup');
// A3: the note, then Schedule (anchor tabs: a full page load)
const a3Note = {from: mid('A3', 0, 0.2), to: mid('A3', 0, 0.85)};
const a3Sched = mid('A3B', 0, 0.14); // after the pause point
setUrl(a3Sched + 4, U + '/events/react-meetup/schedule');
// A4: DevTools
const devOpen = mid('A4', 1, 0.5);
const netClick = mid('A4', 1, 0.82);
// A5: Speakers (anchor)
const a5Spk = mid('A5', 0, 0.55);
setUrl(a5Spk + 4, U + '/events/react-meetup/speakers');
// A6: Overview (soft), reload, clear, the note again, Schedule (soft)
const a6Ov = mid('A6', 1, 0.1);
setUrl(a6Ov + 4, U + '/events/react-meetup');
const a6Reload = mid('A6', 1, 0.3);
const a6Clear = mid('A6', 1, 0.5);
const a6Note = {from: mid('A6', 1, 0.62), to: mid('A6', 1, 0.9)};
const a6Sched = mid('A6B', 0, 0.14); // after the pause point
setUrl(a6Sched + 4, U + '/events/react-meetup/schedule');
// A8: right-click Speakers
const a8Menu = mid('A8', 0, 0.35);
// B2/B3 (production)
const b2Clear = mid('B2', 0, 0.3); // "clear the list"
const b2Enter = editUrl(mid('B2', 0, 0.55), U, mid('B2', 0, 0.62), '/events', at('B2B', 0) + 8); // Enter after the pause point
const b3Clear = mid('B3', 0, 0.3);
const b3Click = mid('B3', 0, 0.85);
setUrl(b3Click + 4, U + '/events/react-meetup');
// C7: Events, React Meetup, About
const c7Events = mid('C7', 0, 0.36);
setUrl(c7Events + 4, U + '/events');
const c7Meetup = mid('C7', 1, 0.2);
setUrl(c7Meetup + 4, U + '/events/react-meetup');
const c7About = mid('C7', 1, 0.62);
setUrl(c7About + 4, U + '/about');
// D2: Events; ?city=Pune typed (not entered), then deleted
const d2Events = mid('D2', 0, 0.1);
setUrl(d2Events + 4, U + '/events');
URLS.push({at: mid('D2', 0, 0.55), to: mid('D2', 0, 0.8), text: U + '/events?city=Pune', from: U + '/events'});
URLS.push({at: mid('D2', 1, 0.2), to: mid('D2', 1, 0.4), text: U + '/events', from: U + '/events?city=Pune'});
URL_TYPING.push({from: mid('D2', 0, 0.5), to: mid('D2', 1, 0.42), v: true});
// D7: Pune; D13: Pune again
const d7Pune = mid('D7', 1, 0.55);
setUrl(d7Pune + 4, U + '/events?city=Pune');
const d13Pune = mid('D13', 2, 0.4);
// D14: the private window
const d14Open = mid('D14B', 0, 0.12);
const d14Close = mid('D14B', 1, 0.85);
// D19: Home, Events, type Delhi (push: one address per letter), Back
const d19Home = mid('D19', 0, 0.1);
setUrl(d19Home + 4, U);
const d19Events = mid('D19', 0, 0.42);
setUrl(d19Events + 4, U + '/events');
const d19Box = mid('D19', 0, 0.6);
const d19Type = {from: mid('D19', 0, 0.68), to: mid('D19', 0, 0.94)};
'Delhi'.split('').forEach((_, i) => setUrl(Math.round(d19Type.from + ((i + 1) / 5) * (d19Type.to - d19Type.from)), U + '/events?city=' + 'Delhi'.slice(0, i + 1)));
const d19Back = mid('D19B', 0, 0.14); // after the pause point
setUrl(d19Back + 4, U + '/events?city=Delh');
// D24: Home, Events, type Delhi (replace after 300 ms), Back
const d24Home = mid('D24', 0, 0.1);
setUrl(d24Home + 4, U);
const d24Events = mid('D24', 0, 0.26);
setUrl(d24Events + 4, U + '/events');
const d24Box = mid('D24', 0, 0.42);
const d24Type = {from: mid('D24', 0, 0.48), to: mid('D24', 0, 0.72)};
setUrl(d24Type.to + 9, U + '/events?city=Delhi');
const d24Back = mid('D24B', 0, 0.14); // after the pause point
setUrl(d24Back + 4, U);
// E4: three addresses
const e4Enter1 = editUrl(mid('E4', 0, 0.06), U, mid('E4', 0, 0.1), '/help/tickets/refunds', mid('E4', 0, 0.36));
const e4Enter2 = editUrl(mid('E4', 1, 0.05), U + '/help/tickets', mid('E4', 1, 0.2), '', mid('E4', 1, 0.24));
const e4Enter3 = editUrl(mid('E4', 2, 0.1), U + '/help', mid('E4', 2, 0.3), '', at('E4B', 0) + 8); // Enter after the pause point
// E11: /help (Enter), Refunds, /help/tickets/nothing
const e11Enter1 = editUrl(mid('E11', 0, 0.08), U + '/help', mid('E11', 0, 0.12), '', mid('E11', 0, 0.2));
const e11Ref = mid('E11', 0, 0.78);
setUrl(e11Ref + 4, U + '/help/tickets/refunds');
const e11Enter2 = editUrl(mid('E11', 1, 0.5), U + '/help/tickets/', mid('E11', 1, 0.58), 'nothing', at('E11B', 0) + 8); // Enter after the pause point
// E14: /help/tickets/refunds
const e14Enter = editUrl(mid('E14', 0, 0.64), U + '/help/tickets/', mid('E14', 0, 0.68), 'refunds', mid('E14', 0, 0.88));
// Z1
const z1Events = mid('Z1', 0, 0.35);
setUrl(z1Events + 4, U + '/events');
const z1Card = mid('Z1', 0, 0.6);
setUrl(z1Card + 4, U + '/events/react-meetup');
const z1Sched = mid('Z1', 0, 0.85);
setUrl(z1Sched + 4, U + '/events/react-meetup/schedule');
const z1Events2 = mid('Z1', 1, 0.2);
setUrl(z1Events2 + 4, U + '/events');
const z1Pune = mid('Z1', 1, 0.42);
setUrl(z1Pune + 4, U + '/events?city=Pune');
const z1Box = mid('Z1', 1, 0.6);
const z1Type = {from: mid('Z1', 1, 0.66), to: mid('Z1', 1, 0.86)};
setUrl(z1Type.to + 9, U + '/events?city=Delhi');
const z1Help = mid('Z1', 2, 0.25);
setUrl(z1Help + 4, U + '/help');
const z1Topic = mid('Z1', 2, 0.7);
setUrl(z1Topic + 4, U + '/help/tickets/refunds');
URLS.sort((a, b) => a.at - b.at);

const SHOTS: Shot[] = [
  [0, VA('d22-overview-empty'), VIEW_640, S640],
  [a1Sched + 6, VA('d22-schedule-empty'), VIEW_640, S640],
  [a1Ov + 6, VA('d22-overview-empty'), VIEW_640, S640],
  [a3Note.to, V('a3-note-typed'), VIEW_640, S640],
  [a3Sched + 2, null, VIEW_640, S640], // a full page load: the window goes blank for a moment
  [a3Sched + 10, V('a3-anchor-schedule'), VIEW_640, S640],
  [mid('A4', 0, 0.6), V('a4-schedule-wide'), {x: 0, y: 0, w: 1280, h: 740}, S1280], // the unexplained Insight badge cropped
  [a5Spk + 2, null, VIEW_1280, S1280],
  [a5Spk + 10, V('a5-anchor-speakers'), VIEW_1280, S1280],
  [at('A6', 0), V('a5-anchor-speakers'), VIEW_640, S1280], // split: the left part of the same capture
  [a6Ov + 6, VA('d22-overview-empty'), VIEW_640, S640],
  [a6Reload + 2, null, VIEW_640, S640],
  [a6Reload + 10, VA('d22-overview-empty'), VIEW_640, S640],
  [a6Note.to, V('a3-note-typed'), VIEW_640, S640],
  [a6Sched + 6, V('a6-link-schedule'), VIEW_640, S640],
  [at('B2', 0), V('a6-link-schedule'), VIEW_640, S640],
  [b2Enter + 2, null, VIEW_1280, S1280],
  [b2Enter + 10, V('b2-prod-events'), VIEW_1280, S1280],
  [b3Click + 6, V('b3-prod-event'), VIEW_1280, S1280],
  [at('C1', 0), VA('d22-overview-empty'), VIEW_640, S640], // back on the dev server, DevTools closed
  [c7Events + 6, V('c7-events-bold'), VIEW_640, S640],
  [c7Meetup + 6, V('c7-event-events-bold'), VIEW_640, S640],
  [c7About + 6, V('c7-about-bold'), VIEW_640, S640],
  [navSaveBroken + 15, V('c9-overlay'), C9_VIEW, S640], // zoomed to the message: readable at 1080p
  [navSaveFixed + 15, V('c9-fixed'), VIEW_640, S640],
  [d2Events + 6, V('c7-events-bold'), VIEW_640, S640],
  [evpSave1 + 15, V('d7-chips'), F640, S640],
  [d7Pune + 6, V('d7-pune'), F640, S640],
  [evpSave2 + 15, V('d7-pune'), VIEW_640, S640], // the Suspense fix is saved: the red badge goes (the 720-px crop)
  [evpSave3 + 15, V('d13-pune-filtered'), VIEW_640, S640], // the server filters on the save; the Pune click keeps it
  [d19Home + 6, V('d19-home'), VIEW_640, S640],
  [d19Events + 6, V('d19-events'), VIEW_640, S640],
  [d19Type.to + 2, V('d19-typed'), VIEW_640, S640],
  [d19Back + 6, V('d19-back'), VIEW_640, S640],
  [d24Home + 6, V('d19-home'), VIEW_640, S640],
  [d24Events + 6, V('d19-events'), VIEW_640, S640],
  [d24Type.to + 10, V('d24-typed'), VIEW_640, S640],
  [d24Back + 6, V('d24-back'), VIEW_640, S640],
  [e4Enter1 + 8, V('e4-refunds'), F640, S640],
  [e4Enter2 + 8, V('e4-tickets'), F640, S640],
  [e4Enter3 + 8, V('e4-help-404'), VIEW_404, S640], // zoomed: "404 | This page could not be found." readable
  [e11Enter1 + 8, V('e11-help-home'), VIEW_640, S640],
  [e11Ref + 6, V('e11-refunds'), VIEW_640, S640],
  [e11Enter2 + 8, V('e11-nothing'), VIEW_404, S640],
  [e14Enter + 8, V('e14-trail-nohelp'), VIEW_TRAIL, S640], // zoomed: the trail is the proof
  [hdrSave17 + 15, V('e14-trail'), VIEW_TRAIL, S640], // zoomed: the trail is the proof
  [z1Events + 6, V('z1-events'), VIEW_640, S640],
  [z1Card + 6, V('z1-event'), VIEW_640, S640],
  [z1Sched + 6, V('z1-schedule'), VIEW_640, S640],
  [z1Events2 + 6, V('z1-events'), VIEW_640, S640],
  [z1Pune + 6, V('z1-pune'), VIEW_640, S640],
  [z1Type.to + 10, V('z1-search'), VIEW_640, S640],
  [z1Help + 6, V('z1-help'), VIEW_640, S640],
  [z1Topic + 6, V('z1-topic'), VIEW_TRAIL, S640],
];
const NOTES_BOX = {x: 32, y: 286, w: 576, h: 228}; // the notes box on the schedule tab (640 wide)
const BROWSER_FOCUS: Span<Rect>[] = [
  {from: mid('A3B', 0, 0.55), to: at('A3B', 2), v: NOTES_BOX},
  {from: mid('A6B', 0, 0.45), to: at('A6B', 1), v: NOTES_BOX},
  {from: at('A7', 0) + 10, to: at('A7', 1), v: NOTES_BOX},
  {from: navSaveBroken + 24, to: at('C9B', 1), v: C9_MSG},
  {from: at('A8', 1), to: at('A8', 2), v: {x: 202, y: 141, w: 68, h: 32}}, // the Speakers link
  {from: at('C1', 1), to: at('C1', 2), v: {x: 10, y: 10, w: 180, h: 36}}, // the header links
  {from: c7Events + 14, to: at('C7', 1), v: {x: 72, y: 12, w: 58, h: 32}}, // Events, bold
  {from: c7Meetup + 14, to: c7About, v: {x: 72, y: 12, w: 58, h: 32}},
  {from: c7About + 14, to: at('C8', 0), v: {x: 136, y: 12, w: 52, h: 32}}, // About, bold
  {from: mid('D7', 1, 0.8), to: at('D7', 2), v: {x: 139, y: 141, w: 65, h: 34}}, // the bold Pune chip
  {from: at('D7', 2), to: at('D8', 0), v: {x: 32, y: 191, w: 576, h: 320}}, // the four cards
  {from: d13Pune + 14, to: at('D14', 0), v: {x: 32, y: 191, w: 280, h: 152}}, // one card
  {from: e14Enter + 14, to: at('E14', 1), v: {x: 28, y: 84, w: 230, h: 30}}, // the trail
  {from: hdrSave17 + 20, to: at('E14B', 0), v: {x: 196, y: 12, w: 44, h: 32}}, // Help, bold
  {from: d24Back + 14, to: at('D24B', 1), v: {x: 28, y: 84, w: 262, h: 56}}, // the home page
];
const URL_FOCUS: Span<boolean>[] = [
  {from: mid('D2', 0, 0.35), to: at('D2', 2), v: true},
  {from: mid('D7', 1, 0.62), to: mid('D7', 1, 0.8), v: true},
  {from: at('D15', 0), to: at('D15', 1), v: true},
  {from: d19Back + 10, to: at('D20', 0), v: true},
];
const tabTitle = (f: number) => {
  const s = SHOTS.filter((x) => x[0] <= f).pop();
  return s && s[1] && /e4-help-404|e11-nothing/.test(s[1]) ? '404: This page could not be found.' : 'Event Desk';
};

// =====================================================================================================================
// DevTools (Network) from A4 to B3, drawn over the page; the rows are the real recorded ones
// =====================================================================================================================
const NET = F.NET as Record<'A5' | 'A6' | 'B2' | 'B3', NetRow[]>;
const devGeom = (f: number, h: number) => {
  const full = layoutAt(MODES, f).mode === 'browser';
  const ph = h - 114;
  const k = 1;
  return {k, top: full ? 372 : ph - 266, bottom: ph};
};
const devState = (f: number): {rows: NetRow[]; from: number; network: boolean; focus?: [number, number]; outline?: boolean; scroll?: number} => {
  if (f < netClick) return {rows: [], from: 0, network: false};
  if (f < a5Spk) return {rows: [], from: 0, network: true, outline: f >= at('A4', 2)};
  if (f < a6Reload) return {rows: NET.A5, from: a5Spk + 6, network: true, focus: f >= at('A5', 1) && f < mid('A5', 1, 0.5) ? [0, 0] : undefined, outline: f >= mid('A5', 1, 0.5) && f < at('A5', 2)};
  if (f < a6Sched) return {rows: [], from: 0, network: true}; // Chrome empties the list on a reload; then the clear button (A6 reload rows were not recorded)
  if (f < b2Clear) return {rows: NET.A6, from: a6Sched + 6, network: true, focus: (f >= at('A6B', 1) && f < at('A7D', 0)) || (f >= at('A7', 1) && f < at('A8', 0)) ? [0, 0] : undefined};
  if (f < b2Enter) return {rows: [], from: 0, network: true}; // cleared in B2
  if (f < b3Clear) return {rows: NET.B2, from: b2Enter + 4, network: true, focus: f >= mid('B2B', 0, 0.5) && f < at('B2B', 1) ? [11, 18] : undefined, scroll: f >= mid('B2B', 0, 0.45) ? 11 : 0};
  if (f < b3Click) return {rows: [], from: 0, network: true};
  return {rows: NET.B3, from: b3Click + 6, network: true, focus: f >= mid('B3', 1, 0.3) && f < at('B3', 2) ? [0, 0] : f >= at('B3', 2) ? [1, 4] : undefined};
};
const devShown = (f: number) => f >= devOpen && f < at('B4D', 0) + 10;
const devPt = (f: number, p: {x: number; y: number}) => {
  const L = layoutAt(MODES, f);
  const r = L.browser?.rect ?? BR_FULL;
  return {x: r.x + p.x, y: r.y + 114 + p.y};
};
const clearPt = (f: number) => {
  const L = layoutAt(MODES, f);
  const r = L.browser?.rect ?? BR_FULL;
  const g = devGeom(f, r.h);
  return devPt(f, devClearBtn(g.top, g.k));
};
const netTabPt = (f: number) => {
  const L = layoutAt(MODES, f);
  const r = L.browser?.rect ?? BR_FULL;
  const g = devGeom(f, r.h);
  return devPt(f, {x: 372 * g.k, y: g.top + 22 * g.k});
};
const speakersSplit = sp(VIEW_640, TAB_PT.speakers);
const browserOverlay = (f: number, w: number, h: number) => {
  const out: React.ReactNode[] = [];
  if (devShown(f)) {
    const g = devGeom(f, h);
    const s = devState(f);
    out.push(<DevToolsNetwork key="dev" w={w} top={g.top} bottom={g.bottom} f={f} rows={s.rows} rowsFrom={s.from} network={s.network} focus={s.focus ?? null} outline={s.outline} scroll={s.scroll} k={g.k} opacity={Math.min(1, (f - devOpen) / 6)} />);
  }
  if (f >= a8Menu && f < at('A8', 1)) out.push(<ChromeLinkMenu key="menu" x={speakersSplit.x - BR_SPLIT.x + 10} y={speakersSplit.y - BR_SPLIT.y - 114 + 14} focus={f >= mid('A8', 0, 0.62) ? 0 : null} opacity={Math.min(1, (f - a8Menu) / 4)} />);
  return out.length ? <>{out}</> : null;
};

// =====================================================================================================================
// The one label
// =====================================================================================================================
const PASTE = 'Paste from the description:  ⌘ V  /  Ctrl + V';
const LABELS: Span<string>[] = [
  {from: at('A1', 0) + 4, to: at('A1', 1), v: 'Chapter 1 · What a click does'},
  {from: at('A4', 1), to: mid('A4', 1, 0.7), v: '⌥ ⌘ I   /   F12'},
  {from: mid('A6', 1, 0.24), to: mid('A6', 1, 0.46), v: '⌘ R   /   Ctrl + R'},
  {from: at('B1', 0), to: at('B1', 1), v: 'Chapter 2 · Links in production'},
  {from: mid('B1', 1, 0.6), to: at('B1', 2), v: 'Ctrl + C'},
  {from: mid('B6', 1, 0.6), to: mid('B6', 1, 0.95), v: '⌘ Z   /   Ctrl + Z'},
  {from: mid('B7', 0, 0.12), to: mid('B7', 0, 0.38), v: 'Ctrl + C'},
  {from: at('C1', 0), to: at('C1', 1), v: 'Chapter 3 · A header that knows where you are'},
  {from: at('D1', 0), to: at('D1', 1), v: 'Chapter 4 · Filters in the address'},
  {from: at('D9', 1) + 6, to: mid('D9', 1, 0.45), v: '↑   then   Enter'},
  {from: mid('D12', 1, 0.1), to: mid('D12', 1, 0.44), v: '⌘ X   /   Ctrl + X'},
  {from: mid('D12', 1, 0.56), to: mid('D12', 1, 0.8), v: '⌘ V   /   Ctrl + V'},
  {from: mid('D14', 0, 0.25), to: at('D14', 1), v: '⌘ ⇧ N   /   Ctrl + Shift + N'},
  {from: at('D14B', 2), to: mid('D14B', 2, 0.3), v: '↑   then   Enter'},
  {from: at('E1', 0), to: at('E1', 1), v: 'Chapter 5 · A help center of any depth'},
  {from: mid('E6', 2, 0.3), to: beatEnd('E6', 2) - 4, v: PASTE},
  {from: mid('E14B', 0, 0.42), to: mid('E14B', 0, 0.75), v: '↑   then   Enter'},
];
// Pause points (owner rule 2026-12-23, as V01N): the label appears at the START of the "Pause the video" beat, which comes
// only after the question beat has ended (sents from the timing), and stays until the answer scene starts. It wins over
// every other label (labelOf takes the first match). The list is script.json's "pauses" (scene, pause beat, answer scene).
export const PAUSE_LABEL = '⏸  Pause and think';
export const PAUSES: {id: string; beat: number; next: string}[] = [
  {id: 'A3', beat: 2, next: 'A3B'},
  {id: 'A6', beat: 3, next: 'A6B'},
  {id: 'B2', beat: 2, next: 'B2B'},
  {id: 'C9', beat: 2, next: 'C9B'},
  {id: 'D8', beat: 2, next: 'D8B'},
  {id: 'D14', beat: 2, next: 'D14B'},
  {id: 'D19', beat: 2, next: 'D19B'},
  {id: 'D24', beat: 2, next: 'D24B'},
  {id: 'E4', beat: 3, next: 'E4B'},
  {id: 'E11', beat: 2, next: 'E11B'},
];
export const PAUSE_SPANS: Span<string>[] = PAUSES.map((p) => ({from: at(p.id, p.beat), to: at(p.next, 0), v: PAUSE_LABEL}));

// =====================================================================================================================
// The diagrams: A7D, B4D, D3D (./Diagrams.tsx), D20 (the history plates), the review card R1 and the title card T0
// =====================================================================================================================
const d20Show = at('D20', 0);
const d20Hide = at('D21', 0) - 8;
const PLATES: PlateEvent[] = [
  {at: d20Show, reset: ['/', '/events']}, // the two plates are there from the first frame (no blank screen)
  ...['D', 'De', 'Del', 'Delh', 'Delhi'].map((q, i) => ({at: mid('D20', 1, 0.36 + i * 0.08), push: `/events?city=${q}`})), // "Push puts a new plate on top. Five letters…"
  {at: mid('D20', 1, 0.84), pop: true}, // "So back lands on Delh"
  {at: mid('D20', 2, 0.1), reset: ['/', '/events']},
  {at: mid('D20', 2, 0.42), replace: '/events?city=Delhi'},
];
const PLATE_FOCUS = [{from: mid('D20', 1, 0.9), to: at('D20', 2)}];
const D_A7 = {show: at('A7D', 0), top: mid('A7D', 1, 0.1), bottom: mid('A7D', 2, 0.1), stay: mid('A7D', 3, 0.05), hide: at('A7', 0) - 8};
const D_B4 = {show: at('B4D', 0), shared: mid('B4D', 1, 0.15), click: mid('B4D', 2, 0.1), title: mid('B4D', 3, 0.05), hide: at('B4', 0) - 8};
const D_D3 = {show: at('D3D', 0), split: mid('D3D', 1, 0.1), server: mid('D3D', 2, 0.1), browser: mid('D3D', 3, 0.05), hide: at('D3', 0) - 8};
const REVIEW = {show: at('R1', 0), q: [at('R1', 1), at('R1', 3), at('R1', 5)], a: [at('R1', 2), at('R1', 4), at('R1', 6)], hide: at('Z1', 0) - 8};
const REVIEW_ITEMS = [
  {q: "Change tabs and keep what's typed on the page: a normal link, or Link?", a: 'Link: it swaps in only the part that changed'},
  {q: 'Where should a city filter live, so a shared link shows the same list?', a: 'In the address, as search params:  ?city=Pune'},
  {q: 'Which folder matches /help, and any depth below it?', a: 'app/help/[[...parts]]   (an optional catch-all)'},
];
const TITLE_AT = [at('T0', 0), at('T0', 1), at('T0', 2), at('T0', 3)]; // each point on its "First, / Second, / And third," beat
const TITLE_OUT = at('A1', 0) - 12;
const DIAGS = [D_A7, D_B4, D_D3, {show: d20Show, hide: d20Hide}, REVIEW];
/** A full-screen diagram (or the title card) covers the windows: the pointer stays hidden there. */
const covered = (f: number) => f < TITLE_OUT + 12 || DIAGS.some((d) => f >= d.show + 15 && f < d.hide);

// =====================================================================================================================
// The spec
// =====================================================================================================================
const SPEC: LessonSpec = {
  total: V02NB_TOTAL,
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
  squiggleFn,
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
  tabTitle,
  pointer: [],
  labels: [...PAUSE_SPANS, ...LABELS], // a pause label wins over every other label
  browserOverlay,
  overlay: (f) => (
    <>
      {f >= d14Open - 10 && f < d14Close + 12 ? (
        <IncognitoWindow rect={{x: 520, y: 60, w: 880, h: 900}} shot={V('d14-private-pune')} view={VIEW_CARD} size={S640} url={U + '/events?city=Pune'} opacity={Math.min(Math.min(1, (f - d14Open + 10) / 10), Math.min(1, (d14Close + 12 - f) / 10))} />
      ) : null}
      <PlatesDiagram f={f} show={d20Show} hide={d20Hide} events={PLATES} focus={PLATE_FOCUS} />
      <LinkVsAnchorDiagram f={f} t={D_A7} />
      <PartialPrefetchDiagram f={f} t={D_B4} />
      <SearchParamsDiagram f={f} t={D_D3} />
      <ReviewCard f={f} t={REVIEW} items={REVIEW_ITEMS} />
      {f < TITLE_OUT + 12 ? (
        <TitleCard episode="Next.js series · Episode 2 · Part 2" title="Links, Filters and Catch-all Routes" points={['What a click on a link really does', 'Filters that live in the address', 'One folder for pages of any depth']} at={TITLE_AT} out={TITLE_OUT} />
      ) : null}
    </>
  ),
  screenExtra: (f) => {
    const s = devShown(f) ? devState(f) : null;
    const plates = f >= d20Show && f < d20Hide + 15 ? PLATES.filter((e) => e.at <= f).length : 0;
    const dg = [
      f < TITLE_OUT + 12 ? 'title' + TITLE_AT.filter((x) => f >= x).length : '',
      f >= D_A7.show && f < D_A7.hide ? 'a7' + [D_A7.top, D_A7.bottom, D_A7.stay].filter((x) => f >= x).length : '',
      f >= D_B4.show && f < D_B4.hide ? 'b4' + [D_B4.shared, D_B4.click, D_B4.title].filter((x) => f >= x).length : '',
      f >= D_D3.show && f < D_D3.hide ? 'd3' + [D_D3.split, D_D3.server, D_D3.browser].filter((x) => f >= x).length : '',
      f >= REVIEW.show && f < REVIEW.hide ? 'r1' + [...REVIEW.q, ...REVIEW.a].filter((x) => f >= x).length : '',
    ].join('');
    return [dg, s ? `${s.network}:${Math.min(s.rows.length, Math.floor((f - s.from) / 2) + 1)}:${JSON.stringify(s.focus ?? null)}:${s.outline ? 1 : 0}:${s.scroll ?? 0}` : '', f >= a8Menu && f < at('A8', 1) ? 'menu' : '', f >= d14Open - 10 && f < d14Close + 12 ? 'private' : '', plates].join('/');
  },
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
const menusFor = (...ms: MenuAct[]) => MENUS.filter((x) => ms.includes(x.m)).flatMap(menuMoves);
const tabClick = (f: number, d: string) => click(f, TABS_M.tabCenter(f, d));
const urlClick = (f: number, txt: string) => {
  const p = urlEnd(txt);
  return click(f, {x: Math.min(p.x, BR_SPLIT.x + BR_SPLIT.w - 60), y: p.y}, 26); // a long address is shrunk to fit (urlFit)
};
/** The terminal panel's tabs ("1: node", "2: zsh"), right-aligned before the "+" (full editor, panel open). */
const panelTab = (i: number) => ({x: ED_FULL.x + ED_FULL.w - 26 - 34 - 28 - (i === 1 ? 48 : 97 + 28 + 54), y: ED_FULL.y + ED_FULL.h - 680 + 22});

const POINTER: PointerMove[] = [
  // A1: Schedule, Overview
  appear(at('A1', 0) + 2, 1700, 940), // nothing before: the title card has no pointer
  rest(at('A1', 0) + 20, 1560, 760, 120),
  ...click(a1Sched, sp(VIEW_640, TAB_PT.schedule), 40),
  ...click(a1Ov, sp(VIEW_640, TAB_PT.overview), 34),
  rest(a1Ov + 12, 1700, 880),
  // A2: the event-tabs tab
  ...tabClick(a2Tabs, TABS),
  rest(a2Tabs + 14, 1040, 860),
  // A3: the note, then Schedule
  ...click(a3Note.from - 2, sp(VIEW_640, {x: 320, y: 450}), 30),
  rest(mid('A3', 1, 0.15), sp(VIEW_640, TAB_REST).x, sp(VIEW_640, TAB_REST).y, 30), // right of the tabs, no click (the question)
  ...click(a3Sched, sp(VIEW_640, TAB_PT.schedule), 14),
  rest(a3Sched + 14, 1750, 900),
  // A4: Network tab
  rest(devOpen + 4, 1000, 700, 40),
  {at: netClick - 24, x: netTabPt(netClick).x, y: netTabPt(netClick).y, dur: 24, click: true},
  rest(netClick + 10, 1500, 900),
  // A5: Speakers
  ...click(a5Spk, fb(TAB_PT.speakers), 30),
  rest(a5Spk + 14, 1600, 940),
  // A6: Overview, reload, clear, the note, Schedule
  {at: a6Ov - 26, x: sp(VIEW_640, TAB_PT.overview).x + 4, y: sp(VIEW_640, TAB_PT.overview).y + 6, dur: 26, click: true},
  {at: a6Reload - 24, x: reloadBtn().x + 4, y: reloadBtn().y + 6, dur: 24, click: true},
  {at: a6Clear - 22, x: clearPt(a6Clear).x + 4, y: clearPt(a6Clear).y + 6, dur: 22, click: true},
  ...click(a6Note.from - 2, sp(VIEW_640, {x: 320, y: 450}), 24),
  rest(mid('A6', 2, 0.15), sp(VIEW_640, TAB_REST).x, sp(VIEW_640, TAB_REST).y, 30), // right of the tabs, no click (the question)
  ...click(a6Sched, sp(VIEW_640, TAB_PT.schedule), 14),
  rest(a6Sched + 14, 1750, 560),
  hide(at('A7D', 0)), // the diagram
  appear(at('A7', 0) + 4, 1750, 560),
  // A8: right-click Speakers, the first menu item
  {at: a8Menu - 26, x: speakersSplit.x + 4, y: speakersSplit.y + 6, dur: 26, click: true, right: true},
  {at: mid('A8', 0, 0.62) - 12, x: speakersSplit.x + 150, y: speakersSplit.y + 46, dur: 12},
  rest(at('A8', 1) + 4, 1700, 560),
  hide(at('B1', 1)),
  // B1: the first terminal's tab
  appear(mid('B1', 1, 0.05), 1500, 560),
  ...click(b1Node, panelTab(0), 20),
  rest(b1Node + 12, 1300, 300),
  hide(at('B2', 0)),
  // B2: the address bar; B3: clear, React Meetup
  appear(at('B2', 0) + 2, 1600, 700),
  {at: b2Clear - 22, x: clearPt(b2Clear).x + 4, y: clearPt(b2Clear).y + 6, dur: 22, click: true},
  ...click(mid('B2', 0, 0.55), urlEnd(curUrlAt(mid('B2', 0, 0.4)), BR_FULL), 24),
  rest(b2Enter + 8, 1700, 940),
  {at: b3Clear - 22, x: clearPt(b3Clear).x + 4, y: clearPt(b3Clear).y + 6, dur: 22, click: true},
  ...click(b3Click, fb({x: 95, y: 160}), 30),
  rest(b3Click + 14, 1600, 940),
  hide(at('B4D', 0)), // the diagram
  // B4: the card tab
  appear(at('B4', 0) + 12, 1200, 600),
  ...tabClick(b4Card, CARD),
  rest(b4Card + 14, 1500, 880),
  hide(b4Card + 60),
  // C1: the header tab, then fold [slug], new file nav-link.tsx
  appear(at('C1', 0) + 4, 1300, 700),
  ...tabClick(c1Hdr, HDR),
  rest(c1Hdr + 14, 1700, 860),
  ...click(foldSlug, treeClick(foldSlug - 1, SL), 24),
  ...menusFor(mNav),
  rest(mNav.enter + 10, 1500, 880),
  hide(mNav.enter + 50),
  // C5: the header tab
  appear(at('C5', 0), 1200, 600),
  ...tabClick(c5Hdr, HDR),
  rest(c5Hdr + 14, 1040, 880),
  hide(c5Hdr + 70),
  // C7: Events, React Meetup, About
  appear(at('C7', 0), 1700, 860),
  ...click(c7Events, sp(VIEW_640, HP.events), 30),
  rest(c7Events + 10, 1700, 880),
  ...click(c7Meetup, sp(VIEW_640, CARD_PT.meetup), 30),
  rest(c7Meetup + 10, 1700, 880),
  ...click(c7About, sp(VIEW_640, HP.about), 30),
  rest(c7About + 14, 1700, 880),
  // C9: the nav-link tab
  ...tabClick(c9Nav, NAV),
  rest(c9Nav + 14, 1040, 880),
  hide(c9Nav + 80),
  // D1/D2: drift, Events, the address bar, the events page tab
  appear(at('D1', 0) + 10, 1700, 880),
  rest(at('D1', 0) + 14, 1450, 620, 150),
  rest(at('D1', 1) + 10, 1650, 820, 120),
  ...click(d2Events, sp(VIEW_640, HP.events), 30),
  ...urlClick(mid('D2', 0, 0.5), U + '/events'),
  rest(mid('D2', 1, 0.5), 1700, 880),
  ...tabClick(d2Evp, EVP),
  rest(d2Evp + 14, 1040, 880),
  hide(at('D3D', 0)), // the diagram
  // D4: city-filter.tsx
  appear(at('D4', 0), 1100, 600),
  ...menusFor(mCity),
  rest(mCity.enter + 10, 1500, 880),
  hide(mCity.enter + 50),
  // D7: the events tab, Pune
  appear(at('D7', 0) + 2, 1200, 600),
  ...tabClick(d7Evp, EVP),
  rest(d7Evp + 14, 1040, 880),
  ...click(d7Pune, sp(F640, CHIP.pune), 30),
  rest(d7Pune + 14, 1700, 880),
  hide(at('D8', 0) + 30),
  // D8: the second terminal's tab
  appear(at('D8', 0) + 34, 1500, 560),
  ...click(d8Zsh, panelTab(1), 20),
  hide(d8Zsh + 16), // off the code line above the panel
  // D13: Pune again
  appear(at('D13', 2), 1700, 880),
  ...click(d13Pune, sp(F640, CHIP.pune), 30),
  rest(d13Pune + 14, 1700, 880),
  hide(at('D14', 0) + 20),
  // D16: search-box.tsx
  appear(at('D16', 1), 1100, 600),
  ...menusFor(mSbox),
  rest(mSbox.enter + 10, 1500, 880),
  hide(mSbox.enter + 50),
  // D18: the events tab
  appear(at('D18', 2), 1300, 600),
  ...tabClick(d18Evp, EVP),
  rest(d18Evp + 14, 1500, 880),
  hide(d18Evp + 60),
  // D19: Home, Events, the box, Back
  appear(at('D19', 0) + 2, 1700, 880),
  ...click(d19Home, sp(VIEW_640, HP.home), 30),
  ...click(d19Events, sp(VIEW_640, HP.events), 24),
  ...click(d19Box, sp(VIEW_640, BOX), 24),
  rest(d19Box + 10, sp(VIEW_640, BOX).x + 120, sp(VIEW_640, BOX).y + 120),
  rest(mid('D19', 1, 0.45), backBtn().x + 44, backBtn().y + 6, 40), // just right of Back (the arrow stays visible), no click yet (the question)
  {at: d19Back - 12, x: backBtn().x + 4, y: backBtn().y + 6, dur: 12, click: true},
  rest(d19Back + 14, 1700, 880),
  hide(at('D20', 0)),
  // D21: the search-box tab
  appear(at('D21', 0) + 2, 1300, 600),
  ...tabClick(d21Sbox, SBOX),
  rest(d21Sbox + 14, 1500, 880),
  hide(d21Sbox + 60),
  // D24: Home, Events, the box, Back
  appear(at('D24', 0) + 2, 1700, 880),
  ...click(d24Home, sp(VIEW_640, HP.home), 24),
  ...click(d24Events, sp(VIEW_640, HP.events), 22),
  ...click(d24Box, sp(VIEW_640, BOX), 22),
  rest(mid('D24', 1, 0.1), backBtn().x + 44, backBtn().y + 6, 40), // just right of Back (the arrow stays visible), no click yet (the question)
  {at: d24Back - 12, x: backBtn().x + 4, y: backBtn().y + 6, dur: 12, click: true},
  rest(d24Back + 14, 1700, 880),
  // D25/D26: tabs
  ...tabClick(d25City, CITY),
  rest(d25City + 14, 1040, 880),
  ...tabClick(d25Sbox, SBOX),
  rest(d25Sbox + 14, 1040, 880),
  ...tabClick(d26Evp, EVP),
  rest(d26Evp + 14, 1040, 880),
  ...tabClick(d26City, CITY),
  rest(d26City + 14, 1040, 880),
  rest(mid('D26', 2, 0.2), 1450, 620, 150),
  hide(at('E1', 1)),
  // E2: help, [...parts], page.tsx
  appear(mid('E2', 0, 0.16), 1100, 600),
  ...menusFor(mHelp, mParts),
  rest(mParts.enter + 8, 1500, 880),
  ...menusFor(mHelpPage),
  rest(mHelpPage.enter + 8, 1500, 880),
  hide(mHelpPage.enter + 50),
  // E4: the address bar
  appear(at('E4', 0) + 2, 1700, 880),
  ...urlClick(mid('E4', 0, 0.06), curUrlAt(mid('E4', 0, 0.02))),
  rest(e4Enter1 + 6, 1700, 880),
  ...urlClick(mid('E4', 1, 0.05), U + '/help/tickets/refunds'),
  rest(e4Enter2 + 6, 1700, 880),
  ...urlClick(mid('E4', 2, 0.1), U + '/help/tickets'),
  rest(e4Enter3 + 6, 1700, 880),
  hide(mid('E5', 0, 0.55)),
  // E5: rename
  appear(mid('E5', 0, 0.7), 1100, 600),
  ...menusFor(mRename),
  rest(mRename.enter + 8, 1500, 880),
  hide(mRename.enter + 50),
  // E6: fold components, lib/help.ts
  appear(at('E6', 0), 1100, 640),
  ...click(foldComp, treeClick(foldComp - 1, 'components'), 18),
  ...menusFor(mLib),
  rest(mLib.enter + 8, 1500, 880),
  hide(mLib.enter + 50),
  // E8: the help page tab
  appear(at('E8', 0), 1300, 600),
  ...tabClick(e8Help, HPB),
  rest(e8Help + 14, 1500, 880),
  hide(e8Help + 60),
  // E10: loading.tsx
  appear(at('E10', 2), 1100, 600),
  ...menusFor(mHLoad),
  rest(mHLoad.enter + 8, 1500, 880),
  hide(mHLoad.enter + 50),
  // E11: /help, Refunds, the address bar
  appear(at('E11', 0) + 2, 1700, 880),
  ...urlClick(mid('E11', 0, 0.08), U + '/help'),
  rest(e11Enter1 + 6, 1700, 880),
  ...click(e11Ref, sp(VIEW_640, {x: 61, y: 220}), 30),
  rest(e11Ref + 12, 1700, 880),
  ...urlClick(mid('E11', 1, 0.5), U + '/help/tickets/refunds'),
  rest(e11Enter2 + 6, 1700, 880),
  hide(mid('E12', 0, 0.05)),
  // E12: help-trail.tsx
  appear(at('E12', 2), 1100, 600),
  ...menusFor(mTrail),
  rest(mTrail.enter + 8, 1500, 880),
  hide(mTrail.enter + 50),
  // E14: the help page tab, the address bar, the header tab
  appear(at('E14', 0), 1300, 600),
  ...tabClick(e14Help, HPB),
  rest(e14Help + 14, 1040, 880),
  ...urlClick(mid('E14', 0, 0.64), U + '/help/tickets/nothing'),
  rest(e14Enter + 6, 1700, 880),
  ...tabClick(e14Hdr, HDR),
  rest(e14Hdr + 14, 1040, 880),
  hide(at('E14B', 0)),
  // E14B: the build (the second terminal is already chosen); E15: the tree rows are highlighted; the pointer stays away
  // Z1: the recap clicks
  appear(at('Z1', 0) + 4, 1750, 900),
  ...click(z1Events, sp(VIEW_640, HP.events), 34),
  ...click(z1Card, sp(VIEW_640, CARD_PT16.meetup), 30),
  ...click(z1Sched, sp(VIEW_640, TAB_PT.schedule), 30),
  ...click(z1Events2, sp(VIEW_640, HP.events), 30),
  ...click(z1Pune, sp(VIEW_640, CHIP16.pune), 26),
  ...click(z1Box, sp(VIEW_640, BOX), 22),
  ...click(z1Help, sp(VIEW_640, HP.help), 34),
  ...click(z1Topic, sp(VIEW_640, {x: 62, y: 256}), 34),
  rest(z1Topic + 14, 1700, 880),
];
function curUrlAt(f: number) {
  let s = '';
  for (const u of [...URLS].sort((a, b) => a.at - b.at)) if (u.at <= f) s = u.text;
  return s;
}
/** While the voice explains with nothing else to show, the pointer drifts gently (FORMAT §2: no long still stretch). */
const drift = (from: number, to: number, x0 = 1450, y0 = 620, x1 = 1680, y1 = 820) => {
  const m = Math.round((from + to) / 2);
  POINTER.push(appear(from, x1, y1), rest(from + 4, x0, y0, Math.min(150, m - from - 6)), rest(m, x1, y1, Math.min(150, to - m - 6)), hide(to));
};
drift(at('B4', 1) + 10, beatEnd('B4', 1) - 10, 1450, 700, 1750, 900); // right of the short lines, off the code
drift(at('B5', 1) + 4, beatEnd('B5', 2) - 10, 1450, 700, 1750, 900);
drift(at('D3', 0) + 4, beatEnd('D3', 0) - 6, 1450, 620, 1680, 820);
// fix round v3-r1: E12 clicks the help page tab (S1); E15 clicks the past, [slug] and catch-all page tabs (S2)
POINTER.push(appear(at('E12', 0) + 40, 1300, 600), ...tabClick(e12Help, HPB), rest(e12Help + 14, 1100, 880), hide(e12Help + 70));
POINTER.push(appear(mid('E15', 0, 0.4), 1300, 600), ...tabClick(e15Past, PAST), ...tabClick(e15Slug, SLUG), ...tabClick(e15Help, HPB), rest(e15Help + 10, 1100, 880), hide(at('E15', 1)));
drift(at('E15', 1) + 4, beatEnd('E15', 2) - 10, 1100, 560, 1500, 820);
drift(at('A3B', 2) + 4, beatEnd('A4', 0) - 30, 1450, 620, 1680, 820);
POINTER.sort((a, b) => a.at - b.at);
SPEC.pointer = POINTER;

export const V02NB_SPEC = SPEC;
export const v02nbScreenKey = (f: number) => screenKey(SPEC, f);

// =====================================================================================================================
export const V02NB: React.FC = () => {
  const f = useCurrentFrame();
  return <LessonFrame spec={SPEC} scroll={SCROLL} f={f} />;
};

/** Frames for the still check (one per kind of screen; the rework's new or changed screens first). */
const PZ = PAUSES.flatMap((p, i): [string, number][] => [
  [`p${String(i + 1).padStart(2, '0')}-${p.id}-question`, mid(p.id, p.beat - 1, 0.92)],
  [`p${String(i + 1).padStart(2, '0')}-${p.id}-label`, mid(p.id, p.beat, 0.6)],
  [`p${String(i + 1).padStart(2, '0')}-${p.next}-answer`, mid(p.next, 0, 0.75)],
]);
export const V02NB_QA: [string, number][] = [
  ['00-T0-title-first', at('T0', 0) + 20],
  ['00-T0-title-full', mid('T0', 3, 0.8)],
  ['00-A1-continuity', mid('A1', 0, 0.5)],
  ...PZ,
  ['d1-A7D-first', at('A7D', 0) + 16],
  ['d1-A7D-full', mid('A7D', 3, 0.9)],
  ['d2-B4D-first', at('B4D', 0) + 16],
  ['d2-B4D-full', mid('B4D', 3, 0.9)],
  ['d3-D3D-first', at('D3D', 0) + 16],
  ['d3-D3D-full', mid('D3D', 3, 0.9)],
  ['d4-D20-first', at('D20', 0) + 16],
  ['d4-D20-delh', mid('D20', 1, 0.95)],
  ['r1-R1-first', at('R1', 0) + 16],
  ['r1-R1-full', mid('R1', 6, 0.9)],
  ['f-A3B-notes-box', mid('A3B', 1, 0.5)],
  ['f-A6B-notes-box', mid('A6B', 0, 0.8)],
  ['f-A6B-rsc-row', mid('A6B', 1, 0.6)],
  ['f-A7-notes-box', mid('A7', 0, 0.6)],
  ['f-B2B-prefetch-rows', mid('B2B', 0, 0.85)],
  ['f-C9B-overlay-msg', mid('C9B', 0, 0.8)],
  ['f-D8B-error', mid('D8B', 1, 0.5)],
  ['f-D14B-private', mid('D14B', 0, 0.8)],
  ['f-D19B-delh', mid('D19B', 0, 0.8)],
  ['f-D24B-home', mid('D24B', 0, 0.85)],
  ['f-E4B-404', mid('E4B', 0, 0.8)],
  ['f-E11B-404', mid('E11B', 0, 0.6)],
  ['f-E14B-help-open', mid('E14B', 1, 0.4)],
  ['f-E14B-more-paths', mid('E14B', 1, 0.8)],
  ['f-E14B-half', mid('E14B', 2, 0.5)],
  ['f-B4-link-line', mid('B4', 1, 0.5)],
  ['f-D3-editor', mid('D3', 0, 0.5)],
  ['f-E15-tree', mid('E15', 0, 0.9)],
  ['z-Z1-end', mid('Z1', 3, 0.5)],
];
