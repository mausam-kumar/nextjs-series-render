/**
 * V03NA rework v3 (2026-12-24): the part's two new full-screen diagrams and the review card, in the white look of the
 * kit's DiagramScreen / V01N's Diagrams.tsx (copied helpers; the shared files are not touched). The static parts (titles,
 * outlines, column heads) are there from the first frame; each moving part appears on the beat that names it (frames come
 * from the caller's clock). Text is at least 26 px.
 *   E5      · the bundler follows imports: SaveButton → lib/events.ts → a browser file, phone numbers and all
 *   G7–G8   · serialization: values cross the payload as text, a function can't; then "can cross" / "can't cross"
 *   R1–R2   · the review card: three questions, each answer on its beat
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#6B7785';
const BLUE = '#2F6FE0';
const BLUE_BG = '#E6EFFE';
const RED = '#D93025';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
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

// ---------------------------------------------------------------------------------------------------------------------
// E5 · the bundler follows imports
// ---------------------------------------------------------------------------------------------------------------------
export type BundleT = {show: number; arrow: number; rows: number; phone: number; hide: number};
const EV = [
  ['React Meetup', '+91 00000 00001'],
  ['Next.js Workshop', '+91 00000 00002'],
  ['TypeScript Night', '+91 00000 00003'],
  ['Accessibility Workshop', '+91 00000 00004'],
];
export const BundleDiagram: React.FC<{f: number; t: BundleT}> = ({f, t}) => {
  const B = {x: 560, y: 250, w: 600, h: 440};
  const C = {x: 1240, y: 250, w: 620, h: 440};
  const rowY = (box: {y: number}, i: number) => box.y + 110 + i * 74;
  const blueB = prog(f, t.arrow + 14, t.arrow + 28);
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 80, top: 80, fontSize: 48, fontWeight: 700}}>The bundler follows imports</div>
      {/* SaveButton: the client entry */}
      <div style={{position: 'absolute', left: 40, top: 380, width: 360, height: 170, boxSizing: 'border-box', border: `5px solid ${BLUE}`, borderRadius: 22, background: BLUE_BG,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 46, fontWeight: 700, fontVariantLigatures: 'none'}}>SaveButton</div>
      <div style={{position: 'absolute', left: 110, top: 350, width: 220, height: 56, borderRadius: 28, background: BLUE, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: MONO, fontSize: 28, fontWeight: 700, fontVariantLigatures: 'none'}}>"use client"</div>
      {/* lib/events.ts */}
      <div style={{position: 'absolute', left: B.x, top: B.y, width: B.w, height: B.h, boxSizing: 'border-box', border: `5px solid ${mix(INK, BLUE, blueB)}`, borderRadius: 22, background: mix('#FFFFFF', BLUE_BG, blueB)}}>
        <div style={{position: 'absolute', left: 30, top: 24, fontFamily: MONO, fontSize: 40, fontWeight: 700, fontVariantLigatures: 'none'}}>lib/events.ts</div>
      </div>
      {EV.map(([title, phone], i) => (
        <div key={`b${i}`} style={{position: 'absolute', left: B.x + 30, top: rowY(B, i), width: B.w - 60, display: 'flex', justifyContent: 'space-between', fontSize: 26, whiteSpace: 'nowrap'}}>
          <span>{title}</span>
          <span style={{fontFamily: MONO, fontVariantLigatures: 'none'}}>{phone}</span>
        </div>
      ))}
      {/* a browser file */}
      <div style={{position: 'absolute', left: C.x, top: C.y, width: C.w, height: C.h, boxSizing: 'border-box', border: `5px dashed ${INK}`, borderRadius: 22}}>
        <div style={{position: 'absolute', left: 30, top: 28, fontSize: 38, fontWeight: 700}}>a browser file</div>
      </div>
      <Arrow x1={412} y1={465} x2={548} y2={465} f={f} at={t.arrow} />
      <div style={{position: 'absolute', left: 420, width: 120, top: 404, textAlign: 'center', fontSize: 28, fontWeight: 600, color: '#4B5563', opacity: prog(f, t.arrow + 10, t.arrow + 22)}}>imports</div>
      {EV.map(([title, phone], i) => {
        const s = t.rows + i * 8;
        if (f < s) return null;
        const k = ease(prog(f, s, s + 22));
        const x = B.x + 30 + (C.x + 26 - (B.x + 30)) * k;
        const y = rowY(B, i) + (rowY(C, i) - rowY(B, i)) * k;
        return (
          <div key={`c${i}`} style={{position: 'absolute', left: x, top: y, width: C.w - 52, display: 'flex', justifyContent: 'space-between', fontSize: 26, color: BLUE, fontWeight: 600, whiteSpace: 'nowrap'}}>
            <span>{title}</span>
            <span style={{fontFamily: MONO, fontVariantLigatures: 'none'}}>{phone}</span>
          </div>
        );
      })}
      {f >= t.phone ? (
        <div style={{position: 'absolute', left: C.x + C.w - 26 - 258, top: rowY(C, 0) - 12, width: 266, height: 3 * 74 + 60, border: `5px solid ${K.focusBar}`, borderRadius: 14,
          boxShadow: '0 0 0 8px rgba(79,140,255,0.15)', opacity: prog(f, t.phone, t.phone + 10)}} />
      ) : null}
      <div style={{position: 'absolute', left: C.x, width: C.w, top: C.y + C.h + 30, textAlign: 'center', fontSize: 34, fontWeight: 700, color: BLUE, ...built(f, t.phone + 6)}}>every visitor downloads it</div>
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// G7–G8 · serialization, then what can cross
// ---------------------------------------------------------------------------------------------------------------------
export type CrossT = {show: number; value: number; more: number; fn: number; lists: number; can1: number; can2: number; cant: number; note: number; hide: number};
/** A value chip that crosses: server → payload strip (as quoted text) → browser. */
const Crossing: React.FC<{f: number; at: number; y: number; value: string; text: string}> = ({f, at, y, value, text}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 66);
  const xs = 170;
  const xm = 790;
  const xb = 1510;
  const x = p < 0.33 ? xs + (xm - xs) * ease(p / 0.33) : p < 0.62 ? xm : xm + (xb - xm) * ease((p - 0.62) / 0.38);
  const inText = p >= 0.33 && p < 0.62;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 300, height: 66, borderRadius: 12, border: `4px ${inText ? 'dashed' : 'solid'} ${INK}`, background: inText ? '#FFF7DB' : SOFT,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 32, fontWeight: 600, fontVariantLigatures: 'none', opacity: prog(f, at, at + 6)}}>
      {inText ? text : value}
    </div>
  );
};
export const CrossDiagram: React.FC<{f: number; t: CrossT}> = ({f, t}) => {
  const one = 1 - prog(f, t.lists - 8, t.lists + 6);
  const two = prog(f, t.lists, t.lists + 14);
  const fnP = prog(f, t.fn, t.fn + 26);
  const CAN1 = ['text', 'numbers', 'true / false', 'null', 'undefined', 'Date'];
  const CAN2 = ['arrays', 'plain objects', 'Map', 'Set', 'Promise', 'JSX'];
  const CANT = ['functions', 'class instances'];
  const chip = (s: string, at: number, i: number, bad = false) => (
    <div key={s} style={{display: 'inline-flex', alignItems: 'center', height: 64, padding: '0 26px', margin: '0 16px 18px 0', borderRadius: 14, border: `4px solid ${bad ? RED : INK}`,
      background: bad ? '#FDECEA' : SOFT, fontSize: 34, fontWeight: 600, ...built(f, at + i * 5)}}>{s}</div>
  );
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {one > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: one}}>
          <div style={{position: 'absolute', left: 80, top: 190, width: 460, height: 560, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontSize: 44, fontWeight: 700}}>server</div>
          </div>
          <div style={{position: 'absolute', left: 1380, top: 190, width: 460, height: 560, boxSizing: 'border-box', border: `5px solid ${BLUE}`, borderRadius: 26, background: BLUE_BG}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontSize: 44, fontWeight: 700, color: BLUE}}>browser</div>
          </div>
          <div style={{position: 'absolute', left: 610, top: 250, width: 700, height: 440, boxSizing: 'border-box', border: `4px dashed ${DIM}`, borderRadius: 20, background: '#FFFCF2'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 38, fontWeight: 700, color: DIM}}>payload: text</div>
          </div>
          <Crossing f={f} at={t.value} y={350} value="499" text={'"499"'} />
          <Crossing f={f} at={t.more} y={450} value="React Meetup" text={'"React Meetup"'} />
          <Crossing f={f} at={t.more + 14} y={550} value="true" text={'"true"'} />
          {f >= t.fn ? (
            <div style={{position: 'absolute', left: 150 + 300 * ease(fnP), top: 640, width: 330, height: 70, borderRadius: 12, border: `4px solid ${INK}`, background: SOFT, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontFamily: MONO, fontSize: 32, fontWeight: 600, fontVariantLigatures: 'none', opacity: prog(f, t.fn, t.fn + 6)}}>
              formatPrice()
              {fnP >= 1 ? (
                <svg width={120} height={120} style={{position: 'absolute', right: -70, top: -26, opacity: prog(f, t.fn + 26, t.fn + 34)}}>
                  <line x1={20} y1={20} x2={100} y2={100} stroke={RED} strokeWidth={14} strokeLinecap="round" />
                  <line x1={100} y1={20} x2={20} y2={100} stroke={RED} strokeWidth={14} strokeLinecap="round" />
                </svg>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {two > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: two}}>
          <div style={{position: 'absolute', left: 100, top: 100, width: 960, fontSize: 52, fontWeight: 700, color: BLUE}}>Can cross</div>
          <div style={{position: 'absolute', left: 1180, top: 100, width: 640, fontSize: 52, fontWeight: 700, color: RED}}>Can't cross</div>
          <div style={{position: 'absolute', left: 1130, top: 100, width: 4, height: 760, background: '#D3D8DE'}} />
          <div style={{position: 'absolute', left: 100, top: 200, width: 980}}>
            {CAN1.map((s, i) => chip(s, t.can1, i))}
            {CAN2.map((s, i) => chip(s, t.can2, i))}
          </div>
          <div style={{position: 'absolute', left: 1180, top: 200, width: 660}}>
            {CANT.map((s, i) => chip(s, t.cant, i, true))}
            <div style={{fontSize: 32, color: DIM, marginTop: 30, ...built(f, t.note)}}>server functions: a later episode</div>
          </div>
        </div>
      ) : null}
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// R1–R2 · review practice: three questions, each answer on its beat
// ---------------------------------------------------------------------------------------------------------------------
export type ReviewT = {show: number; q: number[]; a: number[]; hide: number};
const QUESTIONS = [
  'A server component passes an object to a client component. Who can read it?',
  'What stops the build when browser code imports private data?',
  'Can a server component pass a function to a client component?',
];
const ANSWERS: React.ReactNode[] = [
  <>Anyone: it's in the payload (View Page Source).</>,
  <><span style={{fontFamily: MONO, fontVariantLigatures: 'none'}}>import "server-only";</span> at the top of that file.</>,
  <>No: only data crosses. Pass the finished text.</>,
];
export const ReviewCard: React.FC<{f: number; t: ReviewT}> = ({f, t}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <div style={{position: 'absolute', left: 140, top: 80, fontSize: 56, fontWeight: 700}}>Quick review</div>
    <div style={{position: 'absolute', left: 140, top: 160, width: 140, height: 6, borderRadius: 3, background: K.focusBar}} />
    {QUESTIONS.map((q, i) => (
      <div key={i} style={{position: 'absolute', left: 140, top: 230 + i * 240, width: 1640, height: 210, borderBottom: i < 2 ? '3px solid #E3E7EC' : undefined}}>
        <div style={{position: 'absolute', left: 0, top: 4, width: 64, height: 64, borderRadius: 16, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: MONO, fontSize: 34, fontWeight: 700}}>{i + 1}</div>
        <div style={{position: 'absolute', left: 100, top: 6, width: 1540, fontSize: 40, fontWeight: 600, lineHeight: 1.3, ...built(f, t.q[i])}}>{q}</div>
        <div style={{position: 'absolute', left: 100, top: 120, width: 1540, fontSize: 38, fontWeight: 600, color: BLUE, ...built(f, t.a[i])}}>{ANSWERS[i]}</div>
      </div>
    ))}
  </Screen>
);

// ---------------------------------------------------------------------------------------------------------------------
// Fix round v3-r1 (2026-12-25): a floating note card in the same white look, for long stills where only the voice
// carried the idea (publish review v3 S3: F1). The title is there from the first frame; each row builds on its beat.
// ---------------------------------------------------------------------------------------------------------------------
export type NoteRow = {at: number; text: React.ReactNode; tone?: 'plain' | 'yes' | 'no'};
export type NoteT = {show: number; hide: number; x: number; y: number; w: number; title: string; rows: NoteRow[]};
export const NoteCard: React.FC<{f: number; t: NoteT}> = ({f, t}) => {
  const o = Math.min(fade(f, t.show, 12), 1 - fade(f, t.hide, 12));
  if (o <= 0) return null;
  // drawn marks (no font glyphs): a tick, a cross, or a dot
  const mark = (tone: NoteRow['tone']) => (
    <svg width={34} height={34} style={{flex: 'none', marginRight: 18, transform: 'translateY(5px)'}}>
      {tone === 'yes' ? <path d="M 5 18 L 14 27 L 30 7" stroke={BLUE} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {tone === 'no' ? <path d="M 7 7 L 27 27 M 27 7 L 7 27" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
      {!tone || tone === 'plain' ? <circle cx={17} cy={17} r={6} fill={DIM} /> : null}
    </svg>
  );
  return (
    <div style={{position: 'absolute', left: t.x, top: t.y, width: t.w, boxSizing: 'border-box', padding: '34px 40px 22px', background: '#FFFFFF', borderRadius: 24, border: `4px solid ${INK}`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.45)', fontFamily: FONT, color: INK, opacity: o, zIndex: 12}}>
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
