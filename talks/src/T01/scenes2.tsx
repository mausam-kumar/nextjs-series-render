import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Beat, C, F, Card, Center, CountUp, Kicker, Pill, Quote, Words, ease, since, sp, vis} from '../kit';
import {JobGrid, Ring, Stairs, SubscribeCard, SKILLS} from './scenes1';
import INDEED from '../data/indeed.json';

// ================= S3 — the jobs =================
const W = 1500, H = 560;
const pts = (INDEED as [string, number][]);
const t0 = new Date(pts[0][0]).getTime(), t1 = new Date(pts[pts.length - 1][0]).getTime();
const X = (d: string) => ((new Date(d).getTime() - t0) / (t1 - t0)) * W;
const Y = (v: number) => H - (v / 250) * H;
const iLow = pts.findIndex(([d]) => d === '2025-05-17');
const path = (a: [string, number][]) => a.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
const PATH_DOWN = path(pts.slice(0, iLow + 1));
const PATH_UP = path(pts.slice(iLow));
const Dot: React.FC<{d: string; v: number; label: string; color: string; show: number; dy?: number; anchor?: 'l' | 'r'}> = ({d, v, label, color, show, dy = -70, anchor = 'l'}) => (
  <div style={{position: 'absolute', left: X(d), top: Y(v), opacity: show}}>
    <div style={{position: 'absolute', left: -11, top: -11, width: 22, height: 22, borderRadius: 11, background: color, boxShadow: `0 0 24px ${color}`}} />
    <div style={{position: 'absolute', top: dy, [anchor === 'l' ? 'left' : 'right']: 18, whiteSpace: 'nowrap', fontSize: 34, fontWeight: 800, color}}>{label}</div>
  </div>
);
const JobChart: React.FC<{bt: Beat}> = ({bt}) => {
  const down = ease(since(bt, 1), 60);
  const up = ease(since(bt, 2), 40);
  return (
    <div style={{position: 'relative', width: W, height: H + 80}}>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        {[0, 50, 100, 150, 200, 250].map((v) => <line key={v} x1={0} x2={W} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,0.07)" />)}
        <line x1={0} x2={W} y1={Y(100)} y2={Y(100)} stroke={C.faint} strokeDasharray="10 10" strokeWidth={2} opacity={bt.b >= 2 ? 1 : 0.4} />
        <path d={PATH_DOWN} fill="none" stroke={C.blue} strokeWidth={6} strokeLinejoin="round" strokeDasharray={6000} strokeDashoffset={6000 * (1 - down)} style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} />
        <path d={PATH_UP} fill="none" stroke={C.green} strokeWidth={9} strokeLinejoin="round" strokeDasharray={2000} strokeDashoffset={2000 * (1 - up)} style={{filter: `drop-shadow(0 0 16px ${C.green})`}} />
      </svg>
      <div style={{position: 'absolute', left: 10, top: Y(100) - 40, fontFamily: F.mono, fontSize: 22, color: bt.b >= 2 ? C.text : C.faint}}>Feb 2020 = 100</div>
      <Dot d="2022-02-26" v={233.4} label="Peak · Feb 2022" color={C.dim} show={ease(since(bt, 1) - 14, 12)} dy={-60} />
      <Dot d="2025-05-17" v={61.1} label="Low · May 2025" color={C.red} show={ease(since(bt, 1) - 50, 12)} dy={24} anchor="r" />
      <Dot d="2026-12-11" v={82.4} label="82 · Dec 2026" color={C.green} show={ease(since(bt, 2) - 36, 12)} dy={-74} anchor="r" />
      <div style={{position: 'absolute', left: X('2023-06-01'), top: Y(170), fontSize: 110, fontWeight: 800, color: C.red, opacity: bt.b === 1 ? ease(since(bt, 1) - 60, 12) : 0}}>−74%</div>
      {['2020', '2021', '2022', '2023', '2024', '2025', '2026'].map((y) => (
        <div key={y} style={{position: 'absolute', top: H + 24, left: X(`${y}-07-01`) - 30, fontFamily: F.mono, fontSize: 24, color: C.faint}}>{y}</div>
      ))}
    </div>
  );
};

export const S3: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 30}}>
      <div style={{fontSize: 56, fontWeight: 700, color: C.dim, opacity: ease(since(bt, 0), 12)}}>AI: strong, but messy.</div>
      <Kicker color={C.blue}>03 · the jobs</Kicker>
      <Words text="Now, the jobs." f={since(bt, 0) - 60} size={160} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 3), flexDirection: 'column', gap: 30}}>
      <div style={{width: W, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontSize: 44, fontWeight: 800}}>US software job posts <span style={{color: C.dim, fontWeight: 600}}>· Indeed index</span></div>
        <Pill on color={C.green} style={{fontSize: 30, opacity: bt.b === 2 ? ease(since(bt, 2) - 50, 12) : 0}}>rising again · still below 2020</Pill>
      </div>
      <JobChart bt={bt} />
    </Center>
    <Center style={{opacity: vis(bt, 3, 4)}}>
      <Words text="Who gets them?" f={since(bt, 3)} size={170} hl={['who']} hlColor={C.lime} />
    </Center>
    <Center style={{opacity: vis(bt, 4, 5), flexDirection: 'column', gap: 40}}>
      <div style={{fontSize: 80, fontWeight: 800}}>Jobs for freshers = <span style={{color: C.lime}}>?%</span></div>
      <div style={{display: 'flex', gap: 30}}>
        {['10%?', '20%?'].map((x, i) => <Pill key={x} on={since(bt, 4) > 50 + i * 25} color={C.amber} style={{fontSize: 64, padding: '20px 56px'}}>{x}</Pill>)}
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 5, 6), flexDirection: 'column', gap: 50}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
        <div style={{fontSize: 60, fontWeight: 700, color: C.dim}}>only</div>
        <CountUp to={4.5} dec={1} f={since(bt, 5)} suffix="%" size={230} color={C.lime} />
      </div>
      <div style={{width: 1400}}>
        <div style={{height: 90, borderRadius: 45, background: 'rgba(255,255,255,0.06)', overflow: 'hidden', position: 'relative'}}>
          <div style={{height: '100%', width: `${4.5 * ease(since(bt, 5), 30)}%`, background: C.lime, boxShadow: `0 0 40px ${C.lime}`}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 24, color: C.faint, marginTop: 14}}><span>0%</span><span>100% of US software job posts</span></div>
      </div>
      <div style={{fontSize: 46, fontWeight: 700}}>were <span style={{color: C.lime}}>entry-level</span> · the first jobs for freshers</div>
    </Center>
    <Center style={{opacity: vis(bt, 6, 7), flexDirection: 'column', gap: 50}}>
      <div style={{fontSize: 60, fontWeight: 800}}>New job posts, mid-2025 → mid-2026</div>
      <div style={{width: 1400, height: 130, display: 'flex', borderRadius: 24, overflow: 'hidden'}}>
        <div style={{width: `${71 * ease(since(bt, 6), 40)}%`, background: `linear-gradient(90deg, ${C.blue}, #8a5cff)`, display: 'flex', alignItems: 'center', paddingLeft: 40, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap'}}>71% senior</div>
        <div style={{flex: 1, background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 40, fontSize: 40, fontWeight: 700, color: C.dim}}>everyone else</div>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 7, 8), flexDirection: 'column', gap: 60}}>
      <Words text="A Stanford study" f={since(bt, 7)} size={90} />
      <div style={{display: 'flex', gap: 60}}>
        {[{l: 'Developers aged 22–25', c: C.red, txt: '≈ −20%'}, {l: 'Older developers', c: C.blue, txt: 'steady'}].map((x, i) => {
          const t = ease(since(bt, 7) - 20 - i * 24, 24);
          return (
            <Card key={i} glow={x.c} style={{width: 620, height: 360, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: 0.3 + 0.7 * t}}>
              <div style={{fontSize: 40, fontWeight: 700, color: C.dim}}>{x.l}</div>
              <div style={{fontSize: 130, fontWeight: 800, color: x.c, letterSpacing: -4, whiteSpace: 'nowrap'}}>{x.txt}</div>
              <div style={{fontFamily: F.mono, fontSize: 24, color: C.faint}}>jobs · late 2022 → Jul 2025</div>
            </Card>
          );
        })}
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 8, 9)}}>
      <Quote text="no evidence of widespread, economy-wide job displacement" who="Stanford Digital Economy Lab" when="Aug 2026" f={since(bt, 8)} color={C.blue} />
    </Center>
    <Center style={{opacity: vis(bt, 9), flexDirection: 'column', gap: 40}}>
      <Stairs f={since(bt, 9) + 40} first={ease(since(bt, 9) - 20, 50)} glow={1} />
      <div style={{fontSize: 66, fontWeight: 800, opacity: ease(since(bt, 9) - 40, 14)}}>The <span style={{color: C.red}}>first step</span> got harder.</div>
    </Center>
  </AbsoluteFill>
);

// ================= S4 — India =================
export const S4: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1), flexDirection: 'column', gap: 20}}>
      <Kicker color={C.amber}>04 · India</Kicker>
      <Words text="This is personal." f={since(bt, 0)} size={160} hl={['personal.']} hlColor={C.amber} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 2), flexDirection: 'column', gap: 20}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
        <CountUp to={32} f={since(bt, 1)} size={300} color={C.amber} />
        <div style={{fontSize: 140, fontWeight: 800, color: C.amber}}>M</div>
      </div>
      <div style={{fontSize: 54, fontWeight: 800}}>developers in India on GitHub</div>
      <Pill on color={C.amber} style={{fontSize: 38, opacity: ease(since(bt, 1) - 40, 12)}}>#2 in the world</Pill>
    </Center>
    <Center style={{opacity: vis(bt, 2, 3), flexDirection: 'row', gap: 90}}>
      <JobGrid f={since(bt, 2) + 60} lit={4} litF={since(bt, 2) + 60} cell={58} />
      <div style={{width: 640}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: 3}}>REMEMBER THIS?</div>
        <div style={{fontSize: 220, fontWeight: 800, color: C.lime, lineHeight: 1}}>4%</div>
        <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.15, marginTop: 10}}>of tech jobs were for people with <span style={{color: C.lime}}>under 2 years'</span> experience</div>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 3, 4), flexDirection: 'column', gap: 30}}>
      <Quote text="I will not sugarcoat it any differently." who="Nasscom president, on freshers" when="Nov 2026" f={since(bt, 3)} color={C.red} width={1300} />
      <div style={{fontFamily: F.mono, fontSize: 32, color: C.dim, opacity: ease(since(bt, 3) - 30, 12)}}>sugarcoat = make it sound better than it is</div>
    </Center>
    <Center style={{opacity: vis(bt, 4, 6), flexDirection: 'column', gap: 30}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 80, transform: `translateY(${bt.b >= 5 ? -80 : 0}px)`}}>
        <Ring p={0.37 * ease(since(bt, 4) - 10, 40)} color={C.amber} size={400} label={<CountUp to={37} f={since(bt, 4) - 10} dur={40} suffix="%" size={130} />} />
        <div style={{maxWidth: 760}}>
          <div style={{fontSize: 58, fontWeight: 800, lineHeight: 1.15}}>of entry-level tasks are already done by AI</div>
          <div style={{fontFamily: F.mono, fontSize: 26, color: C.amber, marginTop: 20, letterSpacing: 2}}>INDIAN COMPANIES' ESTIMATE</div>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 170, opacity: bt.b >= 5 ? ease(since(bt, 5), 14) : 0}}>
        <Card glow={C.green} style={{padding: '28px 50px', fontSize: 48, fontWeight: 800}}>Cognizant: the job <span style={{color: C.green}}>changes</span>, it doesn't disappear</Card>
      </div>
    </Center>
    <Center style={{opacity: vis(bt, 6, 7), flexDirection: 'column', gap: 24}}>
      <Kicker color={C.green}>in fact, TCS still hired</Kicker>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
        <div style={{fontSize: 120, fontWeight: 800, color: C.green}}>~</div>
        <CountUp to={24000} f={since(bt, 6)} size={280} color={C.green} />
      </div>
      <div style={{fontSize: 56, fontWeight: 800}}>freshers <span style={{color: C.dim, fontWeight: 600}}>in six months</span></div>
    </Center>
    <Center style={{opacity: vis(bt, 7), flexDirection: 'column', gap: 50}}>
      {(() => {
        const n = ease(since(bt, 7) - 10, 40);
        const w = 420 - 240 * n;
        return (
          <div style={{width: 520, height: 500, border: `6px solid ${C.faint}`, borderBottom: 'none', borderRadius: '24px 24px 0 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
            <div style={{width: w, height: 470, background: `linear-gradient(180deg, ${C.amber}, ${C.amber}55)`, borderRadius: '14px 14px 0 0', boxShadow: `0 0 80px ${C.amber}88`}} />
          </div>
        );
      })()}
      <div style={{fontSize: 64, fontWeight: 800}}>Not closed. <span style={{color: C.amber}}>Smaller.</span> Open for the right skills.</div>
    </Center>
  </AbsoluteFill>
);

// ================= S5 — skills =================
const GAIN = [
  {t: 'Strong basics', s: "HTML, CSS, JavaScript, React: you can't fix what you can't read"},
  {t: 'Accessibility', s: 'AI-built sites: 0 of 90 fully accessible'},
  {t: 'Performance', s: 'React sites: 54% fail on phones'},
  {t: 'AI features', s: 'like a chat screen that streams its answer'},
];
const SKILL_BEAT = [3, 5, 6, 7];
export const S5: React.FC<{bt: Beat}> = ({bt}) => (
  <AbsoluteFill>
    <Center style={{opacity: vis(bt, 0, 1)}}>
      <Words text="So what should you learn?" f={since(bt, 0)} size={130} hl={['learn?']} />
    </Center>
    <Center style={{opacity: vis(bt, 1, 2), flexDirection: 'column', gap: 40}}>
      <Kicker color={C.faint}>in my view</Kicker>
      <Card style={{width: 1200, textAlign: 'center', padding: '60px 60px'}}>
        <div style={{fontSize: 80, fontWeight: 800, position: 'relative', display: 'inline-block'}}>
          Design → simple page
          <div style={{position: 'absolute', left: -20, right: -20, top: '52%', height: 10, borderRadius: 5, background: C.red, transform: `scaleX(${ease(since(bt, 1) - 40, 16)})`, transformOrigin: 'left'}} />
        </div>
        <div style={{fontSize: 44, color: C.dim, fontWeight: 600, marginTop: 30, opacity: ease(since(bt, 1) - 50, 12)}}>AI can often do this faster than you.</div>
      </Card>
    </Center>
    <AbsoluteFill style={{opacity: vis(bt, 2)}}>
      <div style={{position: 'absolute', left: 80, top: 380, transform: 'scale(0.72)', transformOrigin: 'top left'}}>
        <Stairs f={since(bt, 2) + 60} first={1} blocks={4} blocksF={SKILL_BEAT.map((b) => since(bt, b))} />
      </div>
      <div style={{position: 'absolute', right: 100, top: 300, width: 800}}>
        <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: C.green}}>FOUR SKILLS NOW MATTER MORE</div>
        {GAIN.map((g, i) => {
          const f = since(bt, SKILL_BEAT[i]);
          const t = sp(f);
          const active = bt.b === SKILL_BEAT[i] || (i === 0 && bt.b === 4);
          return (
            <div key={g.t} style={{marginTop: 30, display: 'flex', gap: 24, alignItems: 'flex-start', opacity: t * (active ? 1 : 0.5), transform: `translateX(${(1 - t) * 40}px)`}}>
              <div style={{width: 64, height: 64, borderRadius: 18, background: active ? C.green : `${C.green}33`, color: C.bg, fontSize: 36, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
              <div>
                <div style={{fontSize: 50, fontWeight: 800}}>{g.t}</div>
                <div style={{fontSize: 29, color: C.dim, marginTop: 4}}>{g.s}</div>
                {i === 0 && (
                  <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, opacity: bt.b === 4 ? ease(since(bt, 4), 12) : 0, height: bt.b === 4 ? 'auto' : 0, overflow: 'hidden'}}>
                    <Ring p={0.48 * ease(since(bt, 4) - 6, 30)} color={C.blue} size={140} label={<div style={{fontSize: 40, fontWeight: 800}}>48%</div>} />
                    <div style={{fontSize: 34, fontWeight: 700}}>of developers trust AI,<br /><span style={{color: C.blue}}>only when they can check it</span></div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// ================= S6 — plan + answer =================
const STEPS = ['Use AI daily: read every line, fix its mistakes', 'One real project: accessible, fast, before/after numbers', 'Add one real AI feature to it'];
export const S6: React.FC<{bt: Beat}> = ({bt}) => {
  const card = bt.b === 3 ? ease(since(bt, 3) - 40, 20) : 0;
  return (
    <AbsoluteFill>
      <Center style={{opacity: vis(bt, 0, 4), flexDirection: 'column', gap: 40}}>
        <div style={{transform: `scale(${1 - card * 0.12})`, display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'flex-start', padding: card ? '60px 80px' : 0,
          borderRadius: 32, border: `2px solid rgba(215,255,63,${card * 0.6})`, background: `rgba(14,17,24,${card * 0.9})`, boxShadow: card ? `0 0 ${80 * card}px ${C.lime}33` : 'none'}}>
          <Words text="My plan if I started today" f={since(bt, 0)} size={96} hl={['today']} />
          {STEPS.map((s, i) => {
            const t = sp(since(bt, 1 + i));
            const done = bt.b > 1 + i || (i === 2 && since(bt, 3) > 40);
            return (
              <div key={s} style={{display: 'flex', alignItems: 'center', gap: 30, opacity: t, transform: `translateX(${(1 - t) * 50}px)`}}>
                <div style={{width: 70, height: 70, borderRadius: 35, border: `3px solid ${C.lime}`, background: done ? C.lime : 'transparent', color: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, flexShrink: 0}}>{done ? '✓' : ''}</div>
                <div style={{fontSize: 52, fontWeight: 700}}>{s}</div>
              </div>
            );
          })}
          <div style={{marginLeft: 100, marginTop: -16, display: 'flex', gap: 16, alignItems: 'center', opacity: bt.b === 2 ? ease(since(bt, 2) - 30, 12) : 0}}>
            <Pill on color={C.green} style={{fontSize: 28}}>accessibility errors 42 → 0</Pill>
            <Pill on color={C.green} style={{fontSize: 28}}>load time 4.1s → 1.8s</Pill>
            <span style={{fontFamily: F.mono, fontSize: 20, color: C.faint, letterSpacing: 2}}>EXAMPLE</span>
          </div>
          <div style={{alignSelf: 'flex-end', fontFamily: F.mono, fontSize: 24, color: C.dim, letterSpacing: 3, opacity: card}}>THE DEV LANE · SCREENSHOT THIS 📸</div>
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 4, 5)}}>
        <Words text="So, will AI replace frontend developers?" f={since(bt, 4)} size={110} style={{maxWidth: 1500, textAlign: 'center'}} hl={['replace']} hlColor={C.red} />
      </Center>
      <Center style={{opacity: vis(bt, 5, 7), flexDirection: 'column', gap: 50}}>
        <Words text="My answer: no." f={since(bt, 5)} size={170} hl={['no.']} hlColor={C.green} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
          <Card glow={C.red} style={{width: 1300, padding: '28px 44px', fontSize: 44, fontWeight: 800, opacity: ease(since(bt, 5) - 50, 12)}}>
            <span style={{color: C.red}}>Very hard for:</span> devs who only do what AI does
          </Card>
          <Card glow={C.green} style={{width: 1300, padding: '28px 44px', fontSize: 44, fontWeight: 800, opacity: bt.b >= 6 ? ease(since(bt, 6), 12) : 0}}>
            <span style={{color: C.green}}>Worth more than ever:</span> devs who use AI and check every line
          </Card>
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 7, 8), flexDirection: 'column', gap: 30}}>
        <Stairs f={200} first={1} blocks={4} blocksF={[99, 99, 99, 99]} climb={ease(since(bt, 7) - 20, 60)} glow={1} />
        <div style={{fontSize: 66, fontWeight: 800, opacity: ease(since(bt, 7) - 50, 14)}}>So build your <span style={{color: C.green}}>own steps</span>.</div>
      </Center>
      <Center style={{opacity: vis(bt, 8, 10)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 36}}>
          {[{l: 'AI draft', c: C.amber}, {l: bt.b >= 9 ? 'YOU' : 'Someone', c: bt.b >= 9 ? C.lime : C.green, s: 'checks it'}, {l: 'Live', c: C.blue}].map((x, i) => {
            const t = sp(since(bt, 8) - i * 14);
            const pop = i === 1 && bt.b >= 9 ? sp(since(bt, 9), 30, 9, 0.5) : 0;
            return (
              <React.Fragment key={i}>
                {i > 0 && <div style={{fontSize: 70, color: C.faint, opacity: t}}>→</div>}
                <Card glow={i === 1 ? x.c : undefined} style={{width: i === 1 ? 560 : 360, textAlign: 'center', opacity: t, transform: `scale(${(i === 1 ? 1.06 + pop * 0.1 : 1) * (0.85 + t * 0.15)})`}}>
                  <div style={{fontSize: i === 1 && bt.b >= 9 ? 110 : 72, fontWeight: 800, color: x.c}}>{x.l}</div>
                  {x.s && <div style={{fontSize: 32, fontWeight: 600, color: C.dim, marginTop: 10}}>{x.s}</div>}
                </Card>
              </React.Fragment>
            );
          })}
        </div>
      </Center>
      <Center style={{opacity: vis(bt, 10, 11)}}>
        <Card style={{width: 1400, padding: '50px 60px', opacity: sp(since(bt, 10))}}>
          <div style={{fontFamily: F.mono, fontSize: 24, color: C.faint, letterSpacing: 3}}>TELL ME IN THE COMMENTS</div>
          <div style={{fontSize: 56, fontWeight: 800, marginTop: 18}}>I am a…</div>
          <div style={{display: 'flex', gap: 20, marginTop: 20}}>
            {['🎓 Student', '🌱 Fresher', '💼 Working'].map((x) => <Pill key={x} on color={C.blue} style={{fontSize: 40}}>{x}</Pill>)}
          </div>
          <div style={{fontSize: 56, fontWeight: 800, marginTop: 34, opacity: ease(since(bt, 10) - 60, 12)}}>This month I'll start…</div>
          <div style={{display: 'flex', gap: 18, marginTop: 20, opacity: ease(since(bt, 10) - 70, 12)}}>
            {SKILLS.map((x) => <Pill key={x} on color={C.green} style={{fontSize: 34}}>{x}</Pill>)}
          </div>
        </Card>
      </Center>
      <Center style={{opacity: vis(bt, 11), flexDirection: 'column', gap: 50}}>
        <SubscribeCard f={since(bt, 11)} />
        <div style={{fontSize: 50, fontWeight: 700, color: C.dim, opacity: ease(since(bt, 11) - 10, 14)}}>Thank you for watching.</div>
      </Center>
    </AbsoluteFill>
  );
};
