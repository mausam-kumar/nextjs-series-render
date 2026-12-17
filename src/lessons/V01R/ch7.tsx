/** V01R · Chapter 7 · Decision guide and next (G1–G3). Script: lessons/V01/script.md "[Recap] 7". */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, MONO, Icon} from '../../theme';
import {useOn} from '../../edu/kit';
import {DecisionTree} from '../../edu/diagrams';
import type {DecisionBranch} from '../../edu/diagrams/DecisionTree';
import {useB, Seg, Lbls, Card, T, Pill, BoxL, ChapterCard, CheckpointCard, CheckChip, R} from './kit';

/* ═════════════ G1 · when to choose Next.js ═════════════ */
/** Decision tree steps (script G1): 1 root · 2 yes: a reader without JavaScript · 3 yes: scripts that fail to load · 4 no: widget / calculator / login-only.
 *  DecisionTree draws situation + leaf together per branch, so the Next.js leaf appears with the first yes branch (step 2). */
const G1_BRANCHES: DecisionBranch[] = [
  {when: 'yes · a reader that runs no JavaScript', then: 'Next.js', role: 'server', tag: 'HTML first', step: 2},
  {when: 'yes · scripts fail on a flaky network', then: 'Next.js', role: 'server', tag: 'HTML first', step: 3},
  {when: 'no · widget, calculator, login-only app', then: 'React (Vite)', role: 'client', tag: 'static files', step: 4},
];
export const G1: React.FC = () => {
  const {at} = useB(8);
  return (
    <AbsoluteFill>
      <ChapterCard num={7} title="Decision guide" tier="Recap" chips={['React or Next.js?', 'your next week', 'what next']} until={at(1)} />
      <Seg from={at(1)} to={at(2)}>
        <BoxL x={160} y={140} w={1600} h={820} at={at(1)} color={C.blue} title="" />
        <T x={220} y={180} at={at(1) + 6} size={52} weight={850} color={C.blue}>Next.js · a framework</T>
        <T x={220} y={260} at={at(1) + 30} size={38} color="#E6E9F2">it calls your code · adds routing, a server, builds</T>
        <BoxL x={480} y={420} w={960} h={440} at={at(1) + 50} color={C.react} title={<span>React · a library</span>} sub="you call it to build the screen" size={52} />
      </Seg>
      <Seg from={at(2)} to={at(6)}>
        <DecisionTree beats={{1: at(2), 2: at(3), 3: at(4), 4: at(5)}} question="Content in the first HTML?" branches={G1_BRANCHES} />
        <Lbls at={at(3)} to={at(4)} labels={['docs']} />
      </Seg>
      <Seg from={at(6)}>
        <div style={{opacity: 0.22}}><DecisionTree beats={{1: 0, 2: 0, 3: 0, 4: 0}} question="Content in the first HTML?" branches={G1_BRANCHES} /></div>
        <Card x={140} y={200} w={1640} h={560} at={at(6)} accent={C.blue} pad={44} style={{background: 'rgba(8,10,15,0.96)'}}>
          <div style={{fontSize: 48, fontWeight: 850, marginBottom: 30}}>Hosting</div>
          <HostRow at={at(6) + 20} icon="server" color={C.blue} name="Next.js" to="a Node server or a platform that runs one" note="or static export: plain files, no server features" />
          <HostRow at={at(6) + 60} icon="file" color={C.react} name="React (Vite)" to="static files, host anywhere" />
        </Card>
        <Lbls at={at(6)} to={at(7)} labels={['docs']} />
        <Pill x={300} y={820} at={at(7)} accent={C.dim}>to be fair: React can also be server-rendered with other frameworks</Pill>
      </Seg>
    </AbsoluteFill>
  );
};
const HostRow: React.FC<{at: number; icon: string; color: string; name: string; to: string; note?: string}> = ({at, icon, color, name, to, note}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, margin: '26px 0', opacity: p, transform: `translateX(${(1 - p) * -20}px)`}}>
      <div style={{width: 90, height: 90, borderRadius: 22, background: `${color}22`, border: `2px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name={icon} size={50} color={color} />
      </div>
      <div style={{fontSize: 44, fontWeight: 800, width: 340}}>{name}</div>
      <div style={{fontSize: 40, color: C.dim}}>→</div>
      <div>
        <div style={{fontSize: 40, fontWeight: 650}}>{to}</div>
        {note ? <div style={{fontSize: 32, color: C.dim, marginTop: 6}}>{note}</div> : null}
      </div>
    </div>
  );
};

/* ═════════════ G2 · the whole video as one tree ═════════════ */
const G2_BRANCHES: (DecisionBranch & {ch: number})[] = [
  {when: 'a new page', then: 'app/<name>/page.tsx', mono: true, step: 6, ch: 2},
  {when: 'moving between pages', then: '<Link> in layout.tsx', mono: true, step: 7, ch: 3},
  {when: 'a click · state · window', then: '"use client"', mono: true, role: 'client', step: 8, ch: 5},
  {when: 'everything else', then: 'Server Component', role: 'server', step: 8, ch: 5},
  {when: 'a secret key', then: 'server only, never NEXT_PUBLIC_', role: 'server', step: 9, ch: 5},
  {when: 'release day', then: 'npm run check → npm run start', mono: true, step: 10, ch: 6},
];
/** DecisionTree geometry (DecisionTree.tsx): canvas 1680×860 at the default frame (x 120, y 150, scale 1). */
const rowH = Math.min(170, 860 / G2_BRANCHES.length);
const leafY = (i: number) => 150 + (860 - rowH * G2_BRANCHES.length) / 2 + i * rowH + rowH / 2;
export const G2: React.FC = () => {
  const {at} = useB(7);
  const dimP = useOn(at(6));
  return (
    <AbsoluteFill>
      <ThumbAbove at={0} />
      <DecisionTree beats={{5: 0, 6: at(1), 7: at(2), 8: at(3), 9: at(4), 10: at(5)}} questionStep={5} question="What do you need?" branches={G2_BRANCHES} />
      {/* [6] everything dims except the leaves; each leaf shows the chapter it came from */}
      <div style={{position: 'absolute', left: 120, top: 150, width: 1255, height: 860, background: '#05060A', opacity: 0.6 * dimP}} />
      {G2_BRANCHES.map((b, i) => <ChTag key={i} ch={b.ch} y={leafY(i) - 24} at={at(6) + i * 8} />)}
    </AbsoluteFill>
  );
};
const ThumbAbove: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: 120, top: 90, width: 420, height: 230, borderRadius: 14, overflow: 'hidden', border: '2px solid #ffffff33', opacity: p * 0.95, background: '#fff'}}>
      <Img src={staticFile(R('k37-final-events.png'))} style={{width: 640}} />
    </div>
  );
};
const ChTag: React.FC<{ch: number; y: number; at: number}> = ({ch, y, at}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: 1290, top: y, padding: '2px 12px', borderRadius: 10, background: 'rgba(10,12,20,0.95)', border: `2px solid ${C.amber}`,
    fontSize: 32, fontWeight: 750, color: C.amber, opacity: p, zIndex: 5}}>ch {ch}</div>;
};

/* ═════════════ G3 · final challenge; next video ═════════════ */
export const G3: React.FC = () => {
  const {at} = useB(4);
  return (
    <AbsoluteFill>
      <CheckpointCard until={at(2)} lines={[
        {text: 'Add an about page', path: 'app/about/page.tsx', at: 20},
        {text: 'Link to it from the header', path: 'app/layout.tsx', at: 50},
        {text: <span>A Show details button on each card: <span style={{fontFamily: MONO}}>DetailsToggle</span> (&quot;use client&quot;) inside EventCard (server)</span>,
          path: 'components/details-toggle.tsx', at: at(1)},
      ]} />
      <Seg from={at(2)}>
        <SeriesMapBig at={at(2)} />
        <Pill x={560} y={820} at={at(3)} accent={C.green}>⑂ v01-final → the V02 starter</Pill>
        <CheckChip name="v01-final" at={at(3) + 20} />
      </Seg>
    </AbsoluteFill>
  );
};
const SeriesMapBig: React.FC<{at: number}> = ({at}) => {
  const items: {t: string; s: string; state: 'done' | 'next' | 'later'}[] = [
    {t: 'V01', s: 'Getting Started', state: 'done'},
    {t: 'V02', s: 'Routing Part 1: layouts, a page per event, loading states', state: 'next'},
    {t: 'V02B', s: 'Routing Part 2', state: 'later'},
    {t: 'V03', s: 'Server and Client Components', state: 'later'},
  ];
  return (
    <div style={{position: 'absolute', left: 80, top: 160, width: 1760, display: 'flex', gap: 24, alignItems: 'stretch'}}>
      {items.map((it, i) => <MapCard key={it.t} item={it} at={at + i * 12} />)}
    </div>
  );
};
const MapCard: React.FC<{item: {t: string; s: string; state: 'done' | 'next' | 'later'}; at: number}> = ({item, at}) => {
  const p = useOn(at);
  const col = item.state === 'done' ? C.green : item.state === 'next' ? C.blue : C.dim;
  return (
    <div style={{flex: item.state === 'next' ? 1.6 : 1, height: 580, boxSizing: 'border-box', padding: 30, borderRadius: 24, border: `3px solid ${col}`, background: `${col}18`,
      opacity: p * (item.state === 'later' ? 0.7 : 1), transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 56, fontWeight: 900, color: col}}>
        {item.state === 'done' ? <Icon name="check" size={52} color={C.green} /> : null}{item.t}
      </div>
      <div style={{fontSize: 38, fontWeight: 650, marginTop: 20, lineHeight: 1.3}}>{item.s}</div>
      <div style={{fontSize: 32, color: C.dim, marginTop: 20}}>{item.state === 'done' ? 'this video' : item.state === 'next' ? 'next video · starts from v01-final' : 'later'}</div>
    </div>
  );
};

export const CH7: Record<string, React.FC> = {G1, G2, G3};
