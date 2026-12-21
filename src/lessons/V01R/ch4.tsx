/** V01R · Chapter 4 · Real data on the page (D1–D10). Script: lessons/V01/script.md "[Basics] 4". */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, MONO, Icon} from '../../theme';
import {useOn, useSceneDur} from '../../edu/kit';
import {Flow} from '../../edu/diagrams';
import {
  useB, Seg, Lbls, Deeper, Card, T, Pill, Ring, Arr, Mk, Strike, Ed, Term, Shot, ChapterCard, ConceptBand, Inset,
  CheckpointCard, BoxL, cap, pick, span, RED, GREY,
} from './kit';
import type {Ln} from './kit';

/* ───────── shared bits ───────── */
/** Wrap long terminal lines at spaces (as a narrow terminal would); the text itself is unchanged. */
const wrap = (l: string, n = 70): string[] => {
  if (l.length <= n) return [l];
  const out: string[] = [];
  let cur = '';
  for (const w of l.split(/(?<= )/)) {
    if ((cur + w).length > n && cur) { out.push(cur); cur = '  ' + w.trimStart(); } else cur += w;
  }
  if (cur) out.push(cur);
  return out;
};
const wrapAll = (ls: string[], n = 70) => ls.flatMap((l) => wrap(l, n));

/** File tree rows that appear one by one (local: rows can be added). */
type Row = {name: string; depth: number; dir?: boolean; at: number; hi?: number; note?: string};
const TreeRow: React.FC<{r: Row; y: number}> = ({r, y}) => {
  const p = useOn(r.at);
  const hp = useOn(r.hi ?? 1e9);
  return (
    <div style={{position: 'absolute', left: 90 + r.depth * 46, top: y, display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 38, opacity: p,
      transform: `translateX(${(1 - p) * -20}px)`, padding: '2px 12px', borderRadius: 10, background: hp > 0.01 ? `rgba(52,211,153,${0.22 * hp})` : undefined,
      color: r.dir ? '#E6E9F2' : '#C9CFDC', whiteSpace: 'nowrap'}}>
      <Icon name={r.dir ? 'folder' : 'file'} size={34} color={hp > 0.5 ? C.green : r.dir ? C.blue : '#6B7385'} />{r.name}{r.dir ? '/' : ''}
      {r.note && hp > 0.01 ? <span style={{fontFamily: 'inherit', fontSize: 32, color: C.green, marginLeft: 16, opacity: hp}}>← {r.note}</span> : null}
    </div>
  );
};
const Tree: React.FC<{rows: Row[]; at: number; y?: number}> = ({rows, at, y = 140}) => (
  <Card x={60} y={90} w={780} h={900} at={at} pad={20}>
    {rows.map((r, i) => <TreeRow key={r.name + i} r={r} y={y - 90 + i * 64} />)}
  </Card>
);

/** Code from lessons/V01/steps/v01-ch4-data (the real files). */
const EVENTS_TS: string[] = [
  'export type EventItem = {', '  slug: string;', '  title: string;', '  city: string;', '  date: string;', '  seatsLeft: number;', '  description: string;', '};', '',
  'export const events: EventItem[] = [', '  {', '    slug: "react-meetup",', '    title: "React Meetup",', '    city: "Bengaluru",', '    date: "Sat 14 Feb",',
  '    seatsLeft: 42,', '    description: "An evening of short talks on React patterns, plus pizza.",', '  },',
];
const TITLES = ['React Meetup', 'Next.js Workshop', 'TypeScript Night', 'Accessibility Workshop'];
const SLUGS = ['react-meetup', 'nextjs-workshop', 'typescript-night', 'accessibility-workshop'];
const CARD_TSX = (importFrom: string, h2 = '      <h2 className="font-semibold">{event.title}</h2>'): string[] => [
  `import type { EventItem } from "${importFrom}";`, '', 'export function EventCard({ event }: { event: EventItem }) {', '  return (',
  '    <article className="rounded-xl border p-4">', h2, '      <p>', '        {event.city} · {event.date}', '      </p>',
  '      <p>{event.seatsLeft} seats left</p>', '    </article>', '  );', '}',
];
/** app/events/page.tsx at D5 time: the map, before chapter 4's grid wrapper and mb-6 (added in D8). */
const PAGE_D5: string[] = [
  'import { EventCard } from "@/components/event-card";', 'import { events } from "@/lib/events";', '', 'export default function EventsPage() {', '  return (',
  '    <main className="mx-auto w-full max-w-5xl p-8">', '      <h1 className="text-3xl font-semibold">All events</h1>', '      {events.map((event) => (',
  '        <EventCard key={event.slug} event={event} />', '      ))}', '    </main>', '  );', '}',
];
/** The real v01-ch4-data page.tsx (with the grid). */
const PAGE_CH4: string[] = [
  'import { EventCard } from "@/components/event-card";', 'import { events } from "@/lib/events";', '', 'export default function EventsPage() {', '  return (',
  '    <main className="mx-auto w-full max-w-5xl p-8">', '      <h1 className="mb-6 text-3xl font-semibold">All events</h1>',
  '      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">', '        {events.map((event) => (', '          <EventCard key={event.slug} event={event} />',
  '        ))}', '      </div>', '    </main>', '  );', '}',
];

/* ═════════════ D1 · chapter card ═════════════ */
const K11_VIEW = {x: 100, y: 0, w: 900, h: 300};
export const D1: React.FC = () => (
  <ChapterCard num={4} title="Real data on the page" tier="Basics">
    <Shot src="k11-events-page.png" view={K11_VIEW} x={700} y={480} w={1000} at={20} url="localhost:3000/events" />
    <Ring x={760} y={720} w={880} h={150} at={50} color={GREY} label="no events yet" labelPos="above" />
  </ChapterCard>
);

/* ═════════════ D2 · lib/events.ts, TypeScript ═════════════ */
export const D2: React.FC = () => {
  const {at} = useB(4);
  const grey = pick('k02-create', 'TypeScript, ESLint');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Tree at={0} rows={[
          {name: 'app', depth: 0, dir: true, at: 0}, {name: 'events', depth: 1, dir: true, at: 0}, {name: 'page.tsx', depth: 2, at: 0},
          {name: 'layout.tsx', depth: 1, at: 0}, {name: 'page.tsx', depth: 1, at: 0},
          {name: 'lib', depth: 0, dir: true, at: 20, hi: 20}, {name: 'events.ts', depth: 1, at: 40, hi: 40, note: 'new'},
          {name: 'public', depth: 0, dir: true, at: 0}, {name: 'package.json', depth: 0, at: 0},
        ]} />
        <Card x={900} y={180} w={940} h={300} at={at(1)} accent={C.amber}>
          <div style={{fontFamily: MONO, fontSize: 56, fontWeight: 800}}>events.ts</div>
          <div style={{fontSize: 38, marginTop: 20}}>data only · no JSX</div>
        </Card>
        <Card x={900} y={540} w={940} h={300} at={at(1) + 20} accent={C.blue}>
          <div style={{fontFamily: MONO, fontSize: 56, fontWeight: 800, color: C.dim}}>event-card.tsx</div>
          <div style={{fontSize: 38, marginTop: 20, color: C.dim}}>.tsx = components with JSX</div>
        </Card>
      </Seg>
      <Seg from={at(2)}>
        <ConceptBand title="TypeScript" />
        <Card x={80} y={240} w={1760} h={230} at={at(2)} pad={28} style={{background: 'rgba(8,10,15,0.95)'}}>
          <div style={{fontSize: 32, color: C.dim, marginBottom: 10}}>the setup's recommended defaults (recorded)</div>
          <div style={{fontFamily: MONO, fontSize: 32, whiteSpace: 'normal', color: '#9AA3B5'}}>
            <span style={{color: C.green, fontWeight: 800, outline: `3px solid ${C.green}`, borderRadius: 6}}>✓ TypeScript</span>{grey.trim().replace(/^TypeScript/, '')}
          </div>
        </Card>
        <Seg from={at(3)}>
          <Card x={80} y={500} w={840} h={360} at={at(3)} accent={C.green}>
            <div style={{fontSize: 34, color: C.dim, marginBottom: 20}}>a value</div>
            <div style={{fontFamily: MONO, fontSize: 40}}>{'{ title: "React Meetup" }'}</div>
          </Card>
          <Card x={1000} y={500} w={840} h={360} at={at(3) + 20} accent={C.blue}>
            <div style={{fontSize: 34, color: C.dim, marginBottom: 20}}>its type</div>
            <div style={{fontFamily: MONO, fontSize: 40}}>{'{ title: string }'}</div>
          </Card>
          <Arr x1={930} y1={680} x2={990} y2={680} at={at(3) + 30} color={C.text} />
          <Pill x={830} y={900} at={at(3) + 40} accent={C.blue}>type = the shape</Pill>
        </Seg>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ D3 · EventItem, the typo ═════════════ */
const TypeFan: React.FC<{at: number}> = ({at}) => (
  <>
    <BoxL x={710} y={140} w={500} h={200} at={at} color={C.blue} title={<span style={{fontFamily: MONO}}>EventItem</span>} sub="one type" />
    {['lib/events.ts', 'components/event-card.tsx', 'app/events/page.tsx'].map((f, i) => (
      <React.Fragment key={f}>
        <Arr x1={960} y1={350} x2={300 + i * 660} y2={600} at={at + 20 + i * 12} color={C.blue} />
        <BoxL x={80 + i * 600} y={610} w={560} h={180} at={at + 30 + i * 12} color={C.text} title={<span style={{fontFamily: MONO, fontSize: 32}}>{f}</span>} />
        <Mk x={250 + i * 600} y={820} at={at + 50 + i * 12} text="checked" />
      </React.Fragment>
    ))}
  </>
);
export const D3: React.FC = () => {
  const {at} = useB(8);
  const f = useCurrentFrame();
  const typo = f >= at(4) + 20 && f < at(6) + 10;
  const lines: Ln[] = EVENTS_TS.map((l, i) => (i === 12 && typo ? {t: '    titel: "React Meetup",', bad: true} : l));
  const tsc = wrapAll(span('g2/k38-typo', '$ npx tsc --noEmit', 'exit 2'), 70);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(5)}>
        <Ed file="lib/events.ts" lines={lines} x={80} y={90} w={1760} size={30} lh={44} at={0}
          focus={[{at: 6, lines: [0, 1, 2, 3, 4, 5, 6, 7]}, {at: at(1), lines: [1]}, {at: at(2), lines: [5]}, {at: at(3), lines: [9, 10, 11, 12, 13, 14, 15, 16, 17]}, {at: at(4), lines: [12]}]} />
        <Pill x={1000} y={150} at={at(1) + 10} mono accent={C.green}>/events/react-meetup</Pill>
        <Seg from={at(3)} to={at(4)}>
          {/* one row below the slug pill, so the two never overlap (G7 r3 N1) */}
          {TITLES.map((t, i) => <Pill key={t} x={1150} y={240 + i * 90} at={at(3) + 10 + i * 10} accent={C.blue}>{t}</Pill>)}
        </Seg>
      </Seg>
      <Seg from={at(5)} to={at(6)}>
        <Term lines={tsc} y={90} h={560} size={30} at={at(5)} title="npx tsc --noEmit (TypeScript 5.9.3)" focus={[{at: at(5) + 10, line: 1}]} />
        <TypoHover at={at(5) + 20} msg={TYPO_MSG} />
        <Lbls at={at(5)} to={at(6)} labels={['observed', 'illustration', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(6)} to={at(7)}>
        <Ed file="lib/events.ts" lines={EVENTS_TS} x={80} y={90} w={1760} size={30} lh={44} at={at(6)} focus={[{at: at(6), lines: [12]}]} />
        <Mk x={1100} y={640} at={at(6) + 20} text="squiggle gone" size={44} />
      </Seg>
      <Seg from={at(7)}>
        <TypeFan at={at(7)} />
      </Seg>
    </AbsoluteFill>
  );
};

/** E5 editor view, DRAWN (no editor recording exists): the editor runs the same TypeScript check, so its hover shows the tsc message above (k38). */
const TYPO_MSG = (pick('g2/k38-typo', "error TS2561").split('error TS2561: ')[1] ?? '').trim();
const TypoHover: React.FC<{at: number; msg: string}> = ({at, msg}) => {
  const p = useOn(at);
  const squig = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='6'><path d='M0 5 Q3 0 6 3 T12 3' stroke='%23EF4444' stroke-width='2' fill='none'/></svg>")`;
  return (
    <div style={{position: 'absolute', left: 40, top: 680, width: 1840, height: 320, borderRadius: 18, border: `2px dashed ${C.faint}`, background: 'rgba(8,10,15,0.95)', opacity: p, padding: '22px 30px', boxSizing: 'border-box'}}>
      <div style={{fontSize: 32, color: C.dim}}>in the editor (drawn): the same TypeScript check, as you type</div>
      <div style={{fontFamily: MONO, fontSize: 32, marginTop: 14, whiteSpace: 'pre', fontVariantLigatures: 'none'}}>
        <span style={{color: C.dim}}>13 </span>{'    '}<span style={{color: '#FCA5A5', backgroundImage: squig, backgroundRepeat: 'repeat-x', backgroundPosition: 'bottom', paddingBottom: 6}}>titel</span>: <span style={{color: '#A5E3A0'}}>&quot;React Meetup&quot;</span>,
      </div>
      <div style={{marginTop: 14, marginLeft: 110, padding: '12px 20px', borderRadius: 10, border: '1px solid #ffffff33', background: '#1B1F2A', fontSize: 32, lineHeight: 1.3, color: '#E6E9F2', maxWidth: 1620}}>{msg}</div>
    </div>
  );
};

/* ═════════════ D4 · EventCard, props, the @ import ═════════════ */
const BuildBox: React.FC<{at: number}> = ({at}) => (
  <Card x={1000} y={560} w={840} h={300} at={at} accent={C.dim} pad={26}>
    <div style={{fontSize: 34, fontWeight: 750, color: C.dim, marginBottom: 18}}>built JavaScript</div>
    <div style={{position: 'relative', fontFamily: MONO, fontSize: 30, color: '#9AA3B5'}}>import type {'{ EventItem }'} …</div>
    <Strike x={26} y={100} w={700} at={at + 20} />
    <div style={{fontSize: 34, marginTop: 30, color: C.green}}>erased at build</div>
  </Card>
);
export const D4: React.FC = () => {
  const {at} = useB(10);
  const f = useCurrentFrame();
  const importFrom = f >= at(5) + 10 ? '@/lib/events' : '../lib/events';
  const card3: Ln[] = CARD_TSX(importFrom).map((l, i) => (i === 0 ? {t: l, n: 1} : l));
  const withGhost: Ln[] = [card3[0], {t: 'import type { EventItem } from "../../../lib/events";', ghost: true, add: at(4) + 20, del: at(5)}, ...card3.slice(1)];
  const paths = span('k03-starter-files', '"paths": {', '}');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Tree at={0} rows={[
          {name: 'app', depth: 0, dir: true, at: 0}, {name: 'components', depth: 0, dir: true, at: 20, hi: 20},
          {name: 'event-card.tsx', depth: 1, at: 40, hi: 40, note: 'new'}, {name: 'lib', depth: 0, dir: true, at: 0}, {name: 'events.ts', depth: 1, at: 0},
        ]} />
        <Card x={900} y={300} w={940} h={300} at={30} accent={C.blue}>
          <div style={{fontSize: 40, fontWeight: 750}}>one component for one card</div>
          <div style={{fontFamily: MONO, fontSize: 36, marginTop: 24, color: '#C9CFDC'}}>components/event-card.tsx</div>
        </Card>
      </Seg>
      <Seg from={at(1)} to={at(3)}>
        <ConceptBand title="Props = inputs" />
        <Card x={80} y={260} w={1760} h={170} at={at(1)} pad={30} style={{background: 'rgba(8,10,15,0.95)'}}>
          <div style={{fontFamily: MONO, fontSize: 40}}>{'<EventCard event={…} />'}</div>
        </Card>
        <Arr x1={960} y1={440} x2={960} y2={520} at={at(1) + 20} color={C.text} />
        <Ed file="components/event-card.tsx" lines={[{t: 'export function EventCard({ event }: { event: EventItem }) {', n: 3}]} x={80} y={530} w={1760} size={36} at={at(1) + 24}
          marks={[{s: '{ event }', at: at(2), color: C.green}]} />
        <Pill x={360} y={760} at={at(1) + 40} accent={C.blue}>props = inputs</Pill>
        <Pill x={360} y={860} at={at(2) + 10} accent={C.green}>{'{ event } = destructuring'}</Pill>
      </Seg>
      <Seg from={at(3)} to={at(8)}>
        <Ed file="components/event-card.tsx" lines={withGhost} x={80} y={90} w={1760} size={32} at={at(3)}
          focus={[{at: at(3), lines: [0]}, {at: at(4), lines: [0, 1]}, {at: at(5), lines: [0]}, {at: at(7), lines: [0]}]}
          marks={[{s: '"../lib/events"', at: at(4), to: at(5) + 10, color: C.amber}, {s: '"@/lib/events"', at: at(5) + 12, to: at(7), color: C.green}, {s: 'import type', at: at(7), color: C.blue}]} />
        <Seg from={at(4)} to={at(5) + 6}><Pill x={1400} y={260} at={at(4) + 30} accent={RED}>breaks when files move</Pill></Seg>
        <Pill x={1400} y={260} at={at(5) + 20} accent={C.green}>@ = project root</Pill>
        <Seg from={at(6)} to={at(7)}>
          <Card x={1000} y={560} w={840} h={300} at={at(6)} accent={C.cyan} pad={26} style={{background: 'rgba(8,10,15,0.95)'}}>
            <div style={{fontFamily: MONO, fontSize: 30, color: C.dim, marginBottom: 12}}>tsconfig.json</div>
            {paths.map((l, i) => <div key={i} style={{fontFamily: MONO, fontSize: 34, whiteSpace: 'pre', lineHeight: 1.4}}>{l}</div>)}
          </Card>
          <Lbls at={at(6)} to={at(7)} labels={['docs']} />
        </Seg>
        <Seg from={at(7)}>
          <Deeper at={at(7)} to={at(8)} />
          <BuildBox at={at(7)} />
          <Lbls at={at(7)} to={at(8)} labels={['docs']} />
        </Seg>
      </Seg>
      <Seg from={at(8)}>
        <Ed file="components/event-card.tsx" lines={CARD_TSX('@/lib/events')} x={80} y={90} w={1150} size={30} at={at(8)}
          focus={[{at: at(8) + 4, lines: [3, 4, 5, 6, 7, 8, 9, 10, 11]}]}
          marks={[{s: '{event.title}', at: at(9), color: C.amber}, {s: '{event.seatsLeft}', at: at(9) + 10, color: C.amber}]} />
        <Shot src="k17-cards-unstyled.png" view={{x: 150, y: 120, w: 300, h: 300}} x={1270} y={120} w={610} at={at(8) + 20} />
        <Pill x={1270} y={880} at={at(9) + 20} accent={C.amber}>{'{ } = JavaScript inside JSX'}</Pill>
        <Lbls at={at(8) + 20} labels={['recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ D5 · map, key ═════════════ */
const POS_W = 400;
const PosCard: React.FC<{i: number; at: number; removeAt: number; markAt: number}> = ({i, at, removeAt, markAt}) => {
  const p = useOn(at);
  const gone = useOn(removeAt);
  const removed = i === 1;
  const newIdx = i < 1 ? i : i - 1;
  const x = 80 + (removed ? i : i - (i > 1 ? gone : 0)) * (POS_W + 40);
  const idx = removed || gone < 0.5 ? i : newIdx;
  const mk = useOn(markAt);
  return (
    <div style={{position: 'absolute', left: x, top: 330, width: POS_W, height: 260, borderRadius: 18, border: `3px solid ${C.text}`, background: '#ffffff10',
      opacity: p * (removed ? 1 - gone : 1), display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 16}}>
      <div style={{fontSize: 34, fontWeight: 700, textAlign: 'center'}}>{TITLES[i]}</div>
      <div style={{fontFamily: MONO, fontSize: 32, padding: '4px 16px', borderRadius: 10, border: `2px solid ${C.amber}`}}>position {idx}</div>
      {i === 3 ? <div style={{position: 'absolute', top: -70, fontSize: 34, fontWeight: 750, color: RED, opacity: mk}}>↓ state for position 2</div> : null}
    </div>
  );
};
export const D5: React.FC = () => {
  const {at} = useB(10);
  const f = useCurrentFrame();
  const view = {x: 100, y: 70, w: 800, h: 360};
  const sc = 1840 / view.w;
  const cardY = (py: number) => 90 + 65 + (py - view.y) * sc;
  const noKey = f >= at(7) + 15 && f < at(9) + 40;
  const pageLines: Ln[] = PAGE_D5.map((l, i) => (i === 8 && noKey ? {t: '        <EventCard event={event} />', bad: true} : l));
  const keyLine = wrapAll([pick('k19-key-warning', '[ Prerender ]')], 64);
  const lint = [pick('g2/k16-lint-16.5.2', 'app/events/page.tsx'), pick('g2/k16-lint-16.5.2', 'Missing "key" prop')];
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(4)}>
        <Ed file="app/events/page.tsx" lines={PAGE_D5} x={80} y={90} w={1760} size={32} at={0}
          focus={[{at: 6, lines: [0, 1]}, {at: at(1), lines: []}, {at: at(2), lines: [7, 8, 9]}]} marks={[{s: '{events.map', at: at(2) + 10, color: C.amber}]} />
        <Seg from={at(1)} to={at(3)}>
          <Inset x={80} y={770} w={1760} h={230} at={at(1)} title="map">
            <div style={{fontFamily: MONO, fontSize: 38}}>{'[a, b, c].map(x => card(x))'}<span style={{color: C.dim}}>  →  </span>{'[card a, card b, card c]'}</div>
          </Inset>
        </Seg>
        <Seg from={at(3)} to={at(4)}>
          <Card x={80} y={770} w={1760} h={230} at={at(3)} pad={22} style={{background: 'rgba(8,10,15,0.96)'}}>
            {TITLES.map((t, i) => (
              <div key={t} style={{position: 'relative', fontFamily: MONO, fontSize: 30, lineHeight: '44px', color: '#FCA5A5'}}>
                {`<EventCard event={events[${i}]} />`}
              </div>
            ))}
            <Strike x={22} y={44} w={700} at={at(3) + 15} />
            <Strike x={22} y={88} w={700} at={at(3) + 20} />
            <Strike x={22} y={132} w={700} at={at(3) + 25} />
            <Strike x={22} y={176} w={700} at={at(3) + 30} />
            <div style={{position: 'absolute', left: 900, top: 70, fontSize: 38, fontWeight: 700, color: C.green}}>→ one map line, any number</div>
          </Card>
        </Seg>
      </Seg>
      <Seg from={at(4)} to={at(6)}>
        <Shot src="k17-cards-unstyled.png" view={view} x={40} y={90} w={1840} at={at(4)} />
        <Pill x={1100} y={140} at={at(5)} mono accent={C.amber}>key={'{event.slug}'}</Pill>
        {SLUGS.map((s, i) => <Pill key={s} x={1060} y={cardY(136 + i * 72) - 4} at={at(5) + 20 + i * 8} mono accent={C.blue} size={32}>{s}</Pill>)}
        <Lbls at={at(4)} to={at(6)} labels={['recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(6)} to={at(7)}>
        <T x={80} y={150} at={at(6)} size={44}>Key = position? Remove the second card:</T>
        {[0, 1, 2, 3].map((i) => <PosCard key={i} i={i} at={at(6) + i * 6} removeAt={at(6) + 60} markAt={at(6) + 90} />)}
        <T x={80} y={680} at={at(6) + 100} size={40} color={RED}>positions shift: state lands on the wrong card</T>
        <T x={80} y={760} at={at(6) + 130} size={40} color={C.green}>a slug never shifts</T>
        <Lbls at={at(6)} to={at(7)} labels={['docs']} />
      </Seg>
      <Seg from={at(7)} to={at(8)}>
        <Ed file="app/events/page.tsx" lines={pageLines} x={80} y={90} w={1760} size={32} at={at(7)} focus={[{at: at(7), lines: [8]}]} />
        <Shot src="k17-cards-unstyled.png" view={{x: 100, y: 70, w: 600, h: 260}} x={1120} y={600} w={720} at={at(7) + 30} />
        <Mk x={1120} y={540} at={at(7) + 40} text="page looks the same" />
      </Seg>
      <Seg from={at(8)}>
        <Term title="Browser console (recorded)" lines={keyLine} y={90} h={430} size={32} at={at(8)} focus={[{at: at(8) + 10, line: 0}]} />
        <Pill x={1500} y={110} at={at(8) + 20} accent={RED}>error, not warning</Pill>
        <Lbls at={at(8)} to={at(9)} labels={['dev', 'observed', 'recorded on 16.5.1']} />
        <Seg from={at(9)}>
          <Term title="npm run lint" lines={lint} y={560} h={300} size={30} at={at(9)} />
          <Ed file="app/events/page.tsx" lines={[{t: '        <EventCard key={event.slug} event={event} />', n: 9}]} x={80} y={880} w={1760} size={30} at={at(9) + 40}
            marks={[{s: 'key={event.slug}', at: at(9) + 50, color: C.green}]} />
          <Lbls at={at(9)} labels={['observed', 'Next 16.5.2']} />
        </Seg>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ D6 · a number where text belongs ═════════════ */
export const D6: React.FC = () => {
  const {at} = useB(3);
  const f = useCurrentFrame();
  const bad = f >= 20 && f < at(2) + 30;
  const lines: Ln[] = EVENTS_TS.slice(9).map((l, i) => (i === 0 ? {t: l, n: 10} : i === 5 && bad ? {t: '    date: 14,', bad: true} : l));
  const view = {x: 120, y: 80, w: 700, h: 320};
  const sc = 1840 / view.w;
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Ed file="lib/events.ts" lines={lines} x={80} y={130} w={1760} size={34} at={0} focus={[{at: 20, lines: [5]}]} />
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <Shot src="k30-type-error-dev.png" view={view} x={40} y={90} w={1840} at={at(1)} />
        <Ring x={40 + (172 - view.x) * sc} y={90 + 65 + (188 - view.y) * sc} w={120 * sc} h={28 * sc} at={at(1) + 20} color={C.amber} label="no dialog" labelPos="right" />
        <Lbls at={at(1)} to={at(2)} labels={['dev', 'observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(2)}>
        <Ed file="lib/events.ts" lines={lines} x={80} y={130} w={1760} size={34} at={at(2)} focus={[{at: at(2) + 30, lines: [5]}]} />
        <Pill x={1100} y={400} at={at(2) + 10} accent={C.amber}>who stops it? → chapter 6</Pill>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ D7 · where did the log print? ═════════════ */
const PAGE_LOG = (addAt: number, delAt: number): Ln[] => [
  ...PAGE_D5.slice(0, 4).map((l) => l as Ln),
  {t: '  console.log("rendering EventsPage");', add: addAt, del: delAt},
  ...PAGE_D5.slice(4),
];
const ConsolePane: React.FC<{at: number; lineAt: number; badgeAt: number}> = ({at, lineAt, badgeAt}) => {
  const p = useOn(at);
  const lp = useOn(lineAt);
  const bp = useOn(badgeAt);
  return (
    <div style={{position: 'absolute', left: 40, top: 90, width: 900, height: 600, borderRadius: 18, overflow: 'hidden', border: '1px solid #ffffff22', background: '#fff', opacity: p}}>
      <div style={{height: 60, background: '#F1F3F4', display: 'flex', alignItems: 'center', paddingLeft: 22, fontSize: 32, color: '#333', fontWeight: 650}}>Console</div>
      <div style={{padding: '20px 22px', opacity: lp, display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 32, color: '#111',
        transform: `scale(${1 + 0.25 * lp})`, transformOrigin: 'left center'}}>
        <span style={{padding: '2px 10px', borderRadius: 4, background: '#e6e6e6', outline: bp > 0.5 ? `4px solid ${C.blue}` : undefined}}>Prerender</span>rendering EventsPage
      </div>
    </div>
  );
};
export const D7: React.FC = () => {
  const {at} = useB(7);
  const k20 = [pick('k20-console-log', 'rendering EventsPage'), pick('k20-console-log', ' GET /events 200')];
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Ed file="app/events/page.tsx" lines={PAGE_LOG(16, 1e9)} x={80} y={90} w={1760} size={32} at={0} focus={[{at: 20, lines: [4]}]} />
      </Seg>
      <Seg from={at(1)} to={at(6)}>
        <ConsolePane at={at(1)} lineAt={at(3)} badgeAt={at(4)} />
        <Term title="Terminal · npm run dev" lines={k20.map((t) => ({t, at: at(2)}))} x={980} y={90} w={900} h={600} size={30} at={at(1)} focus={[{at: at(2) + 6, line: 0}]} />
        <Lbls at={at(2)} to={at(6)} labels={['dev', 'observed', 'recorded on 16.5.1']} />
        <Seg from={at(4)} to={at(5)}>
          <Pill x={80} y={740} at={at(4)} accent={C.blue}>Prerender = the server ran this</Pill>
          <Pill x={80} y={850} at={at(4) + 20} accent={GREY}>browser copy: development only</Pill>
        </Seg>
        <Seg from={at(5)}>
          <BoxL x={80} y={730} w={820} h={130} at={at(5)} color={C.blue} title="server code → terminal" size={36} />
          <BoxL x={1000} y={730} w={840} h={130} at={at(5) + 15} color={C.green} title="browser code → browser console" size={36} />
          <Pill x={760} y={890} at={at(5) + 30} accent={C.dim}>chapter 5</Pill>
        </Seg>
      </Seg>
      <Seg from={at(6)}>
        <Ed file="app/events/page.tsx" lines={PAGE_LOG(0, at(6) + 40)} x={80} y={90} w={1760} size={32} at={at(6)} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ D8 · Tailwind, the grid ═════════════ */
const Device: React.FC<{x: number; w: number; h: number; cols: number; label: string; at: number; lit: number}> = ({x, w, h, cols, label, at, lit}) => {
  const p = useOn(at);
  const lp = useOn(lit);
  const col = lp > 0.5 ? C.green : C.dim;
  return (
    <div style={{position: 'absolute', left: x, top: 900 - h, width: w, height: h, borderRadius: 24, border: `5px solid ${col}`, boxSizing: 'border-box', padding: 20, opacity: p,
      display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14, alignContent: 'start'}}>
      {Array.from({length: 4}).map((_, i) => <div key={i} style={{height: 70, borderRadius: 10, border: `3px solid ${col}`}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: -70, textAlign: 'center', fontSize: 36, fontWeight: 700}}>{label}</div>
    </div>
  );
};
const Devices: React.FC<{at: number; lit: [number, number, number]}> = ({at, lit}) => (
  <>
    <Device x={140} w={300} h={560} cols={1} label="phone · 1" at={at} lit={lit[0]} />
    <Device x={560} w={520} h={440} cols={2} label="tablet · 2" at={at + 8} lit={lit[1]} />
    <Device x={1180} w={660} h={420} cols={3} label="laptop · 3" at={at + 16} lit={lit[2]} />
  </>
);
const ClassLabel: React.FC<{y: number; at: number; cls: string; job: string}> = ({y, at, cls, job}) => (
  <Pill x={1260} y={y} at={at} accent={C.cyan} size={32}><span style={{fontFamily: MONO}}>{cls}</span> · {job}</Pill>
);
export const D8: React.FC = () => {
  const {at} = useB(10);
  const css = [...span('k03-starter-files', '@import "tailwindcss";', '--foreground'), '…'];
  const cardD8: Ln[] = CARD_TSX('@/lib/events').map((l, i) => (i === 5 ? {t: '      <h2>{event.title}</h2>', swap: {at: at(3) + 50, t: l}} : l));
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Ed file="app/globals.css" lines={css} x={80} y={90} w={1760} size={34} at={0} focus={[{at: 8, lines: [0]}]} />
        <Seg from={at(1)}>
          <Inset x={80} y={560} w={1760} h={420} at={at(1)} title="Tailwind: tiny classes, one job each">
            {[['rounded-xl', 'rounds the corners'], ['border', 'adds a thin border'], ['p-4', 'adds space inside']].map(([c, j]) => (
              <div key={c} style={{display: 'flex', gap: 30, fontSize: 38, margin: '14px 0'}}><span style={{fontFamily: MONO, width: 300}}>{c}</span><span>{j}</span></div>
            ))}
          </Inset>
        </Seg>
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <BoxL x={100} y={250} w={820} h={360} at={at(2)} color={RED} title={<span style={{fontFamily: MONO}}>{'class="…"'}</span>} sub="reserved word in JavaScript" />
        <BoxL x={1000} y={250} w={820} h={360} at={at(2) + 20} color={C.green} title={<span style={{fontFamily: MONO}}>{'className="…"'}</span>} sub="the JSX spelling" />
        <Strike x={260} y={410} w={500} at={at(2) + 10} />
        <Pill x={760} y={700} at={at(2) + 40} accent={C.green}>JSX spelling</Pill>
      </Seg>
      <Seg from={at(3)} to={at(6)}>
        <Ed file="components/event-card.tsx" lines={cardD8} x={80} y={90} w={1150} size={30} at={at(3)} focus={[{at: at(3), lines: [4, 5]}]}
          marks={[{s: 'rounded-xl', at: at(3) + 10, color: C.cyan}, {s: 'font-semibold', at: at(3) + 60, color: C.cyan}]} />
        <ClassLabel y={150} at={at(3) + 10} cls="rounded-xl" job="corners" />
        <ClassLabel y={240} at={at(3) + 20} cls="border" job="thin border" />
        <ClassLabel y={330} at={at(3) + 30} cls="p-4" job="space inside" />
        <ClassLabel y={420} at={at(3) + 60} cls="font-semibold" job="bold title" />
        <Seg from={at(4)}>
          <Pill x={1260} y={620} at={at(4)} accent={C.blue}>only used classes reach the CSS</Pill>
          <Lbls at={at(4)} labels={['docs']} />
        </Seg>
        <Seg from={at(5)}>
          <Shot src="k18-grid-laptop.png" view={{x: 150, y: 140, w: 340, h: 130}} x={1260} y={720} w={580} at={at(5)} />
          <Pill x={80} y={830} at={at(5) + 10} accent={C.amber}>Tailwind 4: border colour = currentColor</Pill>
        </Seg>
      </Seg>
      <Seg from={at(6)} to={at(7)}>
        <Devices at={at(6)} lit={[1e9, 1e9, 1e9]} />
      </Seg>
      <Seg from={at(7)} to={at(9)}>
        <Ed file="app/events/page.tsx" lines={PAGE_CH4} x={80} y={90} w={1760} size={30} lh={42} at={at(7)} focus={[{at: at(7), lines: [6, 7]}]}
          marks={[{s: 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3', at: at(7) + 10, color: C.amber}, {s: 'mb-6', at: at(7) + 10, color: C.cyan}]} />
        <Pill x={1150} y={250} at={at(7) + 40} accent={C.amber} mono>sm: from 640 px</Pill>
        <Pill x={1150} y={340} at={at(7) + 60} accent={C.amber} mono>lg: from 1024 px</Pill>
        <Seg from={at(8)}>
          {/* opaque sheet under the wireframes, so they never sit on code lines 13-15 (G7 r1 #25) */}
          <DevSheet at={at(8)} />
          <div style={{position: 'absolute', left: 0, top: 280, width: 1920, height: 820, transform: 'scale(0.82)', transformOrigin: '50% 100%'}}>
            <Devices at={at(8)} lit={[at(8), at(8) + 40, at(8) + 80]} />
          </div>
        </Seg>
        <Lbls at={at(7)} to={at(9)} labels={['docs']} />
      </Seg>
      <Seg from={at(9)}>
        <Shot src="k18-grid-laptop.png" view={{x: 150, y: 90, w: 980, h: 300}} x={40} y={150} w={940} at={at(9)} />
        <Shot src="k18-grid-tablet.png" view={{x: 0, y: 60, w: 800, h: 520}} natural={800} x={1010} y={150} w={500} at={at(9) + 20} url="tablet · 800 px" />
        <Shot src="k18-grid-phone.png" view={{x: 0, y: 60, w: 390, h: 740}} natural={390} x={1540} y={150} w={340} at={at(9) + 40} url="390 px" />
        <Mk x={300} y={620} at={at(9) + 10} text="laptop · 3 columns" />
        <Mk x={1040} y={720} at={at(9) + 30} text="tablet · 2" />
        <Lbls at={at(9)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};

const DevSheet: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: 40, right: 40, top: 676, bottom: 0, borderRadius: '22px 22px 0 0', background: '#080A0F',
    border: `2px solid ${C.faint}`, borderBottom: 'none', opacity: p, transform: `translateY(${(1 - p) * 30}px)`}} />;
};

/* ═════════════ D9 · view page source ═════════════ */
const FLOW_ROWS = [
  {label: 'Next.js', step: 1, stages: [{text: 'browser asks'}, {text: 'events.ts', role: 'server' as const, step: 1, mono: true}, {text: 'EventsPage', role: 'server' as const, step: 1},
    {text: 'HTML', role: 'server' as const, step: 1}], container: {label: 'server', role: 'server' as const, from: 1, to: 3, step: 1}},
  {label: 'React app', step: 2, stages: [{text: 'HTML (empty)', role: 'inactive' as const}, {text: 'JavaScript', role: 'waiting' as const}, {text: 'render', role: 'client' as const},
    {text: 'events', role: 'client' as const}]},
];
const SourceMenu: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 460, borderRadius: 12, background: '#F4F4F5', color: '#111', boxShadow: '0 20px 50px -10px #000', opacity: p,
      padding: '10px 0', fontSize: 36, zIndex: 30}}>
      {['Back', 'Reload', 'View Page Source', 'Inspect'].map((t) => (
        <div key={t} style={{padding: '10px 26px', background: t === 'View Page Source' ? '#DBEAFE' : undefined, fontWeight: t === 'View Page Source' ? 750 : 400}}>{t}</div>
      ))}
    </div>
  );
};
const SrcPane: React.FC<{x: number; at: number; title: string; lines: string[]; accent: string; label: string; mark: string}> = ({x, at, title, lines, accent, label, mark}) => (
  <>
    <Term title={title} lines={lines} x={x} y={90} w={900} h={760} size={30} at={at} marks={[{s: mark, at: at + 20, color: accent}]} />
    <Pill x={x + 30} y={880} at={at + 30} accent={accent}>{label}</Pill>
  </>
);
export const D9: React.FC = () => {
  const {at} = useB(8);
  const h2line = wrapAll([pick('k21-view-source', 'context:  font-semibold">All events</h1>')], 46);
  const script = wrapAll([pick('k21-view-source', 'context: "article')], 46);
  const react = cap('hook/raw-html-react-vite.html').map((l) => l.trim()).filter((l) => /<body|<div id="root"|<\/body|<script type="module"|<title/.test(l));
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Shot src="k18-grid-laptop.png" view={{x: 100, y: 0, w: 1000, h: 400}} x={40} y={90} w={1840} at={0} />
        <SourceMenu x={900} y={420} at={20} />
        <Lbls at={0} to={at(1)} labels={['recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <ConceptBand title="View page source = the HTML as it arrived" />
        <Flow x={120} y={220} w={1680} h={780} beats={{1: at(1)}} rows={FLOW_ROWS} rowH={240} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <Term title="view-source:localhost:3000/events · search: React Meetup" lines={h2line} y={90} h={600} size={32} at={at(2)}
          marks={[{s: 'React Meetup', at: at(2) + 20, color: C.blue}]} focus={[{at: at(2) + 10, line: 2}]} />
        <Lbls at={at(2)} to={at(3)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <SrcPane x={40} at={at(3)} title="Next.js · page source" lines={h2line} accent={C.blue} label="events in the HTML" mark="React Meetup" />
        <SrcPane x={980} at={at(3) + 10} title="React (Vite) · page source" lines={react} accent={C.amber} label="empty until JavaScript runs" mark='<div id="root"></div>' />
      </Seg>
      <Seg from={at(4)} to={at(7)}>
        <Flow x={120} y={110} w={1680} h={700} beats={{1: 0, 2: at(4)}} rows={FLOW_ROWS} rowH={240} />
        <Seg from={at(5)} to={at(6)}>
          <Card x={120} y={830} w={1680} h={170} at={at(5)} pad={26}>
            <div style={{display: 'flex', alignItems: 'center', gap: 26, fontSize: 38, fontWeight: 650}}>
              <Icon name="search" size={48} color={C.blue} />a page reader without JavaScript sees the events
              <span style={{marginLeft: 'auto', color: C.dim}}>chapter 7</span>
            </div>
          </Card>
          <Mk x={1420} y={760} at={at(5) + 20} text="Next.js HTML" />
        </Seg>
        <Seg from={at(6)}>
          <SavePulse at={at(6)} />
        </Seg>
      </Seg>
      <Seg from={at(7)}>
        <Term title="view-source · second match" lines={script} y={90} h={640} size={32} at={at(7)} marks={[{s: 'React Meetup', at: at(7) + 20, color: C.violet}]} />
        <Pill x={80} y={780} at={at(7) + 30} accent={C.violet} mono>inside a self.__next_f.push script</Pill>
        <Pill x={80} y={890} at={at(7) + 50} accent={C.amber}>not a heading: why twice?</Pill>
        <Lbls at={at(7)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};
const SavePulse: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, f - at) / 5) * Math.max(0, 1 - (f - at) / 60);
  return (
    <div style={{position: 'absolute', left: 120, top: 830, width: 1680, height: 170, display: 'flex', alignItems: 'center', gap: 30, opacity: p}}>
      <span style={{padding: '12px 28px', borderRadius: 999, border: `3px solid ${C.amber}`, fontSize: 40, fontWeight: 750, transform: `scale(${pulse})`}}>? Save dead?</span>
      <span style={{fontSize: 38}}>the button needs more than HTML</span>
      <span style={{marginLeft: 'auto', fontSize: 38, color: C.dim}}>chapter 5</span>
    </div>
  );
};

/* ═════════════ D10 · checkpoint + takeaway ═════════════ */
const RecapRow: React.FC<{i: number; at: number; text: string; side: React.ReactNode}> = ({i, at, text, side}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: 80, top: 200 + i * 260, width: 1760, height: 236, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', boxSizing: 'border-box',
      borderRadius: 20, background: 'rgba(255,255,255,0.05)', border: '1px solid #ffffff22', opacity: p, transform: `translateX(${(1 - p) * -24}px)`}}>
      <Icon name="check" size={52} color={C.green} />
      <div style={{flex: 1, fontSize: 44, fontWeight: 650}}>{text}</div>
      <div style={{width: 560, height: 190, borderRadius: 12, overflow: 'hidden', position: 'relative', background: '#0B0E14', border: '1px solid #ffffff22'}}>{side}</div>
    </div>
  );
};
export const D10: React.FC = () => {
  const {at} = useB(3);
  const dur = useSceneDur();
  const step = Math.max(30, (dur - at(2) - 60) / 4);
  const price = wrapAll(span('g2/k38-typo', 'TS2353', 'exit 2'), 70);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <CheckpointCard lines={[{text: <>Add <span style={{fontFamily: MONO}}>price: 499</span> to the first event only</>, path: 'lib/events.ts'},
          {text: 'What does TypeScript say?'}]} />
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <Term title="npx tsc --noEmit" lines={['$ npx tsc --noEmit', ...price]} y={90} h={420} size={30} at={at(1)} focus={[{at: at(1) + 10, line: 1}]} />
        <Ed file="lib/events.ts" lines={[{t: 'export type EventItem = {', n: 1}, '  …', '  seatsLeft: number;', '  description: string;',
          {t: '  price?: number;', add: at(1) + 60}, '};']} x={80} y={540} w={1100} size={32} at={at(1) + 40} />
        <Pill x={1240} y={760} at={at(1) + 70} accent={C.green} mono>? = optional</Pill>
        <Mk x={1240} y={860} at={at(1) + 90} text={pick('g2/k38-typo', 'exit 0')} />
        <Lbls at={at(1)} to={at(2)} labels={['observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(2)}>
        <T x={80} y={80} at={at(2)} size={60} weight={820}>Takeaway</T>
        <RecapRow i={0} at={at(2) + 10} text="Types describe your data" side={
          <div style={{padding: 16, fontFamily: MONO, fontSize: 32, color: '#FCA5A5', lineHeight: 1.3}}>{'error TS2561 …'}<br />{"Did you mean 'title'?"}</div>} />
        <RecapRow i={1} at={at(2) + 10 + step} text="map + a stable key turn data into cards" side={
          <Shot src="k18-grid-laptop.png" view={{x: 150, y: 140, w: 980, h: 245}} x={0} y={-65} w={560} />} />
        <RecapRow i={2} at={at(2) + 10 + step * 2} text="The @ sign keeps imports short" side={
          <div style={{padding: 16, fontFamily: MONO, fontSize: 32, lineHeight: 1.3}}>{'import type …'}<br />{'from "@/lib/events"'}</div>} />
        <CheckTag at={at(2) + 10 + step * 3} />
      </Seg>
    </AbsoluteFill>
  );
};
const CheckTag: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', right: 60, top: 90, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 22px', borderRadius: 12, background: 'rgba(10,12,20,0.85)',
      border: `2px solid ${C.faint}`, fontSize: 32, opacity: p}}>
      <Icon name="check" size={30} color={C.green} /><span style={{color: C.dim}}>checkpoint:</span><span style={{fontFamily: MONO, fontWeight: 700}}>v01-ch4-data</span>
    </div>
  );
};

export const CH4: Record<string, React.FC> = {D1, D2, D3, D4, D5, D6, D7, D8, D9, D10};
