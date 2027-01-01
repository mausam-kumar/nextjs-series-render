import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Beat, C, F, Card, Center, CountUp, Kicker, Pill, Quote, Words, ease, since, sp, vis} from '../kit';
import {Ring, SubscribeCard} from './scenes1';
import INDEED from '../data/indeed.json';

// ================= S3 — the job data =================
const W = 1500, H = 560;
const pts = (INDEED as [string, number][]);
const t0 = new Date(pts[0][0]).getTime(), t1 = new Date(pts[pts.length - 1][0]).getTime();
const X = (d: string) => ((new Date(d).getTime() - t0) / (t1 - t0)) * W;
const Y = (v: number) => H - (v / 250) * H;
const PATH = pts.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
const i26 = pts.findIndex(([d]) => d >= '2026-01-01');
const PATH26 = pts.slice(i26).map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
const Dot: React.FC<{d: string; v: number; label: string; color: string; show: number; dy?: number; anchor?: 'l' | 'r'}> = ({d, v, label, color, show, dy = -70, anchor = 'l'}) => (
  <div style={{position: 'absolute', left: X(d), top: Y(v), opacity: show}}>
    <div style={{position: 'absolute', left: -11, top: -11, width: 22, height: 22, borderRadius: 11, background: color, boxShadow: `0 0 24px ${color}`}} />
    <div style={{position: 'absolute', top: dy, [anchor === 'l' ? 'left' : 'right']: 18, whiteSpace: 'nowrap', fontSize: 34, fontWeight: 800, color}}>{label}</div>
  </div>
);
const JobChart: React.FC<{bt: Beat}> = ({bt}) => {
  const draw = ease(since(bt, 1), 70);
  const len = 6000;
  const glow26 = ease(since(bt, 2), 20);
  return (
    <div style={{position: 'relative', width: W, height: H + 80}}>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        {[0, 50, 100, 150, 200, 250].map((v) => <line key={v} x1={0} x2={W} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,0.07)" />)}
        <line x1={0} x2={W} y1={Y(100)} y2={Y(100)} stroke={C.faint} strokeDasharray="10 10" strokeWidth={2} />
        <path d={PATH} fill="none" stroke={C.blue} strokeWidth={6} strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} />
        <path d={PATH26} fill="none" stroke={C.green} strokeWidth={10} strokeLinejoin="round" opacity={glow26} style={{filter: `drop-shadow(0 0 18px ${C.green})`}} />
      </svg>
      <div style={{position: 'absolute', right: 0, top: Y(100) - 44, fontFamily: F.mono, fontSize: 22, color: C.faint}}>Feb 2020 = 100</div>
      <Dot d="2022-02-28" v={233.9} label="Peak · Feb 2022" color={C.dim} show={ease(since(bt, 1) - 24, 12)} dy={-60} />
      <Dot d="2025-05-17" v={61.1} label="Low · May 2025" color={C.red} show={ease(since(bt, 1) - 52, 12)} dy={24} anchor="r" />
      <Dot d="2026-12-11" v={82.4} label="82 · Dec 2026" color={C.green} show={ease(since(bt, 1) - 68, 12)} dy={-74} anchor="r" />
      {['2020', '2021', '2022', '2023', '2024', '2025', '2026'].map((y) => (
        <div key={y} style={{position: 'absolute', top: H + 24, left: X(`${y}-07-01`) - 30, fontFamily: F.mono, fontSize: 24, color: C.faint}}>{y}</div>
      ))}
    </div>
  );
};

const People: React.FC<{f: number; pct: number}> = ({f, pct}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(20, 58px)', gap: 14}}>
    {Array.from({length: 100}).map((_, i) => {
      const t = sp(f - (i % 20) * 0.8 - Math.floor(i / 20) * 2);
      const fill = Math.max(0, Math.min(1, pct - i));
      const on = ease(f - 40, 14) * fill;
      return (
        <svg key={i} width={58} height={70} viewBox="0 0 58 70" style={{opacity: t, transform: `scale(${0.6 + 0.4 * t})`}}>
          <defs><linearGradient id={`g${i}`} x1="0" x2="1"><stop offset={fill} stopColor={C.lime} /><stop offset={fill} stopColor="#2a3146" /></linearGradient></defs>
          <circle cx={29} cy={16} r={13} fill={on > 0.01 ? `url(#g${i})` : '#2a3146'} />
          <path d="M6 68 C6 40 52 40 52 68 Z" fill={on > 0.01 ? `url(#g${i})` : '#2a3146'} />
        </svg>
      );
    })}
  </div>
);

export const S3: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 24}}>
      <Kicker>02 · the job data</Kicker>
      <Words text="Now, the jobs." f={since(bt, 0)} size={150} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 3), flexDirection: 'column', gap: 30}}>
      <div style={{alignSelf: 'flex-start', marginLeft: 210, fontSize: 44, fontWeight: 800}}>US software job posts <span style={{color: C.dim, fontWeight: 600}}>· Indeed index</span></div>
      <JobChart bt={bt} />
    </Center>
    <Center style={{opacity: vis(bt, 3, 4)}}>
      <Words text="Who gets the jobs?" f={since(bt, 3)} size={150} hl={['who']} hlColor={C.lime} />
    </Center>
    <Center style={{opacity: vis(bt, 4, 5), flexDirection: 'column', gap: 46}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
        <CountUp to={4.5} dec={1} f={since(bt, 4) - 30} suffix="%" size={170} color={C.lime} />
        <div style={{fontSize: 52, fontWeight: 700}}>of US software job posts were <span style={{color: C.lime}}>entry-level</span></div>
      </div>
      <People f={since(bt, 4)} pct={4.5} />
    </Center>
    <Center style={{opacity: vis(bt, 5, 6), flexDirection: 'column', gap: 50}}>
      <div style={{fontSize: 60, fontWeight: 800}}>Where the new job posts went</div>
      <div style={{width: 1400, height: 130, display: 'flex', borderRadius: 24, overflow: 'hidden'}}>
        <div style={{width: `${71 * ease(since(bt, 5), 40)}%`, background: `linear-gradient(90deg, ${C.blue}, #8a5cff)`, display: 'flex', alignItems: 'center', paddingLeft: 40, fontSize: 60, fontWeight: 800}}>71% senior</div>
        <div style={{flex: 1, background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 40, fontSize: 40, fontWeight: 700, color: C.dim}}>everyone else</div>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 6, 9), flexDirection: 'column', gap: 60}}>
      <Words text="A Stanford study" f={since(bt, 6)} size={90} />
      <div style={{display: 'flex', gap: 60, alignItems: 'flex-end', height: 420, opacity: ease(since(bt, 7), 12)}}>
        {[{l: 'Developers aged 22–25', v: -20, c: C.red, txt: '−20%', hl: 7}, {l: 'Older developers', v: 0, c: C.blue, txt: 'steady', hl: 8}].map((x, i) => {
          const t = ease(since(bt, 7) - 10 - i * 14, 30);
          const on = bt.b >= x.hl;
          return (
            <Card key={i} glow={on ? x.c : undefined} style={{width: 620, height: 380, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: 0.4 + 0.6 * (bt.b === 8 ? (i === 1 ? 1 : 0.6) : 1) }}>
              <div style={{fontSize: 40, fontWeight: 700, color: C.dim}}>{x.l}</div>
              <div style={{fontSize: 150, fontWeight: 800, color: x.c, letterSpacing: -5, opacity: t}}>{x.txt}</div>
              <div style={{fontFamily: F.mono, fontSize: 24, color: C.faint}}>jobs since late 2022</div>
            </Card>
          );
        })}
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 9, 10)}}>
      <Quote text="no evidence of widespread, economy-wide job displacement" who="Stanford Digital Economy Lab" when="Aug 2026" f={since(bt, 9)} color={C.blue} />
    </Center>
    <Center style={{opacity: vis(bt, 10), flexDirection: 'column', gap: 60}}>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 0}}>
        {[300, 100, 100, 100, 100].map((h, i) => {
          const t = sp(since(bt, 10) - i * 6);
          const top = [0, 300, 400, 500, 600][i];
          return <div key={i} style={{width: 220, height: (h + top) * t, background: i === 0 ? `linear-gradient(180deg, ${C.red}, ${C.red}66)` : 'linear-gradient(180deg, #2b3450, #1a2034)', borderTop: `4px solid ${i === 0 ? C.red : '#3a4566'}`, marginRight: 6}} />;
        })}
      </div>
      <div style={{fontSize: 64, fontWeight: 800}}>The <span style={{color: C.red}}>first step</span> got harder.</div>
    </Center>
  </AbsoluteFill>
);

// ================= S4 — India =================
export const S4: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 20}}>
      <Kicker color={C.amber}>closer to home</Kicker>
      <Words text="What about India?" f={since(bt, 0)} size={150} hl={['India?']} hlColor={C.amber} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 2)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 90}}>
        <Ring p={0.04 * ease(since(bt, 1) - 30, 40) + 0.0001} color={C.amber} label={<CountUp to={4} f={since(bt, 1) - 30} prefix="~" suffix="%" size={150} />} />
        <div style={{maxWidth: 760}}>
          <div style={{fontSize: 62, fontWeight: 800, lineHeight: 1.12}}>of India's tech hiring demand was for people with <span style={{color: C.amber}}>under 2 years</span> of experience</div>
          <div style={{fontFamily: F.mono, fontSize: 28, color: C.faint, marginTop: 24}}>2026</div>
        </div>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 2, 3)}}>
      <Quote text="campus hiring has come down significantly" who="Nasscom" when="Feb 2026" f={since(bt, 2)} color={C.amber} width={1200} />
    </Center>
    <Center style={{opacity: vis(bt, 3, 4), flexDirection: 'column', gap: 24}}>
      <Kicker color={C.green}>but the IT industry still added</Kicker>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
        <CountUp to={1.35} dec={2} prefix="+" f={since(bt, 3)} size={300} color={C.green} />
        <div style={{fontSize: 110, fontWeight: 800, color: C.green}}>lakh jobs</div>
      </div>
      <div style={{fontSize: 40, color: C.dim, fontWeight: 600}}>in the last financial year (FY26)</div>
    </Center>
    <Center style={{opacity: vis(bt, 4, 6), flexDirection: 'column', gap: 40}}>
      <div style={{display: 'flex', gap: 50}}>
        <Card glow={C.green} style={{width: 640}}>
          <div style={{fontSize: 36, color: C.dim, fontWeight: 700}}>Top 5 IT companies · Jul–Sep 2026</div>
          <CountUp to={13900} f={since(bt, 4)} prefix="+" size={140} color={C.green} style={{marginTop: 20}} />
          <div style={{fontSize: 32, color: C.dim, marginTop: 10}}>people, net</div>
        </Card>
        <Card glow={C.lime} style={{width: 640, opacity: ease(since(bt, 5), 12), transform: `translateY(${(1 - ease(since(bt, 5), 12)) * 40}px)`}}>
          <div style={{fontSize: 36, color: C.dim, fontWeight: 700}}>HCLTech · the same quarter</div>
          <CountUp to={6136} f={since(bt, 5)} size={140} color={C.lime} style={{marginTop: 20}} />
          <div style={{fontSize: 32, color: C.dim, marginTop: 10}}>freshers hired</div>
        </Card>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 6), flexDirection: 'column', gap: 50}}>
      {(() => {
        const n = ease(since(bt, 6) - 10, 40);
        const w = 420 - 260 * n;
        return (
          <div style={{position: 'relative', width: 700, height: 520, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
            <div style={{width: 520, height: 500, border: `6px solid ${C.faint}`, borderBottom: 'none', borderRadius: '24px 24px 0 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
              <div style={{width: w, height: 470, background: `linear-gradient(180deg, ${C.amber}, ${C.amber}55)`, borderRadius: '14px 14px 0 0', boxShadow: `0 0 80px ${C.amber}88`}} />
            </div>
          </div>
        );
      })()}
      <div style={{fontSize: 64, fontWeight: 800}}>Not closed. Just <span style={{color: C.amber}}>narrower</span> for freshers.</div>
    </Center>
  </AbsoluteFill>
);

// ================= S5 — said vs happened =================
const Row: React.FC<{said: React.ReactNode; happened: React.ReactNode; f1: number; f2: number; color?: string}> = ({said, happened, f1, f2, color = C.red}) => (
  <div style={{display: 'flex', gap: 40, alignItems: 'stretch'}}>
    <Card style={{width: 760, opacity: sp(f1), transform: `translateX(${(1 - sp(f1)) * -60}px)`, fontSize: 44, fontWeight: 700, lineHeight: 1.25}}>{said}</Card>
    <Card glow={color} style={{width: 640, opacity: sp(f2), transform: `translateX(${(1 - sp(f2)) * 60}px)`, fontSize: 44, fontWeight: 800, lineHeight: 1.25}}>{happened}</Card>
  </div>
);
export const S5: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 4), flexDirection: 'column', gap: 36}}>
      <div style={{display: 'flex', gap: 40, width: 1440, fontFamily: F.mono, fontSize: 28, letterSpacing: 5, opacity: ease(since(bt, 0), 12)}}>
        <div style={{width: 760, color: C.dim}}>WHAT WAS SAID</div>
        <div style={{width: 640, color: C.lime}}>WHAT HAPPENED</div>
      </div>
      <Row f1={since(bt, 1)} f2={since(bt, 2)}
        said={<>“AI will write <span style={{color: C.amber}}>90% of code</span> in 3–6 months.”<div style={{fontFamily: F.mono, fontSize: 24, color: C.faint, marginTop: 14}}>Anthropic CEO · Mar 2025</div></>}
        happened={<>Deadline passed.<br /><span style={{color: C.red}}>It didn't happen.</span></>} />
      <Row f1={since(bt, 3)} f2={since(bt, 3) - 24} color={C.blue}
        said={<>TCS cut about <span style={{color: C.amber}}>12,000 jobs</span>.<div style={{fontFamily: F.mono, fontSize: 24, color: C.faint, marginTop: 14}}>2025</div></>}
        happened={<>CEO: skill mismatch,<br /><span style={{color: C.blue}}>not AI.</span></>} />
    </Center>
    <Center style={{opacity: vis(bt, 4, 7), flexDirection: 'column', gap: 50}}>
      <Kicker color={C.green} style={{opacity: bt.b >= 5 ? 1 : 0}}>the other side</Kicker>
      <div style={{position: 'absolute', opacity: bt.b === 4 ? 1 : 0}}><Words text="Some leaders say the opposite." f={since(bt, 4)} size={110} hl={['opposite.']} hlColor={C.green} /></div>
      <div style={{opacity: bt.b >= 5 ? 1 : 0}}>
        <Quote text="one of the dumbest things I've ever heard" who="AWS CEO, on replacing juniors with AI" when="Aug 2025" f={since(bt, 5)} color={C.green} width={1300} />
      </div>
      <div style={{opacity: ease(since(bt, 6), 12), display: 'flex', alignItems: 'center', gap: 30}}>
        <div style={{fontSize: 130, fontWeight: 800, color: C.green, letterSpacing: -4}}>×3</div>
        <div style={{fontSize: 50, fontWeight: 700}}>IBM: entry-level hiring in 2026</div>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 7), flexDirection: 'column', gap: 30}}>
      <Words text="Check who is making the claim." f={since(bt, 7)} size={110} hl={['who']} />
      <div style={{fontSize: 42, color: C.dim, fontWeight: 600, opacity: ease(since(bt, 7) - 30, 14)}}>Many people with big AI claims also sell AI products.</div>
    </Center>
  </AbsoluteFill>
);

// ================= S6 — skills =================
const GAIN = [
  {t: 'Strong basics', s: 'HTML, CSS, JavaScript, React — to check AI’s work'},
  {t: 'Accessibility', s: 'AI-built pages: 0 of 90 fully accessible'},
  {t: 'Performance', s: 'only 48% of mobile sites pass'},
  {t: 'AI features', s: 'like a chat screen that streams answers'},
];
export const S6: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{flexDirection: 'column', gap: 40}}>
      <Kicker style={{opacity: ease(since(bt, 0), 12)}}>03 · what to learn</Kicker>
      <div style={{display: 'flex', gap: 50}}>
        <Card style={{width: 620, opacity: ease(since(bt, 0), 14)}}>
          <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: C.faint}}>LOSING VALUE</div>
          {['Simple pages', 'Copying a design', 'Repeated setup code'].map((x, i) => {
            const t = sp(since(bt, 1) - i * 10);
            return <div key={x} style={{marginTop: 30, fontSize: 48, fontWeight: 700, color: C.faint, textDecoration: t > 0.9 ? 'line-through' : 'none', opacity: t}}>{x}</div>;
          })}
          <div style={{marginTop: 40, fontSize: 32, color: C.dim, opacity: ease(since(bt, 1) - 40, 12)}}>AI does these well.</div>
        </Card>
        <Card glow={bt.b >= 2 ? C.green : undefined} style={{width: 880, opacity: ease(since(bt, 0), 14)}}>
          <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: bt.b >= 2 ? C.green : C.faint}}>GAINING VALUE</div>
          {GAIN.map((g, i) => {
            const f = since(bt, 3 + i);
            const t = sp(f);
            const active = bt.b === 3 + i;
            return (
              <div key={g.t} style={{marginTop: 26, display: 'flex', gap: 24, alignItems: 'flex-start', opacity: t * (active || bt.b > 6 ? 1 : 0.55), transform: `translateX(${(1 - t) * 40}px)`}}>
                <div style={{width: 64, height: 64, borderRadius: 18, background: active ? C.green : `${C.green}33`, color: C.bg, fontSize: 36, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
                <div>
                  <div style={{fontSize: 52, fontWeight: 800}}>{g.t}</div>
                  <div style={{fontSize: 30, color: C.dim, marginTop: 4}}>{g.s}</div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    </Center>
  </AbsoluteFill>
);

// ================= S7 — my plan =================
const STEPS = ['Use AI daily — read every line, fix its mistakes', 'Build one real project: accessible and fast', 'Put before/after numbers in your portfolio', 'Add one real AI feature to it'];
export const S7: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 5), flexDirection: 'column', gap: 40, alignItems: 'flex-start', paddingLeft: 260}}>
      <Words text="If I started today" f={since(bt, 0)} size={110} hl={['today']} />
      {STEPS.map((s, i) => {
        const t = sp(since(bt, 1 + i));
        return (
          <div key={s} style={{display: 'flex', alignItems: 'center', gap: 30, opacity: t, transform: `translateX(${(1 - t) * 50}px)`}}>
            <div style={{width: 70, height: 70, borderRadius: 35, border: `3px solid ${C.lime}`, background: bt.b > 1 + i ? C.lime : 'transparent', color: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800}}>{bt.b > 1 + i ? '✓' : ''}</div>
            <div style={{fontSize: 54, fontWeight: 700}}>{s}</div>
          </div>
        );
      })}
      <div style={{marginLeft: 100, marginTop: -16, display: 'flex', gap: 16, alignItems: 'center', opacity: bt.b === 3 ? ease(since(bt, 3) - 10, 12) : 0}}>
        <Pill on color={C.green} style={{fontSize: 30}}>accessibility errors 42 → 0</Pill>
        <Pill on color={C.green} style={{fontSize: 30}}>load time 4.1s → 1.8s</Pill>
        <span style={{fontFamily: F.mono, fontSize: 20, color: C.faint, letterSpacing: 2}}>EXAMPLE</span>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 5, 6), flexDirection: 'column', gap: 20}}>
      <div style={{fontSize: 90, fontWeight: 800, color: C.dim, letterSpacing: -2, opacity: ease(since(bt, 5), 12)}}>Don't compete with AI.</div>
      <Words text="Make its work shippable." f={since(bt, 5) - 20} size={120} hl={['shippable.']} hlColor={C.lime} />
    </Center>
    <Center style={{opacity: vis(bt, 6, 8), flexDirection: 'column', gap: 30}}>
      <Kicker color={C.dim}>so, will AI replace frontend developers?</Kicker>
      <Words text="Not the good ones." f={since(bt, 6) - 20} size={170} color={C.green} />
      <div style={{fontSize: 70, fontWeight: 800, opacity: ease(since(bt, 7), 14)}}>Learn the <span style={{color: C.lime}}>hard parts</span> early.</div>
    </Center>
    <Center style={{opacity: vis(bt, 8, 9), flexDirection: 'column', gap: 40}}>
      <Card style={{width: 1100, padding: '50px 60px', opacity: sp(since(bt, 8))}}>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.faint, letterSpacing: 3}}>TELL ME IN THE COMMENTS</div>
        <div style={{fontSize: 68, fontWeight: 800, marginTop: 20}}>AI makes me feel…</div>
        <div style={{display: 'flex', gap: 24, marginTop: 30}}>
          <Pill on color={C.red} style={{fontSize: 44}}>😟 worried</Pill>
          <Pill on color={C.green} style={{fontSize: 44}}>🤩 excited</Pill>
        </div>
      </Card>
    </Center>
    <Center style={{opacity: vis(bt, 9), flexDirection: 'column', gap: 50}}>
      <SubscribeCard f={since(bt, 9)} />
      <div style={{fontSize: 50, fontWeight: 700, color: C.dim, opacity: ease(since(bt, 9) - 10, 14)}}>Thank you for watching.</div>
    </Center>
  </AbsoluteFill>
);
