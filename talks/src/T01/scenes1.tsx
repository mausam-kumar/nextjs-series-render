import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Beat, C, F, Card, Logo, Center, CountUp, Kicker, Pill, Words, ease, since, sp, vis} from '../kit';

// ================= shared pieces =================

/** small person icon */
export const Person: React.FC<{size?: number; color?: string; style?: React.CSSProperties}> = ({size = 58, color = C.lime, style}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 58 70" style={style}>
    <circle cx={29} cy={16} r={13} fill={color} />
    <path d="M6 68 C6 40 52 40 52 68 Z" fill={color} />
  </svg>
);

/** 10×10 grid of job cards; `lit` cards (spread out) glow lime */
const LIT4 = [23, 47, 61, 88];
export const JobGrid: React.FC<{f: number; lit: number; litF: number; cell?: number}> = ({f, lit, litF, cell = 66}) => (
  <div style={{display: 'grid', gridTemplateColumns: `repeat(10, ${cell}px)`, gap: cell * 0.2}}>
    {Array.from({length: 100}).map((_, i) => {
      const t = sp(f - (i % 10) * 1.1 - Math.floor(i / 10) * 1.6);
      const on = LIT4.indexOf(i) >= 0 && LIT4.indexOf(i) < lit ? ease(litF - LIT4.indexOf(i) * 5, 10) : 0;
      return (
        <div key={i} style={{width: cell, height: cell * 0.78, borderRadius: 9, boxSizing: 'border-box', padding: 7, opacity: t, transform: `scale(${(0.6 + t * 0.4) * (1 + on * 0.12)})`,
          background: on ? `${C.lime}33` : '#121725', border: `2px solid ${on ? C.lime : '#263049'}`, boxShadow: on ? `0 0 30px ${C.lime}88` : 'none'}}>
          <div style={{height: 7, width: '50%', borderRadius: 3, background: on ? C.lime : '#2f3a57'}} />
          <div style={{height: 5, width: '80%', borderRadius: 3, background: 'rgba(255,255,255,0.1)', marginTop: 7}} />
          <div style={{height: 5, width: '60%', borderRadius: 3, background: 'rgba(255,255,255,0.1)', marginTop: 5}} />
        </div>
      );
    })}
  </div>
);

/**
 * The story device: a staircase, a YOU figure at the bottom, the first step that grows,
 * skill blocks that stack next to it and let YOU climb.
 */
export const SKILLS = ['Basics', 'Accessibility', 'Performance', 'AI features'];
export const Stairs: React.FC<{f: number; first: number; blocks?: number; blocksF?: number[]; climb?: number; glow?: number; scale?: number}> = ({f, first, blocks = 0, blocksF = [], climb = 0, glow = 0, scale = 1}) => {
  const GROUND = 560, SW = 190, X0 = 340;
  const firstH = 130 + first * 250; // normal 130 → tall 380
  const steps = [firstH, firstH + 90, firstH + 180, firstH + 270];
  const bh = firstH / 4;
  const stackH = Array.from({length: blocks}).reduce<number>((a, _, i) => a + bh * ease(blocksF[i] ?? 99, 14), 0);
  // YOU: stands on the stack, then steps onto the first step
  const youX = interpolate(climb, [0, 0.6, 1], [150, 150, X0 + 60], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const youY = GROUND - (climb > 0.6 ? firstH : stackH) - 84;
  return (
    <div style={{position: 'relative', width: X0 + SW * 4 + 40, height: GROUND + 60, transform: `scale(${scale})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, height: 4, background: C.line}} />
      {steps.map((h, i) => {
        const t = sp(f - i * 5);
        const first0 = i === 0;
        return (
          <div key={i} style={{position: 'absolute', left: X0 + i * SW, top: GROUND - h * t, width: SW - 4, height: h * t,
            background: first0 ? `linear-gradient(180deg, ${C.red}${glow > 0.5 ? '' : 'aa'}, ${C.red}33)` : 'linear-gradient(180deg, #2b3450, #161c2c)',
            borderTop: `5px solid ${first0 ? C.red : '#3a4566'}`, borderRadius: '8px 8px 0 0', boxShadow: first0 && glow ? `0 0 ${60 * glow}px ${C.red}88` : 'none'}} />
        );
      })}
      <div style={{position: 'absolute', left: X0, width: SW - 4, top: GROUND + 14, textAlign: 'center', fontFamily: F.mono, fontSize: 22, color: C.red, opacity: ease(f - 20, 12)}}>first job</div>
      {Array.from({length: blocks}).map((_, i) => {
        const t = ease(blocksF[i] ?? 99, 14);
        const below = Array.from({length: i}).reduce<number>((a, __, j) => a + bh * ease(blocksF[j] ?? 99, 14), 0);
        return (
          <div key={i} style={{position: 'absolute', left: 60, width: 250, height: bh - 6, top: GROUND - below - bh * t - (1 - t) * 300, opacity: t,
            background: `linear-gradient(180deg, ${C.green}, ${C.green}88)`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: Math.min(30, bh * 0.45), fontWeight: 800, color: C.bg}}>{SKILLS[i]}</div>
        );
      })}
      <div style={{position: 'absolute', left: youX - 30, top: youY, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f - 10, 12)}}>
        <div style={{fontFamily: F.mono, fontSize: 24, fontWeight: 700, color: C.lime, marginBottom: 4}}>YOU</div>
        <Person size={54} />
      </div>
    </div>
  );
};

// ================= S0 — hook =================
const HEADLINES = ['“Frontend is dead.”', '“Stop learning React.”', '“AI writes all the code now.”'];
export const S0: React.FC<{bt: Beat}> = ({bt}) => {
  const rewind = ease(since(bt, 2), 24);
  const pct = bt.b < 2 ? 40 : bt.b === 2 ? Math.round(40 - 23 * rewind) : Math.round(17 + 23 * ease(since(bt, 3) - 10, 30));
  return (
    <AbsoluteFill>
      {/* 0: 4 of 100 */}
      <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'row', gap: 90}}>
        <JobGrid f={bt.frame} lit={4} litF={bt.frame - 50} />
        <div style={{width: 640}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
            <CountUp to={4} f={bt.frame - 50} dur={20} size={260} color={C.lime} />
            <div style={{fontSize: 90, fontWeight: 800, color: C.dim}}>/ 100</div>
          </div>
          <div style={{fontSize: 50, fontWeight: 800, lineHeight: 1.15, marginTop: 10, opacity: ease(bt.frame - 20, 14)}}>tech jobs Indian companies wanted to fill were for <span style={{color: C.lime}}>freshers</span></div>
          <div style={{fontFamily: F.mono, fontSize: 24, color: C.faint, marginTop: 16, opacity: ease(bt.frame - 30, 14)}}>under 2 years' experience · 2026</div>
        </div>
      </Center>
      {/* 1–3: 40% of code changes */}
      <Center style={{opacity: vis(bt, 1, 4, 3), flexDirection: 'column', gap: 24}}>
        <div style={{transform: `scale(${1.25 - 0.25 * sp(since(bt, 1), 30, 12, 0.5)})`}}>
          <div style={{fontSize: 330, fontWeight: 800, letterSpacing: -14, lineHeight: 0.9, color: bt.b >= 2 && pct < 40 ? C.amber : C.red, fontVariantNumeric: 'tabular-nums', textShadow: `0 0 80px ${C.red}55`}}>
            {pct}%{bt.b < 2 || bt.b >= 3 ? <span style={{fontSize: 180}}>+</span> : null}
          </div>
        </div>
        <div style={{fontSize: 50, fontWeight: 700, color: C.dim, textAlign: 'center'}}>of code changes on GitHub were <span style={{color: C.text}}>started by AI agents</span></div>
        <div style={{display: 'flex', gap: 20, marginTop: 10}}>
          <Pill on={bt.b === 2} color={C.amber} style={{fontSize: 30}}>March 2026 · 17%</Pill>
          <Pill on={bt.b !== 2} color={C.red} style={{fontSize: 30}}>September 2026 · 40%+</Pill>
        </div>
      </Center>
      {/* 3: six months slam (overlay on top of 40% screen) */}
      <Center style={{opacity: bt.b === 3 ? ease(since(bt, 3) - 40, 6) : 0, background: 'rgba(6,7,11,0.96)'}}>
        <div style={{fontSize: 240, fontWeight: 800, letterSpacing: -8, transform: `scale(${1.4 - 0.4 * sp(since(bt, 3), 30, 10, 0.4)})`}}>6 <span style={{color: C.red}}>MONTHS.</span></div>
      </Center>
      {/* 4: connected? → title */}
      <Center style={{opacity: vis(bt, 4, 5), flexDirection: 'column', gap: 40}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 70, opacity: 1 - ease(since(bt, 4) - 55, 10)}}>
          <div style={{fontSize: 200, fontWeight: 800, color: C.lime}}>4%</div>
          <div style={{fontSize: 200, fontWeight: 800, color: C.faint, transform: `rotate(${Math.sin(since(bt, 4) / 6) * 8}deg)`}}>?</div>
          <div style={{fontSize: 200, fontWeight: 800, color: C.red}}>40%</div>
        </div>
        <div style={{position: 'absolute', opacity: ease(since(bt, 4) - 66, 12), textAlign: 'center'}}>
          <Kicker color={C.dim}>the question</Kicker>
          <Words text="Will AI replace frontend developers?" f={since(bt, 4) - 70} size={118} stagger={3} style={{maxWidth: 1500, marginTop: 24}} hl={['replace']} hlColor={C.red} />
        </div>
      </Center>
      {/* 5: headlines stamped */}
      <Center style={{opacity: vis(bt, 5, 6)}}>
        <Kicker color={C.faint} style={{position: 'absolute', top: 170}}>what people say online</Kicker>
        {HEADLINES.map((h, i) => {
          const t = sp(since(bt, 5) - i * 8);
          return (
            <Card key={h} style={{position: 'absolute', padding: '32px 50px', fontSize: 56, fontWeight: 800, letterSpacing: -1, opacity: t,
              transform: `translate(${[-330, 320, -40][i]}px, ${[-110, 0, 130][i]}px) rotate(${[-5, 4, -2][i]}deg) scale(${0.8 + t * 0.2})`}}>{h}</Card>
          );
        })}
        {(() => {
          const s = sp(since(bt, 5) - 60, 30, 9, 0.5);
          return (
            <div style={{position: 'absolute', transform: `rotate(-8deg) scale(${2.2 - 1.2 * s})`, opacity: s, padding: '18px 44px', border: `8px solid ${C.green}`, borderRadius: 16,
              fontSize: 70, fontWeight: 800, color: C.green, background: 'rgba(6,7,11,0.85)', letterSpacing: 2}}>NOT WHAT THE DATA SAYS</div>
          );
        })()}
      </Center>
      {/* 6: the first step */}
      <Center style={{opacity: vis(bt, 6, 7), flexDirection: 'column', gap: 40}}>
        <div style={{transform: 'scale(1.15)', marginBottom: 30}}><Stairs f={since(bt, 6)} first={0} glow={ease(since(bt, 6) - 60, 20)} /></div>
        <div style={{fontSize: 64, fontWeight: 800, opacity: ease(since(bt, 6) - 60, 14)}}>It's about the <span style={{color: C.red}}>first step</span>.</div>
      </Center>
      {/* 7: React teaser */}
      <Center style={{opacity: vis(bt, 7), flexDirection: 'column', gap: 40}}>
        <Card glow={C.amber} style={{width: 1000, padding: '60px 70px', textAlign: 'center', opacity: sp(since(bt, 7))}}>
          <div style={{fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: 4}}>COMING UP IN 2 MINUTES</div>
          <div style={{fontSize: 72, fontWeight: 800, marginTop: 24}}>React websites:</div>
          <div style={{fontSize: 220, fontWeight: 800, color: C.amber, filter: 'blur(18px)', lineHeight: 1}}>54%</div>
          <div style={{fontSize: 90, marginTop: -150, position: 'relative'}}>🔒</div>
        </Card>
      </Center>
    </AbsoluteFill>
  );
};

// ================= S1 — what AI can do now =================
const Calendar: React.FC<{f: number}> = ({f}) => (
  <div style={{display: 'flex', gap: 18}}>
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => {
      const p = ease(f - i * 12, 14);
      return (
        <div key={d} style={{width: 190, height: 250, borderRadius: 20, border: `2px solid ${C.line}`, background: '#0f1420', overflow: 'hidden', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${p * 100}%`, background: `linear-gradient(180deg, ${C.green}cc, ${C.green}44)`}} />
          <div style={{position: 'relative', padding: 18, fontSize: 38, fontWeight: 800}}>{d}</div>
          <div style={{position: 'absolute', bottom: 16, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 28, fontWeight: 700, opacity: p}}>8 h</div>
        </div>
      );
    })}
  </div>
);
const Curve: React.FC<{f: number}> = ({f}) => {
  const W = 1200, H = 480, n = 60;
  const p = ease(f, 60);
  const pts = Array.from({length: n + 1}).map((_, i) => {
    const x = i / n;
    return [x * W, H - (Math.pow(2, x * 6) - 1) / 63 * H] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <div style={{position: 'relative', width: W, height: H + 50}}>
      <svg width={W} height={H} style={{overflow: 'visible'}}>
        <line x1={0} y1={H} x2={W} y2={H} stroke={C.line} strokeWidth={3} />
        <line x1={0} y1={0} x2={0} y2={H} stroke={C.line} strokeWidth={3} />
        <path d={d} fill="none" stroke={C.green} strokeWidth={9} strokeDasharray={3000} strokeDashoffset={3000 * (1 - p)} style={{filter: `drop-shadow(0 0 16px ${C.green})`}} />
        {[1, 2, 3, 4, 5, 6].map((k) => {
          const x = (k / 6) * W, y = H - (Math.pow(2, k) - 1) / 63 * H;
          return <circle key={k} cx={x} cy={y} r={11} fill={C.green} opacity={p > k / 6 ? 1 : 0} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 10, top: H + 12, fontFamily: F.mono, fontSize: 22, color: C.faint}}>each dot = about 3.5 months later</div>
      <div style={{position: 'absolute', right: 0, top: H + 12, fontFamily: F.mono, fontSize: 20, color: C.faint, letterSpacing: 2}}>SHAPE OF THE TREND</div>
    </div>
  );
};

export const S1: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 24}}>
      <Kicker color={C.green}>01 · what AI can do now</Kicker>
      <Words text="How good is AI now?" f={since(bt, 0)} size={140} hl={['now?']} hlColor={C.green} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 2)}}>
      <Card glow={C.green} style={{width: 1200, padding: '60px 70px', opacity: sp(since(bt, 1))}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
          <div style={{fontSize: 110, fontWeight: 800, color: C.green, letterSpacing: -3}}>METR</div>
          <div style={{fontSize: 38, color: C.dim, fontWeight: 600}}>a research group that tests AI</div>
        </div>
        <div style={{fontSize: 64, fontWeight: 800, marginTop: 36, lineHeight: 1.15, opacity: ease(since(bt, 1) - 40, 14)}}>How long a coding task can AI finish <span style={{color: C.green}}>on its own</span>?</div>
      </Card>
    </Center>
    <Center style={{opacity: vis(bt, 2, 4), flexDirection: 'column', gap: 40}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
        <div style={{fontSize: 48, fontWeight: 700, color: C.dim}}>about</div>
        <CountUp to={40} f={since(bt, 2) - 10} dur={50} size={250} color={C.green} />
        <div style={{fontSize: 110, fontWeight: 800, color: C.green}}>hours</div>
      </div>
      <div style={{fontSize: 44, fontWeight: 700, color: C.dim, opacity: ease(since(bt, 2) - 50, 14)}}>of a skilled person's work · best models · Nov 2026</div>
      <div style={{opacity: bt.b >= 3 ? 1 : 0.0}}><Calendar f={since(bt, 3)} /></div>
      <div style={{position: 'absolute', bottom: 150, opacity: bt.b >= 3 ? ease(since(bt, 3) - 20, 12) : 0}}>
        <Pill on color={C.amber} style={{fontSize: 30}}>succeeds about half the time</Pill>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 4, 5), flexDirection: 'column', gap: 30}}>
      <Words text="Doubles every ~3.5 months" f={since(bt, 4)} size={96} hl={['doubles']} hlColor={C.green} />
      <Curve f={since(bt, 4) - 10} />
    </Center>
    <Center style={{opacity: vis(bt, 5, 6), flexDirection: 'column', gap: 40}}>
      <Kicker color={C.dim}>Google's CEO · some Google teams</Kicker>
      <div style={{display: 'flex', gap: 60}}>
        {[{v: 35, s: '+', l: 'more code shipped', c: C.green}, {v: 30, s: '−', l: 'fewer errors', c: C.blue}].map((x, i) => (
          <Card key={x.l} glow={x.c} style={{width: 620, textAlign: 'center', opacity: sp(since(bt, 5) - i * 14)}}>
            <CountUp to={x.v} prefix={x.s} suffix="%" f={since(bt, 5) - i * 14} size={200} color={x.c} />
            <div style={{fontSize: 44, fontWeight: 700, marginTop: 16}}>{x.l}</div>
          </Card>
        ))}
      </div>
      <div style={{fontFamily: F.mono, fontSize: 26, color: C.amber, letterSpacing: 3, opacity: ease(since(bt, 5) - 40, 12)}}>GOOGLE'S OWN CLAIM</div>
    </Center>
    <Center style={{opacity: vis(bt, 6, 7), flexDirection: 'column', gap: 30}}>
      <div style={{fontSize: 80, fontWeight: 700, color: C.faint, textDecoration: 'line-through', opacity: ease(since(bt, 6), 12)}}>just autocomplete</div>
      <Words text="Not autocomplete anymore." f={since(bt, 6) - 14} size={140} hl={['anymore.']} hlColor={C.green} />
    </Center>
    <Center style={{opacity: vis(bt, 7), flexDirection: 'column', gap: 40}}>
      <SubscribeCard f={since(bt, 7)} />
    </Center>
  </AbsoluteFill>
);

export const SubscribeCard: React.FC<{f: number}> = ({f}) => {
  const t = sp(f);
  const press = ease(f - 90, 8) * (1 - ease(f - 100, 8));
  return (
    <Card glow={C.red} style={{width: 1100, padding: '54px 64px', display: 'flex', alignItems: 'center', gap: 44, opacity: t, transform: `translateY(${(1 - t) * 60}px)`}}>
      <Logo size={150} style={{boxShadow: '0 0 50px rgba(124,92,255,0.45)'}} />
      <div style={{flex: 1}}>
        <div style={{fontSize: 60, fontWeight: 800, letterSpacing: -1}}>The Dev Lane</div>
        <div style={{fontSize: 32, color: C.dim, marginTop: 8}}>Building websites · AI engineering</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{padding: '18px 40px', borderRadius: 999, background: C.text, color: C.bg, fontSize: 34, fontWeight: 800, transform: `scale(${1 - press * 0.08})`}}>Subscribe</div>
        <div style={{padding: '14px 40px', borderRadius: 999, border: `2px solid ${C.line}`, fontSize: 30, fontWeight: 700, textAlign: 'center', color: C.dim}}>👍 Like</div>
      </div>
    </Card>
  );
};

// ================= S2 — where AI still fails =================
const TileGrid: React.FC<{f: number; red: number; orange?: number}> = ({f, red, orange = -1}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(15, 86px)', gap: 14}}>
    {Array.from({length: 90}).map((_, i) => {
      const t = sp(f - (i % 15) * 1.2 - Math.floor(i / 15) * 3);
      const r = ease(red - ((i * 37) % 90) * 0.25, 8);
      const o = ease(orange - ((i * 53) % 90) * 0.2, 8);
      const col = o > 0.5 ? C.amber : r > 0.5 ? C.red : C.blue;
      return (
        <div key={i} style={{width: 86, height: 62, borderRadius: 9, border: `2px solid ${col}${r > 0.5 ? 'cc' : '66'}`, background: r > 0.5 ? `${col}22` : '#111827', opacity: t, transform: `scale(${0.6 + t * 0.4})`, padding: 6, boxSizing: 'border-box'}}>
          <div style={{height: 7, borderRadius: 3, background: `${col}88`, width: '55%'}} />
          <div style={{height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.12)', width: '85%', marginTop: 7}} />
          <div style={{height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.12)', width: '65%', marginTop: 5}} />
        </div>
      );
    })}
  </div>
);

export const Ring: React.FC<{p: number; color: string; size?: number; label: React.ReactNode}> = ({p, color, size = 460, label}) => {
  const r = size / 2 - 24, c = 2 * Math.PI * r;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <svg width={size} height={size} style={{transform: 'rotate(-90deg)'}}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={size / 11.5} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={size / 11.5} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{filter: `drop-shadow(0 0 16px ${color})`}} />
      </svg>
      <Center>{label}</Center>
    </div>
  );
};

/** half-circle gauge: red part = fail share */
const Gauge: React.FC<{fail: number; f: number; title: string; size?: number}> = ({fail, f, title, size = 620}) => {
  const p = ease(f, 40) * fail / 100;
  const r = size / 2 - 40, cx = size / 2, cy = size / 2;
  const arc = (a0: number, a1: number) => {
    const P = (a: number) => [cx + r * Math.cos(Math.PI - a * Math.PI), cy - r * Math.sin(Math.PI - a * Math.PI)];
    const [x0, y0] = P(a0), [x1, y1] = P(a1);
    return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
  };
  return (
    <div style={{width: size, textAlign: 'center'}}>
      <svg width={size} height={size / 2 + 30} style={{overflow: 'visible'}}>
        <path d={arc(0, 1)} stroke={`${C.green}55`} strokeWidth={56} fill="none" />
        {p > 0.001 && <path d={arc(0, p)} stroke={C.red} strokeWidth={56} fill="none" style={{filter: `drop-shadow(0 0 18px ${C.red})`}} />}
      </svg>
      <div style={{marginTop: -150, fontSize: 130, fontWeight: 800, color: C.red, letterSpacing: -4}}>{Math.round(p * 100)}%</div>
      <div style={{fontSize: 34, fontWeight: 800, color: C.red, letterSpacing: 4}}>FAIL</div>
      <div style={{fontSize: 46, fontWeight: 800, marginTop: 20}}>{title}</div>
    </div>
  );
};

export const S2: React.FC<{bt: Beat}> = ({bt}) => {
  const tilt = ease(since(bt, 6) - 30, 30) * 12;
  return (
    <AbsoluteFill>
      <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 24}}>
        <Kicker color={C.red}>02 · the other side</Kicker>
        <Words text="Fast ≠ good." f={since(bt, 0)} size={170} hl={['≠']} hlColor={C.red} />
      </Center>
      {/* 1–6: 90 websites */}
      <Center style={{opacity: vis(bt, 1, 7), flexDirection: 'column', gap: 40}}>
        <div style={{transform: `translateY(${bt.b === 3 ? -70 : bt.b >= 4 ? -150 : 0}px) scale(${bt.b >= 4 ? 0.7 : 0.9})`, opacity: bt.b === 4 ? 0.35 : 1}}>
          <TileGrid f={since(bt, 1)} red={since(bt, 3)} orange={since(bt, 6)} />
        </div>
        <div style={{position: 'absolute', top: 150, fontSize: 48, fontWeight: 700, color: C.dim, opacity: bt.b === 1 ? ease(since(bt, 1), 12) : 0}}>90 websites, built with AI coding agents</div>
        {/* 2: guess */}
        <Center style={{opacity: bt.b === 2 ? ease(since(bt, 2), 8) : 0, background: 'rgba(6,7,11,0.86)', flexDirection: 'column', gap: 40}}>
          <div style={{fontSize: 96, fontWeight: 800}}>Fully accessible = <span style={{color: C.amber}}>?</span></div>
          <div style={{display: 'flex', gap: 30}}>
            {['50?', '20?'].map((x, i) => <Pill key={x} on={since(bt, 2) > 40 + i * 25} color={C.amber} style={{fontSize: 60, padding: '18px 50px'}}>{x}</Pill>)}
          </div>
          <div style={{fontSize: 140, fontWeight: 800, color: C.red, fontVariantNumeric: 'tabular-nums'}}>
            {(() => { const g = bt.starts[3] - bt.frame; return g <= 75 && g > 0 ? Math.ceil(g / 25) : ''; })()}
          </div>
        </Center>
        {/* 3: zero */}
        <div style={{position: 'absolute', bottom: 190, opacity: bt.b === 3 ? ease(since(bt, 3) - 20, 14) : 0, display: 'flex', alignItems: 'baseline', gap: 26}}>
          <span style={{fontSize: 170, fontWeight: 800, color: C.red, letterSpacing: -5}}>0 of 90</span>
          <span style={{fontSize: 56, fontWeight: 700}}>fully accessible</span>
        </div>
        {/* 4: problems */}
        <div style={{position: 'absolute', bottom: 170, display: 'flex', gap: 30, opacity: bt.b === 4 ? 1 : 0}}>
          {[['Aa', 'Text that is hard to read'], ['[ ]', 'Buttons with no label'], ['⌨️', "Can't use with a keyboard"]].map(([ic, l], i) => {
            const t = sp(since(bt, 4) - i * 14);
            return (
              <Card key={l} glow={C.red} style={{width: 470, padding: '34px 30px', textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 40}px)`}}>
                <div style={{fontSize: 70, fontWeight: 800, fontFamily: F.mono, color: i === 0 ? '#3a4058' : C.red, height: 90}}>{ic}</div>
                <div style={{fontSize: 36, fontWeight: 700, marginTop: 10}}>{l}</div>
              </Card>
            );
          })}
        </div>
        {/* 5: the fix */}
        <div style={{position: 'absolute', bottom: 190, opacity: bt.b === 5 ? 1 : 0, display: 'flex', alignItems: 'center', gap: 36}}>
          <Card glow={C.blue} style={{padding: '30px 44px', fontSize: 44, fontWeight: 800, opacity: sp(since(bt, 5)), transform: `translateX(${(1 - ease(since(bt, 5) - 10, 30)) * -200}px)`}}>+ accessibility instructions</Card>
          <div style={{fontSize: 70, color: C.faint, opacity: ease(since(bt, 5) - 30, 12)}}>→</div>
          <Card style={{padding: '30px 44px', fontSize: 50, fontWeight: 800, fontFamily: F.mono, color: C.amber, opacity: ease(since(bt, 5) - 30, 12)}}>AI</Card>
        </div>
        {/* 6: seesaw */}
        <div style={{position: 'absolute', bottom: 150, opacity: bt.b === 6 ? ease(since(bt, 6) - 20, 14) : 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{position: 'relative', width: 1200, height: 160}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 80, height: 14, borderRadius: 7, background: C.dim, transform: `rotate(${tilt}deg)`}}>
              <div style={{position: 'absolute', left: 40, top: -130, width: 420, padding: '14px 0', borderRadius: 18, textAlign: 'center', background: `${C.green}26`, border: `3px solid ${C.green}`, fontSize: 40, fontWeight: 800, color: C.green, transform: `rotate(${-tilt}deg)`}}>Accessible ↑</div>
              <div style={{position: 'absolute', right: 40, top: -130, width: 480, padding: '14px 0', borderRadius: 18, textAlign: 'center', background: `${C.red}26`, border: `3px solid ${C.red}`, fontSize: 40, fontWeight: 800, color: C.red, transform: `rotate(${-tilt}deg)`}}>Works correctly ↓</div>
            </div>
            <div style={{position: 'absolute', left: 560, top: 94, width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderBottom: `60px solid ${C.faint}`}} />
          </div>
          <div style={{fontSize: 40, fontWeight: 700, color: C.dim, marginTop: 10}}>still no site was perfect</div>
        </div>
      </Center>
      {/* 7–9: React */}
      <Center style={{opacity: vis(bt, 7, 8)}}>
        <Card glow={C.amber} style={{width: 1000, padding: '60px 70px', textAlign: 'center'}}>
          <div style={{fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: 4}}>THE NUMBER I PROMISED</div>
          <div style={{fontSize: 72, fontWeight: 800, marginTop: 24}}>React websites:</div>
          <div style={{fontSize: 220, fontWeight: 800, color: C.amber, filter: `blur(${18 * (1 - ease(since(bt, 7) - 30, 20))}px)`, lineHeight: 1}}>54%</div>
          <div style={{fontSize: 90, marginTop: -150, position: 'relative', opacity: 1 - ease(since(bt, 7) - 20, 10), transform: `translateY(${-ease(since(bt, 7) - 20, 14) * 80}px)`}}>🔒</div>
        </Card>
      </Center>
      <Center style={{opacity: vis(bt, 8, 10), flexDirection: 'column', gap: 20}}>
        <div style={{fontSize: 44, fontWeight: 700, color: C.dim}}>Google's test for speed and smoothness · on phones</div>
        <div style={{display: 'flex', gap: 120, alignItems: 'flex-end'}}>
          <Gauge fail={54} f={since(bt, 8)} title="React websites" />
          <div style={{opacity: bt.b >= 9 ? ease(since(bt, 9), 12) : 0.0}}><Gauge fail={59} f={since(bt, 9)} title="Next.js websites" /></div>
        </div>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.faint}}>Core Web Vitals · Nov 2026</div>
      </Center>
      <Center style={{opacity: vis(bt, 10, 11), flexDirection: 'column', gap: 40}}>
        <div style={{fontSize: 56, fontWeight: 800}}>All mobile websites that <span style={{color: C.red}}>fail</span></div>
        {(() => {
          const p = ease(since(bt, 10) - 10, 40);
          return (
            <div style={{position: 'relative', width: 1300, height: 360}}>
              <svg width={1300} height={360} style={{overflow: 'visible'}}>
                <line x1={0} y1={340} x2={1300} y2={340} stroke={C.line} strokeWidth={3} />
                <line x1={100} y1={180} x2={100 + 1100 * p} y2={180 + 8 * p} stroke={C.red} strokeWidth={10} strokeLinecap="round" style={{filter: `drop-shadow(0 0 14px ${C.red})`}} />
                <circle cx={100} cy={180} r={16} fill={C.red} />
                {p > 0.98 && <circle cx={1200} cy={188} r={16} fill={C.red} />}
              </svg>
              <div style={{position: 'absolute', left: 40, top: 80, fontSize: 64, fontWeight: 800, color: C.red}}>47%</div>
              <div style={{position: 'absolute', left: 40, top: 360, fontFamily: F.mono, fontSize: 26, color: C.faint}}>Jan 2026</div>
              <div style={{position: 'absolute', right: 40, top: 90, fontSize: 64, fontWeight: 800, color: C.red, opacity: p > 0.98 ? 1 : 0}}>46%</div>
              <div style={{position: 'absolute', right: 40, top: 360, fontFamily: F.mono, fontSize: 26, color: C.faint}}>Nov 2026</div>
            </div>
          );
        })()}
        <div style={{fontSize: 50, fontWeight: 700, color: C.dim, opacity: ease(since(bt, 10) - 50, 14)}}>Barely moved. <span style={{color: C.text}}>Even with AI tools everywhere.</span></div>
      </Center>
      <Center style={{opacity: vis(bt, 11, 12)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 36}}>
          {[{l: 'AI draft', s: 'fast', c: C.amber}, {l: 'Someone', s: 'fast · correct · accessible', c: C.green}, {l: 'Live', s: 'for everyone', c: C.blue}].map((x, i) => {
            const t = sp(since(bt, 11) - i * 14);
            return (
              <React.Fragment key={i}>
                {i > 0 && <div style={{fontSize: 70, color: C.faint, opacity: t}}>→</div>}
                <Card glow={i === 1 ? C.green : undefined} style={{width: i === 1 ? 560 : 360, textAlign: 'center', opacity: t, transform: `scale(${(i === 1 ? 1.06 : 1) * (0.85 + t * 0.15)})`}}>
                  <div style={{fontSize: 72, fontWeight: 800, color: x.c}}>{x.l}</div>
                  <div style={{fontSize: 32, fontWeight: 600, color: C.dim, marginTop: 10}}>{x.s}</div>
                </Card>
              </React.Fragment>
            );
          })}
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 12), flexDirection: 'column', gap: 40}}>
        <Kicker color={C.dim}>still to come</Kicker>
        <div style={{display: 'flex', gap: 40}}>
          {[{n: '03', l: 'The jobs data', lock: false}, {n: 'END', l: 'My plan if I started today', lock: true}].map((x, i) => {
            const t = sp(since(bt, 12) - i * 16);
            return (
              <Card key={x.l} glow={i ? C.lime : C.blue} style={{width: 620, opacity: t, transform: `translateY(${(1 - t) * 40}px)`}}>
                <div style={{fontFamily: F.mono, fontSize: 28, color: i ? C.lime : C.blue}}>{x.n}</div>
                <div style={{fontSize: 56, fontWeight: 800, marginTop: 14}}>{x.l} {x.lock ? '🔒' : ''}</div>
              </Card>
            );
          })}
        </div>
      </Center>
    </AbsoluteFill>
  );
};
