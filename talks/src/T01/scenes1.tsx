import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Beat, C, F, Card, Center, CountUp, Kicker, Pill, Quote, Words, ease, since, sp, vis} from '../kit';

// ================= S0 — the short answer =================
const CLAIMS = ['“Frontend is dead.”', '“AI writes all the code now.”', '“Stop learning React.”', '“Junior devs are finished.”'];
export const S0: React.FC<{bt: Beat}> = ({bt}) => {
  const fall = since(bt, 1);
  return (
    <AbsoluteFill>
      {/* claim cards */}
      <Center style={{opacity: bt.b <= 1 ? 1 : 0}}>
        <Kicker color={C.faint} style={{position: 'absolute', top: 170, opacity: ease(bt.frame, 12) * (1 - ease(fall, 14))}}>what people say online</Kicker>
        {CLAIMS.map((c, i) => {
          const t = sp(bt.frame - 6 - i * 9);
          const drop = fall > 0 ? ease(fall - i * 3, 22) : 0;
          const rot = [-6, 4, -3, 7][i];
          return (
            <Card key={i} glow={C.red} style={{position: 'absolute', padding: '34px 52px', fontSize: 58, fontWeight: 800, letterSpacing: -1,
              transform: `translate(${[-330, 300, -240, 360][i]}px, ${[-150, -40, 90, 200][i] + drop * 900}px) rotate(${rot + drop * 30}deg) scale(${0.8 + t * 0.2})`, opacity: t * (1 - drop)}}>
              {c}
            </Card>
          );
        })}
      </Center>
      {/* beat 1: real numbers, not opinions */}
      <Center style={{opacity: vis(bt, 1, 2), flexDirection: 'column', gap: 30}}>
        <Words text="Real numbers." f={since(bt, 1) + 4} size={150} hl={['numbers.']} hlColor={C.lime} />
        <div style={{fontSize: 70, fontWeight: 700, color: C.faint, textDecoration: 'line-through', opacity: ease(since(bt, 1) - 20, 12)}}>Not opinions.</div>
      </Center>
      {/* answer */}
      <Center style={{opacity: vis(bt, 2, 4), flexDirection: 'column', gap: 30}}>
        <Kicker color={C.dim} style={{opacity: ease(since(bt, 1), 12)}}>the real numbers say</Kicker>
        <Words text="NOT REPLACED." f={since(bt, 2)} size={190} color={C.green} stagger={4} />
        <div style={{opacity: ease(since(bt, 3), 14), transform: `translateY(${(1 - ease(since(bt, 3), 14)) * 30}px)`, display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{fontSize: 70, fontWeight: 700, color: C.dim}}>…but the</div>
          <div style={{fontSize: 70, fontWeight: 800, color: C.text, padding: '4px 22px', background: `${C.red}26`, border: `2px solid ${C.red}`, borderRadius: 16}}>first job</div>
          <div style={{fontSize: 70, fontWeight: 700, color: C.dim}}>is harder.</div>
        </div>
      </Center>
      {/* what we'll cover */}
      <Center style={{opacity: vis(bt, 4), flexDirection: 'column', gap: 44}}>
        <Kicker>in this video</Kicker>
        <div style={{display: 'flex', gap: 28}}>
          {['What AI can really do', 'What the job data says', 'What to learn next'].map((x, i) => {
            const t = sp(since(bt, 4) - 8 - i * 14);
            return (
              <Card key={i} style={{width: 470, padding: '40px 44px', opacity: t, transform: `translateY(${(1 - t) * 50}px)`}}>
                <div style={{fontFamily: F.mono, fontSize: 30, color: C.lime}}>0{i + 1}</div>
                <div style={{fontSize: 46, fontWeight: 800, marginTop: 16, lineHeight: 1.1, letterSpacing: -1}}>{x}</div>
              </Card>
            );
          })}
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ================= S1 — what AI does well =================
const BuildMock: React.FC<{f: number}> = ({f}) => {
  // a page assembling itself block by block, with a prompt box typing first
  const prompt = 'Build a landing page for a coffee shop';
  const typed = Math.floor(interpolate(f, [0, 40], [0, prompt.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const blocks = [
    {x: 0, y: 0, w: 100, h: 9, c: C.panel2},
    {x: 6, y: 16, w: 46, h: 10, c: '#2a3350'},
    {x: 6, y: 30, w: 38, h: 5, c: '#232a3f'},
    {x: 6, y: 39, w: 16, h: 7, c: C.lime},
    {x: 58, y: 15, w: 36, h: 34, c: '#3a2a22'},
    {x: 6, y: 58, w: 27, h: 30, c: '#1b2133'},
    {x: 37, y: 58, w: 27, h: 30, c: '#1b2133'},
    {x: 68, y: 58, w: 27, h: 30, c: '#1b2133'},
  ];
  return (
    <div style={{display: 'flex', gap: 40, alignItems: 'center'}}>
      <Card style={{width: 520, padding: 34}}>
        <div style={{fontFamily: F.mono, fontSize: 20, color: C.faint, letterSpacing: 2}}>YOUR PROMPT</div>
        <div style={{fontSize: 36, fontWeight: 600, marginTop: 14, minHeight: 100, lineHeight: 1.3}}>{prompt.slice(0, typed)}<span style={{opacity: f % 30 < 15 ? 1 : 0, color: C.lime}}>▍</span></div>
        <div style={{marginTop: 20, display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.mono, fontSize: 22, color: f > 44 ? C.green : C.faint}}>
          <div style={{width: 12, height: 12, borderRadius: 6, background: f > 44 ? C.green : C.faint}} />{f > 44 ? (f > 110 ? 'done · 2 min' : 'AI is building…') : 'waiting'}
        </div>
      </Card>
      <div style={{width: 860, height: 560, borderRadius: 22, background: '#0b0e15', border: `1px solid ${C.line}`, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.6)'}}>
        <div style={{height: 44, background: '#121622', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px'}}>
          {[C.red, C.amber, C.green].map((c) => <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c, opacity: 0.8}} />)}
          <div style={{marginLeft: 16, flex: 1, height: 24, borderRadius: 8, background: '#1a2030'}} />
        </div>
        <div style={{position: 'relative', height: 516}}>
          {blocks.map((b, i) => {
            const t = sp(f - 48 - i * 7);
            return <div key={i} style={{position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, background: b.c, borderRadius: 10, opacity: t, transform: `scale(${0.85 + t * 0.15})`}} />;
          })}
        </div>
      </div>
    </div>
  );
};

export const S1: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 24}}>
      <Kicker>01 · what AI can really do</Kicker>
      <Words text="What AI does well" f={since(bt, 0)} size={130} hl={['well']} hlColor={C.green} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 3)}}>
      <div style={{transform: `scale(${bt.b >= 2 ? 0.8 : 1}) translateY(${bt.b >= 2 ? -90 : 0}px)`}}><BuildMock f={since(bt, 1)} /></div>
      <div style={{position: 'absolute', top: 120, right: 120, fontFamily: F.mono, fontSize: 18, color: C.faint, letterSpacing: 2}}>ILLUSTRATION</div>
      <div style={{position: 'absolute', bottom: 150, display: 'flex', gap: 24, opacity: bt.b >= 2 ? 1 : 0}}>
        {['Forms', 'Lists', 'Setup code'].map((x, i) => {
          const t = sp(since(bt, 2) - i * 10);
          return <Pill key={x} on color={C.green} style={{opacity: t, transform: `scale(${0.7 + t * 0.3})`, fontSize: 38}}>✓ {x}</Pill>;
        })}
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 3, 6), flexDirection: 'column', gap: 10}}>
      <Kicker color={C.dim}>Google · new code written by AI</Kicker>
      <div style={{transform: `translateX(${bt.b === 4 ? Math.sin(since(bt, 4) * 1.3) * 6 * Math.max(0, 1 - since(bt, 4) / 25) : 0}px) scale(${1 - ease(since(bt, 5), 20) * 0.25})`}}>
        <CountUp to={75} f={since(bt, 3)} suffix="%" size={360} color={C.amber} />
      </div>
      <div style={{fontSize: 56, fontWeight: 700, color: C.dim, opacity: ease(since(bt, 5), 14), marginTop: 10}}>
        AI-generated <span style={{color: C.text, background: `${C.green}2a`, border: `2px solid ${C.green}`, borderRadius: 14, padding: '2px 18px'}}>and approved by engineers</span>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 6, 7)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 50}}>
        {[{t: '</>', l: 'AI writes code', c: C.amber}, {t: '👀', l: 'An engineer checks it', c: C.green}, {t: '🚀', l: 'It goes live', c: C.blue}].map((x, i) => {
          const t = sp(since(bt, 6) - i * 12);
          return (
            <React.Fragment key={i}>
              {i > 0 && <div style={{fontSize: 70, color: C.faint, opacity: t}}>→</div>}
              <Card glow={i === 1 ? C.green : undefined} style={{width: 380, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 40}px) scale(${i === 1 ? 1.08 : 1})`}}>
                <div style={{fontSize: 96, fontFamily: F.mono, fontWeight: 700, color: x.c, height: 120}}>{x.t}</div>
                <div style={{fontSize: 38, fontWeight: 700, marginTop: 12}}>{x.l}</div>
              </Card>
            </React.Fragment>
          );
        })}
      </div>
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
      <div style={{width: 150, height: 150, borderRadius: 75, background: `conic-gradient(from 200deg, ${C.lime}, ${C.blue}, #8a5cff, ${C.lime})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 800, color: C.bg}}>DL</div>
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
const TileGrid: React.FC<{f: number; red: number}> = ({f, red}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(15, 86px)', gap: 14}}>
    {Array.from({length: 90}).map((_, i) => {
      const t = sp(f - (i % 15) * 1.2 - Math.floor(i / 15) * 3);
      const r = ease(red - ((i * 37) % 90) * 0.25, 8);
      const col = r > 0.5 ? C.red : C.blue;
      return (
        <div key={i} style={{width: 86, height: 62, borderRadius: 9, border: `2px solid ${col}${r > 0.5 ? 'cc' : '66'}`, background: r > 0.5 ? `${C.red}22` : '#111827', opacity: t, transform: `scale(${0.6 + t * 0.4})`, padding: 6, boxSizing: 'border-box'}}>
          <div style={{height: 7, borderRadius: 3, background: `${col}88`, width: '55%'}} />
          <div style={{height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.12)', width: '85%', marginTop: 7}} />
          <div style={{height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.12)', width: '65%', marginTop: 5}} />
        </div>
      );
    })}
  </div>
);

const Bar: React.FC<{p: number; color: string; label: string; value: string; width?: number}> = ({p, color, label, value, width = 1300}) => (
  <div style={{width}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18}}>
      <div style={{fontSize: 40, fontWeight: 700, color: C.dim}}>{label}</div>
      <div style={{fontSize: 110, fontWeight: 800, color, letterSpacing: -3}}>{value}</div>
    </div>
    <div style={{height: 46, borderRadius: 23, background: 'rgba(255,255,255,0.06)', overflow: 'hidden'}}>
      <div style={{height: '100%', width: `${p * 100}%`, borderRadius: 23, background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 40px ${color}66`}} />
    </div>
  </div>
);

export const Ring: React.FC<{p: number; color: string; size?: number; label: React.ReactNode}> = ({p, color, size = 460, label}) => {
  const r = size / 2 - 24, c = 2 * Math.PI * r;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <svg width={size} height={size} style={{transform: 'rotate(-90deg)'}}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={40} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={40} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{filter: `drop-shadow(0 0 16px ${color})`}} />
      </svg>
      <Center>{label}</Center>
    </div>
  );
};

export const S2: React.FC<{bt: Beat}> = ({bt}) => {
  const felt = ease(since(bt, 10), 26), meas = ease(since(bt, 11), 26);
  return (
    <AbsoluteFill>
      <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 24}}>
        <Kicker color={C.red}>the other side</Kicker>
        <Words text="Where AI still fails" f={since(bt, 0)} size={130} hl={['fails']} hlColor={C.red} />
      </Center>
      <Center style={{opacity: vis(bt, 1, 4), flexDirection: 'column', gap: 40}}>
        <div style={{fontSize: 48, fontWeight: 700, color: C.dim, opacity: bt.b === 1 ? ease(since(bt, 1), 12) : 0, height: 0, transform: 'translateY(-60px)'}}>90 websites, built by AI coding agents</div>
        <div style={{transform: `translateY(${bt.b === 2 ? -70 : 0}px) scale(${bt.b === 2 ? 0.86 : 0.92})`, opacity: bt.b >= 3 ? 1 - ease(since(bt, 3), 12) * 0.85 : 1}}>
          <TileGrid f={since(bt, 1)} red={since(bt, 2)} />
        </div>
        <div style={{position: 'absolute', bottom: 170, opacity: bt.b === 2 ? ease(since(bt, 2) - 20, 14) : 0, display: 'flex', alignItems: 'baseline', gap: 26}}>
          <span style={{fontSize: 150, fontWeight: 800, color: C.red, letterSpacing: -5}}>0 of 90</span>
          <span style={{fontSize: 52, fontWeight: 700}}>fully accessible</span>
        </div>
        <div style={{position: 'absolute', display: 'flex', gap: 30, opacity: bt.b === 3 ? 1 : 0}}>
          {[['🔊', 'Screen reader users'], ['⌨️', 'Keyboard only'], ['👓', 'Low vision']].map(([ic, l], i) => {
            const t = sp(since(bt, 3) - i * 10);
            return <Card key={l} style={{width: 420, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 40}px)`}}><div style={{fontSize: 90}}>{ic}</div><div style={{fontSize: 36, fontWeight: 700, marginTop: 10}}>{l}</div></Card>;
          })}
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 4, 6), flexDirection: 'column', gap: 50}}>
        <Words text="Top 1,000,000 home pages" f={since(bt, 4)} size={90} />
        <div style={{opacity: ease(since(bt, 5), 10)}}>
          <Bar p={0.959 * ease(since(bt, 5) - 6, 40)} color={C.red} label="fail basic accessibility checks" value="95.9%" />
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 6, 8), flexDirection: 'column', gap: 30}}>
        <Words text="Speed" f={since(bt, 6)} size={120} />
        <div style={{display: 'flex', alignItems: 'center', gap: 80, opacity: ease(since(bt, 7), 12)}}>
          <Ring p={0.48 * ease(since(bt, 7) - 4, 40)} color={C.amber} label={<CountUp to={48} f={since(bt, 7) - 4} dur={40} suffix="%" size={150} />} />
          <div style={{maxWidth: 700}}>
            <div style={{fontSize: 58, fontWeight: 800, lineHeight: 1.15}}>of mobile websites pass Google's speed checks</div>
            <div style={{fontFamily: F.mono, fontSize: 30, color: C.amber, marginTop: 20}}>Core Web Vitals</div>
          </div>
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 8, 9)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 80}}>
          <Ring p={0.48 * ease(since(bt, 8) - 4, 40)} color={C.blue} label={<CountUp to={48} f={since(bt, 8) - 4} dur={40} suffix="%" size={150} />} />
          <div style={{maxWidth: 760}}>
            <div style={{fontSize: 64, fontWeight: 800, lineHeight: 1.1}}>of developers trust AI</div>
            <div style={{fontSize: 44, fontWeight: 600, color: C.dim, marginTop: 20, opacity: ease(since(bt, 8) - 50, 14)}}>…and only when its answer is <span style={{color: C.text}}>easy to check</span></div>
          </div>
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 9, 14), flexDirection: 'column', gap: 60}}>
        <Words text="Felt vs measured" f={since(bt, 9)} size={100} />
        <div style={{width: 1400, display: 'flex', flexDirection: 'column', gap: 56, opacity: ease(since(bt, 10), 10)}}>
          {[{l: 'How fast they felt', v: felt, sign: 1, txt: '+20%', c: C.green, show: 1}, {l: 'What was measured', v: meas, sign: -1, txt: '−19%', c: C.red, show: bt.b >= 11 ? 1 : 0.25}].map((r) => (
            <div key={r.l} style={{opacity: r.show}}>
              <div style={{fontSize: 40, fontWeight: 700, color: C.dim, marginBottom: 16}}>{r.l}</div>
              <div style={{position: 'relative', height: 110, borderRadius: 20, background: 'rgba(255,255,255,0.04)'}}>
                <div style={{position: 'absolute', left: 700, top: -14, bottom: -14, width: 4, background: C.faint}} />
                <div style={{position: 'absolute', top: 0, bottom: 0, left: r.sign > 0 ? 702 : 702 - 480 * r.v, width: 480 * r.v, borderRadius: 18,
                  background: `linear-gradient(${r.sign > 0 ? 90 : 270}deg, ${r.c}66, ${r.c})`, boxShadow: `0 0 40px ${r.c}55`}} />
                <div style={{position: 'absolute', top: 6, fontSize: 86, fontWeight: 800, color: r.c, opacity: r.v, lineHeight: 1.1,
                  ...(r.sign > 0 ? {left: 730 + 480 * r.v} : {right: 730 + 480 * r.v})}}>{r.txt}</div>
              </div>
            </div>
          ))}
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 24, color: C.faint, padding: '0 180px'}}><span>← slower</span><span>faster →</span></div>
        </div>
        <div style={{position: 'absolute', bottom: 150, opacity: bt.b >= 12 ? ease(since(bt, 12), 12) : 0}}>
          <Pill on color={C.blue} style={{fontSize: 30}}>Update, Feb 2026: newer tools probably help more</Pill>
        </div>
        <Center style={{opacity: bt.b === 13 ? ease(since(bt, 13), 12) : 0, background: 'rgba(6,7,11,0.97)'}}>
          <div style={{fontSize: 130, fontWeight: 800, letterSpacing: -4}}>Feeling fast <span style={{color: C.red}}>≠</span> being fast</div>
        </Center>
      </Center>
      <Center style={{opacity: vis(bt, 14)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 36}}>
          {[{l: 'AI draft', s: 'fast', c: C.amber}, {l: 'You', s: 'correct · fast · accessible', c: C.green}, {l: 'Live', s: 'for everyone', c: C.blue}].map((x, i) => {
            const t = sp(since(bt, 14) - i * 14);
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
    </AbsoluteFill>
  );
};
