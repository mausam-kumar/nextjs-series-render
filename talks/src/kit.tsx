import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
export const Logo: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img src={staticFile('brand/logo-v3.png')} style={{width: size, height: size, borderRadius: size / 2, display: 'block', ...style}} />
);

// ---------- design tokens ----------
export const C = {
  bg: '#06070B',
  panel: '#0E1118',
  panel2: '#141925',
  line: 'rgba(255,255,255,0.08)',
  text: '#F4F6FB',
  dim: 'rgba(244,246,251,0.62)',
  faint: 'rgba(244,246,251,0.35)',
  red: '#FF5468',
  green: '#34E0A1',
  blue: '#5C8DFF',
  amber: '#FFB547',
  lime: '#D7FF3F',
};
export const F = {sans: 'Inter, system-ui, sans-serif', mono: 'JetBrains Mono, monospace'};

// ---------- fonts (local files; Remotion's Chrome can't reach Google Fonts) ----------
const FONTS: [string, string, string][] = [
  ['Inter', '400', 'Inter-400.woff2'], ['Inter', '500', 'Inter-500.woff2'], ['Inter', '600', 'Inter-600.woff2'],
  ['Inter', '700', 'Inter-700.woff2'], ['Inter', '800', 'Inter-800.woff2'],
  ['JetBrains Mono', '400', 'JetBrainsMono-400.woff2'], ['JetBrains Mono', '500', 'JetBrainsMono-500.woff2'], ['JetBrains Mono', '700', 'JetBrainsMono-700.woff2'],
];
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, w, f]) => new FontFace(fam, `url(${staticFile('fonts/' + f)})`, {weight: w}).load().then((ff) => document.fonts.add(ff))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ---------- timing helpers ----------
export type Beat = {b: number; f: number; starts: number[]; frame: number};
export const useBeat = (starts: number[]): Beat => {
  const frame = useCurrentFrame();
  let b = 0;
  for (let i = 0; i < starts.length; i++) if (frame >= starts[i]) b = i;
  return {b, f: frame - starts[b], starts, frame};
};
/** frames since beat i started (negative before it) */
export const since = (bt: Beat, i: number) => bt.frame - (bt.starts[i] ?? 1e9);
export const sp = (f: number, fps = 30, damping = 16, mass = 0.7) => spring({frame: Math.max(0, f), fps, config: {damping, mass, stiffness: 140}});
export const ease = (f: number, d = 18) => interpolate(f, [0, d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.8, 0.2, 1)});
export const out = (f: number, d = 12) => 1 - ease(f, d);

// ---------- background ----------
export const Bg: React.FC<{accent?: string; children?: React.ReactNode}> = ({accent = C.blue, children}) => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.25) % 64;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden', fontFamily: F.sans, color: C.text}}>
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
        backgroundSize: '64px 64px', backgroundPosition: `${drift}px ${drift}px`, opacity: 0.55,
        maskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%, black 30%, transparent 85%)',
        WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%, black 30%, transparent 85%)',
      }} />
      <AbsoluteFill style={{background: `radial-gradient(900px 600px at ${18 + Math.sin(frame / 90) * 4}% ${20 + Math.cos(frame / 110) * 4}%, ${accent}33, transparent 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(800px 700px at 88% 92%, ${accent}1f, transparent 70%)`}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.85)'}} />
      {children}
    </AbsoluteFill>
  );
};

// ---------- chrome: brand, chapter, source, progress ----------
export const Brand: React.FC = () => (
  <div style={{position: 'absolute', left: 72, top: 52, display: 'flex', alignItems: 'center', gap: 14, fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: C.dim}}>
    <Logo size={40} />
    THE DEV LANE
  </div>
);
export const Chapter: React.FC<{n: string; label: string; color?: string}> = ({n, label, color = C.lime}) => (
  <div style={{position: 'absolute', right: 72, top: 44, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'rgba(255,255,255,0.03)', fontFamily: F.mono, fontSize: 21, color: C.dim}}>
    <span style={{color}}>{n}</span><span>{label}</span>
  </div>
);
export const Source: React.FC<{text?: string; show?: number}> = ({text, show = 1}) => !text ? null : (
  <div style={{position: 'absolute', left: 72, bottom: 54, fontFamily: F.mono, fontSize: 21, color: C.faint, opacity: show, display: 'flex', gap: 12, alignItems: 'center'}}>
    <span style={{padding: '4px 10px', borderRadius: 6, border: `1px solid ${C.line}`, color: C.dim, letterSpacing: 2, fontSize: 17}}>SOURCE</span>{text}
  </div>
);
export const Progress: React.FC<{p: number}> = ({p}) => (
  <div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: `${p * 100}%`, background: `linear-gradient(90deg, ${C.blue}, ${C.lime})`}} />
);

// ---------- text ----------
export const Kicker: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = C.lime, style}) => (
  <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color, ...style}}>{children}</div>
);
/** words rise in one by one */
export const Words: React.FC<{text: string; f: number; size?: number; weight?: number; color?: string; stagger?: number; style?: React.CSSProperties; hl?: string[]; hlColor?: string}> = ({text, f, size = 96, weight = 800, color = C.text, stagger = 3, style, hl = [], hlColor = C.lime}) => (
  <div style={{fontSize: size, fontWeight: weight, lineHeight: 1.05, letterSpacing: -size * 0.03, color, ...style}}>
    {text.split(' ').map((w, i) => {
      const t = sp(f - i * stagger);
      const isHl = hl.some((h) => w.replace(/[^\w%]/g, '').toLowerCase() === h.replace(/[^\w%]/g, '').toLowerCase());
      return (
        <span key={i} style={{display: 'inline-block', marginRight: size * 0.24, transform: `translateY(${(1 - t) * size * 0.5}px)`, opacity: t, color: isHl ? hlColor : undefined}}>{w}</span>
      );
    })}
  </div>
);

export const fmt = (v: number, dec = 0) => v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});
export const CountUp: React.FC<{to: number; f: number; dur?: number; dec?: number; prefix?: string; suffix?: string; size?: number; color?: string; style?: React.CSSProperties}> = ({to, f, dur = 36, dec = 0, prefix = '', suffix = '', size = 280, color = C.text, style}) => {
  const p = interpolate(f, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{fontSize: size, fontWeight: 800, letterSpacing: -size * 0.045, lineHeight: 0.9, color, fontVariantNumeric: 'tabular-nums', ...style}}>
      {prefix}{fmt(to * p, dec)}<span style={{fontSize: size * 0.55, marginLeft: size * 0.02}}>{suffix}</span>
    </div>
  );
};

// ---------- cards ----------
export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; glow?: string}> = ({children, style, glow}) => (
  <div style={{background: `linear-gradient(180deg, ${C.panel2}, ${C.panel})`, border: `1px solid ${C.line}`, borderRadius: 28, padding: 40, boxShadow: `0 30px 80px rgba(0,0,0,0.5)${glow ? `, 0 0 0 1px ${glow}55, 0 0 60px ${glow}22` : ''}`, ...style}}>{children}</div>
);
export const Quote: React.FC<{text: string; who: string; when: string; f: number; color?: string; width?: number}> = ({text, who, when, f, color = C.blue, width = 1300}) => {
  const t = sp(f);
  return (
    <Card glow={color} style={{width, transform: `translateY(${(1 - t) * 60}px) scale(${0.96 + t * 0.04})`, opacity: t, padding: '56px 64px'}}>
      <div style={{fontSize: 140, lineHeight: 0.5, color, fontWeight: 800, height: 60}}>“</div>
      <div style={{fontSize: 56, fontWeight: 700, lineHeight: 1.2, letterSpacing: -1}}>{text}</div>
      <div style={{marginTop: 34, display: 'flex', gap: 16, alignItems: 'center', fontFamily: F.mono, fontSize: 24, color: C.dim}}>
        <div style={{width: 40, height: 3, background: color}} />{who} · {when}
      </div>
    </Card>
  );
};
export const Pill: React.FC<{children: React.ReactNode; color?: string; on?: boolean; style?: React.CSSProperties}> = ({children, color = C.lime, on = false, style}) => (
  <div style={{padding: '16px 30px', borderRadius: 999, border: `2px solid ${on ? color : C.line}`, background: on ? `${color}1f` : 'rgba(255,255,255,0.03)', color: on ? C.text : C.faint, fontSize: 32, fontWeight: 700, transition: 'none', ...style}}>{children}</div>
);

export const Center: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', ...style}}>{children}</AbsoluteFill>
);

/** crossfade helper: visible from beat a up to (not incl.) beat z */
export const vis = (bt: Beat, a: number, z = 999, fadeIn = 10) => {
  if (bt.b < a || bt.b >= z) {
    if (bt.b >= z) { const g = since(bt, z); return g < 10 ? 1 - ease(g, 10) : 0; }
    return 0;
  }
  return ease(since(bt, a), fadeIn);
};

export const useFps = () => useVideoConfig().fps;
