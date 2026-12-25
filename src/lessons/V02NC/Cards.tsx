/**
 * Fix round v3-r1 (lessons/V02NC/reviews/publish-review-v3.md S1, S2): two small white cards drawn over the editor half of
 * the split view (the browser with its DevTools stays visible on the right). Each line builds in on the words that say it.
 *   StatusCodesCard · C2 b2 → C3: the status codes the voice lists (200, 404, 308, 307, then 301/302, then GET / POST).
 *   TryCatchCard    · C10 b2: "never call redirect inside a try and catch block" (a don't-snippet).
 * Text is 28 px or larger (kit white look, as the diagrams).
 */
import React from 'react';
import {FONT, MONO} from '../../codealong';

const RECT = {x: 60, y: 120, w: 1030, h: 780}; // inside the split editor (x 20–1130, y 24–990)
const ink = '#1F2328';
const dim = '#57606A';
const appear = (f: number, t: number) => Math.max(0, Math.min(1, (f - t) / 8));

const Card: React.FC<{opacity: number; children: React.ReactNode}> = ({opacity, children}) => (
  <div
    style={{
      position: 'absolute',
      left: RECT.x,
      top: RECT.y,
      width: RECT.w,
      minHeight: 200,
      maxHeight: RECT.h,
      boxSizing: 'border-box',
      padding: '40px 48px',
      background: '#FFFFFF',
      borderRadius: 18,
      boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
      fontFamily: FONT,
      color: ink,
      opacity,
      zIndex: 8,
    }}
  >
    {children}
  </div>
);

export type StatusT = {show: number; sub: number; rows: [number, number, number, number]; older: number; method: number; hide: number};
const CODES: [string, string, string][] = [
  ['200', 'OK', 'okay'],
  ['404', 'Not Found', 'not found'],
  ['308', 'Permanent Redirect', 'moved for good'],
  ['307', 'Temporary Redirect', 'moved for now'],
];
export const StatusCodesCard: React.FC<{f: number; t: StatusT}> = ({f, t}) => {
  const op = Math.min(appear(f, t.show), 1 - appear(f, t.hide - 8));
  return (
    <Card opacity={op}>
      <div style={{fontSize: 40, fontWeight: 700}}>Status codes</div>
      <div style={{fontSize: 28, color: dim, marginTop: 6, opacity: appear(f, t.sub)}}>The number at the start of every answer · read before the content</div>
      <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
        {CODES.map(([n, name, say], i) => (
          <div key={n} style={{display: 'flex', alignItems: 'baseline', gap: 26, opacity: appear(f, t.rows[i])}}>
            <span style={{fontFamily: MONO, fontSize: 40, fontWeight: 700, width: 90}}>{n}</span>
            <span style={{fontSize: 32, width: 400}}>{name}</span>
            <span style={{fontSize: 30, color: dim}}>{say}</span>
          </div>
        ))}
      </div>
      <div style={{marginTop: 26, paddingTop: 20, borderTop: '2px solid #E5E7EB', fontSize: 30, opacity: appear(f, t.older)}}>
        <span style={{fontFamily: MONO, fontWeight: 700}}>301 · 302</span>
        <span style={{color: dim}}>  older pair · Next.js uses 308 · 307 (they keep the method)</span>
      </div>
      <div style={{marginTop: 18, fontSize: 30, opacity: appear(f, t.method)}}>
        <span style={{fontFamily: MONO, fontWeight: 700}}>GET</span> reads a page <span style={{color: dim}}>·</span> <span style={{fontFamily: MONO, fontWeight: 700}}>POST</span> sends a form
        <div style={{color: dim, marginTop: 6}}>301 / 302 may turn a POST into a GET</div>
      </div>
    </Card>
  );
};

export type TryT = {show: number; note: number; hide: number};
export const TryCatchCard: React.FC<{f: number; t: TryT}> = ({f, t}) => {
  const op = Math.min(appear(f, t.show), 1 - appear(f, t.hide - 8));
  const code = ['try {', '  redirect("/events");', '} catch {', '  // the catch grabs the signal', '}'];
  return (
    <Card opacity={op}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <span style={{width: 52, height: 52, borderRadius: 26, background: '#D1242F', color: '#FFFFFF', fontSize: 36, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✕</span>
        <span style={{fontSize: 40, fontWeight: 700}}>Don't: redirect inside try / catch</span>
      </div>
      <div style={{marginTop: 28, padding: '22px 28px', background: '#F6F8FA', borderRadius: 12, border: '2px solid #D1242F', fontFamily: MONO, fontSize: 32, lineHeight: '48px', whiteSpace: 'pre'}}>
        {code.map((l, i) => (
          <div key={i} style={{color: l.trim().startsWith('//') ? '#6A737D' : ink}}>{l}</div>
        ))}
      </div>
      <div style={{marginTop: 24, fontSize: 32, opacity: appear(f, t.note)}}>
        redirect throws a signal; the catch grabs it, so <b>the redirect never happens</b>.
      </div>
    </Card>
  );
};
