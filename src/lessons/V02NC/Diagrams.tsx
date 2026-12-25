/**
 * V02NC rework (2026-12-24, lessons/V02NC/REWORK-PLAN.md): the part's three full-screen diagrams and the review card, in the
 * white look of V01N's Diagrams.tsx (FORMAT-CODEALONG.md §5). The static parts (frames, outlines, titles) are there from
 * the first frame, so "Let's picture it" never sits on a blank screen (V01N publish review v2, M1–M3); each other part
 * appears on the frame the voice names it (frames come from the caller's clock). Text is at least 30 px.
 *   A10D · an error file wraps the page, not the layout next to it
 *   C12D · redirect (two trips) vs rewrite (one trip)
 *   E1   · the order a request is handled in
 *   R1/R2 · the review practice card
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#6B7785';
const RED = '#C2362F';
const REDSOFT = '#FDECEA';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number; label?: string; color?: string}> = ({x1, y1, x2, y2, f, at, label, color = INK}) => {
  const t = prog(f, at, at + 18);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <>
      <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={color} strokeWidth={6} strokeLinecap="round" />
        {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 28 * Math.cos(a - 0.5)} ${y2 - 28 * Math.sin(a - 0.5)} L ${x2 - 28 * Math.cos(a + 0.5)} ${y2 - 28 * Math.sin(a + 0.5)} z`} fill={color} /> : null}
      </svg>
      {label ? (
        <div style={{position: 'absolute', left: Math.min(x1, x2), width: Math.abs(x2 - x1), top: y1 - 56, textAlign: 'center', fontFamily: MONO, fontSize: 32, fontVariantLigatures: 'none', opacity: prog(f, at + 8, at + 20)}}>{label}</div>
      ) : null}
    </>
  );
};

/** A10D: the [slug] layout frame (title, tabs) around error.tsx around page.tsx; the page fails; then the layout fails and
 * the error file one folder up catches it; global-error for the root layout. */
export const ErrorWrapDiagram: React.FC<{f: number; t: {show: number; err: number; fail: number; up: number; global: number; hide: number}}> = ({f, t}) => {
  const failed = fade(f, t.fail, 12);
  const upOn = fade(f, t.up, 12);
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {/* the error file one folder up (events/error.tsx): appears when the layout throws */}
      <div style={{position: 'absolute', left: 200, top: 54, width: 1520, height: 790, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 30, ...built(f, t.up)}}>
        <div style={{position: 'absolute', right: 40, top: -30, padding: '0 16px', background: '#FFFFFF', fontFamily: MONO, fontSize: 38, color: RED, fontVariantLigatures: 'none'}}>error.tsx one folder up</div>
      </div>
      {/* the [slug] layout frame: static */}
      <div style={{position: 'absolute', left: 300, top: 120, width: 1320, height: 670, boxSizing: 'border-box', border: `5px solid ${upOn > 0 ? RED : INK}`, borderRadius: 26, background: upOn > 0 ? `rgba(253,236,234,${upOn * 0.6})` : 'transparent'}}>
        <div style={{position: 'absolute', left: 36, top: -32, padding: '0 16px', background: '#FFFFFF', fontFamily: MONO, fontSize: 40, fontVariantLigatures: 'none'}}>[slug]/layout.tsx</div>
        <div style={{position: 'absolute', left: 48, top: 48, fontSize: 48, fontWeight: 700}}>React Meetup</div>
        <div style={{position: 'absolute', left: 48, top: 128, display: 'flex', gap: 44, fontSize: 36, color: DIM}}>
          <span style={{color: INK, fontWeight: 600, borderBottom: `4px solid ${INK}`}}>Overview</span>
          <span>Schedule</span>
          <span>Speakers</span>
        </div>
        {/* error.tsx wraps the page */}
        <div style={{position: 'absolute', left: 48, right: 48, top: 220, bottom: 44, boxSizing: 'border-box', border: `5px dashed ${K.focusBar}`, borderRadius: 20, ...built(f, t.err)}}>
          <div style={{position: 'absolute', right: 30, top: -28, padding: '0 14px', background: '#FFFFFF', fontFamily: MONO, fontSize: 36, color: K.focusBar, fontVariantLigatures: 'none'}}>error.tsx</div>
        </div>
        {/* the page: static; turns into the error box when it throws */}
        <div style={{position: 'absolute', left: 96, right: 96, top: 268, bottom: 92, borderRadius: 16, boxSizing: 'border-box', border: `4px solid ${failed > 0 && upOn < 1 ? RED : INK}`,
          background: failed > 0 && upOn < 1 ? REDSOFT : SOFT, opacity: upOn > 0 ? 1 - 0.4 * upOn : 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
          {failed > 0 && upOn < 1 ? (
            <div style={{opacity: failed * (1 - upOn), textAlign: 'center'}}>
              <div style={{fontSize: 46, fontWeight: 700, color: RED}}>Something went wrong</div>
              <div style={{fontSize: 32, color: DIM, marginTop: 10}}>only the page is replaced</div>
            </div>
          ) : (
            <div style={{fontFamily: MONO, fontSize: 48, fontVariantLigatures: 'none', opacity: upOn > 0 ? 0.45 : 1}}>page.tsx</div>
          )}
        </div>
      </div>
      <div style={{position: 'absolute', left: 200, right: 200, top: 880, textAlign: 'center', fontSize: 38, ...built(f, t.global)}}>
        <span style={{fontFamily: MONO, fontVariantLigatures: 'none'}}>app/global-error.tsx</span>
        <span style={{color: DIM}}>  catches the root layout</span>
      </div>
    </Screen>
  );
};

/** C12D: Browser left, Server right (static); a redirect = two trips (top lane), a rewrite = one trip (bottom lane). */
export const RedirectRewriteDiagram: React.FC<{f: number; t: {show: number; r1: number; r2: number; r3: number; w1: number; w2: number; hide: number}}> = ({f, t}) => {
  const box = (x: number, title: string) => (
    <div style={{position: 'absolute', left: x, top: 90, width: 300, height: 800, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 24, background: SOFT}}>
      <div style={{textAlign: 'center', marginTop: 24, fontSize: 46, fontWeight: 700}}>{title}</div>
    </div>
  );
  const XL = 400;
  const XR = 1520;
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {box(80, 'Browser')}
      {box(1540, 'Server')}
      <div style={{position: 'absolute', left: XL, right: 1920 - XR, top: 140, textAlign: 'center', fontSize: 44, fontWeight: 700}}>Redirect: two trips</div>
      <Arrow x1={XL} y1={290} x2={XR} y2={290} f={f} at={t.r1} label="/events/accessibility-workshop" />
      <Arrow x1={XR} y1={390} x2={XL} y2={390} f={f} at={t.r2} label="308 · location: /events/web-accessibility" color={K.focusBar} />
      <Arrow x1={XL} y1={490} x2={XR} y2={490} f={f} at={t.r3} label="/events/web-accessibility" />
      <div style={{position: 'absolute', left: 60, right: 60, top: 548, height: 4, background: '#D3D8DE'}} />
      <div style={{position: 'absolute', left: XL, right: 1920 - XR, top: 590, textAlign: 'center', fontSize: 44, fontWeight: 700}}>Rewrite: one trip</div>
      <Arrow x1={XL} y1={730} x2={XR} y2={730} f={f} at={t.w1} label="/meetup" />
      <Arrow x1={XR} y1={830} x2={XL} y2={830} f={f} at={t.w2} label="200 · the React Meetup page" color={K.focusBar} />
      <div style={{position: 'absolute', left: XL, right: 1920 - XR, top: 862, textAlign: 'center', fontSize: 34, color: DIM, ...built(f, t.w2 + 20)}}>the address stays /meetup</div>
    </Screen>
  );
};

/** E1: four steps in a row; the outlines and arrows are there from the first frame, each title fills in on its beat. */
export const RequestOrderDiagram: React.FC<{f: number; t: {show: number; boxes: number[]; focus: number; hide: number}}> = ({f, t}) => {
  const T = ['Config redirects', 'Proxy', 'Fixed page files', 'Rewrites'];
  const X = [70, 550, 1030, 1510];
  const W = 340;
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 70, top: 200, fontSize: 40, color: DIM}}>a request →</div>
      {X.map((x, i) => {
        const on = fade(f, t.boxes[i], 14);
        const focus = i === 3 && f >= t.focus;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 340, width: W, height: 250, boxSizing: 'border-box', borderRadius: 22,
            border: `${focus ? 7 : 5}px solid ${focus ? K.focusBar : INK}`, background: on > 0 ? `rgba(241,244,248,${on})` : '#FFFFFF',
          }}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontSize: 34, color: DIM}}>{i + 1}</div>
            <div style={{position: 'absolute', left: 16, right: 16, top: 80, bottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 700, textAlign: 'center', lineHeight: 1.15, opacity: on, transform: `translateY(${(1 - on) * 12}px)`}}>{T[i]}</div>
          </div>
        );
      })}
      {[0, 1, 2].map((i) => (
        <svg key={i} width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={X[i] + W + 12} y1={465} x2={X[i + 1] - 26} y2={465} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${X[i + 1] - 10} 465 l -26 -16 l 0 32 z`} fill={INK} />
        </svg>
      ))}
      <div style={{position: 'absolute', left: 1510, width: W, top: 620, textAlign: 'center', fontFamily: MONO, fontSize: 32, fontVariantLigatures: 'none', ...built(f, t.focus)}}>/meetup</div>
    </Screen>
  );
};

/** R1/R2: the review practice; three question slots outlined from the first frame, each question and answer on its beat. */
export const ReviewCard: React.FC<{f: number; t: {show: number; q: number[]; a: number[]; hide: number}; qs: string[]; as: string[]}> = ({f, t, qs, as}) => (
  <Screen f={f} show={t.show} hide={t.hide}>
    <div style={{position: 'absolute', left: 160, top: 70, fontSize: 56, fontWeight: 700}}>Quick review</div>
    {qs.map((q, i) => {
      const qo = fade(f, t.q[i], 12);
      const ao = fade(f, t.a[i], 12);
      return (
        <div key={i} style={{position: 'absolute', left: 160, right: 160, top: 190 + i * 250, height: 220, boxSizing: 'border-box', border: `4px solid ${qo > 0 ? INK : '#D3D8DE'}`, borderRadius: 22, padding: '26px 36px 0 120px'}}>
          <div style={{position: 'absolute', left: 30, top: 28, width: 62, height: 62, borderRadius: 14, border: `4px solid ${K.focusBar}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 700}}>{i + 1}</div>
          <div style={{fontSize: 40, fontWeight: 600, lineHeight: 1.25, opacity: qo}}>{q}</div>
          <div style={{fontSize: 36, color: '#1D5FD0', marginTop: 16, lineHeight: 1.25, opacity: ao, transform: `translateY(${(1 - ao) * 10}px)`}}>{as[i]}</div>
        </div>
      );
    })}
  </Screen>
);
