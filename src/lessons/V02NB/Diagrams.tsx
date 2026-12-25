/**
 * V02NB rework (2026-12-24, lessons/V02NB/REWORK-PLAN.md): the part's new full-screen diagrams and the review card, in the
 * same white look as V01N's Diagrams.tsx and the kit's DiagramScreen (FORMAT-CODEALONG.md §5). Each part appears on the frame
 * the voice names it (frames come from the caller's clock). The static parts (titles, outlines, the first chips) are there
 * from the first frame, so "Let's picture it" never sits on a blank white screen (V01N review v2, M1–M3). Text ≥ 30 px.
 *   A7D · a normal link vs Link (full page load vs soft navigation)
 *   B4D · partial prefetching: what loads while a link is on screen, what loads on the click
 *   D3D · the address: the path picks the page; search params, read on the server (page input) or in the browser (hook)
 *   ReviewCard · R1, three recall questions, each answer after it
 * (D20, the history plates, stays the shared PlatesDiagram in ../V02N/extras.tsx.)
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#6B7785';
const RED = '#C0392B';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const Chip: React.FC<{x: number; y: number; w: number; text: string; f: number; at: number; mono?: boolean; h?: number; size?: number; blue?: boolean}> = ({x, y, w, text, f, at, mono = false, h = 92, size = 40, blue}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px solid ${blue ? K.focusBar : INK}`, borderRadius: 16,
    background: SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: mono ? MONO : FONT, fontSize: size,
    fontWeight: mono ? 500 : 700, fontVariantLigatures: 'none', lineHeight: 1.15, padding: '0 14px', ...built(f, at)}}>{text}</div>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number}> = ({x1, y1, x2, y2, f, at}) => {
  const t = prog(f, at, at + 14);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 26 * Math.cos(a - 0.5)} ${y2 - 26 * Math.sin(a - 0.5)} L ${x2 - 26 * Math.cos(a + 0.5)} ${y2 - 26 * Math.sin(a + 0.5)} z`} fill={INK} /> : null}
    </svg>
  );
};
const Text: React.FC<{x: number; y: number; w?: number; size?: number; bold?: boolean; color?: string; mono?: boolean; center?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y, w, size = 36, bold, color = INK, mono, center, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: bold ? 700 : 500, color, fontFamily: mono ? MONO : FONT, fontVariantLigatures: 'none',
    textAlign: center ? 'center' : 'left', lineHeight: 1.2, ...style}}>{children}</div>
);

/** A7D: two lanes. Top: a normal link (full page load). Bottom: Link (soft navigation). */
export const LinkVsAnchorDiagram: React.FC<{f: number; t: {show: number; top: number; bottom: number; stay: number; hide: number}}> = ({f, t}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <Text x={90} y={90} size={48} bold>
      Normal link <span style={{fontFamily: MONO, fontWeight: 500, color: DIM}}>{'<a>'}</span>
    </Text>
    <Chip x={90} y={190} w={190} text="click" f={f} at={t.show} />
    <Arrow x1={296} y1={236} x2={376} y2={236} f={f} at={t.top} />
    <Chip x={392} y={190} w={380} text="new document" f={f} at={t.top + 6} />
    <Arrow x1={788} y1={236} x2={868} y2={236} f={f} at={t.top + 16} />
    <Chip x={884} y={190} w={460} text="styles, fonts, scripts" f={f} at={t.top + 22} />
    <Arrow x1={1360} y1={236} x2={1440} y2={236} f={f} at={t.top + 32} />
    <Chip x={1456} y={190} w={380} text="page starts over" f={f} at={t.top + 38} />
    <Text x={1456} y={300} w={380} size={34} bold color={RED} center style={built(f, t.top + 48)}>the note is lost</Text>
    <div style={{position: 'absolute', left: 60, right: 60, top: 420, height: 4, background: '#D3D8DE'}} />
    <Text x={90} y={480} size={48} bold>
      Link{f >= t.stay ? <span style={{color: K.focusBar, opacity: prog(f, t.stay + 10, t.stay + 24)}}>{'  ·  soft navigation'}</span> : null}
    </Text>
    <Chip x={90} y={580} w={190} text="click" f={f} at={t.show} />
    <Arrow x1={296} y1={626} x2={376} y2={626} f={f} at={t.bottom} />
    <Chip x={392} y={580} w={460} text="only the new part" f={f} at={t.bottom + 6} blue />
    <Arrow x1={868} y1={626} x2={948} y2={626} f={f} at={t.bottom + 16} />
    <Chip x={964} y={580} w={560} text="swapped into the page" f={f} at={t.bottom + 22} />
    <Chip x={392} y={740} w={1132} text="layout, tabs and the notes box stay" f={f} at={t.stay} blue />
  </Screen>
);

/** B4D: what a Link loads while it is on screen (the parts shared by every event), and what the click still needs. */
export const PartialPrefetchDiagram: React.FC<{f: number; t: {show: number; shared: number; click: number; title: number; hide: number}}> = ({f, t}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <div style={{position: 'absolute', left: 0, top: 130, width: 1920, height: 860}}>
    <Text x={80} y={70} w={860} size={44} bold center>While the link is on screen</Text>
    <Text x={980} y={70} w={860} size={44} bold center>On the click</Text>
    <div style={{position: 'absolute', left: 958, top: 60, width: 4, height: 540, background: '#D3D8DE'}} />
    {/* the events page with three links */}
    <div style={{position: 'absolute', left: 90, top: 170, width: 380, height: 460, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 20, background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 24, top: 18, fontFamily: MONO, fontSize: 36, color: DIM, fontVariantLigatures: 'none'}}>/events</div>
      {['React Meetup', 'Next.js Workshop', 'TypeScript Night'].map((n, i) => (
        <div key={n} style={{position: 'absolute', left: 24, right: 24, top: 90 + i * 118, height: 92, borderRadius: 12, background: SOFT, border: `3px solid ${i === 0 && f >= t.shared ? K.focusBar : '#C9D1DA'}`,
          display: 'flex', alignItems: 'center', padding: '0 18px', fontSize: 32, fontWeight: 700, textDecoration: 'underline'}}>{n}</div>
      ))}
    </div>
    <Arrow x1={490} y1={306} x2={560} y2={306} f={f} at={t.shared} />
    <Chip x={576} y={250} w={350} h={112} text="shared parts: the layouts" f={f} at={t.shared + 8} size={36} />
    <Text x={576} y={380} w={350} size={32} color={DIM} center style={built(f, t.shared + 16)}>loaded in the background</Text>
    {/* the click */}
    <Chip x={1010} y={250} w={330} h={112} text="click React Meetup" f={f} at={t.click} size={36} />
    <Arrow x1={1356} y1={306} x2={1436} y2={306} f={f} at={t.click + 10} />
    <Chip x={1452} y={250} w={380} h={112} text="this event's own content" f={f} at={t.click + 16} size={36} blue />
    <Text x={1452} y={380} w={380} size={32} color={DIM} center style={built(f, t.click + 24)}>the one small request</Text>
    <Text x={0} y={640} w={1920} size={60} bold center color={K.focusBar} style={built(f, t.title)}>partial prefetching</Text>
    </div>
  </Screen>
);

/** D3D: the address, split into the path and the search params; who reads the search params, and where. */
export const SearchParamsDiagram: React.FC<{f: number; t: {show: number; split: number; server: number; browser: number; hide: number}}> = ({f, t}) => {
  const CW = 80 * 0.6; // JetBrains Mono advance at 80 px
  const x0 = (1920 - 17 * CW) / 2;
  const bracket = (x: number, w: number, label: string) => (
    <div style={{position: 'absolute', left: x, top: 200, width: w, ...built(f, t.split)}}>
      <div style={{height: 22, borderLeft: `4px solid ${INK}`, borderRight: `4px solid ${INK}`, borderBottom: `4px solid ${INK}`, borderRadius: '0 0 10px 10px'}} />
      <div style={{textAlign: 'center', fontSize: 36, fontWeight: 700, marginTop: 14}}>{label}</div>
    </div>
  );
  const box = (x: number, title: string, a: string, b: string, at: number) => (
    <div style={{position: 'absolute', left: x, top: 420, width: 800, height: 430, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 22, ...built(f, at)}}>
      <div style={{position: 'absolute', left: 36, top: -32, padding: '0 16px', background: '#FFFFFF', fontSize: 42, fontWeight: 700}}>{title}</div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 80, height: 100, borderRadius: 14, background: SOFT, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontFamily: MONO, fontSize: 40, fontVariantLigatures: 'none'}}>{a}</div>
      <svg width={800} height={430} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={400} y1={190} x2={400} y2={242} stroke={INK} strokeWidth={6} />
        <path d="M 400 262 l -16 -26 l 32 0 z" fill={INK} />
      </svg>
      <div style={{position: 'absolute', left: 60, right: 60, top: 272, height: 100, borderRadius: 14, background: SOFT, border: `4px solid ${K.focusBar}`, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: 40, fontWeight: 700}}>{b}</div>
    </div>
  );
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: x0, top: 90, fontFamily: MONO, fontSize: 80, fontVariantLigatures: 'none', whiteSpace: 'pre'}}>
        <span>/events</span>
        <span style={{color: f >= t.split ? K.focusBar : INK}}>?city=Pune</span>
      </div>
      {bracket(x0, 7 * CW, 'picks the page')}
      {bracket(x0 + 7 * CW, 10 * CW, 'search params')}
      {box(120, 'Server: the page', 'searchParams input', 'filtered list in the HTML', t.server)}
      {box(1000, 'Browser: a client component', 'useSearchParams()', 'the bold Pune button', t.browser)}
    </Screen>
  );
};

/** R1: "Quick check", three numbered rows; each question on its beat, its answer on the next. */
export const ReviewCard: React.FC<{f: number; t: {show: number; q: number[]; a: number[]; hide: number}; items: {q: string; a: string}[]}> = ({f, t, items}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <Text x={160} y={70} size={56} bold>Quick check</Text>
    {items.map((it, i) => (
      <div key={i} style={{position: 'absolute', left: 160, right: 160, top: 180 + i * 260, height: 220, boxSizing: 'border-box', border: '3px solid #D3D8DE', borderRadius: 20, background: '#FFFFFF'}}>
        <div style={{position: 'absolute', left: 28, top: 28, width: 64, height: 64, borderRadius: 14, border: `4px solid ${K.focusBar}`, background: 'rgba(79,140,255,0.12)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 36, fontWeight: 700}}>{i + 1}</div>
        <div style={{position: 'absolute', left: 124, right: 30, top: 32, fontSize: 40, fontWeight: 600, lineHeight: 1.2, ...built(f, t.q[i])}}>{it.q}</div>
        <div style={{position: 'absolute', left: 124, right: 30, top: 132, fontSize: 40, fontWeight: 700, color: K.focusBar, fontFamily: it.a.startsWith('app/') || it.a.startsWith('[') ? MONO : FONT,
          fontVariantLigatures: 'none', ...built(f, t.a[i])}}>{it.a}</div>
      </div>
    ))}
  </Screen>
);
