/**
 * V03NC rework v3 (2026-12-24, lessons/V03NC/REWORK-PLAN.md): the three full-screen diagrams and the review card, in the
 * same white look as V01N's Diagrams.tsx (copied helpers; nothing shared changed). Every static part (frames, titles,
 * lane names, empty rows) is there from the diagram's first frame, so "Let's picture it" never sits on a blank screen;
 * only the parts the voice names build in, one per beat. Text is at least 28 px.
 *   B3   · an error travels up to the nearest boundary (error.tsx), then a small SeatsBoundary
 *   C9   · hydration: the server's text vs the browser's first render
 *   D14D · useSyncExternalStore: server snapshot → hydration → real snapshot → listener loop
 *   R1   · the review card (three questions, each answer shown)
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#6B7785';
const RED = '#C62828';
const REDBG = '#FDECEC';
const GREEN = '#2E7D32';
const GREENBG = '#E8F5E9';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const Chip: React.FC<{x: number; y: number; w: number; text: string; f: number; at: number; mono?: boolean; dashed?: boolean; h?: number; size?: number; color?: string; bg?: string; border?: string}> = ({
  x, y, w, text, f, at, mono = true, dashed, h = 84, size = 38, color = INK, bg, border = INK}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 16,
    background: bg ?? (dashed ? '#FFFFFF' : SOFT), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono ? MONO : FONT, fontSize: size, color,
    fontWeight: mono ? 500 : 700, fontVariantLigatures: 'none', ...built(f, at)}}>{text}</div>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number; color?: string; label?: string}> = ({x1, y1, x2, y2, f, at, color = INK, label}) => {
  const t = prog(f, at, at + 18);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={color} strokeWidth={7} strokeLinecap="round" />
      {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 30 * Math.cos(a - 0.5)} ${y2 - 30 * Math.sin(a - 0.5)} L ${x2 - 30 * Math.cos(a + 0.5)} ${y2 - 30 * Math.sin(a + 0.5)} z`} fill={color} /> : null}
      {label && t > 0.9 ? <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 18} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={color}>{label}</text> : null}
    </svg>
  );
};

// =====================================================================================================================
/** B3: the overview's parts inside error.tsx (the nearest boundary); LiveSeats throws; the error climbs; all of it is
 * replaced; then a small SeatsBoundary around LiveSeats only. */
export type ErrorTreeT = {show: number; seats: number; fail: number; climb: number; replaced: number; small: number; hide: number};
export const ErrorTreeDiagram: React.FC<{f: number; t: ErrorTreeT}> = ({f, t}) => {
  const failed = f >= t.fail;
  const gone = prog(f, t.replaced, t.replaced + 16) * (1 - prog(f, t.small, t.small + 16));
  const kids = [
    {id: 'date', text: 'date', x: 300},
    {id: 'seats', text: 'LiveSeats', x: 640},
    {id: 'drawer', text: 'drawer', x: 1040},
    {id: 'wait', text: 'waitlist', x: 1380},
  ];
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {/* the layout frame: the parts that live in the layout (there from the first frame) */}
      <div style={{position: 'absolute', left: 120, top: 70, width: 1680, height: 860, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
        <div style={{position: 'absolute', left: 36, top: -32, padding: '0 18px', background: '#FFFFFF', fontFamily: MONO, fontSize: 40, fontVariantLigatures: 'none'}}>[slug]/layout.tsx</div>
        <div style={{position: 'absolute', left: 50, top: 50, display: 'flex', gap: 30, fontSize: 40, fontWeight: 700}}>
          <span>React Meetup</span>
          <span style={{color: DIM, fontWeight: 500}}>Overview · Schedule · Speakers</span>
        </div>
        <div style={{position: 'absolute', left: 50, right: 50, bottom: 40, height: 90, borderRadius: 14, background: SOFT, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 36, fontWeight: 600}}>
          Your notes
        </div>
      </div>
      {/* the error.tsx boundary around the overview (static) */}
      <div style={{position: 'absolute', left: 190, top: 210, width: 1540, height: 520, boxSizing: 'border-box', border: `5px dashed ${failed && f >= t.climb + 10 && f < t.small ? RED : INK}`, borderRadius: 22}}>
        <div style={{position: 'absolute', left: 34, top: -30, padding: '0 16px', background: '#FFFFFF', fontFamily: MONO, fontSize: 38, fontVariantLigatures: 'none', color: failed && f >= t.climb + 10 && f < t.small ? RED : INK}}>
          error.tsx · the nearest error boundary
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', fontSize: 38, fontWeight: 700}}>Overview</div>
      </div>
      {kids.map((k) => {
        const isSeats = k.id === 'seats';
        const red = isSeats && failed;
        return (
          <div key={k.id} style={{position: 'absolute', left: k.x, top: 560, width: k.id === 'seats' ? 300 : 260, height: 90, boxSizing: 'border-box', border: `4px solid ${red ? RED : INK}`, borderRadius: 16,
            background: red ? REDBG : SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: MONO, fontSize: 36, color: red ? RED : INK, fontVariantLigatures: 'none',
            boxShadow: isSeats && f >= t.seats && !failed ? `0 0 0 8px rgba(79,140,255,0.35)` : undefined}}>
            {k.text}
            {red ? <span style={{fontFamily: FONT, fontWeight: 800}}>✕</span> : null}
          </div>
        );
      })}
      {/* the overview's own line, joining the parts */}
      <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={430} y1={470} x2={1510} y2={470} stroke={INK} strokeWidth={4} />
        <line x1={960} y1={400} x2={960} y2={470} stroke={INK} strokeWidth={4} />
        {[430, 790, 1170, 1510].map((x) => <line key={x} x1={x} y1={470} x2={x} y2={560} stroke={INK} strokeWidth={4} />)}
      </svg>
      {/* the climb (and its label) fades as the small boundary draws in: now the error stops at SeatsBoundary (review S8) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, opacity: 1 - prog(f, t.small, t.small + 12)}}>
        <Arrow x1={700} y1={548} x2={420} y2={250} f={f} at={t.climb} color={RED} />
        {f >= t.climb + 16 ? <div style={{position: 'absolute', left: 330, top: 372, width: 200, textAlign: 'right', fontFamily: MONO, fontSize: 34, color: RED, ...built(f, t.climb + 16)}}>error</div> : null}
      </div>
      {f >= t.small + 14 ? <Arrow x1={790} y1={556} x2={790} y2={528} f={f} at={t.small + 14} color={RED} /> : null}
      {/* everything inside error.tsx is replaced by its message; the layout parts stay */}
      {gone > 0 ? (
        <div style={{position: 'absolute', left: 196, top: 240, width: 1528, height: 484, borderRadius: 18, background: 'rgba(241,244,248,0.96)', opacity: gone,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <div style={{fontSize: 52, fontWeight: 700}}>Something went wrong</div>
          <div style={{fontSize: 34, color: DIM}}>the whole overview is replaced</div>
        </div>
      ) : null}
      {/* the small boundary, just around LiveSeats */}
      {f >= t.small ? (
        <div style={{position: 'absolute', left: 612, top: 520, width: 356, height: 166, boxSizing: 'border-box', border: `5px dashed ${K.focusBar}`, borderRadius: 18, ...built(f, t.small)}}>
          <div style={{position: 'absolute', left: 18, top: -26, padding: '0 10px', background: '#FFFFFF', fontFamily: MONO, fontSize: 32, color: K.focusBar, fontVariantLigatures: 'none'}}>SeatsBoundary</div>
        </div>
      ) : null}
    </Screen>
  );
};

// =====================================================================================================================
/** C9: Server (UTC) writes 12:30 pm; the browser (India) renders 6:00 pm; they don't match; React redraws. */
export type HydrationT = {show: number; server: number; browser: number; mismatch: number; redraw: number; hide: number};
export const HydrationDiagram: React.FC<{f: number; t: HydrationT}> = ({f, t}) => {
  const lane = (x: number, title: string, sub: string) => (
    <div style={{position: 'absolute', left: x, top: 90, width: 760, height: 800, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontSize: 52, fontWeight: 700}}>{title}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontSize: 34, color: DIM}}>{sub}</div>
    </div>
  );
  const strike = prog(f, t.redraw, t.redraw + 16);
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {lane(120, 'Server', 'clock: UTC')}
      {lane(1040, 'Browser', 'clock: India time')}
      <Chip x={250} y={290} w={500} text="<EventTime />" f={f} at={t.server} />
      <Arrow x1={500} y1={390} x2={500} y2={500} f={f} at={t.server + 10} />
      <div style={{position: 'absolute', left: 230, top: 520, width: 540, height: 130, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 16, background: SOFT, ...built(f, t.server + 18)}}>
        <div style={{position: 'absolute', left: 22, top: 10, fontFamily: MONO, fontSize: 30, color: DIM}}>HTML</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: MONO, fontSize: 46, textDecoration: strike > 0.5 ? 'line-through' : undefined, color: strike > 0.5 ? DIM : INK}}>12:30 pm</div>
      </div>
      <Arrow x1={790} y1={585} x2={1150} y2={585} f={f} at={t.browser} label="HTML" />
      <Chip x={1170} y={290} w={500} text="<EventTime />" f={f} at={t.browser + 8} />
      <Arrow x1={1420} y1={390} x2={1420} y2={500} f={f} at={t.browser + 18} />
      <div style={{position: 'absolute', left: 1150, top: 520, width: 540, height: 130, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 16, background: SOFT, ...built(f, t.browser + 26)}}>
        <div style={{position: 'absolute', left: 22, top: 10, fontFamily: MONO, fontSize: 30, color: DIM}}>first render</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: MONO, fontSize: 46}}>6:00 pm</div>
      </div>
      {f >= t.mismatch ? (
        <div style={{position: 'absolute', left: 860, top: 690, width: 200, textAlign: 'center', fontSize: 96, fontWeight: 800, color: RED, ...built(f, t.mismatch)}}>≠</div>
      ) : null}
      {f >= t.redraw ? (
        <div style={{position: 'absolute', left: 1150, top: 700, width: 540, height: 120, borderRadius: 16, border: `4px solid ${RED}`, background: REDBG, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 36, fontWeight: 600, color: RED, ...built(f, t.redraw)}}>drawn again in the browser</div>
      ) : null}
    </Screen>
  );
};

// =====================================================================================================================
/** D14D: getServerSnapshot on the server and during hydration (both null → "Saved: 0", they match), then getSnapshot
 * (the stored text → "Saved: 2", the state after D6), then the listener loop. */
export type SnapshotT = {show: number; server: number; hydrate: number; after: number; loop: number; hide: number};
export const SnapshotDiagram: React.FC<{f: number; t: SnapshotT}> = ({f, t}) => {
  const col = (x: number, title: string) => (
    <div style={{position: 'absolute', left: x, top: 80, width: 540, height: 640, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 28, textAlign: 'center', fontSize: 44, fontWeight: 700}}>{title}</div>
    </div>
  );
  const stack = (x: number, fn: string, val: string, out: string, at: number, color = INK, bg = SOFT) => (
    <>
      <Chip x={x + 40} y={200} w={460} text={fn} f={f} at={at} size={32} />
      <Arrow x1={x + 270} y1={292} x2={x + 270} y2={360} f={f} at={at + 8} />
      <Chip x={x + 90} y={370} w={360} text={val} f={f} at={at + 14} size={34} />
      <Arrow x1={x + 270} y1={462} x2={x + 270} y2={530} f={f} at={at + 22} />
      <Chip x={x + 90} y={540} w={360} text={out} f={f} at={at + 28} mono={false} size={38} color={color} bg={bg} border={color} />
    </>
  );
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {col(90, 'Server')}
      {col(690, 'Browser: hydration')}
      {col(1290, 'Browser: right after')}
      {stack(90, 'getServerSnapshot()', 'null', 'Saved: 0', t.server)}
      {stack(690, 'getServerSnapshot()', 'null', 'Saved: 0', t.hydrate)}
      {f >= t.hydrate + 34 ? <div style={{position: 'absolute', left: 620, top: 560, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 800, color: GREEN, ...built(f, t.hydrate + 34)}}>=</div> : null}
      {stack(1290, 'getSnapshot()', '"[…2 slugs]"', 'Saved: 2', t.after, GREEN, GREENBG)}
      {/* the loop: save / storage event → listener → React reads getSnapshot again */}
      {f >= t.loop ? (
        <div style={{position: 'absolute', left: 90, top: 760, width: 1740, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, ...built(f, t.loop)}}>
          {['save() or a storage event', 'listener()', 'React calls getSnapshot()', 'new count'].map((s, i) => (
            <React.Fragment key={s}>
              {i ? <div style={{fontSize: 56, color: K.focusBar, fontWeight: 800}}>→</div> : null}
              <div style={{padding: '18px 26px', border: `4px solid ${K.focusBar}`, borderRadius: 14, background: 'rgba(79,140,255,0.08)', fontFamily: i === 0 || i === 3 ? FONT : MONO, fontSize: 34, fontWeight: 600, fontVariantLigatures: 'none'}}>{s}</div>
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </Screen>
  );
};

// =====================================================================================================================
/** R1: three recall questions; each question on its beat, its answer when the voice gives it. */
export type ReviewT = {show: number; rows: {q: number; a: number}[]; hide: number};
export const ReviewCard: React.FC<{f: number; t: ReviewT; rows: {q: string; a: string}[]}> = ({f, t, rows}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <div style={{position: 'absolute', left: 140, top: 70, fontSize: 60, fontWeight: 700}}>Quick review</div>
    {rows.map((r, i) => {
      const y = 200 + i * 250;
      return (
        <div key={i} style={{position: 'absolute', left: 140, top: y, width: 1640, height: 220, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 20}}>
          <div style={{position: 'absolute', left: 30, top: 30, width: 64, height: 64, borderRadius: 14, background: SOFT, border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 36}}>{i + 1}</div>
          <div style={{position: 'absolute', left: 130, top: 36, right: 40, fontSize: 40, fontWeight: 600, ...built(f, t.rows[i].q)}}>{r.q}</div>
          <div style={{position: 'absolute', left: 130, top: 120, right: 40, fontSize: 38, color: GREEN, fontWeight: 600, ...built(f, t.rows[i].a)}}>→ {r.a}</div>
        </div>
      );
    })}
  </Screen>
);

// =====================================================================================================================
// Fix round v3-r1 (2026-12-25, publish review v3 S1–S2): a floating note card in the same white look, for the long
// stills where only the voice carried the idea. The title is there from the first frame; each row builds on its beat.
// =====================================================================================================================
const NOTE_BLUE = '#2F6FE0';
export type NoteRow = {at: number; text: React.ReactNode; tone?: 'plain' | 'yes' | 'no'};
export type NoteT = {show: number; hide: number; x: number; y: number; w: number; title: string; rows: NoteRow[]};
export const NoteCard: React.FC<{f: number; t: NoteT}> = ({f, t}) => {
  const o = Math.min(fade(f, t.show, 12), 1 - fade(f, t.hide, 12));
  if (o <= 0) return null;
  const mark = (tone: NoteRow['tone']) => (
    <svg width={34} height={34} style={{flex: 'none', marginRight: 18, transform: 'translateY(5px)'}}>
      {tone === 'yes' ? <path d="M 5 18 L 14 27 L 30 7" stroke={NOTE_BLUE} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {tone === 'no' ? <path d="M 7 7 L 27 27 M 27 7 L 7 27" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
      {!tone || tone === 'plain' ? <circle cx={17} cy={17} r={6} fill={DIM} /> : null}
    </svg>
  );
  return (
    <div style={{position: 'absolute', left: t.x, top: t.y, width: t.w, boxSizing: 'border-box', padding: '34px 40px 24px', background: '#FFFFFF', borderRadius: 24, border: `4px solid ${INK}`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.45)', fontFamily: FONT, color: INK, opacity: o, zIndex: 12}}>
      <div style={{fontSize: 44, fontWeight: 700, marginBottom: 18}}>{t.title}</div>
      {t.rows.map((r, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'flex-start', fontSize: 32, fontWeight: 600, lineHeight: 1.3, marginBottom: 18, color: r.tone === 'yes' ? NOTE_BLUE : r.tone === 'no' ? RED : INK, ...built(f, r.at)}}>
          {mark(r.tone)}
          <span>{r.text}</span>
        </div>
      ))}
    </div>
  );
};
/** Code in a note row. */
export const NoteCode: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 30}}>{children}</span>;
