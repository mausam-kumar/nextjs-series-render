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
