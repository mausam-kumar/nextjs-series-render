/**
 * Terminal: a prompt, a command typed letter by letter, Enter, then real output streamed line by line.
 * Long lines wrap like a real terminal; the view keeps the newest lines (auto-scroll).
 * Used as a full window (the Terminal app) and as the editor's built-in terminal panel.
 */
import React from 'react';
import {FONT, MONO, K, SIZE, CH} from './tokens';
import {prog} from './timeline';

/** Output line. Colour is chosen from the text (npm warn = amber, ✓ / Success = green, ? / ❯ = cyan) unless given. */
export type TLine = string | {t: string; c?: string; dim?: boolean};

export type TermStep =
  /** A prompt that appears at `show`; `text` is typed from `typeFrom` to `typeTo`; Enter at `enter` (caret leaves). */
  | {kind: 'cmd'; prompt: string; text: string; show: number; typeFrom: number; typeTo: number; enter: number}
  /** Output lines: all at `from`, or streamed evenly until `to`. */
  | {kind: 'out'; lines: TLine[]; from: number; to?: number}
  /** Remove the last `count` lines (an interactive menu replaced by its answer). */
  | {kind: 'clear'; at: number; count: number};

type Row = {prompt?: string; text: string; c?: string; dim?: boolean; caret?: boolean; typing?: boolean; key: string};

const autoColor = (t: string): string | undefined => {
  if (/^npm warn/.test(t)) return K.warn;
  if (/^npm notice/.test(t)) return K.dim;
  if (/^\s*[✓✔]/.test(t) || /^Success!/.test(t)) return K.ok;
  if (/^[?❯]/.test(t)) return K.cyan;
  return undefined;
};

export const termRows = (steps: TermStep[], f: number): Row[] => {
  const rows: Row[] = [];
  steps.forEach((s, si) => {
    if (s.kind === 'cmd') {
      if (f < s.show) return;
      const n = Math.round(s.text.length * prog(f, s.typeFrom, s.typeTo));
      rows.push({prompt: s.prompt, text: s.text.slice(0, n), caret: f < s.enter, typing: f >= s.typeFrom && f < s.typeTo, key: `c${si}`});
    } else if (s.kind === 'out') {
      if (f < s.from) return;
      const k = s.to === undefined ? s.lines.length : Math.max(1, Math.ceil(s.lines.length * prog(f, s.from, s.to)));
      s.lines.slice(0, k).forEach((l, li) => {
        const o = typeof l === 'string' ? {t: l} : l;
        rows.push({text: o.t, c: o.c ?? autoColor(o.t), dim: o.dim, key: `o${si}-${li}`});
      });
    } else if (f >= s.at) {
      rows.splice(Math.max(0, rows.length - s.count), s.count);
    }
  });
  return rows;
};

const Prompt: React.FC<{p: string}> = ({p}) => {
  // "~/projects/event-desk $ " -> path in blue, "$" dim; other prompts (e.g. "Ok to proceed? (y) ") plain
  const m = p.match(/^(\S+)( \$ )$/);
  if (!m) return <span style={{color: K.text}}>{p}</span>;
  return (
    <>
      <span style={{color: K.path}}>{m[1]}</span>
      <span style={{color: K.dim}}>{m[2]}</span>
    </>
  );
};

/**
 * Opt-in (TerminalView `glyphs`, fix round v3-r1 of V02NA/B/C): the build legend's half circle "◐" is drawn as an SVG one
 * character cell wide, because the render machine's fallback font drew it as a tiny clipped "◖". Without the prop the text
 * renders exactly as before.
 */
const HALF = '\u25D0';
const withGlyphs = (text: string, on: boolean | undefined, fontSize: number): React.ReactNode => {
  if (!on || !text.includes(HALF)) return text;
  const cell = fontSize * CH;
  const d = fontSize * 0.62;
  return text.split(HALF).map((t, i) => (
    <React.Fragment key={i}>
      {i > 0 ? (
        <span style={{display: 'inline-block', width: cell, height: fontSize, verticalAlign: 'middle', marginTop: -3, position: 'relative'}}>
          <svg width={d} height={d} viewBox="0 0 20 20" style={{position: 'absolute', left: (cell - d) / 2, top: (fontSize - d) / 2, overflow: 'visible'}}>
            <circle cx={10} cy={10} r={8.6} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <path d="M10 1.4 A8.6 8.6 0 0 0 10 18.6 Z" fill="currentColor" />
          </svg>
        </span>
      ) : null}
      {t}
    </React.Fragment>
  ));
};

export const TerminalView: React.FC<{
  steps: TermStep[];
  f: number;
  width: number;
  height: number;
  fontSize?: number;
  lineHeight?: number;
  focus?: string; // highlight every visible line that contains this text; '=text' = only the line that is exactly text (trimmed)
  pad?: number;
  scrollUp?: number; // rows scrolled back from the newest (like scrolling up in a real terminal)
  glyphs?: boolean; // opt-in: draw "◐" as an SVG half circle (see withGlyphs)
}> = ({steps, f, width, height, fontSize = SIZE.term, lineHeight = SIZE.termLine, focus, pad = 26, scrollUp = 0, glyphs}) => {
  const cols = Math.max(20, Math.floor((width - pad * 2) / (fontSize * CH)));
  const maxRows = Math.max(1, Math.floor((height - pad * 2) / lineHeight));
  // wrap each row into screen rows
  type SR = {row: Row; part: string; first: boolean; last: boolean; key: string};
  const screen: SR[] = [];
  for (const r of termRows(steps, f)) {
    const full = (r.prompt ?? '') + r.text;
    const parts: string[] = [];
    for (let i = 0; i < Math.max(1, full.length); i += cols) parts.push(full.slice(i, i + cols));
    if (r.caret && full.length > 0 && full.length % cols === 0) parts.push('');
    parts.forEach((part, i) => screen.push({row: r, part, first: i === 0, last: i === parts.length - 1, key: `${r.key}-${i}`}));
  }
  const up = Math.max(0, Math.min(Math.round(scrollUp), screen.length - maxRows));
  const shown = screen.slice(Math.max(0, screen.length - maxRows - up), screen.length - up);
  const blinkOn = Math.floor(f / 16) % 2 === 0;
  return (
    <div style={{width, height, padding: pad, boxSizing: 'border-box', fontFamily: MONO, fontSize, overflow: 'hidden', fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'}}>
      {shown.map((s) => {
        const r = s.row;
        const whole = ((r.prompt ?? '') + r.text);
        const isFocus = !!focus && (focus.startsWith('=') ? whole.trim() === focus.slice(1).trim() : whole.includes(focus));
        const dimOthers = !!focus && !isFocus;
        let content: React.ReactNode;
        const promptLen = (r.prompt ?? '').length;
        if (r.prompt !== undefined && s.first) {
          const pPart = s.part.slice(0, promptLen);
          content = (
            <>
              <Prompt p={pPart} />
              <span style={{color: '#FFFFFF'}}>{withGlyphs(s.part.slice(promptLen), glyphs, fontSize)}</span>
            </>
          );
        } else {
          content = <span style={{color: r.prompt !== undefined ? '#FFFFFF' : r.c ?? K.text, opacity: r.dim ? 0.6 : 1}}>{withGlyphs(s.part, glyphs, fontSize)}</span>;
        }
        return (
          <div
            key={s.key}
            style={{
              height: lineHeight,
              lineHeight: `${lineHeight}px`,
              whiteSpace: 'pre',
              position: 'relative',
              background: isFocus ? K.focus : undefined,
              boxShadow: isFocus ? `inset 5px 0 0 ${K.focusBar}` : undefined,
              margin: `0 -${pad}px`,
              padding: `0 ${pad}px`,
              opacity: dimOthers ? 0.5 : 1,
            }}
          >
            {content}
            {r.caret && s.last && (r.typing || blinkOn) ? (
              <span style={{display: 'inline-block', width: fontSize * CH, height: fontSize * 1.15, background: K.caret, verticalAlign: 'middle', marginTop: -4}} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** The Terminal app as its own window (neutral title bar, no brand). */
export const TerminalWindow: React.FC<{title: string; steps: TermStep[]; f: number; w: number; h: number; focus?: string}> = ({title, steps, f, w, h, focus}) => (
  <div style={{width: w, height: h, background: '#101217', borderRadius: 14, border: `1px solid ${K.border}`, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
    <div style={{height: 44, background: K.chrome, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9, fontFamily: FONT}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <span key={c} style={{width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.85}} />
      ))}
      <span style={{flex: 1, textAlign: 'center', color: K.dim, fontSize: 20, marginRight: 60}}>{title}</span>
    </div>
    <TerminalView steps={steps} f={f} width={w} height={h - 44} fontSize={SIZE.term} lineHeight={42} focus={focus} />
  </div>
);
