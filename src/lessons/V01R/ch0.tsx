/** V01R · Opening (H1, O1). Script: lessons/V01/script.md "[Opening] Opening: JavaScript off". */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, MONO, glass, Icon} from '../../theme';
import {useOn} from '../../edu/kit';
import {AccuracyLabel} from '../../edu/diagrams';
import {useB, Seg, Lbls, NoJsClip, Card, T, Ring, Shot, R, cap, startOf, PROVISIONAL, GREY} from './kit';
import {CAPTURES} from './captures.gen';

/* ═════════════ H1 · JavaScript off hook ═════════════ */
const CONDITION = 'Next.js 16.5.2 · React 19.3.1 · production build · JavaScript off';
/** Real fragments of the two raw HTML files (curl of /events). */
const NEXT_HTML = CAPTURES['hook/raw-html-nextjs.html'] ?? '';
const nextFrag = [
  (NEXT_HTML.match(/<h1 class="mb-6 text-3xl font-semibold">All events<\/h1>/) ?? [''])[0],
  (NEXT_HTML.match(/<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">/) ?? [''])[0],
  ...(NEXT_HTML.match(/<h2 class="font-semibold">[^<]*<\/h2>/g) ?? []).slice(0, 4),
];
const reactFrag = cap('hook/raw-html-react-vite.html').filter((l) => /<body|<div id="root"|<\/body|<script type="module"/.test(l)).map((l) => l.trim());

const LabelBar: React.FC<{text: string; x: number; y: number; w: number; at: number; color?: string}> = ({text, x, y, w, at, color = C.text}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14,
      background: 'rgba(10,12,20,0.9)', border: `2px solid ${color}`, fontSize: 36, fontWeight: 800, color, opacity: p, zIndex: 5}}>{text}</div>
  );
};
const ConditionBar: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 940, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14,
      background: 'rgba(10,12,20,0.88)', border: `2px solid ${C.faint}`, fontSize: 34, fontWeight: 650, color: C.text, opacity: p, zIndex: 6}}>{CONDITION}</div>
  );
};
const RawHtml: React.FC<{lines: string[]; x: number; at: number; accent: string; hiFrom: number; label: string; title: string}> = ({lines, x, at, accent, hiFrom, label, title}) => {
  const p = useOn(at);
  const hp = useOn(hiFrom);
  return (
    <div style={{position: 'absolute', left: x, top: 90, width: 900, height: 840, borderRadius: 18, ...glass('#ffffff22'), background: 'rgba(8,10,15,0.95)', opacity: p, overflow: 'hidden'}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, background: '#141824', color: C.text}}>{title}</div>
      <div style={{padding: '24px 28px', fontFamily: MONO, fontSize: 30, lineHeight: '50px', color: '#C9CFDC', fontVariantLigatures: 'none'}}>
        {lines.map((l, i) => {
          const key = /id="root"|<h2|All events/.test(l);
          return (
            <div key={i} style={{whiteSpace: 'pre-wrap', wordBreak: 'break-all', padding: '2px 10px', margin: '4px 0', borderRadius: 8,
              outline: key ? `3px solid ${accent}${key && hp > 0.5 ? '' : '00'}` : undefined, background: key ? `${accent}${Math.round(0x22 * hp).toString(16).padStart(2, '0')}` : undefined,
              color: key ? C.text : '#9AA3B5'}}>{l}</div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 28, bottom: 28, padding: '8px 22px', borderRadius: 12, border: `2px solid ${accent}`, background: `${accent}22`, fontSize: 36, fontWeight: 750,
        opacity: hp}}>{label}</div>
    </div>
  );
};
const Phone: React.FC<{src: string; x: number; y: number; at: number}> = ({src, x, y, at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 420, height: 860, borderRadius: 56, border: '12px solid #2A2F3C', overflow: 'hidden', background: '#fff', opacity: p,
      transform: `translateY(${(1 - p) * 30}px)`, boxShadow: '0 30px 80px -20px #000'}}>
      <Img src={staticFile(R(src))} style={{width: 396}} />
    </div>
  );
};

export const H1: React.FC = () => {
  const {at} = useB(6);
  return (
    <AbsoluteFill>
      {/* [0]-[1] React (Vite), JavaScript off: E1 recording (headless Chrome, JS disabled) */}
      <Seg from={0} to={at(2)}>
        <NoJsClip src="hook/nojs-react.mp4" url="localhost:4102/events" startSec={2} playFrom={0} frames={256} />
        <LabelBar text="React (Vite)" x={660} y={84} w={600} at={0} color={C.react} />
        <Ring x={560} y={420} w={800} h={300} at={at(1)} color={GREY} label="nothing" />
      </Seg>
      {/* [2]-[3] Next.js, JavaScript off: E1 recording */}
      <Seg from={at(2)} to={at(4)}>
        {/* real recording: page loaded by 1.6 s; the cursor's Save click lands ~4.3 s later, so playback waits 2 s to meet beat [3] */}
        <NoJsClip src="hook/nojs-next.mp4" url="localhost:4101/events" at={at(2)} startSec={1.6} playFrom={at(2) + 60} frames={304} />
        <LabelBar text="Next.js" x={660} y={84} w={600} at={at(2)} />
      </Seg>
      <Seg from={0} to={at(4)}>
        <ConditionBar at={0} />
      </Seg>
      <Lbls at={0} to={at(4)} labels={['JS off', 'prod', 'Next 16.5.2']} />
      {/* [4] what each server sent: the real raw HTML */}
      <Seg from={at(4)} to={at(5)}>
        <RawHtml title="React (Vite) · raw HTML" lines={reactFrag} x={40} at={at(4)} accent={C.amber} hiFrom={at(4) + 30} label="waiting for JavaScript" />
        <RawHtml title="Next.js · raw HTML" lines={nextFrag} x={980} at={at(4) + 6} accent={C.blue} hiFrom={at(4) + 60} label="sent by the server" />
      </Seg>
      {/* [5] the finished app */}
      <Seg from={at(5)}>
        <Shot src="k37-final-events.png" view={{x: 0, y: 0, w: 1100, h: 520}} x={40} y={90} w={1300} at={at(5)} swaps={[{src: 'k37b-final-events-saved.png', at: at(5) + 75}]} />
        <Phone src="k37c-final-events-phone.png" x={1420} y={100} at={at(5) + 120} />
        <Lbls at={at(5)} labels={['recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ O1 · topic card, versions, legend; cards + series map ═════════════ */
const LEGEND: {kind: Parameters<typeof AccuracyLabel>[0]['kind']; text?: string; meaning: string}[] = [
  {kind: 'dev', meaning: 'npm run dev'}, {kind: 'prod', meaning: 'build + start'}, {kind: 'docs', meaning: 'the docs say'},
  {kind: 'observed', meaning: 'we ran it'}, {kind: 'illustration', meaning: 'drawn, not measured'}, {kind: 'config', text: 'JS off', meaning: 'JavaScript disabled'},
  {kind: 'version', text: 'recorded on 16.5.1', meaning: 'one patch earlier'},
];
const LegendItem: React.FC<{item: (typeof LEGEND)[number]; at: number}> = ({item, at}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
      <AccuracyLabel kind={item.kind} text={item.text} at={at} />
      <span style={{fontSize: 32, color: '#C9CFDC'}}>{item.meaning}</span>
    </div>
  );
};
const SeriesMap: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  const items = ['V01 Getting Started', 'V02 Routing Part 1', 'V02B Routing Part 2', 'V03 Server and Client Components'];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 850, height: 160, display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center', columnGap: 14, rowGap: 10, opacity: p}}>
      {items.map((t, i) => (
        <React.Fragment key={t}>
          {i > 0 ? <span style={{fontSize: 40, color: C.dim}}>→</span> : null}
          <span style={{padding: '12px 22px', borderRadius: 16, fontSize: 32, fontWeight: 700, whiteSpace: 'nowrap', border: `2px solid ${i === 0 ? C.green : '#ffffff22'}`,
            background: i === 0 ? `${C.green}22` : 'transparent'}}>{t}{i === 0 ? ' · you are here' : ''}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

export const O1: React.FC = () => {
  const {at} = useB(2);
  const ver = cap('k00-version');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <T x={80} y={120} at={0} size={96} weight={850}>Next.js 16 Getting Started</T>
        <Card x={80} y={360} w={1760} h={200} at={12} pad={24} style={{background: 'rgba(8,10,15,0.95)'}}>
          <div style={{fontFamily: MONO, fontSize: 34, lineHeight: '42px', whiteSpace: 'pre', color: '#C9CFDC', fontVariantLigatures: 'none'}}>
            {ver.map((l, i) => <div key={i} style={{color: /^\d/.test(l) ? C.green : '#F4F6FB', fontWeight: /^\d/.test(l) ? 800 : 400}}>{l}</div>)}
          </div>
        </Card>
        <div style={{position: 'absolute', left: 80, top: 640, width: 1760, display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 22, columnGap: 40}}>
          {LEGEND.map((l, i) => <LegendItem key={i} item={l} at={60 + i * 12} />)}
          <LegendDeeper at={60 + LEGEND.length * 12} />
        </div>
        <Lbls at={12} labels={['Next 16.5.2', '16.5.x']} />
      </Seg>
      <Seg from={at(1)}>
        <InfoCard x={80} at={at(1)} title="1 · Before you start">
          <div>HTML, CSS, JavaScript basics: functions, arrow functions, arrays, objects, import/export, destructuring</div>
          <div style={{marginTop: 18}}>VS Code</div>
          <div style={{marginTop: 18}}>Node: <span style={{fontFamily: MONO}}>nodejs.org</span>, LTS, 20.9 or newer</div>
        </InfoCard>
        <InfoCard x={680} at={at(1) + 8} title="2 · Skip ahead">
          <div>Have Node? <b style={{fontFamily: MONO}}>{startOf('S5')}</b></div>
          <div style={{marginTop: 18}}>Have a Next.js 16 app? <b style={{fontFamily: MONO}}>{startOf('L1')}</b></div>
          <div style={{marginTop: 18}}>Only server vs client? <b style={{fontFamily: MONO}}>{startOf('C1')}</b></div>
          {PROVISIONAL ? <div style={{marginTop: 18, color: C.amber}}>estimated times</div> : null}
        </InfoCard>
        <InfoCard x={1280} at={at(1) + 16} title="3 · Checkpoints">
          {['v01-ch1-setup', 'v01-ch2-first-pages', 'v01-ch3-layout-link', 'v01-ch4-data', 'v01-ch5-server-client', 'v01-ch6-production', 'v01-final'].map((c) => (
            <div key={c} style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: MONO, fontSize: 32, margin: '6px 0'}}><Icon name="check" size={30} color={C.green} />{c}</div>
          ))}
          <div style={{marginTop: 10, color: C.dim}}>link in the description</div>
        </InfoCard>
        <SeriesMap at={at(1) + 40} />
      </Seg>
    </AbsoluteFill>
  );
};
const LegendDeeper: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: p}}>
      <span style={{padding: '3px 16px', borderRadius: 999, background: '#64748B55', border: '2px solid #64748B', fontSize: 32, fontWeight: 700}}>GO DEEPER</span>
      <span style={{fontSize: 32, color: '#C9CFDC'}}>safe to skip on a first watch</span>
    </div>
  );
};
const InfoCard: React.FC<{x: number; at: number; title: string; children: React.ReactNode}> = ({x, at, title, children}) => (
  <Card x={x} y={120} w={560} h={700} at={at} accent={C.blue} pad={34}>
    <div style={{fontSize: 42, fontWeight: 800, marginBottom: 24}}>{title}</div>
    <div style={{fontSize: 36, lineHeight: 1.3, color: '#E6E9F2'}}>{children}</div>
  </Card>
);

export const CH0: Record<string, React.FC> = {H1, O1};
