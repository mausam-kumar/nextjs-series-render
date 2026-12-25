/**
 * V03NB's two full-screen diagrams (lesson-local; nothing shared changes). White like the kit's DiagramScreen and
 * V03NA's ImportGraph, built up one part per beat, at most 3–4 shapes (FORMAT §5).
 * - Donut (B13): the page (server) writes <ReserveDrawer> around <TicketSummary />; the server renders the summary and
 *   hands the finished result to the drawer as children; the drawer is a ring of dough with the filling in its hole.
 * - StreamTimeline (F7): what the server sends over time: the shell with two empty slots, the seats piece almost at
 *   once, the waitlist piece at 2.5 s; each piece drops into its slot; the response ends.
 */
import React from 'react';
import {FONT, K, MONO} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const GREY = '#6B7480';
const BLUE = '#2F6FE0';
const BLUE_BG = '#E6EFFE';
const DOUGH = '#E9B872';
const DOUGH_EDGE = '#B9833F';
const FILL_BG = '#FFF4D6';
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 16}px)`};
};
const Ring: React.FC<{x: number; y: number; w: number; h: number; on: boolean}> = ({x, y, w, h, on}) =>
  on ? <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `5px solid ${K.focusBar}`, borderRadius: 26, boxShadow: '0 0 0 8px rgba(79,140,255,0.15)', boxSizing: 'border-box'}} /> : null;

// =====================================================================================================================
// B13: the ring of dough
// =====================================================================================================================
export type DonutState = {
  show: number;
  hide: number;
  page: number; // the page box with the two tags (beat 0)
  arrow: number; // the arrow from the summary tag to "finished summary" (beat 1)
  slide: number; // the finished summary slides into the ring (beat 1)
  donut: number; // the ring is drawn as a donut, the summary sits in its hole (beat 2)
  blink: [number, number]; // the hole closes, then opens (beat 3)
  focus?: {from: number; to: number; what: 'summaryTag' | 'ring'}[];
};
export const Donut: React.FC<{f: number; s: DonutState}> = ({f, s}) => {
  const o = Math.min(fade(f, s.show, 15), 1 - fade(f, s.hide, 15));
  if (o <= 0) return null;
  // the page box (left)
  const PX = 110;
  const PY = 250;
  const PW = 700;
  const PH = 440;
  // the ring (right)
  const CX = 1440;
  const CY = 470;
  const R_OUT = 250;
  const R_IN = 118;
  // the finished summary: appears next to the page, then slides into the hole
  const sumW = 230;
  const sumH = 120;
  const x0 = 900;
  const y0 = 410;
  const t = ease(prog(f, s.slide, s.slide + 36));
  const sx = x0 + (CX - sumW / 2 - x0) * t;
  const sy = y0 + (CY - sumH / 2 - y0) * t;
  const donutT = prog(f, s.donut, s.donut + 18);
  // the hole: closes (lid) and opens again
  const lid = f < s.blink[0] ? 0 : f < s.blink[1] ? prog(f, s.blink[0], s.blink[0] + 10) : 1 - prog(f, s.blink[1], s.blink[1] + 10);
  const arrowT = prog(f, s.arrow, s.arrow + 18);
  const focusOn = (w: 'summaryTag' | 'ring') => (s.focus ?? []).some((x) => x.what === w && f >= x.from && f < x.to);
  const tag: React.CSSProperties = {position: 'absolute', fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 40, fontWeight: 700, color: INK};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>
      {/* the page (server) with the two tags it writes */}
      <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, border: `4px solid ${INK}`, borderRadius: 24, boxSizing: 'border-box', ...built(f, s.page)}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', fontSize: 44, fontWeight: 700}}>event page (server)</div>
        <div style={{...tag, left: 46, top: 70}}>{'<ReserveDrawer>'}</div>
        <div style={{...tag, left: 96, top: 170, color: '#8A5A12'}}>{'<TicketSummary />'}</div>
        <div style={{...tag, left: 46, top: 270}}>{'</ReserveDrawer>'}</div>
      </div>
      <Ring x={PX + 72} y={PY + 156} w={500} h={84} on={focusOn('summaryTag')} />
      {/* the arrow: the server renders the summary first */}
      <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
        {arrowT > 0 && f < s.slide + 12 ? <line x1={PX + 560} y1={PY + 196} x2={PX + 560 + (x0 - 24 - PX - 560) * arrowT} y2={PY + 196 + (y0 + sumH / 2 - PY - 196) * arrowT} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
        {arrowT > 0.95 && f < s.slide + 12 ? <path d={`M ${x0 - 10} ${y0 + sumH / 2} l -26 -16 l 2 32 z`} fill={INK} /> : null}
        {/* the ring, then the donut */}
        {f >= s.slide - 4 ? (
          <g opacity={prog(f, s.slide - 4, s.slide + 10)}>
            <circle cx={CX} cy={CY} r={(R_OUT + R_IN) / 2} fill="none" stroke={donutT > 0 ? DOUGH : BLUE_BG} strokeWidth={R_OUT - R_IN} />
            <circle cx={CX} cy={CY} r={R_OUT} fill="none" stroke={donutT > 0 ? DOUGH_EDGE : BLUE} strokeWidth={5} />
            <circle cx={CX} cy={CY} r={R_IN} fill="none" stroke={donutT > 0 ? DOUGH_EDGE : BLUE} strokeWidth={5} />
            {donutT > 0
              ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const a = (i / 8) * Math.PI * 2 + 0.3;
                  const r = (R_OUT + R_IN) / 2 + (i % 2 ? 40 : -34);
                  return <rect key={i} x={CX + Math.cos(a) * r - 12} y={CY + Math.sin(a) * r - 4} width={24} height={8} rx={4} fill={['#E4572E', '#4F8CFF', '#F5D547', '#3FB984'][i % 4]} opacity={donutT} transform={`rotate(${(a * 180) / Math.PI + 30} ${CX + Math.cos(a) * r} ${CY + Math.sin(a) * r})`} />;
                })
              : null}
          </g>
        ) : null}
      </svg>
      {f >= s.slide - 4 ? (
        <div style={{position: 'absolute', left: CX - 330, width: 660, top: CY + R_OUT + 28, textAlign: 'center', fontSize: 42, fontWeight: 700, color: donutT > 0 ? '#8A5A12' : BLUE, opacity: prog(f, s.slide - 4, s.slide + 10)}}>
          <span style={{fontFamily: MONO}}>ReserveDrawer</span> (browser)
        </div>
      ) : null}
      {/* the finished summary */}
      {f >= s.arrow + 10 ? (
        <div style={{position: 'absolute', left: sx, top: sy, width: sumW, height: sumH, borderRadius: 18, background: FILL_BG, border: `4px solid ${INK}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700, lineHeight: 1.15, opacity: prog(f, s.arrow + 10, s.arrow + 22)}}>
          <span>finished</span>
          <span>summary</span>
        </div>
      ) : null}
      {/* the lid over the hole (B13[3]: the drawer can hide the filling, not change it) */}
      {lid > 0 ? <div style={{position: 'absolute', left: CX - R_IN - 6, top: CY - R_IN - 6, width: (R_IN + 6) * 2, height: (R_IN + 6) * 2, borderRadius: '50%', background: DOUGH, border: `5px solid ${DOUGH_EDGE}`, boxSizing: 'border-box', opacity: lid}} /> : null}
      <Ring x={CX - R_OUT - 24} y={CY - R_OUT - 24} w={(R_OUT + 24) * 2} h={(R_OUT + 24) * 2} on={focusOn('ring')} />
    </div>
  );
};

// =====================================================================================================================
// F7: what the server sends, over time
// =====================================================================================================================
export type StreamState = {
  show: number;
  hide: number;
  shell: number; // chunk 1 (beat 0)
  seats: number; // chunk 2 (beat 1)
  seatsDrop: number;
  waitlist: number; // chunk 3 at 2.5 s (beat 2)
  waitlistDrop: number;
  end: number; // the response ends
};
export const StreamTimeline: React.FC<{f: number; s: StreamState}> = ({f, s}) => {
  const o = Math.min(fade(f, s.show, 15), 1 - fade(f, s.hide, 15));
  if (o <= 0) return null;
  // the time line (bottom): 0 s at X0, 2.5 s at X1
  const X0 = 420;
  const X1 = 1620;
  const Y = 820;
  const tx = (sec: number) => X0 + ((X1 - X0) * sec) / 2.5;
  // the playhead: 0 s at the shell, 0.17 s at the seats piece, 2.5 s at the waitlist piece, then the end
  const sec = f < s.shell ? 0 : f < s.seats ? 0.17 * prog(f, s.shell, s.seats) : f < s.waitlist ? 0.17 + (2.5 - 0.17) * prog(f, s.seats + 10, s.waitlist) : 2.5 + 0.2 * prog(f, s.waitlist, s.end);
  const head = tx(Math.min(2.7, sec));
  // the page: the shell with two slots (top)
  const PX = 560;
  const PY = 90;
  const PW = 800;
  const PH = 420;
  const slot = (i: number) => ({x: PX + 60, y: PY + 150 + i * 120, w: PW - 120, h: 90});
  const CW = 220;
  const CH = 84;
  const chunk = (at: number, sec0: number, label: string, color: string) =>
    f >= at ? (
      <div style={{position: 'absolute', left: sec0 > 1 ? tx(sec0) - CW / 2 : sec0 > 0 ? tx(sec0) + 10 : X0 - CW - 14, top: Y - CH - 40, width: CW, height: CH, borderRadius: 14, background: color, border: `4px solid ${INK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 700, fontFamily: MONO, ...built(f, at)}}>{label}</div>
    ) : null;
  const drop = (at: number, sec0: number, i: number) => {
    if (f < at) return null;
    const t = prog(f, at, at + 18);
    const sl = slot(i);
    const x1 = sec0 > 1 ? tx(sec0) : tx(sec0) + 10 + CW / 2;
    const y1 = Y - CH - 46;
    const x2 = sl.x + sl.w / 2;
    const y2 = sl.y + sl.h + 8;
    return (
      <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 10" />
        {t > 0.95 ? <path d={`M ${x2} ${y2} l -14 22 l 28 0 z`} fill={INK} /> : null}
      </svg>
    );
  };
  const filled = (at: number, i: number, label: string, color: string) => {
    const sl = slot(i);
    const t = prog(f, at + 14, at + 26);
    return (
      <div style={{position: 'absolute', left: sl.x, top: sl.y, width: sl.w, height: sl.h, borderRadius: 14, border: `4px dashed ${t > 0 ? INK : GREY}`, background: t > 0 ? color : 'transparent', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 700, fontFamily: MONO, color: INK}}>
        <span style={{opacity: t}}>{label}</span>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>
      {/* the page as the browser builds it */}
      {f >= s.shell ? (
        <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, border: `4px solid ${INK}`, borderRadius: 22, boxSizing: 'border-box', ...built(f, s.shell)}}>
          <div style={{position: 'absolute', left: 40, top: 34, fontSize: 40, fontWeight: 700}}>shell</div>
          <div style={{position: 'absolute', right: 40, top: 42, fontSize: 28, color: GREY}}>header, title, description…</div>
        </div>
      ) : null}
      {f >= s.shell ? (
        <div style={built(f, s.shell)}>
          {filled(s.seatsDrop, 0, 'seats', BLUE_BG)}
          {filled(s.waitlistDrop, 1, 'waitlist', FILL_BG)}
        </div>
      ) : null}
      {/* the time line */}
      <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={X0 - 40} y1={Y} x2={f >= s.end ? head : 1800} y2={Y} stroke={f >= s.end ? INK : '#C9CED6'} strokeWidth={6} strokeLinecap="round" />
        <line x1={X0 - 40} y1={Y} x2={head} y2={Y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {[0, 2.5].map((x) => (
          <line key={x} x1={tx(x)} y1={Y - 14} x2={tx(x)} y2={Y + 14} stroke={INK} strokeWidth={4} />
        ))}
        {f >= s.end ? <line x1={head} y1={Y - 26} x2={head} y2={Y + 26} stroke={INK} strokeWidth={8} strokeLinecap="round" /> : <circle cx={head} cy={Y} r={12} fill={BLUE} />}
      </svg>
      {[[0, '0 s'], [2.5, '2.5 s']].map(([x, t]) => (
        <div key={String(x)} style={{position: 'absolute', left: tx(Number(x)) - 80, width: 160, top: Y + 26, textAlign: 'center', fontSize: 34, fontWeight: 600, color: GREY}}>{t}</div>
      ))}
      {f >= s.end ? <div style={{position: 'absolute', left: head + 24, top: Y - 22, fontSize: 32, fontWeight: 700, color: INK, opacity: prog(f, s.end, s.end + 12)}}>end</div> : null}
      {chunk(s.shell, 0, 'shell', '#FFFFFF')}
      {chunk(s.seats, 0.17, 'seats', BLUE_BG)}
      {chunk(s.waitlist, 2.5, 'waitlist', FILL_BG)}
      {drop(s.seatsDrop, 0.17, 0)}
      {drop(s.waitlistDrop, 2.5, 1)}
    </div>
  );
};

// =====================================================================================================================
// Rework 2026-12-24 (voice C, lessons/V03NB/REWORK-PLAN.md): three more full-screen cards in the same white look.
// The static parts (outlines, lane titles, card heading) are on screen from the first frame (review v2 M1–M3: never a
// blank white screen on "Let's picture it"); each other part builds in on the beat that names it. Text ≥ 28 px.
// =====================================================================================================================
const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const SOFT = '#F1F4F8';
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number; dashed?: boolean}> = ({x1, y1, x2, y2, f, at, dashed}) => {
  const t = prog(f, at, at + 18);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={dashed ? '16 12' : undefined} />
      {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 28 * Math.cos(a - 0.5)} ${y2 - 28 * Math.sin(a - 0.5)} L ${x2 - 28 * Math.cos(a + 0.5)} ${y2 - 28 * Math.sin(a + 0.5)} z`} fill={INK} /> : null}
    </svg>
  );
};
const Box: React.FC<{x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 18, background: SOFT,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...style}}>{children}</div>
);
const mono: React.CSSProperties = {fontFamily: MONO, fontVariantLigatures: 'none'};

// C2: the provider as a water tank on the roof of the public layout; the count and the Save buttons are taps below it.
export type TankState = {show: number; hide: number; provider: number; tank: number; count: number; buttons: number; client: number};
export const ProviderTank: React.FC<{f: number; s: TankState}> = ({f, s}) => (
  <Screen f={f} show={s.show} hide={s.hide}>
    {/* static: the layout outline with its two rows */}
    <div style={{position: 'absolute', left: 300, top: 90, width: 1320, height: 840, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
      <div style={{position: 'absolute', left: 36, top: -32, padding: '0 18px', background: '#FFFFFF', ...mono, fontSize: 40}}>app/(public)/layout.tsx</div>
    </div>
    <div style={{position: 'absolute', left: 380, top: 560, width: 520, height: 300, boxSizing: 'border-box', border: `4px dashed ${GREY}`, borderRadius: 18}}>
      <div style={{position: 'absolute', left: 24, bottom: 12, fontSize: 32, color: GREY}}>header</div>
    </div>
    <div style={{position: 'absolute', left: 1020, top: 560, width: 520, height: 300, boxSizing: 'border-box', border: `4px dashed ${GREY}`, borderRadius: 18}}>
      <div style={{position: 'absolute', left: 24, bottom: 12, fontSize: 32, color: GREY}}>the page (children)</div>
    </div>
    {/* the provider (the tank) */}
    <div style={built(f, s.provider)}>
      <Box x={560} y={150} w={800} h={190} style={{background: BLUE_BG, borderColor: BLUE}}>
        <div style={{...mono, fontSize: 48, fontWeight: 700}}>SavedProvider</div>
        <div style={{...mono, fontSize: 34, marginTop: 10, color: INK, opacity: prog(f, s.tank, s.tank + 12)}}>{'value: saved, toggle'}</div>
      </Box>
    </div>
    {f >= s.tank ? (
      <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0, opacity: prog(f, s.tank, s.tank + 12)}}>
        {/* a small tank on the box's left: a drum with water */}
        <rect x={600} y={180} width={90} height={120} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <rect x={604} y={226} width={82} height={70} rx={10} fill="#9CC3FF" />
      </svg>
    ) : null}
    <Arrow x1={760} y1={345} x2={640} y2={640} f={f} at={s.count} dashed />
    <div style={built(f, s.count + 12)}>
      <Box x={420} y={650} w={440} h={150}>
        <div style={{...mono, fontSize: 40, fontWeight: 700}}>SavedCount</div>
        <div style={{fontSize: 30, color: GREY, marginTop: 6}}>reads the list</div>
      </Box>
    </div>
    <Arrow x1={1160} y1={345} x2={1280} y2={640} f={f} at={s.buttons} dashed />
    <div style={built(f, s.buttons + 12)}>
      <Box x={1060} y={650} w={440} h={150}>
        <div style={{...mono, fontSize: 40, fontWeight: 700}}>SaveButton × 4</div>
        <div style={{fontSize: 30, color: GREY, marginTop: 6}}>toggle a slug</div>
      </Box>
    </div>
    <div style={{position: 'absolute', left: 1180, top: 96, padding: '4px 18px', borderRadius: 10, background: INK, color: '#FFFFFF', ...mono, fontSize: 32, ...built(f, s.client)}}>"use client"</div>
  </Screen>
);

// E10D: build once (the page runs top to bottom; await io() leaves a hole = the prepared shell), then each visit fills it.
export type ShellLanesState = {show: number; hide: number; rows: number; hole: number; label: number; copy: number; fill: number};
export const ShellLanes: React.FC<{f: number; s: ShellLanesState}> = ({f, s}) => {
  const row = (x: number, y: number, text: string, at: number) => (
    <div style={{position: 'absolute', left: x, top: y, width: 560, height: 78, borderRadius: 12, background: SOFT, border: `3px solid ${INK}`, boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', paddingLeft: 24, fontSize: 34, ...built(f, at)}}>{text}</div>
  );
  const page = (x: number) => <div style={{position: 'absolute', left: x, top: 220, width: 640, height: 560, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 24}} />;
  const holeT = prog(f, s.hole, s.hole + 14);
  const fillT = prog(f, s.fill, s.fill + 14);
  const hole = (x: number, filled: number) => (
    <div style={{position: 'absolute', left: x, top: 590, width: 560, height: 78, borderRadius: 12, boxSizing: 'border-box', border: `4px dashed ${filled > 0 ? INK : BLUE}`,
      background: filled > 0 ? FILL_BG : '#FFFFFF', display: 'flex', alignItems: 'center', paddingLeft: 24, fontSize: 34}}>
      <span style={{position: 'absolute', left: 24, display: 'flex', gap: 22, alignItems: 'center', opacity: 1 - filled}}>
        <span style={{...mono, color: BLUE}}>{'<Suspense>'}</span>
        <span style={{color: GREY}}>Checking seats...</span>
      </span>
      <span style={{position: 'absolute', left: 24, fontWeight: 700, opacity: filled}}>Live: 40 seats left</span>
    </div>
  );
  const rows = (x: number, at: number) => (
    <>
      {row(x, 260, 'Title: React Meetup', at)}
      {row(x, 370, 'Description', at + 6)}
      {row(x, 480, 'Refund policy', at + 12)}
    </>
  );
  return (
    <Screen f={f} show={s.show} hide={s.hide}>
      {/* static: the two lane titles, the divider and the build lane's page outline */}
      <div style={{position: 'absolute', left: 120, top: 100, fontSize: 48, fontWeight: 700}}>Build (once)</div>
      <div style={{position: 'absolute', left: 1080, top: 100, fontSize: 48, fontWeight: 700}}>Each visit</div>
      <div style={{position: 'absolute', left: 958, top: 110, width: 4, height: 760, background: '#D3D8DE'}} />
      {page(120)}
      {rows(160, s.rows)}
      {f >= s.hole ? <div style={{opacity: holeT}}>{hole(160, 0)}</div> : null}
      <div style={{position: 'absolute', left: 120, top: 810, width: 640, textAlign: 'center', fontSize: 40, fontWeight: 700, color: BLUE, ...built(f, s.label)}}>the prepared shell</div>
      {/* the visit lane: a copy of the shell, the hole filled with fresh seats */}
      <Arrow x1={790} y1={500} x2={1060} y2={500} f={f} at={s.copy} />
      {f >= s.copy + 10 ? (
        <div style={built(f, s.copy + 10)}>
          {page(1080)}
          {rows(1120, -1e9)}
          {hole(1120, fillT)}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 1080, top: 810, width: 640, textAlign: 'center', fontSize: 34, color: GREY, ...built(f, s.fill + 6)}}>shell at once, then the fresh part</div>
    </Screen>
  );
};

// R1: review practice: three questions, each answer shown under its question.
export type RecallState = {show: number; hide: number; at: number[]};
const QA: [string, React.ReactNode][] = [
  ['Should a client component import server content?', <>No: the page passes it in as <span style={mono}>children</span></>],
  ['Which line makes a part fresh for each visit?', <><span style={mono}>await io();</span> inside a <span style={mono}>{'<Suspense>'}</span></>],
  ['How do the seats show before the waitlist?', <>Two sibling <span style={mono}>{'<Suspense>'}</span> boundaries</>],
];
export const Recall: React.FC<{f: number; s: RecallState}> = ({f, s}) => (
  <Screen f={f} show={s.show} hide={s.hide}>
    <div style={{position: 'absolute', left: 200, top: 90, fontSize: 56, fontWeight: 700}}>Quick review</div>
    <div style={{position: 'absolute', left: 200, top: 172, width: 140, height: 5, borderRadius: 3, background: K.focusBar}} />
    {QA.map(([q, a], i) => (
      <div key={q} style={{position: 'absolute', left: 200, right: 200, top: 240 + i * 230}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24, ...built(f, s.at[i * 2])}}>
          <div style={{width: 58, height: 58, borderRadius: 12, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono, fontSize: 32, flex: 'none'}}>{i + 1}</div>
          <div style={{fontSize: 44, fontWeight: 600}}>{q}</div>
        </div>
        <div style={{marginLeft: 82, marginTop: 18, padding: '14px 26px', borderRadius: 14, background: BLUE_BG, border: `4px solid ${BLUE}`, display: 'inline-block', fontSize: 40, ...built(f, s.at[i * 2 + 1])}}>{a}</div>
      </div>
    ))}
  </Screen>
);

// =====================================================================================================================
// Fix round v3-r1 (2026-12-25, publish review v3 S1–S3): floating cards in the same white look, for the long stills
// where only the voice carried the idea. The title and outlines are there from the first frame; each part builds on the
// beat that names it.
// =====================================================================================================================
const RED = '#D93025';
const cardBox = (x: number, y: number, w: number, o: number): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '34px 40px 24px', background: '#FFFFFF', borderRadius: 24,
  border: `4px solid ${INK}`, boxShadow: '0 30px 80px rgba(0,0,0,0.45)', fontFamily: FONT, color: INK, opacity: o, zIndex: 12,
});

/** B3: a sketch of the drawer we are about to build (it doesn't exist yet): the button, the panel with the seat count
 * that changes on each click (state: a client component), then the ticket summary inside it (data from the server). */
export type DrawerSketchT = {show: number; hide: number; panel: number; clicks: number[]; state: number; summary: number; server: number};
export const DrawerSketch: React.FC<{f: number; t: DrawerSketchT; x: number; y: number}> = ({f, t, x, y}) => {
  const o = Math.min(fade(f, t.show, 12), 1 - fade(f, t.hide, 12));
  if (o <= 0) return null;
  const seats = 1 + t.clicks.filter((c) => f >= c).length;
  const lastClick = t.clicks.filter((c) => f >= c).pop();
  const flash = lastClick !== undefined && f < lastClick + 10;
  const btn: React.CSSProperties = {display: 'inline-block', padding: '10px 26px', borderRadius: 14, border: `3px solid ${INK}`, fontSize: 30, fontWeight: 600, background: '#FFFFFF'};
  return (
    <div style={{...cardBox(x, y, 940, o), height: 700}}>
      <div style={{fontSize: 44, fontWeight: 700}}>The reserve drawer: the plan</div>
      <div style={{position: 'absolute', left: 40, top: 120, ...btn}}>Reserve a seat</div>
      <div style={{position: 'absolute', left: 40, top: 200, width: 520, height: 450, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 22, ...built(f, t.panel)}}>
        <div style={{position: 'absolute', left: 30, top: 26, fontSize: 34, fontWeight: 700}}>
          Seats: <span style={{color: flash ? BLUE : INK}}>{seats}</span>
        </div>
        <div style={{position: 'absolute', left: 30, top: 90, ...btn, background: flash ? BLUE_BG : '#FFFFFF', borderColor: flash ? BLUE : INK}}>Add a seat</div>
        <div style={{position: 'absolute', left: 30, top: 200, width: 450, boxSizing: 'border-box', padding: '20px 24px', border: `4px dashed ${GREY}`, borderRadius: 16, background: FILL_BG, fontSize: 30, lineHeight: 1.45, ...built(f, t.summary)}}>
          <div style={{fontSize: 24, fontWeight: 700, color: GREY, marginBottom: 6}}>ticket summary</div>
          <div>Ticket: ₹499.00</div>
          <div>Venue: Koramangala Hub</div>
        </div>
      </div>
      {/* the two labels on the right: the seat count is state (client); the summary's data lives on the server */}
      <div style={{position: 'absolute', left: 600, top: 236, width: 300, padding: '16px 20px', boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${BLUE}`, background: BLUE_BG, fontSize: 28, fontWeight: 600, color: BLUE, lineHeight: 1.3, ...built(f, t.state)}}>
        the count changes on each click: state, so a client component
      </div>
      <div style={{position: 'absolute', left: 600, top: 470, width: 300, padding: '16px 20px', boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${INK}`, background: SOFT, fontSize: 28, fontWeight: 600, lineHeight: 1.3, ...built(f, t.server)}}>
        price and venue come from our events data, on the server
      </div>
    </div>
  );
};

/** A note card: a title (from the first frame) and rows that build on their beats, each with a drawn mark. */
export type NoteRow = {at: number; text: React.ReactNode; tone?: 'plain' | 'yes' | 'no'};
export type NoteT = {show: number; hide: number; x: number; y: number; w: number; title: string; rows: NoteRow[]};
export const NoteCard: React.FC<{f: number; t: NoteT}> = ({f, t}) => {
  const o = Math.min(fade(f, t.show, 12), 1 - fade(f, t.hide, 12));
  if (o <= 0) return null;
  const mark = (tone: NoteRow['tone']) => (
    <svg width={34} height={34} style={{flex: 'none', marginRight: 18, transform: 'translateY(5px)'}}>
      {tone === 'yes' ? <path d="M 5 18 L 14 27 L 30 7" stroke={BLUE} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {tone === 'no' ? <path d="M 7 7 L 27 27 M 27 7 L 7 27" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
      {!tone || tone === 'plain' ? <circle cx={17} cy={17} r={6} fill={GREY} /> : null}
    </svg>
  );
  return (
    <div style={cardBox(t.x, t.y, t.w, o)}>
      <div style={{fontSize: 44, fontWeight: 700, marginBottom: 18}}>{t.title}</div>
      {t.rows.map((r, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'flex-start', fontSize: 32, fontWeight: 600, lineHeight: 1.3, marginBottom: 18, color: r.tone === 'yes' ? BLUE : r.tone === 'no' ? RED : INK, ...built(f, r.at)}}>
          {mark(r.tone)}
          <span>{r.text}</span>
        </div>
      ))}
    </div>
  );
};
/** Code in a note row. */
export const Code: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 30}}>{children}</span>;
