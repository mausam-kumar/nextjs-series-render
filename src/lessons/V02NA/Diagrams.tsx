/**
 * V02NA rework (2026-12-24, lessons/REWORK-V3-BRIEF.md): the three full-screen diagrams and the review card, in the same
 * white look as V01N's Diagrams.tsx (helpers copied, not imported, so this part never moves when V01N changes).
 * Each part appears on the frame the voice names it (frames come from the caller's clock: at / mid on script beats).
 * Static parts (outlines, titles) are drawn from the first frame (V01N publish review M1–M3: never a blank white screen).
 * Text is at least 30 px.
 *   B18D · which folder answers an address (exact name first, then [slug])
 *   C5D  · the shell, the Suspense fallback, the streamed-in event
 *   D6D  · layouts inside layouts: root → event layout (title, tabs, notes) → the page
 *   R1/R2 · the review card (three recall questions, each answer on its beat)
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#5B6672';
const GREY = '#D5DAE1';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const Chip: React.FC<{x: number; y: number; w: number; text: string; f: number; at: number; mono?: boolean; dashed?: boolean; h?: number; size?: number; hi?: boolean}> = ({
  x, y, w, text, f, at, mono = true, dashed, h = 92, size = 44, hi}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `${hi ? 6 : 4}px ${dashed ? 'dashed' : 'solid'} ${hi ? K.focusBar : INK}`, borderRadius: 16,
    background: dashed ? '#FFFFFF' : SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono ? MONO : FONT, fontSize: size,
    fontWeight: mono ? 500 : 700, fontVariantLigatures: 'none', ...built(f, at)}}>{text}</div>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number}> = ({x1, y1, x2, y2, f, at}) => {
  const t = prog(f, at, at + 18);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 30 * Math.cos(a - 0.5)} ${y2 - 30 * Math.sin(a - 0.5)} L ${x2 - 30 * Math.cos(a + 0.5)} ${y2 - 30 * Math.sin(a + 0.5)} z`} fill={INK} /> : null}
    </svg>
  );
};
const Note: React.FC<{x: number; y: number; text: string; f: number; at: number; mono?: boolean; size?: number; color?: string}> = ({x, y, text, f, at, mono = true, size = 34, color = DIM}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: mono ? MONO : FONT, fontSize: size, color, whiteSpace: 'pre', fontVariantLigatures: 'none', ...built(f, at)}}>{text}</div>
);

// =====================================================================================================================
/** B18D: three addresses on the left, the two folders under app/events/ on the right (visible from the first frame). */
export type RouteT = {show: number; r1: number; r2: number; r3: number; hide: number};
export const RouteMatchDiagram: React.FC<{f: number; t: RouteT}> = ({f, t}) => {
  const hiPast = f >= t.r1 + 10 && f < t.r2;
  const hiSlug = f >= t.r2 + 10;
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 100, top: 90, fontSize: 48, fontWeight: 700, ...built(f, t.show)}}>Address</div>
      <div style={{position: 'absolute', left: 1180, top: 90, fontFamily: MONO, fontSize: 48, fontWeight: 600, fontVariantLigatures: 'none', ...built(f, t.show)}}>app/events/</div>
      <Chip x={1180} y={230} w={600} text="past/page.tsx" f={f} at={t.show} hi={hiPast} />
      <Chip x={1180} y={560} w={600} text="[slug]/page.tsx" f={f} at={t.show} hi={hiSlug} />
      {/* row 1: the exact name wins */}
      <Chip x={100} y={230} w={660} text="/events/past" f={f} at={t.r1} />
      <Arrow x1={780} y1={276} x2={1160} y2={276} f={f} at={t.r1 + 10} />
      <Note x={820} y={190} text="exact name" f={f} at={t.r1 + 24} mono={false} />
      {/* row 2: no exact folder, so [slug] catches it */}
      <Chip x={100} y={450} w={660} text="/events/react-meetup" f={f} at={t.r2} />
      <Arrow x1={780} y1={496} x2={1160} y2={590} f={f} at={t.r2 + 10} />
      <Note x={110} y={556} text={'slug = "react-meetup"'} f={f} at={t.r2 + 24} />
      {/* row 3: any other word lands there too; the page decides */}
      <Chip x={100} y={690} w={660} text="/events/hello" f={f} at={t.r3} />
      <Arrow x1={780} y1={736} x2={1160} y2={626} f={f} at={t.r3 + 10} />
      <Note x={110} y={796} text={'slug = "hello"  →  notFound()'} f={f} at={t.r3 + 24} />
    </Screen>
  );
};

// =====================================================================================================================
/** C5D: a page outline (visible from the first frame); the shell's header fills, then the Suspense fallback, then the event. */
export type SuspenseT = {show: number; shell: number; fallback: number; content: number; hide: number};
export const SuspenseDiagram: React.FC<{f: number; t: SuspenseT}> = ({f, t}) => {
  const swap = prog(f, t.content, t.content + 16);
  const pulse = 0.75 + 0.25 * Math.cos(f / 9);
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 300, top: 70, width: 1320, height: 860, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 84, borderBottom: `4px solid ${INK}`, display: 'flex', alignItems: 'center', paddingLeft: 36,
          fontFamily: MONO, fontSize: 38, color: DIM, fontVariantLigatures: 'none'}}>localhost:3000/events/react-meetup</div>
        {/* the header: its outline from the first frame, filled on "the shell is ready at once" */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 120, height: 110, borderRadius: 14, border: `4px solid ${INK}`, boxSizing: 'border-box'}}>
          <div style={{position: 'absolute', inset: 0, background: SOFT, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 56, padding: '0 40px', fontSize: 46, fontWeight: 700, ...built(f, t.shell)}}>
            <span>Home</span>
            <span>Events</span>
            <span>About</span>
            <span style={{marginLeft: 'auto', fontSize: 34, fontWeight: 600, color: DIM}}>shell: made ahead of time</span>
          </div>
        </div>
        {/* the Suspense boundary with its fallback, then the streamed-in event */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 280, height: 500, borderRadius: 18, border: `4px dashed ${INK}`, boxSizing: 'border-box', ...built(f, t.fallback)}}>
          <div style={{position: 'absolute', left: 30, top: -30, padding: '0 14px', background: '#FFFFFF', fontFamily: MONO, fontSize: 40, fontVariantLigatures: 'none'}}>{'<Suspense>'}</div>
          <div style={{position: 'absolute', left: 60, top: 90, opacity: (1 - swap) * pulse}}>
            <div style={{width: 560, height: 66, borderRadius: 10, background: GREY}} />
            <div style={{width: 340, height: 40, borderRadius: 10, background: GREY, marginTop: 34}} />
          </div>
          <div style={{position: 'absolute', right: 40, top: 40, fontSize: 36, fontWeight: 700, color: DIM, opacity: 1 - swap}}>fallback</div>
          <div style={{position: 'absolute', left: 60, top: 84, opacity: swap, transform: `translateY(${(1 - swap) * 16}px)`}}>
            <div style={{fontSize: 64, fontWeight: 700}}>React Meetup</div>
            <div style={{fontSize: 42, marginTop: 20}}>Bengaluru, Sun 14 Feb</div>
            <div style={{fontSize: 42, marginTop: 14, fontWeight: 600}}>42 seats left</div>
          </div>
          <div style={{position: 'absolute', right: 40, top: 40, fontSize: 36, fontWeight: 700, color: K.focusBar, opacity: swap}}>streamed in</div>
        </div>
      </div>
    </Screen>
  );
};

// =====================================================================================================================
/** D6D: the root layout (with its header) from the first frame; the event layout inside; the page slot cycling the three tabs. */
export type NestedT = {show: number; inner: number; pages: [number, number, number]; notes: number; hide: number};
export const NestedLayoutDiagram: React.FC<{f: number; t: NestedT}> = ({f, t}) => {
  const PAGES = [
    {file: 'page.tsx', tab: 0, what: 'Overview'},
    {file: 'schedule/page.tsx', tab: 1, what: 'Schedule'},
    {file: 'speakers/page.tsx', tab: 2, what: 'Speakers'},
  ];
  const k = f >= t.pages[2] ? 2 : f >= t.pages[1] ? 1 : f >= t.pages[0] ? 0 : -1;
  const pg = k >= 0 ? fade(f, (t.pages as number[])[k], 12) : 0;
  const slotHi = f >= t.notes; // the last beat outlines the page slot (not Notes: that would answer pause 9 early)
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 150, top: 70, width: 1620, height: 880, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
        <div style={{position: 'absolute', left: 36, top: -34, padding: '0 18px', background: '#FFFFFF', fontFamily: MONO, fontSize: 42, fontVariantLigatures: 'none'}}>app/layout.tsx</div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 50, height: 96, borderRadius: 14, background: SOFT, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 56,
          padding: '0 40px', fontSize: 42, fontWeight: 700}}>
          <span>Home</span>
          <span>Events</span>
          <span>About</span>
          <span style={{marginLeft: 'auto', fontSize: 32, fontWeight: 500, color: DIM}}>header</span>
        </div>
        {/* the event layout */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 200, bottom: 40, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 22, ...built(f, t.inner)}}>
          <div style={{position: 'absolute', left: 30, top: -30, padding: '0 14px', background: '#FFFFFF', fontFamily: MONO, fontSize: 38, fontVariantLigatures: 'none'}}>app/events/[slug]/layout.tsx</div>
          <div style={{position: 'absolute', left: 40, top: 46, fontSize: 56, fontWeight: 700}}>React Meetup</div>
          <div style={{position: 'absolute', left: 40, top: 136, display: 'flex', gap: 48, fontSize: 38}}>
            {['Overview', 'Schedule', 'Speakers'].map((x, i) => (
              <span key={x} style={{fontWeight: k === i ? 800 : 400, borderBottom: k === i ? `5px solid ${INK}` : '5px solid transparent', paddingBottom: 6}}>{x}</span>
            ))}
          </div>
          {/* the page slot */}
          <div style={{position: 'absolute', left: 40, width: 900, top: 230, bottom: 40, borderRadius: 16, border: slotHi ? `7px dashed ${K.focusBar}` : `4px dashed ${INK}`, boxSizing: 'border-box'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 16, textAlign: 'center', fontFamily: MONO, fontSize: 36, color: DIM, fontVariantLigatures: 'none'}}>{'{children}'}</div>
            {k >= 0 ? (
              <div style={{position: 'absolute', left: 36, right: 36, top: 80, bottom: 30, borderRadius: 14, background: SOFT, border: `4px solid ${K.focusBar}`, opacity: pg,
                transform: `translateY(${(1 - pg) * 24}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
                <div style={{fontFamily: MONO, fontSize: 44, fontVariantLigatures: 'none'}}>{PAGES[k].file}</div>
                <div style={{fontSize: 36, color: DIM}}>the {PAGES[k].what} page</div>
              </div>
            ) : null}
          </div>
          {/* the notes box */}
          <div style={{position: 'absolute', right: 40, width: 400, top: 230, bottom: 40, borderRadius: 16, border: `4px solid ${INK}`, boxSizing: 'border-box',
            background: SOFT, padding: 28}}>
            <div style={{fontSize: 40, fontWeight: 700}}>Notes</div>
            <div style={{marginTop: 20, height: 150, borderRadius: 10, border: `3px solid ${INK}`, background: '#FFFFFF', fontSize: 34, padding: 14, boxSizing: 'border-box'}}>your note…</div>
          </div>
        </div>
      </div>
    </Screen>
  );
};

// =====================================================================================================================
/** R1/R2: the review card. The title and the three numbered rows are there from the first frame; each question and its
 * answer appear on their beats. */
export type ReviewT = {show: number; q: [number, number, number]; a: [number, number, number]; hide: number};
const REVIEW = [
  {q: 'Which file makes the address /about?', a: 'app/about/page.tsx   ·   a folder or a layout alone: 404'},
  {q: 'What does loading.tsx show, and when?', a: 'its fallback, while the page waits   ·   Suspense is added for you'},
  {q: 'Why did the note survive a tab click, but not a reload?', a: 'the layout stays on screen   ·   a reload starts fresh'},
];
export const ReviewCard: React.FC<{f: number; t: ReviewT}> = ({f, t}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <div style={{position: 'absolute', left: 160, top: 80, fontSize: 64, fontWeight: 700}}>Quick review</div>
    <div style={{position: 'absolute', left: 160, top: 172, height: 5, width: 160, borderRadius: 3, background: K.focusBar}} />
    {REVIEW.map((r, i) => (
      <div key={i} style={{position: 'absolute', left: 160, right: 160, top: 250 + i * 230, height: 190, boxSizing: 'border-box', border: `4px solid ${GREY}`, borderRadius: 20, padding: '26px 36px 0 130px'}}>
        <div style={{position: 'absolute', left: 32, top: 30, width: 70, height: 70, borderRadius: 14, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: MONO, fontSize: 40, fontWeight: 600}}>{i + 1}</div>
        <div style={{fontSize: 44, fontWeight: 700, ...built(f, t.q[i])}}>{r.q}</div>
        <div style={{fontSize: 38, marginTop: 22, color: '#1D5BD8', fontWeight: 600, ...built(f, t.a[i])}}>{r.a}</div>
      </div>
    ))}
  </Screen>
);

// =====================================================================================================================
/** C16: a zoomed excerpt of real captured terminal output, drawn over the editor (dark, like the terminal; text 34 px). */
export const TermExcerpt: React.FC<{f: number; show: number; hide: number; title: string; lines: string[]}> = ({f, show, hide, title, lines}) => {
  const o = Math.min(fade(f, show, 10), 1 - fade(f, hide, 8));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 260, top: 300, width: 1400, boxSizing: 'border-box', background: '#14161B', border: '3px solid #3A4250', borderRadius: 18,
      boxShadow: '0 30px 80px rgba(0,0,0,0.55)', opacity: o, padding: '26px 40px 34px'}}>
      <div style={{fontFamily: FONT, fontSize: 30, color: '#9AA4B2', marginBottom: 18}}>{title}</div>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: MONO, fontSize: 40, lineHeight: '58px', color: '#FF7B72', fontVariantLigatures: 'none', whiteSpace: 'pre'}}>{l}</div>
      ))}
    </div>
  );
};
