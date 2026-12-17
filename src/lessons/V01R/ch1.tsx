/** V01R · Chapter 1 "Set up and run" (S1–S10). Script: lessons/V01/script.md "[Basics] 1 · Set up and run". */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, MONO, glass, Icon} from '../../theme';
import {useOn} from '../../edu/kit';
import {
  useB, Seg, Pos, Lbls, Deeper, Card, T, Pill, Arr, Mk, Keys, Ed, Term, Shot, Frame, ChapterCard, ConceptBand, Inset, Takeaway, BoxL,
  cap, pick, span, typed, startOf, CL, RED, GREY,
} from './kit';
import type {TL} from './kit';

/* ───────────── local helpers ───────────── */
/** Big lifted capture lines (44 px), real text only. */
const BigLines: React.FC<{lines: string[]; x: number; y: number; w: number; at: number; size?: number; hi?: (l: string) => boolean}> = ({lines, x, y, w, at, size = 44, hi}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '28px 36px', borderRadius: 20, ...glass('#ffffff22'), background: 'rgba(8,10,15,0.95)',
      fontFamily: MONO, fontSize: size, lineHeight: 1.5, whiteSpace: 'pre', fontVariantLigatures: 'none', opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
      {lines.map((l, i) => {
        const isOut = /^v?\d/.test(l);
        const on = hi ? hi(l) : isOut;
        return <div key={i} style={{color: on ? C.green : '#F4F6FB', fontWeight: on ? 800 : 400}}>{l}</div>;
      })}
    </div>
  );
};
/** A drawn window tile that lights when named. */
const WinTile: React.FC<{x: number; title: string; sub: string; at: number; lit: number; icon: string}> = ({x, title, sub, at, lit, icon}) => {
  const p = useOn(at);
  const l = useOn(lit);
  const col = l > 0.5 ? C.cyan : C.faint;
  return (
    <div style={{position: 'absolute', left: x, top: 240, width: 520, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{height: 300, borderRadius: 22, border: `3px solid ${col}`, background: 'rgba(8,10,15,0.95)', boxShadow: l > 0.5 ? `0 0 40px -6px ${C.cyan}` : undefined, overflow: 'hidden'}}>
        <div style={{height: 46, background: '#1B1F2A', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}
        </div>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 254}}><Icon name={icon} size={120} color={col} /></div>
      </div>
      <div style={{marginTop: 22, fontSize: 44, fontWeight: 800, textAlign: 'center'}}>{title}</div>
      <div style={{marginTop: 10, fontSize: 32, color: '#C9CFDC', textAlign: 'center', opacity: l}}>{sub}</div>
    </div>
  );
};
const Cursor: React.FC<{x: number; y: number; size: number}> = ({x, y, size}) => {
  const f = useCurrentFrame();
  const on = Math.floor(f / 15) % 2 === 0;
  return <div style={{position: 'absolute', left: x, top: y, width: size * 0.6, height: size * 1.2, background: on ? C.text : 'transparent'}} />;
};
/** Moving JS badge (S3 [1]). */
const MovingJs: React.FC<{from: [number, number]; to: [number, number]; at: number; show: number}> = ({from, to, at, show}) => {
  const f = useCurrentFrame();
  const p = useOn(show);
  const t = interpolate(f, [at, at + 40], [0, 1], CL);
  const x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 120, height: 120, borderRadius: 16, background: '#F7DF1E', color: '#111', fontSize: 52, fontWeight: 900,
      display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', padding: 12, boxSizing: 'border-box', opacity: p}}>JS</div>
  );
};
/** A command with a small label under each part (S5 [0]). */
const LabelledCmd: React.FC<{at: number; parts: {t: string; label: string}[]; prompt: string}> = ({at, parts, prompt}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const full = parts.map((x) => x.t).join(' ');
  const shown = typed(full, at + 6, f, 1.2);
  return (
    <div style={{position: 'absolute', left: 60, top: 90, width: 1800, height: 910, borderRadius: 18, ...glass('#ffffff22'), background: 'rgba(8,10,15,0.95)', opacity: p}}>
      <div style={{position: 'absolute', left: 60, top: 300, fontFamily: MONO, fontSize: 40, whiteSpace: 'pre', color: '#F4F6FB', fontVariantLigatures: 'none'}}>
        <span style={{color: C.green}}>{prompt}</span>{shown}
      </div>
      <div style={{position: 'absolute', left: 60, top: 400, display: 'flex', gap: 24}}>
        {parts.map((x, i) => <PartLabel key={x.t} text={x.t} label={x.label} at={at + 6 + (full.indexOf(x.t) + x.t.length) / 1.2 + 8 + i * 4} />)}
      </div>
    </div>
  );
};
const PartLabel: React.FC<{text: string; label: string; at: number}> = ({text, label, at}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
      <div style={{padding: '10px 20px', borderRadius: 12, border: `2px solid ${C.cyan}`, fontFamily: MONO, fontSize: 36}}>{text}</div>
      <div style={{fontSize: 34, color: C.cyan, fontWeight: 700}}>{label}</div>
    </div>
  );
};

/* ═════════════ S1 · chapter card ═════════════ */
export const S1: React.FC = () => {
  const {at} = useB(1);
  return (
    <ChapterCard num={1} title="Set up and run" tier="Basics" chips={['terminal', 'Node', 'create next app', 'npm run dev']} at={at(0)}>
      <Pos x={700} y={560} at={at(0) + 30}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: 36, color: '#C9CFDC'}}>
          <Icon name="folder" size={70} color={C.dim} /><span style={{fontFamily: MONO}}>~/projects</span><span style={{color: C.dim}}>(empty)</span>
        </div>
      </Pos>
      <Pos x={1180} y={572} at={at(0) + 50}>
        <div style={{padding: '8px 22px', borderRadius: 14, border: `2px solid ${C.faint}`, background: 'rgba(10,12,20,0.85)', fontSize: 32, lineHeight: 1.35, whiteSpace: 'nowrap'}}>
          <div>Have Node? Jump to <b style={{fontFamily: MONO}}>{startOf('S5')}</b></div>
          <div>Know Next.js? Jump to <b style={{fontFamily: MONO}}>{startOf('C1')}</b></div>
        </div>
      </Pos>
    </ChapterCard>
  );
};

/* ═════════════ S2 · Quick Concept: terminal ═════════════ */
export const S2: React.FC = () => {
  const {at} = useB(3);
  return (
    <AbsoluteFill>
      <ConceptBand title="Terminal" at={0} />
      <WinTile x={100} title="Mac" sub="Applications › Utilities › Terminal" icon="monitor" at={8} lit={at(1)} />
      <WinTile x={700} title="Windows" sub="Start › type PowerShell" icon="monitor" at={14} lit={at(1) + 45} />
      <WinTile x={1300} title="Linux" sub="Apps › Terminal" icon="monitor" at={20} lit={at(1) + 100} />
      <Seg from={at(2)}>
        <Card x={100} y={760} w={1720} h={200} at={at(2)} pad={0} style={{background: 'rgba(8,10,15,0.95)'}}>
          <div style={{position: 'absolute', left: 50, top: 70, fontFamily: MONO, fontSize: 40, color: C.green}}>~/projects $</div>
          <Cursor x={340} y={70} size={40} />
        </Card>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ S3 · Quick Concept: Node.js ═════════════ */
export const S3: React.FC = () => {
  const {at} = useB(5);
  const nodeV = span('k01-node-npm', '$ node -v', undefined, 2);
  return (
    <AbsoluteFill>
      <ConceptBand title="Node.js" at={0} />
      <Seg from={0} to={at(3)}>
        <BoxL x={120} y={300} w={700} h={460} at={6} color={C.blue} title="Browser" sub="JavaScript in web pages" />
        <BoxL x={1100} y={300} w={700} h={460} at={14} color={C.green} title="Your computer" sub="JavaScript on your computer = Node" />
        <MovingJs from={[410, 630]} to={[1390, 630]} at={at(1) + 20} show={at(1)} />
        <Arr x1={840} y1={530} x2={1080} y2={530} at={at(1) + 10} color={C.dim} />
        <Pos x={1270} y={810} at={at(2)}>
          <div style={{padding: '14px 34px', borderRadius: 16, background: '#000', border: '3px solid #fff', fontSize: 44, fontWeight: 850}}>▲ Next.js</div>
        </Pos>
        <T x={120} y={850} at={at(2) + 10} size={36} color="#C9CFDC">Next.js and its tools are JavaScript → they need Node</T>
      </Seg>
      <Seg from={at(3)}>
        <BigLines lines={nodeV} x={120} y={240} w={980} at={at(3)} />
        <Pill x={1180} y={300} at={at(3) + 30} accent={C.amber}>needs 20.9 or newer</Pill>
        <Mk x={1180} y={400} at={at(3) + 50} text="v22 is fine" />
        <Lbls at={at(3)} to={at(4)} labels={['docs']} />
        <InstallSteps at={at(4)} />
      </Seg>
    </AbsoluteFill>
  );
};
const INSTALL = ['nodejs.org', 'LTS', 'install', 'reopen the terminal', 'node -v'];
const InstallSteps: React.FC<{at: number}> = ({at}) => (
  <Card x={120} y={620} w={1680} h={340} at={at} accent={C.cyan}>
    <div style={{fontSize: 40, fontWeight: 800, marginBottom: 30}}>No version, or an error?</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap'}}>
      {INSTALL.map((s, i) => <InstallStep key={s} text={s} first={i === 0} at={at + 10 + i * 10} />)}
    </div>
  </Card>
);
const InstallStep: React.FC<{text: string; first: boolean; at: number}> = ({text, first, at}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: p}}>
      {first ? null : <span style={{fontSize: 40, color: C.dim}}>→</span>}
      <span style={{padding: '10px 24px', borderRadius: 14, background: `${C.cyan}1F`, border: `2px solid ${C.cyan}88`, fontSize: 38, fontFamily: /node|org/.test(text) ? MONO : undefined}}>{text}</span>
    </div>
  );
};

/* ═════════════ S4 · Quick Concept: npm and npx ═════════════ */
const PKGS = ['react', 'next', 'tailwindcss'];
const Pkg: React.FC<{name: string; x: number; at: number}> = ({name, x, at}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at, at + 18], [0, 1], CL);
  return (
    <div style={{position: 'absolute', left: x, top: 380 + (1 - t) * -160, width: 300, height: 140, borderRadius: 14, border: `3px solid ${C.amber}`, background: `${C.amber}1A`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: MONO, fontSize: 38, opacity: t}}>
      <Icon name="box" size={42} color={C.amber} />{name}
    </div>
  );
};
export const S4: React.FC = () => {
  const {at} = useB(4);
  const f = useCurrentFrame();
  const npx = interpolate(f, [at(2) + 60, at(2) + 100], [1, 0], CL);
  return (
    <AbsoluteFill>
      <ConceptBand title="npm and npx" at={0} />
      <Seg from={0} to={at(3)}>
        <BoxL x={120} y={240} w={340} h={220} at={6} color={C.green} title="Node" />
        <BoxL x={500} y={240} w={340} h={220} at={12} color={C.amber} title="npm" sub="comes with Node" />
        <Seg from={at(1)} to={at(2)}>
          <div style={{position: 'absolute', left: 960, top: 540, width: 1000, height: 12, borderRadius: 6, background: '#8B93A7'}} />
          <T x={960} y={570} at={at(1)} size={36} color="#C9CFDC">npm registry: shared packages</T>
          {PKGS.map((p, i) => <Pkg key={p} name={p} x={960 + i * 330} at={at(1) + 10 + i * 12} />)}
        </Seg>
        <Seg from={at(2)}>
          <Card x={120} y={540} w={1680} h={200} at={at(2)} accent={C.amber}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30, fontSize: 40}}>
              <span style={{fontFamily: MONO, width: 360}}>npm install</span><span style={{color: C.dim}}>→</span>
              <Icon name="box" size={48} color={C.amber} /><span>goes into the project, and stays</span>
            </div>
          </Card>
          <Card x={120} y={770} w={1680} h={200} at={at(2) + 30} accent={C.cyan}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30, fontSize: 40}}>
              <span style={{fontFamily: MONO, width: 360}}>npx tool</span><span style={{color: C.dim}}>→</span>
              <span style={{opacity: npx}}><Icon name="box" size={48} color={C.cyan} /></span><span>runs once, not kept</span>
            </div>
          </Card>
        </Seg>
      </Seg>
      <Seg from={at(3)}>
        <BigLines lines={span('k01-node-npm', '$ npm -v', undefined, 4)} x={360} y={300} w={1200} at={at(3)} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ S5 · create-next-app ═════════════ */
const CNA = cap('g2/create-next-app');
const ix = (needle: string) => Math.max(0, CNA.findIndex((l) => l.includes(needle)));
const I_PROMPT = ix('? Would you like'), I_YES = ix('❯   Yes'), I_GREY = ix('TypeScript, ESLint'), I_WARN = ix('npm warn ERESOLVE'), I_GIT = ix('Initialized a git repository');
const DEFAULT_TAGS: [string, string][] = [
  ['TypeScript', 'ch 4'], ['ESLint', 'ch 3'], ['No React Compiler', 'not in V01'], ['Tailwind CSS', 'ch 4'], ['No src/ directory', 'ch 2'],
  ['Cache Components', 'ch 1'], ['AGENTS.md', 'ch 6'], ['Agent feedback', 'ch 6'],
];
const DefaultChip: React.FC<{name: string; tag: string; at: number; tagAt: number}> = ({name, tag, at, tagAt}) => {
  const p = useOn(at);
  const tp = useOn(tagAt);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: p}}>
      <span style={{padding: '8px 20px', borderRadius: 12, border: '2px solid #ffffff33', background: 'rgba(10,12,20,0.95)', fontSize: 36, color: '#C9CFDC', whiteSpace: 'nowrap'}}>{name}</span>
      <span style={{fontSize: 32, color: C.cyan, fontWeight: 700, opacity: tp}}>{tag}</span>
    </div>
  );
};
export const S5: React.FC = () => {
  const {at} = useB(6);
  // capture lines: prompt block at [1]; the install output streams in during [4] (124 s compressed to about 4 s)
  const lines: TL[] = CNA.map((t, i) => ({t, at: i <= I_GREY + 3 ? at(1) : at(4) + Math.round(((i - I_GREY - 3) / (CNA.length - I_GREY - 3)) * 120)}));
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <LabelledCmd at={0} prompt="~/projects $ " parts={[{t: 'npx', label: 'run once'}, {t: 'create-next-app', label: 'the setup tool'}, {t: '@latest', label: 'newest version'}, {t: 'event-desk', label: 'folder name'}]} />
      </Seg>
      <Seg from={at(1)}>
        <Term lines={lines} at={at(1)} title="Terminal · create-next-app 16.5.2" focus={[{at: at(1), line: I_PROMPT}, {at: at(2), line: I_GREY}, {at: at(3), line: I_YES}, {at: at(4), line: I_WARN}, {at: at(5), line: I_GIT}]} />
        <Lbls at={at(1)} to={at(2)} labels={['Next 16.5.2']} />
      </Seg>
      <Seg from={at(2)} to={at(4)}>
        <div style={{position: 'absolute', left: 80, top: 720, width: 1760, height: 260, borderRadius: 20, ...glass('#ffffff22'), background: 'rgba(8,10,15,0.96)',
          display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center', justifyContent: 'center', padding: 20, boxSizing: 'border-box'}}>
          {DEFAULT_TAGS.map(([n, tg], i) => <DefaultChip key={n} name={n} tag={tg} at={at(2) + i * 6} tagAt={at(3) + 10 + i * 8} />)}
        </div>
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Pill x={1300} y={820} at={at(4) + 130} accent={GREY}>npm warn = normal, not an error</Pill>
        <Pill x={80} y={820} at={at(4)} accent={C.cyan}>124 s, shown in 4 s</Pill>
      </Seg>
      <Seg from={at(5)}>
        <Pos x={1300} y={820} at={at(5) + 10}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 700}}>
            <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={C.amber} strokeWidth={2.2}><path d="M6 3v12M18 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6M6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6M18 9c0 6-12 3-12 6" /></svg>
            git: versions of your code
          </div>
        </Pos>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ S6 · cd, npm run dev, package.json scripts ═════════════ */
const PKG_JSON = ['{', '  "name": "event-desk",', '  "version": "0.1.0",', '  "private": true,', '  "scripts": {', '    "dev": "next dev",', '    "build": "next build",',
  '    "start": "next start",', '    "lint": "eslint"', '  },', '  "dependencies": { … },', '  "devDependencies": { … }', '}'];
export const S6: React.FC = () => {
  const {at} = useB(5);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Term at={0} lines={[{t: '~/projects $ cd event-desk', at: 4, kind: 'cmd'}, {t: '~/projects/event-desk $ npm run dev', at: at(1), kind: 'cmd'}]} />
        <Pill x={900} y={190} at={50} accent={C.cyan}>cd = change directory (a folder)</Pill>
        <Pos x={1000} y={260} at={at(1) + 50}><div style={{fontSize: 120, fontWeight: 900, color: C.amber}}>?</div></Pos>
      </Seg>
      <Seg from={at(2)}>
        <Ed file="package.json  (dependencies folded)" lines={PKG_JSON} at={at(2)} size={36} focus={[{at: at(2), lines: [4, 5, 6, 7, 8, 9]}, {at: at(3), lines: [5]}, {at: at(4), lines: [6, 7]}]} />
        <Pill x={1150} y={460} at={at(3) + 10} accent={C.green} mono>npm run dev → next dev</Pill>
        <Arr x1={1140} y1={490} x2={760} y2={420} at={at(3) + 16} color={C.green} />
        <Pill x={1150} y={580} at={at(4) + 10} accent={C.rose}>build · start → chapter 6</Pill>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ S7 · the dev server's lines ═════════════ */
const DEV = span('k04-dev-terminal', '$ npm run dev', ' GET / 200');
const dx = (needle: string) => Math.max(0, DEV.findIndex((l) => l.includes(needle)));
const Lane: React.FC<{y: number; at: number; title: string; text: string; color: string}> = ({y, at, title, text, color}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: 980, top: y, width: 860, height: 150, borderRadius: 18, border: `3px solid ${color}`, background: 'rgba(10,12,20,0.95)', opacity: p,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 30px', boxSizing: 'border-box'}}>
      <div style={{fontSize: 40, fontWeight: 800, color}}>{title}</div>
      <div style={{fontSize: 34, color: '#C9CFDC'}}>{text}</div>
    </div>
  );
};
export const S7: React.FC = () => {
  const {at} = useB(8);
  return (
    <AbsoluteFill>
      <Term lines={DEV} at={0} title="Terminal · npm run dev" focus={[{at: 0, line: null}, {at: at(1), line: dx('▲ Next.js')}, {at: at(2), line: null}, {at: at(5), line: dx('- Local')},
        {at: at(5) + 50, line: dx('- Network')}, {at: at(5) + 110, line: dx('✓ Ready')}, {at: at(6), line: dx('Cache Components')}, {at: at(7), line: dx('▲ Next.js')}]} />
      <Lbls at={0} to={at(3)} labels={['recorded on 16.5.1']} />
      <Seg from={at(2)} to={at(4)}>
        <Inset x={980} y={300} w={860} h={560} at={at(2)} title="Bundler: Turbopack">
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 56px)', gap: 10}}>
              {Array.from({length: 9}, (_, i) => <Icon key={i} name="file" size={52} color={i === 4 ? C.amber : C.dim} />)}
            </div>
            <span style={{fontSize: 44, color: C.dim}}>→</span>
            <span style={{padding: '12px 20px', borderRadius: 14, border: `2px solid ${C.violet}`, fontSize: 36, fontWeight: 750}}>Turbopack</span>
            <span style={{fontSize: 44, color: C.dim}}>→</span>
            <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>{[0, 1, 2].map((i) => <Icon key={i} name="box" size={52} color={C.green} />)}</div>
          </div>
          <div style={{marginTop: 26, fontSize: 34, color: '#C9CFDC'}}>one file changes (amber) → only its part is rebuilt</div>
        </Inset>
        <Pill x={980} y={890} at={at(3)} accent={C.violet}>default bundler since 16.0 (next dev and next build)</Pill>
        <Lbls at={at(3)} to={at(4)} labels={['docs', '16']} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Deeper at={at(4)} to={at(5)} />
        <Lane y={330} at={at(4)} title="dev" text="compiles /events when you first open it (on demand)" color={C.amber} />
        <Lane y={510} at={at(4) + 30} title="build" text="compiles every route once, ahead of time" color={C.blue} />
        <Lbls at={at(4)} to={at(5)} labels={['docs', 'dev', 'prod']} />
      </Seg>
      <Seg from={at(7)}>
        <Pill x={1120} y={480} at={at(7)} accent={C.green}>your terminal may show a newer 16.5.x</Pill>
        <Lbls at={at(7)} labels={['16.5.x']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ S8 · open it in the browser; server, port, Ctrl+C ═════════════ */
const Doors: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [at + 30, at + 50], [0, 1], CL);
  return (
    <Inset x={980} y={300} w={860} h={600} at={at} title="localhost:3000 = this computer, door 3000">
      <div style={{display: 'flex', gap: 22, marginTop: 20}}>
        {['22', '80', '3000', '5432'].map((d) => (
          <div key={d} style={{width: 170, height: 260, borderRadius: 12, border: `3px solid ${d === '3000' ? C.green : C.faint}`, background: d === '3000' ? `${C.green}${Math.round(0x33 * open).toString(16).padStart(2, '0')}` : 'transparent',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
            <span style={{fontFamily: MONO, fontSize: 38, fontWeight: 800}}>{d}</span>
            {d === '3000' ? <span style={{fontSize: 32, opacity: open}}>Next.js</span> : null}
          </div>
        ))}
      </div>
    </Inset>
  );
};
export const S8: React.FC = () => {
  const {at} = useB(7);
  const f = useCurrentFrame();
  const url = typed('localhost:3000', 6, f, 0.6) || ' ';
  const DEVS = [pick('k04-dev-terminal', '▲ Next.js 16.5.1'), pick('k04-dev-terminal', '- Local:'), pick('k04-dev-terminal', '✓ Ready in 149ms')];
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Frame url={url} at={0} />
        <Seg from={40}>
          <Shot src="k05-starter.png" view={{x: 0, y: 0, w: 1280, h: 560}} x={40} y={90} w={1840} url="localhost:3000" at={40} />
        </Seg>
      </Seg>
      <Seg from={at(1)} to={at(3)}>
        <Term lines={DEVS} x={60} y={300} w={860} h={360} at={at(1)} title="server: npm run dev" />
        <Seg from={at(1)} to={at(2)}>
          <BoxL x={1160} y={300} w={560} h={360} at={at(1) + 10} color={C.green} title="Browser" />
          <Arr x1={1150} y1={420} x2={930} y2={420} at={at(1) + 30} color={C.green} label="give me /" />
          <Arr x1={930} y1={560} x2={1150} y2={560} at={at(1) + 60} color={C.blue} label="the page" />
          <Lbls at={at(1)} to={at(2)} labels={['dev']} />
        </Seg>
        <Seg from={at(2)}><Doors at={at(2)} /></Seg>
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <Shot src="k05-starter.png" view={{x: 180, y: 100, w: 900, h: 580}} x={40} y={90} w={1300} url="localhost:3000" at={at(3)} />
        <Shot src="k05-starter.png" view={{x: 0, y: 640, w: 300, h: 160}} x={1400} y={300} w={480} url="bottom-left corner" at={at(3) + 30} />
        <Pill x={1400} y={600} at={at(3) + 40} accent={C.cyan}>Next.js Dev Tools button</Pill>
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Term lines={DEVS} x={60} y={200} w={860} h={500} at={at(4)} title="server: npm run dev" />
        <ClosedTerm at={at(4) + 40} />
        <Frame x={980} y={200} w={880} h={600} at={at(4)} url="localhost:3000">
          <SiteDown at={at(4) + 50} />
        </Frame>
        <Lbls at={at(4)} to={at(5)} labels={['illustration']} />
      </Seg>
      <Seg from={at(5)} to={at(6)}>
        <Term at={at(5)} x={60} y={90} w={1100} h={560} lines={[{t: '^C', at: at(5) + 10, kind: 'dim'}, {t: '~/projects/event-desk $ npm run dev', at: at(5) + 40, kind: 'cmd'},
          {t: pick('k04-dev-terminal', '✓ Ready in 149ms'), at: at(5) + 110}]} />
        <Keys x={1240} y={280} at={at(5)} keys={['Ctrl', 'C']} />
        <T x={1240} y={460} at={at(5) + 10} size={36} color="#C9CFDC">stops the server</T>
      </Seg>
      <Seg from={at(6)}>
        <Card x={120} y={300} w={1680} h={320} at={at(6)} accent={C.amber}>
          <div style={{fontFamily: MONO, fontSize: 34, color: C.amber, whiteSpace: 'pre-wrap'}}>{pick('k04-dev-terminal', '⚠ Port 3000 is in use')}</div>
          <div style={{fontFamily: MONO, fontSize: 34, color: '#C9CFDC', marginTop: 20}}>{pick('k04-dev-terminal', 'http://localhost:3001')}</div>
        </Card>
        <Pill x={120} y={680} at={at(6) + 30} accent={GREY}>dev only</Pill>
        <Lbls at={at(6)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};
const ClosedTerm: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: 60, top: 200, width: 860, height: 500, borderRadius: 18, background: '#05060A', opacity: p * 0.92,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: RED}}>terminal closed</div>;
};
const SiteDown: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: p, color: '#333'}}>
      <div style={{fontSize: 44, fontWeight: 800}}>This site can't be reached</div>
      <div style={{fontSize: 32}}>localhost refused to connect.</div>
    </div>
  );
};

/* ═════════════ S9 · wrong folder: ENOENT ═════════════ */
export const S9: React.FC = () => {
  const {at} = useB(4);
  const k08 = cap('g2/k08-wrong-folder-16.5.2');
  const lines: TL[] = k08.map((t, i) => ({t, at: i === 0 ? 4 : at(1)}));
  const enoent = Math.max(0, k08.findIndex((l) => l.includes('npm error enoent Could not read package.json')));
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(3)}>
        <Term lines={lines} at={0} h={560} focus={[{at: at(1) + 10, line: enoent}]} marks={[{s: 'ENOENT', at: at(2), color: C.amber}]} />
        <Pill x={1560} y={110} at={at(1) + 20} accent={RED} mono>exit 254</Pill>
        <Lbls at={at(1)} to={at(3)} labels={['Next 16.5.2', 'observed']} />
        <Seg from={at(2)}>
          <Card x={60} y={680} w={1000} h={300} at={at(2)} accent={C.amber}>
            <div style={{fontFamily: MONO, fontSize: 52, fontWeight: 800}}><span style={{color: C.amber}}>E</span>rror <span style={{color: C.amber}}>NO ENT</span>ry</div>
            <div style={{fontSize: 36, color: '#C9CFDC', marginTop: 20}}>= no such file or directory</div>
          </Card>
          <Card x={1100} y={680} w={760} h={300} at={at(2) + 20} accent={RED}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: 38}}><Icon name="folder" size={60} color={C.dim} /><span style={{fontFamily: MONO}}>~/projects/</span></div>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, marginTop: 24, marginLeft: 60}}>
              <Icon name="x" size={40} color={RED} /><span style={{fontFamily: MONO, textDecoration: 'line-through', color: '#FCA5A5'}}>package.json</span><span style={{color: RED}}>not here</span>
            </div>
          </Card>
        </Seg>
      </Seg>
      <Seg from={at(3)}>
        <Term at={at(3)} lines={[{t: '~/projects $ cd event-desk', at: at(3) + 6, kind: 'cmd'}, {t: '~/projects/event-desk $ npm run dev', at: at(3) + 40, kind: 'cmd'},
          {t: pick('k04-dev-terminal', '▲ Next.js 16.5.1'), at: at(3) + 100}, {t: pick('k04-dev-terminal', '- Local:'), at: at(3) + 104}, {t: pick('k04-dev-terminal', '✓ Ready in 149ms'), at: at(3) + 108}]} />
        <Mk x={1300} y={600} at={at(3) + 120} text="right folder: it runs" />
        <Lbls at={at(3)} labels={['recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ S10 · takeaway ═════════════ */
const TextThumb: React.FC<{lines: string[]}> = ({lines}) => (
  <div style={{position: 'absolute', inset: 0, padding: 14, fontFamily: MONO, fontSize: 30, lineHeight: 1.35, color: C.green, whiteSpace: 'pre'}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
export const S10: React.FC = () => (
  <Takeaway checkpoint="v01-ch1-setup" rows={[
    {text: 'Node runs the tools', thumb: {node: <TextThumb lines={span('k01-node-npm', '$ node -v', undefined, 2)} />}},
    {text: 'create-next-app made the project', thumb: {node: <TextThumb lines={[pick('g2/create-next-app', 'Success! Created')]} />}},
    {text: <span><span style={{fontFamily: MONO}}>npm run dev</span> serves it at localhost, until Ctrl + C</span>, thumb: {src: 'k05-starter.png', view: {x: 160, y: 100, w: 960, h: 560}}},
  ]} />
);

export const CH1: Record<string, React.FC> = {S1, S2, S3, S4, S5, S6, S7, S8, S9, S10};
