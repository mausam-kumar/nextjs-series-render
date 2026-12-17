/**
 * V01R kit: shared building blocks for the rewritten V01 ("Next.js 16 Getting Started", lessons/V01/script.json).
 * Rules (skill Lessons learned + STANDARDS §4/§9):
 *  - every hook sits at the top of a component body, never inside JSX conditions, ternaries, .map callbacks or after an early return;
 *  - body text >= 32 px, code >= 30 px; content lives in y 80-1005 (y 0-70 = the open-question rail, y 1015-1070 = accuracy labels);
 *  - the bottom third is never left empty; the pointer never rests on text.
 * Frames are scene-local; beat starts come from useB(n).at(i) (timing.json `sents`).
 */
import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, MONO, glass, Icon} from '../../theme';
import {useOn, useSceneDur, ZoomBrowser} from '../../edu/kit';
import {AccuracyLabel, GoDeeper} from '../../edu/diagrams';
import type {AccuracyKind} from '../../edu/diagrams/Chips';
import {useB, Show, Pos, InPos, Chip} from '../V01/beatkit';
import {Pointer} from '../V01/pointer';
import type {PointStop} from '../V01/pointer';
import {CAPTURES} from './captures.gen';
import timingJson from '../../../public/lessons/V01R/timing.json';

/** m:ss start of a scene from timing.json (skip-ahead chips update themselves after voicing). */
export const startOf = (id: string): string => {
  const t = timingJson as unknown as {fps: number; scenes: {id: string; from: number}[]};
  const s = t.scenes.find((x) => x.id === id);
  const sec = s ? Math.round(s.from / t.fps) : 0;
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
export const PROVISIONAL = Boolean((timingJson as unknown as {provisional?: boolean}).provisional);

export {useB, Show, Pos, InPos, Chip, Pointer, GoDeeper};
export type {PointStop};

export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const RED = '#EF4444';
export const GREY = '#9AA3B5';
export const hex = (a: number) => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
/** Asset path for a copied capture (public/lessons/V01R/...). */
export const R = (name: string) => `lessons/V01R/${name}`;
/** Typed text (plain function: pass the frame in). */
export const typed = (s: string, start: number, f: number, speed = 1.6) => s.slice(0, Math.max(0, Math.floor((f - start) * speed)));

/* ═════════════ real text captures ═════════════ */
/** Lines of a text capture without the capturer's own "# ..." notes. Key = file stem, e.g. 'k01-node-npm' or 'g2/k38-typo'. */
export const cap = (key: string): string[] => (CAPTURES[key] ?? `[missing capture ${key}]`).replace(/\n$/, '').split('\n').filter((l) => !/^#( |$)/.test(l));
/** First capture line that contains `needle` (checked statically by tools/v01r_check.mjs). */
export const pick = (key: string, needle: string): string => cap(key).find((l) => l.includes(needle)) ?? `[missing in ${key}: ${needle}]`;
/** Capture lines from the first line containing `from` up to and including the first later line containing `to` (or `count` lines). */
export const span = (key: string, from: string, to?: string, count?: number): string[] => {
  const ls = cap(key);
  const i = ls.findIndex((l) => l.includes(from));
  if (i < 0) return [`[missing in ${key}: ${from}]`];
  if (to !== undefined) {
    const j = ls.findIndex((l, k) => k > i && l.includes(to));
    return ls.slice(i, j < 0 ? i + 1 : j + 1);
  }
  return ls.slice(i, i + (count ?? 1));
};

/* ═════════════ screen tags ═════════════ */
const LABEL_MAP: Record<string, {kind: AccuracyKind; text?: string}> = {
  dev: {kind: 'dev'}, prod: {kind: 'prod'}, docs: {kind: 'docs'}, observed: {kind: 'observed'}, illustration: {kind: 'illustration'},
  'JS off': {kind: 'config', text: 'JS off'}, 'CC on': {kind: 'config', text: 'CC on'},
};
const toLabel = (s: string) => LABEL_MAP[s] ?? {kind: 'version' as AccuracyKind, text: s};
/** Accuracy chips for a beat, along the bottom-right strip (y 1015-1065). `to` hides them when the beat ends. */
export const Lbls: React.FC<{at: number; to?: number; labels: string[]}> = ({at, to, labels}) => {
  const out = useOn(to ?? 1e9, 10);
  return (
    <div style={{position: 'absolute', right: 40, bottom: 14, display: 'flex', gap: 12, zIndex: 41, opacity: 1 - out}}>
      {labels.map((l, i) => <AccuracyLabel key={l + i} kind={toLabel(l).kind} text={toLabel(l).text} at={at + i * 4} />)}
    </div>
  );
};
/** GO DEEPER pill for a beat range. */
export const Deeper: React.FC<{at: number; to?: number}> = ({at, to}) => <GoDeeper at={at} until={to} />;

/* ═════════════ layout pieces ═════════════ */
export const Card: React.FC<{x: number; y: number; w: number; h?: number; at: number; accent?: string; pad?: number; children?: React.ReactNode; style?: React.CSSProperties; dashed?: boolean}> = ({
  x, y, w, h, at, accent = '#ffffff', pad = 30, children, style, dashed,
}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, padding: pad, boxSizing: 'border-box', borderRadius: 22, ...glass(`${accent}66`),
      border: dashed ? `3px dashed ${accent}` : undefined, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...style}}>{children}</div>
  );
};
/** Plain text block placed at (x, y). */
export const T: React.FC<{x: number; y: number; at: number; size?: number; color?: string; w?: number; weight?: number; mono?: boolean; center?: boolean; children: React.ReactNode}> = ({
  x, y, at, size = 40, color = C.text, w, weight = 650, mono, center, children,
}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, fontFamily: mono ? MONO : FONT,
      textAlign: center ? 'center' : 'left', whiteSpace: w ? 'normal' : 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, fontVariantLigatures: 'none'}}>{children}</div>
  );
};
/** Pill label at (x, y). */
export const Pill: React.FC<{x: number; y: number; at: number; accent?: string; size?: number; mono?: boolean; children: React.ReactNode}> = ({x, y, at, accent, size = 34, mono, children}) => (
  <Pos x={x} y={y} at={at}><Chip accent={accent} size={size} mono={mono}>{children}</Chip></Pos>
);
/** Highlight ring around a region. */
export const Ring: React.FC<{x: number; y: number; w: number; h: number; at: number; to?: number; color?: string; r?: number; label?: string; labelPos?: 'above' | 'below' | 'right'}> = ({
  x, y, w, h, at, to, color = C.amber, r = 14, label, labelPos = 'below',
}) => {
  const p = useOn(at) * (1 - useOn(to ?? 1e9, 12));
  const lp = p > 0.01 ? p : 0;
  const lpos: React.CSSProperties = labelPos === 'above' ? {left: 0, bottom: h + 14} : labelPos === 'right' ? {left: w + 20, top: h / 2 - 26} : {left: 0, top: h + 14};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, border: `5px solid ${color}`, opacity: lp, boxShadow: `0 0 30px ${color}`,
      transform: `scale(${1.04 - 0.04 * Math.min(1, lp)})`, pointerEvents: 'none', zIndex: 30}}>
      {label ? <div style={{position: 'absolute', ...lpos, padding: '6px 18px', borderRadius: 12, background: 'rgba(10,12,20,0.9)', border: `2px solid ${color}`,
        fontSize: 34, fontWeight: 700, color: C.text, whiteSpace: 'nowrap'}}>{label}</div> : null}
    </div>
  );
};
/** Screen-space arrow (1920x1080) that draws in from `at`. */
export const Arr: React.FC<{x1: number; y1: number; x2: number; y2: number; at: number; color?: string; width?: number; dashed?: boolean; label?: string; bend?: number}> = ({
  x1, y1, x2, y2, at, color = C.dim, width = 5, dashed, label, bend = 0,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 16], [0, 1], CL);
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = (x1 + x2) / 2 - ((y2 - y1) / len) * bend, cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ux = (x2 - cx) / (Math.hypot(x2 - cx, y2 - cy) || 1), uy = (y2 - cy) / (Math.hypot(x2 - cx, y2 - cy) || 1), hs = 14 + width;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: p > 0 ? 1 : 0, zIndex: 20}}>
      <path d={bend ? `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}` : `M${x1} ${y1} L${ex} ${ey}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
        strokeDasharray={dashed ? `${width * 3} ${width * 3}` : bend ? `${len * 1.2}` : undefined} strokeDashoffset={!dashed && bend ? len * 1.2 * (1 - p) : undefined} />
      <path d={`M${x2} ${y2} L${x2 - ux * hs - uy * hs * 0.6} ${y2 - uy * hs + ux * hs * 0.6} L${x2 - ux * hs + uy * hs * 0.6} ${y2 - uy * hs - ux * hs * 0.6} Z`}
        fill={color} opacity={p > 0.9 ? (p - 0.9) * 10 : 0} />
      {label ? <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 22} fill={C.text} fontSize={34} fontWeight={650} fontFamily={FONT} textAnchor="middle" opacity={p}>{label}</text> : null}
    </svg>
  );
};
/** Tick or cross with a word (never colour alone). */
export const Mk: React.FC<{x: number; y: number; at: number; ok?: boolean; text: string; size?: number}> = ({x, y, at, ok = true, text, size = 36}) => {
  const p = useOn(at);
  const col = ok ? C.green : RED;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 10, fontSize: size, fontWeight: 750, color: col, opacity: p,
      transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: 'left center', whiteSpace: 'nowrap'}}>
      <Icon name={ok ? 'check' : 'x'} size={size} color={col} />{text}
    </div>
  );
};
/** Big strike line over a region (e.g. a crossed-out claim). */
export const Strike: React.FC<{x: number; y: number; w: number; at: number; color?: string}> = ({x, y, w, at, color = RED}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 12], [0, 1], CL);
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: 6, borderRadius: 3, background: color, boxShadow: `0 0 16px ${color}`, zIndex: 25}} />;
};
/** Key caps (Ctrl + C). */
export const Keys: React.FC<{x: number; y: number; at: number; keys: string[]; size?: number}> = ({x, y, at, keys, size = 60}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: p, transform: `scale(${0.9 + 0.1 * p})`}}>
      {keys.map((k, i) => (
        <React.Fragment key={k + i}>
          {i > 0 ? <span style={{fontSize: size, fontWeight: 800, color: C.dim}}>+</span> : null}
          <span style={{minWidth: size * 1.4, padding: `${size * 0.2}px ${size * 0.4}px`, borderRadius: 16, border: `4px solid ${C.text}`, borderBottomWidth: 10,
            fontFamily: MONO, fontSize: size, fontWeight: 800, textAlign: 'center', color: C.text, background: '#151a26'}}>{k}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

/* ═════════════ code editor ═════════════ */
const KW = new Set(['export', 'default', 'function', 'return', 'import', 'from', 'const', 'type', 'true', 'false', 'let', 'await', 'async', 'new']);
const TOK = /(\/\/.*$|\/\*.*?\*\/|<!--.*?-->|"[^"]*"|'[^']*'|`[^`]*`|<\/?[A-Za-z][\w.]*|\/?>|\b[A-Za-z_]\w*\b|[{}()[\]])/g;
const tcol = (t: string) => t.startsWith('//') || t.startsWith('/*') || t.startsWith('<!--') ? '#6B7385' : /^["'`]/.test(t) ? '#A5E3A0'
  : /^<\/?[A-Za-z]/.test(t) || t === '>' || t === '/>' ? '#7AB8FF' : KW.has(t) ? '#C792EA' : /^[{}()[\]]$/.test(t) ? '#8B93A7' : '#E6E9F2';
const hl = (s: string, key: string, plain?: boolean): React.ReactNode[] => {
  if (plain) return [<span key={key}>{s}</span>];
  const out: React.ReactNode[] = [];
  const re = new RegExp(TOK.source, 'g');
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(<span key={`${key}p${last}`}>{s.slice(last, m.index)}</span>);
    out.push(<span key={`${key}t${m.index}`} style={{color: tcol(m[0])}}>{m[0]}</span>);
    last = m.index + m[0].length;
    if (!m[0].length) re.lastIndex++;
  }
  if (last < s.length) out.push(<span key={`${key}e`}>{s.slice(last)}</span>);
  return out;
};
/** Substring highlight inside code/terminal lines (frames). */
export type Mark = {s: string; at: number; to?: number; color?: string};
const renderLine = (t: string, marks: Mark[], f: number, key: string, plain?: boolean): React.ReactNode[] => {
  const act = marks.filter((m) => f >= m.at && (m.to === undefined || f < m.to) && t.includes(m.s));
  if (!act.length) return hl(t, key, plain);
  const m = act[0];
  const i = t.indexOf(m.s);
  const col = m.color ?? C.amber;
  const p = interpolate(f, [m.at, m.at + 8], [0, 1], CL);
  return [
    ...hl(t.slice(0, i), `${key}a`, plain),
    <span key={`${key}m`} style={{background: `${col}${hex(0.28 * p)}`, outline: `3px solid ${col}${hex(p)}`, borderRadius: 6, boxShadow: `0 0 ${22 * p}px ${col}${hex(0.6 * p)}`}}>{hl(m.s, `${key}s`, plain)}</span>,
    ...renderLine(t.slice(i + m.s.length), marks.filter((x) => x !== m), f, `${key}b`, plain),
  ];
};
/** A code line: string, or {t, add (frame it appears), del (frame it is struck, then removed), ghost, n (line number), swap: later text}. */
export type Ln = string | {t: string; n?: number | string; ghost?: boolean; del?: number; add?: number; swap?: {at: number; t: string}; bad?: boolean};
/** Focus: from frame `at`, lines (0-based) lift and the rest dim to 40 %. `lines: []` clears the focus. */
export type Focus = {at: number; lines: number[]};
const DOTS = <div style={{display: 'flex', gap: 8}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}</div>;

export const Ed: React.FC<{file: string; lines: Ln[]; x?: number; y?: number; w?: number; h?: number; at?: number; size?: number; lh?: number;
  focus?: Focus[]; marks?: Mark[]; dirty?: number; accent?: string}> = ({
  file, lines, x = 80, y = 90, w = 1760, h, at = 0, size = 32, lh, focus = [], marks = [], dirty, accent = '#ffffff',
}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 20);
  const LH = lh ?? Math.round(size * 1.5);
  const act = focus.filter((fc) => f >= fc.at).slice(-1)[0];
  const fp = act ? interpolate(f, [act.at, act.at + 10], [0, 1], CL) : 0;
  const isDirty = dirty !== undefined && f >= dirty;
  let n = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden', ...glass(`${accent}33`), background: 'rgba(8,10,15,0.95)',
      opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', borderBottom: '1px solid #ffffff14', background: '#141824',
        fontFamily: MONO, fontSize: 30, color: '#C9CFDC'}}>
        {DOTS}<span style={{marginLeft: 8}}>{file}</span>{isDirty ? <span style={{color: C.amber}}>●</span> : null}
      </div>
      <div style={{padding: '18px 0', fontFamily: MONO, fontSize: size, lineHeight: `${LH}px`, fontVariantLigatures: 'none'}}>
        {lines.map((raw, i) => {
          const L = typeof raw === 'string' ? {t: raw} as Exclude<Ln, string> : raw;
          let num: number | string;
          if (typeof L.n === 'number') { n = L.n; num = n; } else if (typeof L.n === 'string') num = L.n; else num = ++n;
          const ap = L.add !== undefined ? interpolate(f, [L.add, L.add + 10], [0, 1], CL) : 1;
          const strike = L.del !== undefined && f >= L.del;
          const gone = L.del !== undefined ? interpolate(f, [L.del + 18, L.del + 30], [0, 1], CL) : 0;
          const vis = ap * (1 - gone);
          if (vis <= 0.001) return null;
          const txt = L.swap && f >= L.swap.at ? L.swap.t : L.t;
          const on = act ? act.lines.includes(i) : false;
          const dim = act && act.lines.length && !on && !strike ? 1 - 0.6 * fp : 1;
          const bad = L.bad || L.ghost;
          return (
            <div key={i} style={{display: 'flex', height: LH * vis, overflow: 'hidden', opacity: vis * (L.ghost ? 0.6 : 1) * dim,
              background: strike ? `${RED}26` : on ? `rgba(79,140,255,${0.16 * fp})` : undefined,
              borderLeft: `5px solid ${strike ? RED : on ? `rgba(79,140,255,${fp})` : 'transparent'}`}}>
              <span style={{width: 70, flexShrink: 0, textAlign: 'right', paddingRight: 22, color: '#4A5163'}}>{num}</span>
              <span style={{whiteSpace: 'pre', color: bad ? '#FCA5A5' : '#E6E9F2', fontStyle: L.ghost ? 'italic' : undefined, textDecoration: strike ? 'line-through' : undefined,
                textDecorationColor: RED}}>{renderLine(txt, marks, f, `l${i}`)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ═════════════ terminal ═════════════ */
export type TL = string | {t: string; at?: number; kind?: 'cmd' | 'out' | 'ok' | 'err' | 'warn' | 'dim'};
const autoKind = (t: string): NonNullable<Exclude<TL, string>['kind']> =>
  /^(\$ |~\/[^$]*\$ )/.test(t) ? 'cmd' : /^\s*✓|✔/.test(t) ? 'ok' : /^\s*(⚠|npm warn)/.test(t) ? 'warn' : /(error|⨯|✖|ENOENT|EADDRINUSE|exit 1|exit code 1|exit 254|exit 2\b)/.test(t) ? 'err' : 'out';
const KCOL = {cmd: '#F4F6FB', out: '#C9CFDC', ok: C.green, err: '#FCA5A5', warn: C.amber, dim: '#6B7385'};
/** Terminal fills its box. `focus` lifts one line (1.3x, others dim to 35 %) and slides it to the box's vertical centre. */
export const Term: React.FC<{lines: TL[]; x?: number; y?: number; w?: number; h?: number; at?: number; size?: number; title?: string;
  focus?: {at: number; line: number | null}[]; marks?: Mark[]; typeAt?: number}> = ({
  lines, x = 60, y = 90, w = 1800, h = 910, at = 0, size = 30, title = 'Terminal', focus = [], marks = [],
}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 20);
  const LH = Math.round(size * 1.55);
  const act = focus.filter((fc) => f >= fc.at).slice(-1)[0];
  const prev = focus.filter((fc) => f >= fc.at).slice(-2, -1)[0];
  const fp = act ? interpolate(f, [act.at, act.at + 14], [0, 1], CL) : 0;
  const bodyH = h - 60 - 40;
  const offFor = (line: number | null | undefined) => (line === null || line === undefined ? 0 : Math.min(0, bodyH / 2 - (line * LH + LH / 2)));
  const off = offFor(prev?.line) + (offFor(act?.line) - offFor(prev?.line)) * fp;
  const focusLine = act && act.line !== null ? act.line : -1;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden', ...glass('#ffffff22'), background: 'rgba(8,10,15,0.95)',
      opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{position: 'relative', zIndex: 5, height: 60, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', borderBottom: '1px solid #ffffff14', fontFamily: MONO, fontSize: 30, color: C.dim,
        background: 'rgb(8,10,15)'}}>
        {DOTS}<span style={{marginLeft: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{title}</span>
      </div>
      <div style={{position: 'relative', padding: '20px 30px', fontFamily: MONO, fontSize: size, lineHeight: `${LH}px`, fontVariantLigatures: 'none',
        transform: `translateY(${off}px)`}}>
        {lines.map((raw, i) => {
          const L = typeof raw === 'string' ? {t: raw} : raw;
          const la = L.at ?? 0;
          if (f < la) return <div key={i} style={{height: LH}} />;
          const kind = L.kind ?? autoKind(L.t);
          const isCmd = kind === 'cmd';
          const shown = isCmd && L.at !== undefined ? L.t.slice(0, Math.max(0, Math.floor((f - la) * 1.8))) : L.t;
          const o = isCmd ? 1 : interpolate(f, [la, la + 6], [0, 1], CL);
          const on = i === focusLine;
          const dim = focusLine >= 0 && !on ? 1 - 0.65 * fp : 1;
          return (
            <div key={i} style={{position: 'relative', whiteSpace: 'pre', color: KCOL[kind], opacity: o * dim, height: LH,
              transform: on ? `scale(${1 + 0.3 * fp})` : undefined, transformOrigin: 'left center', zIndex: on ? 2 : 1,
              background: on ? `rgba(79,140,255,${0.18 * fp})` : undefined, borderRadius: 8, margin: '0 -12px', padding: '0 12px'}}>
              {renderLine(shown, marks, f, `t${i}`, true)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ═════════════ browser / real screenshots ═════════════ */
/** Real 1280x800 screenshot, zoomed into `view` (capture pixels). Address bar on top. */
export const Shot: React.FC<{src: string; view: {x: number; y: number; w: number; h: number}; x?: number; y?: number; w?: number; at?: number; url?: string;
  swaps?: {src: string; at: number}[]; marks?: {x: number; y: number; w: number; h: number; at: number; until?: number; color?: string}[]; natural?: number}> = ({
  src, view, x = 40, y = 90, w = 1840, at = 0, url = 'localhost:3000/events', swaps = [], marks, natural,
}) => <ZoomBrowser shots={[{src: R(src), at: 0}, ...swaps.map((s) => ({src: R(s.src), at: s.at}))]} x={x} y={y} w={w} at={at} view={view} url={url} marks={marks} natural={natural} />;

/** Drawn browser frame with an address bar (for drawn/illustrated pages and typed addresses). */
export const Frame: React.FC<{x?: number; y?: number; w?: number; h?: number; at?: number; url: string; children?: React.ReactNode; light?: boolean}> = ({
  x = 40, y = 90, w = 1840, h = 910, at = 0, url, children, light = true,
}) => {
  const p = useOn(at, 20);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden', border: '1px solid #ffffff22', opacity: p,
      boxShadow: '0 30px 80px -20px #000', transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{height: 64, background: '#1B1F2A', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px'}}>
        {DOTS}
        <div style={{marginLeft: 14, flex: 1, padding: '6px 18px', borderRadius: 10, background: '#ffffff10', fontFamily: MONO, fontSize: 32, color: '#C9CFDC'}}>{url}</div>
      </div>
      <div style={{position: 'relative', width: '100%', height: h - 64, background: light ? '#fff' : '#0B0E14', color: light ? '#111' : C.text}}>{children}</div>
    </div>
  );
};

/** The real race video (hook/race-side-by-side.mp4, 1920x1080, 5.5 s: real time 0-3.0 s, then holds).
 *  Paused on its first frame until `playFrom`, then plays at real speed and holds its last frame. */
export const RACE_CLIP_FRAMES = 165;
export const RaceClip: React.FC<{x?: number; y?: number; w?: number; at?: number; playFrom?: number}> = ({x = 40, y = 90, w = 1840, at = 0, playFrom = 1e9}) => {
  const p = useOn(at, 20);
  const f = useCurrentFrame();
  const vf = Math.max(0, Math.min(f - playFrom, RACE_CLIP_FRAMES - 1));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: (w * 9) / 16, borderRadius: 18, overflow: 'hidden', opacity: p, border: '1px solid #ffffff22'}}>
      <Freeze frame={vf}>
        <OffthreadVideo src={staticFile(R('hook/race-side-by-side.mp4'))} style={{width: '100%'}} muted />
      </Freeze>
    </div>
  );
};

/** E1 recordings (hook/nojs-*.mp4: 1920x1080, silent, headless Chrome, JavaScript disabled, 1280-px page at 1.5x).
 *  Shows `startSec` until `playFrom`, then plays at real speed and holds the last frame. `view` is in video pixels. */
export const NoJsClip: React.FC<{src: string; url: string; x?: number; y?: number; w?: number; h?: number; at?: number; startSec?: number; playFrom?: number;
  view?: {x: number; y: number; w: number}; frames?: number}> = ({src, url, x = 40, y = 150, w = 1840, h = 770, at = 0, startSec = 0, playFrom = 1e9, view = {x: 190, y: 110, w: 1540}, frames = 250}) => {
  const p = useOn(at, 20);
  const f = useCurrentFrame();
  const vf = Math.min(frames - 1, Math.round(startSec * 30) + Math.max(0, f - playFrom));
  const s = w / view.w;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden', border: '1px solid #ffffff22', opacity: p,
      boxShadow: '0 30px 80px -20px #000', transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{height: 64, background: '#1B1F2A', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px'}}>
        {DOTS}
        <div style={{marginLeft: 14, flex: 1, padding: '6px 18px', borderRadius: 10, background: '#ffffff10', fontFamily: MONO, fontSize: 30, color: '#C9CFDC'}}>{url}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '4px 16px', borderRadius: 10, border: `2px solid ${C.amber}`, color: C.amber, fontSize: 30, fontWeight: 750}}>
          <span style={{fontFamily: MONO}}>JS</span><span>blocked</span>
        </div>
      </div>
      <div style={{position: 'relative', width: '100%', height: h - 64, overflow: 'hidden', background: '#fff'}}>
        <Freeze frame={vf}>
          <OffthreadVideo src={staticFile(R(src))} muted style={{position: 'absolute', width: 1920 * s, left: -view.x * s, top: -view.y * s}} />
        </Freeze>
      </div>
    </div>
  );
};

/** Placeholder for evidence that has not been captured yet. Clearly not real: dashed amber, "PENDING CAPTURE", id and what it will show. */
export const PendingCapture: React.FC<{id: string; what: string; x?: number; y?: number; w?: number; h?: number; at?: number; file?: string}> = ({
  id, what, x = 40, y = 90, w = 1840, h = 910, at = 0, file,
}) => {
  const p = useOn(at, 16);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${C.amber}`,
      background: 'repeating-linear-gradient(135deg, rgba(251,191,36,0.06) 0 24px, rgba(0,0,0,0) 24px 48px)', opacity: p,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, padding: 40, textAlign: 'center'}}>
      <div style={{fontSize: 40, fontWeight: 800, letterSpacing: 6, color: C.amber}}>PENDING CAPTURE</div>
      <div style={{fontFamily: MONO, fontSize: 40, fontWeight: 700, color: C.text}}>{id}</div>
      {file ? <div style={{fontFamily: MONO, fontSize: 32, color: '#C9CFDC'}}>{file}</div> : null}
      <div style={{fontSize: 34, color: '#C9CFDC', maxWidth: w - 120, lineHeight: 1.35}}>{what}</div>
      <div style={{fontSize: 32, color: C.dim}}>placeholder · not real evidence · swap in the recording</div>
    </div>
  );
};

/* ═════════════ cards ═════════════ */
export const CH_NAMES = ['Set up', 'First pages', 'Layout + Link', 'Data', 'Server & Client', 'Production', 'Decide'];
const CH_COL = [C.cyan, C.green, C.violet, C.amber, C.blue, C.rose, C.green];
/** Chapter card (FRAME preset CARD): numeral left third, title, chips y 720-880, tier badge, chapter path y 940-1010. */
export const ChapterCard: React.FC<{num: number; title: string; tier: string; chips?: string[]; at?: number; chipsAt?: number; children?: React.ReactNode; until?: number}> = ({
  num, title, tier, chips = [], at = 0, chipsAt, children, until,
}) => {
  const p = useOn(at + 2);
  const out = useOn(until ?? 1e9, 12);
  const acc = CH_COL[num - 1] ?? C.blue;
  const ca = chipsAt ?? at + 24;
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 80, top: 230, width: 560, textAlign: 'center', fontSize: 420, fontWeight: 900, lineHeight: 1, color: acc, opacity: p * 0.9,
        transform: `translateY(${(1 - p) * 30}px)`, textShadow: `0 0 80px ${acc}55`}}>{num}</div>
      <div style={{position: 'absolute', right: 60, top: 90, padding: '8px 26px', borderRadius: 999, fontSize: 40, fontWeight: 750, color: acc, border: `2px solid ${acc}`,
        background: `${acc}1A`, opacity: p}}>{tier}</div>
      <div style={{position: 'absolute', left: 700, top: 300, width: 1140, fontSize: 32, fontWeight: 700, letterSpacing: 6, color: acc, opacity: p}}>CHAPTER {num}</div>
      <div style={{position: 'absolute', left: 700, top: 350, width: 1140, fontSize: 88, fontWeight: 820, letterSpacing: -1.5, lineHeight: 1.08, opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`}}>{title}</div>
      <div style={{position: 'absolute', left: 80, top: 730, width: 1760, display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center'}}>
        {chips.map((c, i) => <InChip key={c} at={ca + i * 10} accent={acc}>{c}</InChip>)}
      </div>
      <ChapterPath num={num} at={at + 10} />
      {children}
    </AbsoluteFill>
  );
};
const InChip: React.FC<{at: number; accent: string; children: React.ReactNode}> = ({at, accent, children}) => {
  const p = useOn(at);
  return <div style={{padding: '14px 30px', borderRadius: 999, fontSize: 40, fontWeight: 650, background: `${accent}1F`, border: `1px solid ${accent}88`, opacity: p,
    transform: `translateY(${(1 - p) * 14}px)`}}>{children}</div>;
};
export const ChapterPath: React.FC<{num: number; at: number; y?: number}> = ({num, at, y = 945}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, opacity: p}}>
      {CH_NAMES.map((n, i) => (
        <React.Fragment key={n}>
          {i > 0 ? <span style={{color: C.faint, fontSize: 32}}>›</span> : null}
          <span style={{padding: '6px 16px', borderRadius: 999, fontSize: 32, fontWeight: 650, whiteSpace: 'nowrap',
            color: i + 1 === num ? C.text : i + 1 < num ? C.dim : '#9AA3B5', border: `2px solid ${i + 1 === num ? CH_COL[i] : '#ffffff1A'}`,
            background: i + 1 === num ? `${CH_COL[i]}33` : 'transparent'}}>{i + 1 < num ? '✓ ' : ''}{n}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

/** Quick Concept title band (y 80-190). */
export const ConceptBand: React.FC<{title: string; at?: number; accent?: string; until?: number; recall?: string}> = ({title, at = 0, accent = C.cyan, until, recall}) => {
  const p = useOn(at) * (1 - useOn(until ?? 1e9, 12));
  return (
    <div style={{position: 'absolute', left: 80, top: 84, right: 80, height: 104, display: 'flex', alignItems: 'center', gap: 24, opacity: p, borderBottom: `2px solid ${accent}55`}}>
      <span style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 32, fontWeight: 750, letterSpacing: 4, color: accent}}><Icon name="bolt" size={34} color={accent} />QUICK CONCEPT</span>
      <span style={{fontSize: 64, fontWeight: 800, letterSpacing: -1}}>{title}</span>
      {recall ? <span style={{marginLeft: 'auto', fontSize: 32, color: C.dim}}>{recall}</span> : null}
    </div>
  );
};
/** Small Quick Concept inset card. */
export const Inset: React.FC<{x: number; y: number; w: number; h?: number; at: number; title: string; accent?: string; children?: React.ReactNode}> = ({x, y, w, h, at, title, accent = C.cyan, children}) => (
  <Card x={x} y={y} w={w} h={h} at={at} accent={accent}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 32, fontWeight: 750, color: accent, marginBottom: 16}}><Icon name="bolt" size={30} color={accent} />{title}</div>
    {children}
  </Card>
);

/** Takeaway card: rows with a tick and a small real thumbnail on the right. One beat: rows spread over the scene. */
export type TakeRow = {text: React.ReactNode; thumb?: {src: string; view?: {x: number; y: number; w: number; h: number}} | {node: React.ReactNode}};
export const Takeaway: React.FC<{rows: TakeRow[]; checkpoint: string; at?: number}> = ({rows, checkpoint, at = 0}) => {
  const dur = useSceneDur();
  const p = useOn(at);
  const step = Math.max(30, (dur - 90) / Math.max(1, rows.length + 1));
  const rowH = Math.min(240, 760 / rows.length);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 80, top: 80, fontSize: 60, fontWeight: 820, opacity: p}}>Takeaway</div>
      {rows.map((r, i) => <TakeRowC key={i} row={r} y={200 + i * rowH} h={rowH - 24} at={at + 10 + i * step} />)}
      <CheckChip name={checkpoint} at={at + 10 + rows.length * step} />
    </AbsoluteFill>
  );
};
const TakeRowC: React.FC<{row: TakeRow; y: number; h: number; at: number}> = ({row, y, h, at}) => {
  const p = useOn(at);
  const tick = useOn(at + 12);
  const th = row.thumb;
  return (
    <div style={{position: 'absolute', left: 80, top: y, width: 1760, height: h, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', boxSizing: 'border-box',
      borderRadius: 20, ...glass('#ffffff22'), opacity: p, transform: `translateX(${(1 - p) * -24}px)`}}>
      <div style={{width: 64, height: 64, borderRadius: 32, background: `${C.green}26`, border: `3px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${tick})`, flexShrink: 0}}><Icon name="check" size={38} color={C.green} /></div>
      <div style={{flex: 1, fontSize: 44, fontWeight: 650, lineHeight: 1.25}}>{row.text}</div>
      <div style={{width: 340, height: h - 30, borderRadius: 12, overflow: 'hidden', background: '#0B0E14', border: '1px solid #ffffff22', position: 'relative', flexShrink: 0}}>
        {th && 'src' in th ? <Img src={staticFile(R(th.src))} style={{position: 'absolute', width: 340 * (1280 / (th.view?.w ?? 1280)), left: -(th.view?.x ?? 0) * (340 / (th.view?.w ?? 1280)),
          top: -(th.view?.y ?? 0) * (340 / (th.view?.w ?? 1280))}} /> : null}
        {th && 'node' in th ? th.node : null}
      </div>
    </div>
  );
};
export const CheckChip: React.FC<{name: string; at: number}> = ({name, at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', right: 60, top: 90, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 22px', borderRadius: 12, background: 'rgba(10,12,20,0.85)',
      border: `2px solid ${C.faint}`, fontSize: 32, opacity: p, whiteSpace: 'nowrap'}}>
      <Icon name="check" size={30} color={C.green} /><span style={{color: C.dim}}>checkpoint:</span><span style={{fontFamily: MONO, fontWeight: 700}}>{name}</span>
    </div>
  );
};

/** CHECKPOINT task card: left 38 % heading + pause icon, right 62 % numbered task lines (42 px) with file paths (30 px). */
export const CheckpointCard: React.FC<{lines: {text: React.ReactNode; path?: string; at?: number}[]; at?: number; until?: number}> = ({lines, at = 0, until}) => {
  const p = useOn(at);
  const out = useOn(until ?? 1e9, 12);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 80, top: 200, width: 620, height: 700, borderRadius: 28, ...glass(`${C.amber}66`), display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 40, opacity: p}}>
        <div style={{display: 'flex', gap: 26}}>
          <div style={{width: 46, height: 170, borderRadius: 10, background: C.amber}} /><div style={{width: 46, height: 170, borderRadius: 10, background: C.amber}} />
        </div>
        <div style={{fontSize: 80, fontWeight: 850, color: C.text}}>Checkpoint</div>
        <div style={{fontSize: 36, color: '#C9CFDC'}}>pause and try it</div>
      </div>
      <div style={{position: 'absolute', left: 760, top: 160, width: 1080, height: 800, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40}}>
        {lines.map((l, i) => (
          <InPos key={i} at={l.at ?? at + 12 + i * 12}>
            <div style={{display: 'flex', gap: 26, alignItems: 'flex-start'}}>
              <span style={{width: 70, height: 70, borderRadius: 35, background: `${C.amber}26`, border: `3px solid ${C.amber}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 40, fontWeight: 800, flexShrink: 0}}>{i + 1}</span>
              <div>
                <div style={{fontSize: 42, fontWeight: 650, lineHeight: 1.3}}>{l.text}</div>
                {l.path ? <div style={{marginTop: 8, fontFamily: MONO, fontSize: 30, color: C.dim}}>{l.path}</div> : null}
              </div>
            </div>
          </InPos>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Two-column comparison (FRAME preset TWO). */
export const TwoCols: React.FC<{left: {title: string; accent: string; items: {t: React.ReactNode; at: number}[]}; right: {title: string; accent: string; items: {t: React.ReactNode; at: number}[]}; at: number}> = ({left, right, at}) => (
  <>
    <Col side={left} x={80} at={at} />
    <Col side={right} x={1000} at={at + 6} />
  </>
);
const Col: React.FC<{side: {title: string; accent: string; items: {t: React.ReactNode; at: number}[]}; x: number; at: number}> = ({side, x, at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: 120, width: 840, height: 860, boxSizing: 'border-box', padding: '40px 44px', borderRadius: 24, ...glass(`${side.accent}66`), opacity: p}}>
      <div style={{fontSize: 52, fontWeight: 820, color: side.accent, marginBottom: 30}}>{side.title}</div>
      {side.items.map((it, i) => <InPos key={i} at={it.at}><div style={{fontSize: 38, lineHeight: 1.3, margin: '22px 0', display: 'flex', gap: 16}}>
        <span style={{color: side.accent}}>•</span><span>{it.t}</span></div></InPos>)}
    </div>
  );
};

/** Simple labelled box for small drawn diagrams (screen space). */
export const BoxL: React.FC<{x: number; y: number; w: number; h: number; at: number; color?: string; title?: React.ReactNode; sub?: React.ReactNode; dashed?: boolean; size?: number; dim?: number}> = ({
  x, y, w, h, at, color = C.text, title, sub, dashed, size = 40, dim = 1,
}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, border: `3px ${dashed ? 'dashed' : 'solid'} ${color}`,
      background: `${color}1A`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, textAlign: 'center', padding: 16,
      opacity: p * dim, transform: `scale(${0.94 + 0.06 * p})`}}>
      {title ? <div style={{fontSize: size, fontWeight: 750, lineHeight: 1.2}}>{title}</div> : null}
      {sub ? <div style={{fontSize: 32, color: '#C9CFDC', lineHeight: 1.25}}>{sub}</div> : null}
    </div>
  );
};

/** Fade a whole layout in at `from` and out at `to` (beat ranges). Alias of the legacy Show. */
export const Seg = Show;
