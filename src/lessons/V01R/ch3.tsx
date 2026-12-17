/** V01R · Chapter 3 · One layout, two pages, and Link (L1–L7). Script: lessons/V01/script.md "[Basics] 3". */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, MONO} from '../../theme';
import {useOn} from '../../edu/kit';
import {Nest, Nav} from '../../edu/diagrams';
import {
  useB, Seg, Lbls, Deeper, Card, T, Pill, Ring, Arr, Mk, Ed, Term, Shot, Frame, ChapterCard, ConceptBand, Inset,
  Takeaway, BoxL, cap, pick, Pointer, RED, GREY,
} from './kit';
import type {Ln} from './kit';

/* ───────── shared bits ───────── */
const HEADER_VIEW = {x: 100, y: 0, w: 700, h: 300};
/** Screen point of a capture pixel inside a Shot at (x0, y0, w) showing `view` (address bar ≈ 65 px). */
const pt = (view: {x: number; y: number; w: number}, x0: number, y0: number, w: number, px: number, py: number): [number, number] =>
  [x0 + (px - view.x) * (w / view.w), y0 + 65 + (py - view.y) * (w / view.w)];

/** k14: the recorded requests of the temporary <a href="/events"> click (dev), counted by type. */
const K14 = cap('k14-a-vs-link');
const aStart = K14.findIndex((l) => l.includes('(temporary)'));
const aEnd = K14.findIndex((l, i) => i > aStart && l.includes('"linkOuterHTML"'));
const aRows = K14.slice(aStart, aEnd);
const A_DOCS = aRows.find((l) => l.includes('"documentRequests"')) ?? '';
const count = (t: string) => aRows.filter((l) => l.includes(`"${t} GET`)).length;
const ASSETS = {css: count('Stylesheet'), font: count('Font'), script: count('Script')};

/** Bottom evidence panel under a Nav diagram (y 720-1000). */
const Evidence: React.FC<{at: number; title: string; lines: string[]; accent?: string}> = ({at, title, lines, accent = C.blue}) => (
  <Card x={120} y={720} w={1680} h={280} at={at} accent={accent} pad={22} style={{background: 'rgba(8,10,15,0.95)'}}>
    <div style={{fontSize: 32, fontWeight: 750, color: accent, marginBottom: 10}}>{title}</div>
    {lines.map((l, i) => <div key={i} style={{fontFamily: MONO, fontSize: 30, lineHeight: '44px', whiteSpace: 'pre', color: '#E6E9F2', fontVariantLigatures: 'none'}}>{l}</div>)}
  </Card>
);

/* ═════════════ L1 · chapter card ═════════════ */
const MiniPage: React.FC<{x: number; at: number; url: string; text: string}> = ({x, at, url, text}) => (
  <Frame x={x} y={720} w={540} h={200} at={at} url={url}>
    <div style={{padding: '24px 30px', fontSize: 40, fontWeight: 750}}>{text}</div>
  </Frame>
);
const TypedUrl: React.FC<{x: number; at: number; full: string; text: string}> = ({x, at, full, text}) => {
  const f = useCurrentFrame();
  const shown = full.slice(0, Math.max(0, Math.floor((f - at) * 1.2)));
  return <MiniPage x={x} at={at} url={shown || ' '} text={text} />;
};
export const L1: React.FC = () => (
  <ChapterCard num={3} title="One layout, two pages, and Link" tier="Basics">
    <TypedUrl x={700} at={30} full="localhost:3000/" text="Event Desk" />
    <TypedUrl x={1300} at={80} full="localhost:3000/events" text="All events" />
  </ChapterCard>
);

/* ═════════════ L2 · the root layout ═════════════ */
const LAYOUT_A: Ln[] = [
  {t: 'export default function RootLayout({ children }: LayoutProps<"/">) {', n: 20},
  '  return (',
  '    <html',
  '      lang="en"',
  '      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}',
  '    >',
  '      <body className="min-h-full flex flex-col">',
  '        <header className="border-b">',
  '          <nav className="mx-auto flex w-full max-w-5xl gap-4 px-8 py-4">',
  '            <a href="/">Home</a>',
  '            <a href="/events">Events</a>',
  '          </nav>',
  '        </header>',
  '        {children}',
  '      </body>',
  '    </html>',
  '  );',
  '}',
];
const Drift: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const changed = f >= at + 40;
  return (
    <>
      {[0, 1].map((i) => (
        <BoxL key={i} x={200 + i * 820} y={200} w={700} h={600} at={at + i * 8} color={C.dim} />
      ))}
      <HeaderCopy x={230} at={at} color={changed ? C.amber : C.text} file="app/page.tsx" />
      <HeaderCopy x={1050} at={at + 8} color={C.text} file="app/events/page.tsx" />
      <T x={430} y={560} at={at + 40} size={34} color={C.amber}>edited here</T>
      <T x={1230} y={560} at={at + 40} size={34} color={C.dim}>forgotten here</T>
      <Pill x={760} y={860} at={at + 60} accent={RED}>drift: copies stop matching</Pill>
    </>
  );
};
const HeaderCopy: React.FC<{x: number; at: number; color: string; file: string}> = ({x, at, color, file}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: 230, width: 640, opacity: p}}>
      <div style={{fontFamily: MONO, fontSize: 32, color: C.dim, marginBottom: 16}}>{file}</div>
      <div style={{height: 80, borderRadius: 12, border: `3px solid ${color}`, background: `${color}22`, display: 'flex', alignItems: 'center', paddingLeft: 24,
        fontSize: 36, fontWeight: 700}}>header copy · Home · Events</div>
      <div style={{marginTop: 24, height: 120, borderRadius: 12, border: `2px dashed ${C.dim}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 34, color: C.dim}}>page content</div>
    </div>
  );
};
export const L2: React.FC = () => {
  const {at} = useB(6);
  const mid = at(2) + Math.round((at(3) - at(2)) / 2);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <ConceptBand title="The shape of every page" />
        <BoxL x={260} y={240} w={1400} h={740} at={6} color={C.text} title="<html>" size={44} />
        <BoxL x={330} y={340} w={1260} h={180} at={20} color={C.cyan} title="<head>" sub="information about the page" size={40} />
        <BoxL x={330} y={560} w={1260} h={380} at={34} color={C.green} title="<body>" sub="what you see" size={40} />
      </Seg>
      <Seg from={at(1)} to={at(4)}>
        <Nest x={120} y={110} w={1680} h={880}
          beats={{1: at(1), 2: at(2), 2.5: mid, 3: at(3)}}
          root={{label: 'root layout', file: 'app/layout.tsx', step: 1, header: {text: 'header · Home · Events', step: 3},
            children: [{label: 'children', kind: 'slot', step: 1, swap: [{text: 'app/page.tsx', step: 2}, {text: 'app/events/page.tsx', step: 2.5}]}]}} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Drift at={at(4)} />
      </Seg>
      <Seg from={at(5)}>
        <Ed file="app/layout.tsx" lines={LAYOUT_A} x={80} y={90} w={1760} size={30} lh={45} at={at(5)} focus={[{at: at(5) + 4, lines: [7, 8, 9, 10, 11, 12]}]} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ L3 · plain <a>: the whole page reloads ═════════════ */
const DevtoolsInset: React.FC<{at: number}> = ({at}) => (
  <Inset x={120} y={560} w={1680} h={440} at={at} title="Developer tools · Network">
    <div style={{display: 'flex', gap: 18, alignItems: 'center', fontSize: 36, fontWeight: 700}}>
      <StepChip at={at + 10}>right click</StepChip><span style={{color: C.dim}}>→</span>
      <StepChip at={at + 40}>Inspect</StepChip><span style={{color: C.dim}}>→</span>
      <StepChip at={at + 70}>Network tab</StepChip>
    </div>
    <div style={{marginTop: 30, display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', border: `2px solid ${C.faint}`, borderRadius: 12, fontSize: 34}}>
      {['Name', 'Type', 'Size'].map((h) => <div key={h} style={{padding: '12px 20px', fontWeight: 750, borderBottom: `2px solid ${C.faint}`}}>{h}</div>)}
      <div style={{padding: '12px 20px', color: C.dim, gridColumn: '1 / 4'}}>every file the browser fetched, one row each</div>
    </div>
  </Inset>
);
const StepChip: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const p = useOn(at);
  return <span style={{padding: '8px 22px', borderRadius: 999, border: `2px solid ${p > 0.5 ? C.cyan : C.faint}`, background: p > 0.5 ? `${C.cyan}26` : 'transparent'}}>{children}</span>;
};
/** Illustration of a bigger page: a sidebar and a half-filled form drawn over the Nav page box. */
const BigApp: React.FC<{at: number; lostAt: number}> = ({at, lostAt}) => {
  const p = useOn(at);
  const lost = useOn(lostAt);
  const field = (label: string, value: string, i: number) => (
    <div key={label} style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12}}>
      <span style={{width: 150, fontSize: 32, color: C.dim}}>{label}</span>
      <span style={{width: 300, height: 48, borderRadius: 8, border: `2px solid ${lost > 0.5 ? RED : C.text}`, fontSize: 32, paddingLeft: 12, lineHeight: '46px',
        color: C.text, opacity: i === 2 ? 0.5 : 1}}>{lost > 0.5 ? '' : value}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 156, top: 282, width: 748, height: 208, display: 'flex', gap: 16, opacity: p, background: 'rgba(8,10,15,0.96)', borderRadius: 14,
      border: `2px dashed ${C.dim}`, padding: 12, boxSizing: 'border-box'}}>
      <div style={{width: 170, borderRadius: 10, background: '#ffffff12', fontSize: 32, color: C.dim, padding: 10}}>sidebar</div>
      <div style={{flex: 1, paddingTop: 4}}>{field('name', 'Asha', 0)}{field('email', 'asha@', 1)}{field('note', '', 2)}</div>
      {lost > 0.01 ? <div style={{position: 'absolute', right: 14, top: 12, opacity: lost}}><Pill x={0} y={0} at={lostAt} accent={RED} size={32}>lost on reload</Pill></div> : null}
    </div>
  );
};
export const L3: React.FC = () => {
  const {at} = useB(8);
  const sx = 40, sy = 90, sw = 1840;
  const evPt = pt(HEADER_VIEW, sx, sy, sw, 243, 40);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Shot src="k36-final-home.png" view={HEADER_VIEW} x={sx} y={sy} w={sw} at={0} url="localhost:3000/" swaps={[{src: 'k11-events-page.png', at: at(0) + 70}]} />
        <Pointer stops={[{at: at(0) + 50, x: evPt[0] + 10, y: evPt[1] + 40}]} until={at(1)} />
        <Seg from={at(1)} to={at(2)}><DevtoolsInset at={at(1)} /></Seg>
        <Lbls at={0} to={at(2)} labels={['recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(2)}>
        <Nav x={120} y={90} w={1680} h={860} beats={{1: at(2)}} steps={{full: 1}} pages={['/', '/events']} links={['Home', 'Events']} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <Evidence at={at(2)} title={'Network after clicking a plain <a href="/events"> (recorded, dev)'} lines={[A_DOCS, pick('k14-a-vs-link', '"GET /events"'), '  type: Document']} />
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <Evidence at={at(3)} title={`…then ${ASSETS.css + ASSETS.font + ASSETS.script} more files, fetched again (recorded, dev)`}
          lines={[`css     ${ASSETS.css}`, `font    ${ASSETS.font}`, `script  ${ASSETS.script}`]} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Evidence at={at(4)} title="Also recorded on that click" accent={RED}
          lines={[pick('k14-a-vs-link', '"executionContextsCleared": 2'), pick('k14-a-vs-link', '"headerMarker": "GONE (new header element)"')]} />
        <Ring x={146} y={166} w={768} h={92} at={at(4) + 30} color={RED} label="discarded" labelPos="right" />
      </Seg>
      <Lbls at={at(2)} to={at(5)} labels={['dev', 'observed', 'recorded on 16.5.1']} />
      <Seg from={at(5)} to={at(7)}>
        <BigApp at={at(5)} lostAt={at(6)} />
        <Card x={120} y={720} w={1680} h={280} at={at(5)} pad={30}>
          <div style={{fontSize: 40, fontWeight: 700}}>A real app: a sidebar, a half-filled form…</div>
          <ShowAfter at={at(6)}><div style={{fontSize: 40, marginTop: 24, color: '#FCA5A5'}}>…every click reloads everything, and the form loses what people typed.</div></ShowAfter>
        </Card>
        <Lbls at={at(5)} to={at(7)} labels={['illustration']} />
      </Seg>
      <Seg from={at(7)}>
        <Card x={120} y={720} w={1680} h={280} at={at(7)} pad={34}>
          <div style={{display: 'flex', alignItems: 'center', gap: 30, fontSize: 40, fontWeight: 700}}>
            <span style={{fontFamily: MONO}}>{'<a href="https://…">'}</span><span>other sites</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 30, fontSize: 40, fontWeight: 700, marginTop: 40}}>
            <span style={{fontFamily: MONO}}>your own pages</span><span style={{color: C.amber}}>→ ?</span>
          </div>
        </Card>
        <Mk x={1180} y={760} at={at(7) + 10} text="right for these" />
        <Mk x={1180} y={860} at={at(7) + 30} ok={false} text="something better" />
      </Seg>
    </AbsoluteFill>
  );
};
const ShowAfter: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const p = useOn(at);
  return <div style={{opacity: p}}>{children}</div>;
};

/* ═════════════ L4 · Link ═════════════ */
const LAYOUT_LINK: Ln[] = [
  {t: 'import type { Metadata } from "next";', n: 1},
  'import { Geist, Geist_Mono } from "next/font/google";',
  'import Link from "next/link";',
  'import "./globals.css";',
  {t: '  …', n: ''},
  {t: '      <body className="min-h-full flex flex-col">', n: 27},
  '        <header className="border-b">',
  '          <nav className="mx-auto flex w-full max-w-5xl gap-4 px-8 py-4">',
  '            <Link href="/">Home</Link>',
  '            <Link href="/events">Events</Link>',
  '          </nav>',
  '        </header>',
  '        {children}',
  '      </body>',
];
const AddressBar: React.FC<{at: number}> = ({at}) => (
  <Card x={1000} y={830} w={840} h={130} at={at} pad={22} style={{background: 'rgba(8,10,15,0.95)'}}>
    <div style={{fontFamily: MONO, fontSize: 40}}>localhost:3000<span style={{borderBottom: `5px solid ${C.amber}`}}>/events</span></div>
  </Card>
);
export const L4: React.FC = () => {
  const {at} = useB(6);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Ed file="app/layout.tsx" lines={LAYOUT_LINK} x={80} y={90} w={1760} size={32} at={0}
          focus={[{at: 8, lines: [2, 8, 9]}, {at: at(1), lines: [9]}]} marks={[{s: 'href="/events"', at: at(1) + 6}]} />
        <AddressBar at={at(1) + 10} />
      </Seg>
      <Seg from={at(2)}>
        <Nav x={120} y={90} w={1680} h={860} beats={{1: 0, 2: at(2), 3: at(3), 3.5: at(4)}} steps={{full: 1, soft: 2, kept: 3.5}} pages={['/', '/events']} links={['Home', 'Events']} />
        <Pill x={940} y={420} at={at(3)} accent={C.blue} mono size={32}>?_rsc= · 1 fetch (dev)</Pill>
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <Evidence at={at(2)} title={'Network after clicking <Link href="/events"> (recorded, dev)'} accent={C.green}
          lines={[pick('k14-a-vs-link', '"documentRequests": [],'), pick('k14-a-vs-link', '"headerMarker": "kept"')]} />
      </Seg>
      <Seg from={at(3)} to={at(5)}>
        <Evidence at={at(3)} title="The only requests on that click (recorded, dev)" accent={C.green}
          lines={[pick('k14-a-vs-link', '"Fetch GET /events?_rsc='), pick('k14-a-vs-link', '"Script GET /_next/static/chunks/_1y3bnyrp4nq_r._.js"')]} />
      </Seg>
      <Seg from={at(5)}>
        <Card x={120} y={720} w={1680} h={280} at={at(5)} pad={34}>
          <div style={{fontSize: 40, fontWeight: 700}}>Development: one small fetch per click.</div>
          <div style={{fontSize: 40, marginTop: 24, color: C.amber}}>Production: chapter 6.</div>
        </Card>
      </Seg>
      <Lbls at={at(2)} labels={['dev', 'observed', 'recorded on 16.5.1']} />
    </AbsoluteFill>
  );
};

/* ═════════════ L5 · Link is a plain <a> ═════════════ */
const K15 = cap('k15-link-inspect');
const HistoryStrip: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const back = f >= at + 70;
  return (
    <Card x={120} y={180} w={1680} h={780} at={at} pad={40}>
      <div style={{fontSize: 40, fontWeight: 750, marginBottom: 40}}>Browser history</div>
      <div style={{display: 'flex', flexDirection: 'column-reverse', gap: 20, width: 620}}>
        <Plate at={at + 6} text="/" active={back} />
        <Plate at={at + 30} text="/events" active={!back} gone={back} />
      </div>
      <T x={820} y={300} at={at + 30} size={38}>{'<Link> pushes /events'}</T>
      <T x={820} y={400} at={at + 70} size={38} color={C.green}>← Back returns to /</T>
    </Card>
  );
};
const Plate: React.FC<{at: number; text: string; active: boolean; gone?: boolean}> = ({at, text, active, gone}) => {
  const p = useOn(at);
  return (
    <div style={{height: 110, borderRadius: 16, border: `3px solid ${active ? C.green : C.faint}`, background: active ? `${C.green}22` : 'transparent', display: 'flex',
      alignItems: 'center', paddingLeft: 30, fontFamily: MONO, fontSize: 40, opacity: p * (gone ? 0.45 : 1)}}>{text}</div>
  );
};
export const L5: React.FC = () => {
  const {at} = useB(4);
  const sx = 40, sy = 90, sw = 1840;
  const evPt = pt(HEADER_VIEW, sx, sy, sw, 243, 40);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Shot src="k36-final-home.png" view={HEADER_VIEW} x={sx} y={sy} w={sw} at={0} url="localhost:3000/" />
        <Pointer stops={[{at: 20, x: evPt[0] + 10, y: evPt[1] + 40}]} until={at(1)} />
        <ContextMenu x={evPt[0] + 40} y={evPt[1] + 60} at={34} />
        <Card x={120} y={560} w={1680} h={430} at={at(0) + 60} pad={30} style={{background: 'rgba(8,10,15,0.96)'}}>
          <div style={{fontSize: 34, fontWeight: 750, color: C.cyan, marginBottom: 20}}>Elements · the header links rendered by &lt;Link&gt; (recorded)</div>
          {K15.filter((l) => l.startsWith('<a')).map((l) => <LinkLine key={l} text={l} lift={at(1)} />)}
        </Card>
        <Lbls at={at(1)} to={at(2)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        {/* E1: DevTools Network, JavaScript disabled, production build, after clicking the Events <Link> (1111x1400 capture) */}
        <Shot src="devtools-network-nojs-link-click.png" natural={1111} view={{x: 0, y: 428, w: 1111, h: 272}} x={40} y={90} w={1840} at={at(2)}
          url="DevTools · Network · JavaScript off · after clicking Events" marks={[{x: 6, y: 480, w: 1100, h: 40, at: at(2) + 40, color: C.green}, {x: 6, y: 648, w: 1100, h: 40, at: at(2) + 90, color: RED}]} />
        <Card x={40} y={640} w={900} h={350} at={at(2) + 50} accent={C.green}>
          <div style={{fontSize: 40, fontWeight: 800}}>1 document row</div>
          <div style={{fontSize: 34, color: '#C9CFDC', marginTop: 12, lineHeight: 1.3}}>the link still works: a full page load, like a plain anchor</div>
        </Card>
        <Card x={980} y={640} w={900} h={350} at={at(2) + 100} accent={RED}>
          <div style={{fontSize: 40, fontWeight: 800}}>the script: blocked</div>
          <div style={{fontSize: 34, color: '#C9CFDC', marginTop: 12, lineHeight: 1.3}}>no JavaScript, so no smooth swap</div>
        </Card>
        <Lbls at={at(2)} to={at(3)} labels={['JS off', 'observed']} />
      </Seg>
      <Seg from={at(3)}>
        <Deeper at={at(3)} />
        <HistoryStrip at={at(3)} />
        <Lbls at={at(3)} labels={['docs']} />
      </Seg>
    </AbsoluteFill>
  );
};
const LinkLine: React.FC<{text: string; lift: number}> = ({text, lift}) => {
  const p = useOn(lift);
  return <div style={{fontFamily: MONO, fontSize: 34 + 10 * p, lineHeight: 1.6, color: p > 0.5 ? C.text : '#C9CFDC', fontVariantLigatures: 'none'}}>{text}</div>;
};
const ContextMenu: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 380, borderRadius: 12, background: '#F4F4F5', color: '#111', boxShadow: '0 20px 50px -10px #000', opacity: p,
      padding: '10px 0', fontSize: 34, zIndex: 30}}>
      {['Open link in new tab', 'Copy link address', 'Inspect'].map((t) => (
        <div key={t} style={{padding: '8px 24px', background: t === 'Inspect' ? '#DBEAFE' : undefined, fontWeight: t === 'Inspect' ? 700 : 400}}>{t}</div>
      ))}
    </div>
  );
};

/* ═════════════ L6 · the linter ═════════════ */
const L6_CODE: Ln[] = [
  {t: '        <header className="border-b">', n: 28},
  '          <nav className="mx-auto flex w-full max-w-5xl gap-4 px-8 py-4">',
  '            <Link href="/">Home</Link>',
  '            <Link href="/events">Events</Link>',
  '          </nav>',
  '        </header>',
];
const LINT = cap('g2/k16-lint-16.5.2');
const lintErrEnd = LINT.findIndex((l) => l.startsWith('exit 1'));
/** Wrap long terminal lines at spaces (as a narrow terminal would); the text itself is unchanged. */
const wrap = (l: string, n = 66): string[] => {
  if (l.length <= n) return [l];
  const out: string[] = [];
  let cur = '';
  for (const w of l.split(/(?<= )/)) {
    if ((cur + w).length > n && cur) { out.push(cur); cur = '  ' + w.trimStart(); } else cur += w;
  }
  if (cur) out.push(cur);
  return out;
};
const LINT_ERR = LINT.slice(0, lintErrEnd + 1).flatMap((l) => wrap(l));
/** The second run in the same 16.5.2 file: <a href="/events"> instead of "/" → exit 0. */
const evRunEnd = LINT.findIndex((l, i) => i > lintErrEnd && l.startsWith('exit 0'));
const LINT_EVENTS = LINT.slice(lintErrEnd + 1, evRunEnd + 1).filter((l) => l.trim());
/** Third run: the clean v01-ch3-layout-link code. */
const cleanEnd = LINT.findIndex((l, i) => i > evRunEnd && l.startsWith('exit 0'));
const LINT_CLEAN = LINT.slice(evRunEnd + 1, cleanEnd + 1);
export const L6: React.FC = () => {
  const {at} = useB(9);
  const f = useCurrentFrame();
  const code = L6_CODE.map((l, i) => (i === 2 ? {t: f >= at(8) ? '            <Link href="/">Home</Link>' : f >= at(0) + 30 ? '            <a href="/">Home</a>' : '            <Link href="/">Home</Link>', n: undefined} : l));
  const errLine = LINT_ERR.findIndex((l) => l.includes('error  Do not use'));
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Ed file="app/layout.tsx" lines={code} x={80} y={200} w={1760} size={34} at={0} focus={[{at: at(0) + 30, lines: [2]}]} />
      </Seg>
      <Seg from={at(1)} to={at(4)}>
        <Shot src="k36-final-home.png" view={HEADER_VIEW} x={40} y={90} w={1840} at={at(1)} url="localhost:3000/" />
        <Pill x={140} y={560} at={at(2)} accent={GREY}>looks fine</Pill>
        <Arr x1={460} y1={590} x2={720} y2={590} at={at(2) + 20} color={C.amber} />
        <T x={740} y={562} at={at(2) + 30} size={36} color={C.amber}>slower navigation, later</T>
        <Seg from={at(3)} to={at(4)}>
          <Inset x={120} y={660} w={1680} h={330} at={at(3)} title="Linter">
            <div style={{display: 'flex', alignItems: 'center', gap: 40, fontSize: 38}}>
              <span style={{fontFamily: MONO, padding: '14px 24px', border: `2px solid ${C.faint}`, borderRadius: 12}}>code ⌕</span>
              <span style={{color: C.amber}}>⚑ likely bug</span><span style={{color: C.amber}}>⚑ bad habit</span>
              <span style={{marginLeft: 'auto', fontWeight: 750}}>reads, doesn't run</span>
            </div>
          </Inset>
        </Seg>
      </Seg>
      <Seg from={at(4)} to={at(6)}>
        <Term lines={[{t: '~/projects/event-desk $ npm run lint', at: at(4)}, ...LINT_ERR.map((t) => ({t, at: at(5)}))]} size={30}
          focus={[{at: at(5) + 10, line: errLine + 1}]} />
        <Lbls at={at(5)} to={at(6)} labels={['observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(6)} to={at(7)}>
        <BoxL x={100} y={200} w={820} h={460} at={at(6)} color={RED} title={<span style={{fontFamily: MONO}}>{'<a href="/">'}</span>} sub="written by hand" />
        <BoxL x={1000} y={200} w={820} h={460} at={at(6) + 20} color={C.green} title={<span style={{fontFamily: MONO}}>{'<Link href="/">'}</span>} sub={'renders <a href="/"> + the swap'} />
        <Mk x={300} y={720} at={at(6) + 10} ok={false} text="flagged" />
        <Mk x={1240} y={720} at={at(6) + 30} text="fine" />
      </Seg>
      <Seg from={at(7)} to={at(8)}>
        <Card x={120} y={130} w={1680} h={300} at={at(7)} accent={C.amber}>
          <div style={{fontSize: 42, fontWeight: 750}}>eslint-config-next 16.5.2 caught only the link to “/” in our tests</div>
          <div style={{fontSize: 36, marginTop: 20, color: '#C9CFDC'}}>a helper, not a guarantee</div>
        </Card>
        <Term lines={[{t: 'with <a href="/events">Events</a> instead:', kind: 'dim'}, ...LINT_EVENTS]} y={470} h={520} size={30} at={at(7) + 10} title="npm run lint" />
        <Lbls at={at(7)} to={at(8)} labels={['observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(8)}>
        <Ed file="app/layout.tsx" lines={code} x={80} y={110} w={1760} size={32} at={at(8)} focus={[{at: at(8), lines: [2]}]} />
        <Term lines={[{t: '~/projects/event-desk $ npm run lint', at: at(8) + 20}, ...LINT_CLEAN.map((t) => ({t, at: at(8) + 50}))]} y={520} h={480} size={32} at={at(8) + 10} />
        <Mk x={1400} y={800} at={at(8) + 70} text="clean" size={44} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ L7 · takeaway ═════════════ */
const ThumbText: React.FC<{lines: string[]; color?: string}> = ({lines, color = C.text}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 14px', fontFamily: MONO, fontSize: 32, color, lineHeight: 1.3}}>
    {lines.map((l) => <div key={l} style={{whiteSpace: 'nowrap'}}>{l}</div>)}
  </div>
);
export const L7: React.FC = () => (
  <Takeaway checkpoint="v01-ch3-layout-link" rows={[
    {text: 'The root layout frames every page', thumb: {node: (
      <div style={{position: 'absolute', inset: 10, border: `3px solid #C9CFDC`, borderRadius: 10, padding: 8}}>
        <div style={{height: 30, borderRadius: 6, background: '#ffffff22'}} />
        <div style={{marginTop: 8, height: 60, border: `2px dashed ${C.dim}`, borderRadius: 6, fontSize: 32, color: C.dim, textAlign: 'center'}}>page</div>
      </div>)}},
    {text: <>{'<Link>'} swaps pages without a full reload</>, thumb: {node: <ThumbText lines={['0 Document', 'header kept']} color={C.green} />}},
    {text: 'ESLint catches the habits your eyes miss', thumb: {node: <ThumbText lines={['✖ 1 problem', 'no-html-link…']} color="#FCA5A5" />}},
  ]} />
);

export const CH3: Record<string, React.FC> = {L1, L2, L3, L4, L5, L6, L7};
