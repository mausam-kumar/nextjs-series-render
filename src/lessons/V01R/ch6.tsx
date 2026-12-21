/** V01R · Chapter 6 · Production, and the real race (X1–X8). Script: lessons/V01/script.md "[Production] 6". */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, MONO, glass, Icon} from '../../theme';
import {useOn} from '../../edu/kit';
import {Nav, Race, RACE_V01, RACE_V01_NUM} from '../../edu/diagrams';
import type {TimelineData} from '../../edu/diagrams/Timeline';
import {
  useB, Seg, InPos, Lbls, Deeper, Card, T, Pill, Ring, Arr, Mk, Strike, Keys, Ed, Term, Shot, ChapterCard, ConceptBand, Inset,
  Takeaway, TwoCols, BoxL, RaceClip, cap, pick, span, R, RED,
} from './kit';
import type {TL} from './kit';

const PROMPT = '~/projects/event-desk $';
const EVENTS_TOP: string[] = [
  'export const events: EventItem[] = [',
  '  {',
  '    slug: "react-meetup",',
  '    title: "React Meetup",',
  '    city: "Bengaluru",',
  '    date: "Sat 14 Feb",',
  '    seatsLeft: 42,',
];

/* k41 / k40 (E10 / E9, Next.js 16.5.2): real terminal text. */
const K41 = cap('g2/k41-log-prod');
const K41_BUILD: TL[] = [{t: `${PROMPT} npm run build`, kind: 'cmd'}, {t: '  …', kind: 'dim'},
  ...span('g2/k41-log-prod', 'Generating static pages using 6 workers (0/5)', '✓ Generating static pages', 7)];
const K41_START: TL[] = (() => {
  const i = K41.findIndex((l) => l.endsWith('$ npm run start'));
  return [{t: K41[i], kind: 'cmd' as const}, ...K41.slice(i + 1).filter((l) => /^(▲|✓ Ready)/.test(l)), {t: '(nothing more: no line per visit)', kind: 'dim' as const}];
})();
const K40: TL[] = (() => {
  const L = cap('g2/k40-start-busy');
  const keep = L.filter((l) => /\$ npm run start$|^> next start|^⨯|^Error: listen|code: 'EADDRINUSE'|^  port: 3000|^exit 1/.test(l));
  const err = keep.findIndex((l) => l.startsWith('Error: listen'));
  const stack = L.filter((l) => l.trim().startsWith('at ')).length;
  return [...keep.slice(0, err + 1), {t: `    … ${stack} lines of stack trace`, kind: 'dim' as const}, ...keep.slice(err + 1)];
})();

/* ═════════════ X1 · dev vs production ═════════════ */
export const X1: React.FC = () => {
  const {at} = useB(3);
  return (
    <AbsoluteFill>
      <ChapterCard num={6} title="Production, and the real race" tier="Production" chips={['build', 'start', 'prefetch', 'the race', 'check']} until={at(1)} />
      <Seg from={at(1)} to={at(2)}>
        <ConceptBand title="Build once, serve many times" at={at(1)} />
        <BoxL x={80} y={380} w={400} h={260} at={at(1) + 6} color={C.blue} title={<span style={{fontFamily: MONO}}>npm run build</span>} sub="prepare everything" />
        <Arr x1={490} y1={510} x2={560} y2={510} at={at(1) + 20} color={C.dim} />
        <BoxL x={570} y={380} w={360} h={260} at={at(1) + 26} color={C.text} title={<span style={{fontFamily: MONO}}>.next/</span>} sub="prepared once" />
        <Arr x1={940} y1={510} x2={1010} y2={510} at={at(1) + 40} color={C.dim} />
        <BoxL x={1020} y={380} w={400} h={260} at={at(1) + 46} color={C.blue} title={<span style={{fontFamily: MONO}}>npm run start</span>} sub="serves the build" />
        <Arr x1={1430} y1={510} x2={1500} y2={510} at={at(1) + 60} color={C.dim} />
        <BoxL x={1510} y={330} w={330} h={360} at={at(1) + 66} color={C.green} title="many visitors" sub={<Visitors />} />
        <T x={80} y={760} at={at(1) + 80} size={40} color="#C9CFDC" w={1760}>Development mode was for you. Visitors only ever get this.</T>
      </Seg>
      <Seg from={at(2)}>
        <TwoCols at={at(2)}
          left={{title: 'dev · npm run dev', accent: C.amber, items: [{t: 'for you, the developer', at: at(2) + 20}, {t: 'prepares a page when you open it', at: at(2) + 60}, {t: 'extra checks and messages', at: at(2) + 100}]}}
          right={{title: 'prod · build + start', accent: C.blue, items: [{t: 'for visitors', at: at(2) + 150}, {t: 'everything prepared ahead, once', at: at(2) + 190}, {t: 'small and fast', at: at(2) + 230}]}} />
      </Seg>
    </AbsoluteFill>
  );
};
const Visitors: React.FC = () => (
  <span style={{display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8}}>{[0, 1, 2].map((i) => <Icon key={i} name="monitor" size={52} color={C.green} />)}</span>
);

/* ═════════════ X2 · the build checks types; route list; build-time log ═════════════ */
export const X2: React.FC = () => {
  const {at} = useB(12);
  const errBuild = span('k30-type-error-build', '$ npm run build', '(exit code 1)');
  const okBuild = span('k29-build', '$ npm run build', '○  (Static)  prerendered as static content');
  const routeIdx = okBuild.findIndex((l) => l.startsWith('Route (app)'));
  return (
    <AbsoluteFill>
      {/* [0] stop the dev server */}
      <Seg from={0} to={at(1)}>
        <Term lines={[{t: ' GET /events 200 in 37ms (next.js: 1.9ms, application-code: 35ms)', kind: 'dim'}, {t: '^C', at: 40, kind: 'out'}, {t: PROMPT, at: 50, kind: 'cmd'}]} y={90} h={520} />
        <Keys x={660} y={720} at={20} keys={['Ctrl', 'C']} />
      </Seg>
      {/* [1] put the type error back, build */}
      <Seg from={at(1)} to={at(2)}>
        <Ed file="lib/events.ts" lines={EVENTS_TOP.map((t, i) => (i === 5 ? {t, n: 10 + i, swap: {at: at(1) + 30, t: '    date: 14,'}} : {t, n: 10 + i}))}
          y={90} h={460} focus={[{at: at(1) + 30, lines: [5]}]} />
        <Term lines={[{t: '$ npm run build', at: at(1) + 90}]} y={600} h={360} />
      </Seg>
      {/* [2]-[4] the build fails; exit codes; who stops it */}
      <Seg from={at(2)} to={at(5)}>
        <Term lines={errBuild} y={90} h={910}
          focus={[{at: at(2) + 10, line: errBuild.findIndex((l) => l.includes('error TS2322'))}, {at: at(3), line: errBuild.length - 1}, {at: at(4), line: null}]} />
        <Lbls at={at(2)} to={at(5)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <Inset x={1180} y={560} w={640} h={420} at={at(3) + 10} title="Exit code">
          <Mk x={34} y={110} at={at(3) + 30} text="exit 0 = success" size={40} />
          <Mk x={34} y={200} at={at(3) + 60} ok={false} text="exit 1 = failed" size={40} />
          <div style={{position: 'absolute', left: 34, top: 290, fontSize: 32, color: '#C9CFDC', width: 570}}>anything not zero means it failed</div>
        </Inset>
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <WhoStops at={at(4)} />
        <Lbls at={at(4)} to={at(5)} labels={['observed', 'docs']} />
      </Seg>
      {/* [5]-[8] fixed: the real build output, route list, Cache Components */}
      <Seg from={at(5)} to={at(9)}>
        <Term lines={okBuild} y={90} h={910}
          focus={[{at: at(6), line: okBuild.findIndex((l) => l.includes('└ ○ /events'))}, {at: at(7), line: okBuild.findIndex((l) => l.includes('Cache Components enabled'))}, {at: at(8), line: null}]} />
        <Lbls at={at(5)} to={at(7)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(6)} to={at(7)}>
        <Card x={1100} y={560} w={720} h={300} at={at(6) + 20} accent={C.blue}>
          <div style={{fontSize: 40, fontWeight: 750}}><span style={{fontFamily: MONO}}>○</span> = Static</div>
          <div style={{fontSize: 34, color: '#C9CFDC', marginTop: 14}}>prepared once, at build time, as finished HTML</div>
          <div style={{fontSize: 32, color: C.dim, marginTop: 14, fontFamily: MONO}}>{okBuild[routeIdx + 1]} · {okBuild[routeIdx + 3]}</div>
        </Card>
      </Seg>
      <Seg from={at(7)} to={at(8)}>
        <Card x={1100} y={560} w={720} h={300} at={at(7) + 10} accent={C.green}>
          <Mk x={30} y={30} at={at(7) + 20} text="Cache Components" size={40} />
          <div style={{position: 'absolute', left: 30, top: 110, width: 660, fontSize: 34, color: '#C9CFDC'}}>chooses which parts are prepared ahead. Nothing here differs per visitor, so the whole page was.</div>
        </Card>
        <Lbls at={at(7)} to={at(8)} labels={['docs']} />
      </Seg>
      {/* [8] GO DEEPER: ◐ Partial Prerender (docs, not in this build) */}
      <Seg from={at(8)} to={at(9)}>
        <Deeper at={at(8)} to={at(9)} />
        <Card x={80} y={560} w={1760} h={430} at={at(8) + 6} accent={C.violet} style={{background: 'rgba(8,10,15,0.96)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
            <span style={{fontFamily: MONO, fontSize: 56}}>◐</span>
            <span style={{fontSize: 40, fontWeight: 750}}>Partial Prerender</span>
            <span style={{fontSize: 32, color: C.dim}}>(legend line of next build; our pages don't use it)</span>
          </div>
          <div style={{display: 'flex', gap: 40, marginTop: 26, alignItems: 'center'}}>
            <div style={{fontFamily: MONO, fontSize: 32, padding: '16px 22px', borderRadius: 14, border: `3px dashed ${C.violet}`, background: `${C.violet}14`}}>
              {'<Suspense fallback={…}>'}<br />{'  🍪 reads a cookie'}<br />{'</Suspense>'}
            </div>
            <div style={{fontSize: 34, lineHeight: 1.4, color: '#E6E9F2'}}>shell prepared ahead · that part made per request<br /><span style={{color: RED}}>without Suspense → blocking-route error</span> (caching.md)</div>
            <span style={{marginLeft: 'auto', padding: '6px 18px', borderRadius: 999, border: `2px solid ${C.dim}`, fontSize: 32}}>more in V02</span>
          </div>
        </Card>
        <Lbls at={at(8)} to={at(9)} labels={['docs']} />
      </Seg>
      {/* [9]-[11] console.log during the build */}
      <Seg from={at(9)} to={at(10)}>
        <Ed file="app/events/page.tsx" lines={[
          {t: 'export default function EventsPage() {', n: 4},
          {t: '  console.log("rendering EventsPage");', add: at(9) + 20},
          '  return (',
          '    <main className="mx-auto w-full max-w-5xl p-8">',
        ]} y={90} h={380} focus={[{at: at(9) + 20, lines: [1]}]} />
        <Term lines={[{t: '$ npm run build', at: at(9) + 80}]} y={520} h={440} />
      </Seg>
      <Seg from={at(10)} to={at(11)}>
        <Term title="npm run build · with the console.log" lines={K41_BUILD} x={40} y={90} w={1840} h={500} size={30} at={at(10)}
          marks={[{s: 'rendering EventsPage', at: at(10) + 30, color: C.amber}]} />
        <Term title="npm run start · then /events opened (200, 4 cards)" lines={K41_START} x={40} y={620} w={1840} h={380} size={30} at={at(10) + 90} />
        <Pill x={1180} y={860} at={at(10) + 150} accent={C.green}>a visit prints nothing</Pill>
        <Lbls at={at(10)} to={at(11)} labels={['prod', 'observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(11)}>
        <Ed file="app/events/page.tsx" lines={[
          {t: 'export default function EventsPage() {', n: 4},
          {t: '  console.log("rendering EventsPage");', del: at(11) + 20},
          '  return (',
        ]} y={90} h={300} />
        <Term lines={okBuild.slice(routeIdx - 1)} y={430} h={560} />
        <Mk x={1380} y={470} at={at(11) + 90} text="build passes" size={40} />
      </Seg>
    </AbsoluteFill>
  );
};
const WhoStops: React.FC<{at: number}> = ({at}) => (
  <>
    <Card x={80} y={560} w={1760} h={420} at={at} accent={C.amber} style={{background: 'rgba(8,10,15,0.96)'}}>
      <div style={{fontSize: 40, fontWeight: 800, marginBottom: 30}}>Who stops <span style={{fontFamily: MONO}}>date: 14</span>?</div>
      <div style={{display: 'flex', gap: 30}}>
        <Badge at={at + 20} color={C.amber} title="dev" sub="shows it · Bengaluru · 14" ok={false} />
        <Badge at={at + 60} color={C.cyan} title="editor" sub="warns (red squiggle)" ok />
        <Badge at={at + 100} color={RED} title="build" sub="fails · exit 1" ok />
      </div>
    </Card>
  </>
);
const Badge: React.FC<{at: number; color: string; title: string; sub: string; ok: boolean}> = ({at, color, title, sub, ok}) => {
  const p = useOn(at);
  return (
    <div style={{flex: 1, padding: '22px 26px', borderRadius: 18, border: `3px solid ${color}`, background: `${color}18`, opacity: p, transform: `translateY(${(1 - p) * 14}px)`}}>
      <div style={{fontSize: 40, fontWeight: 800, color}}>{title}</div>
      <div style={{fontSize: 34, color: '#E6E9F2', marginTop: 8}}>{sub}</div>
      <div style={{fontSize: 32, marginTop: 10, color: ok ? C.green : C.dim}}>{ok ? '✓ catches it' : '✗ lets it through'}</div>
    </div>
  );
};

/* ═════════════ X3 · npm run start ═════════════ */
export const X3: React.FC = () => {
  const {at} = useB(6);
  const start = span('k31-start', '$ npm run start', '✓ Running next.config.ts');
  const dev = span('k04-dev-terminal', '▲ Next.js 16.5.1 (Turbopack)', ' GET / 200');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Term lines={start} y={90} h={910} focus={[{at: 40, line: start.findIndex((l) => l.startsWith('▲'))}]} />
        <Lbls at={0} to={at(1)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
        <T x={1000} y={820} at={60} size={32} color={C.dim} w={820}>captured with -p 3802; plain npm run start uses port 3000</T>
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <Term title="npm run start · dev still on port 3000" lines={K40} x={40} y={90} w={1300} h={910} size={30} at={at(1)}
          marks={[{s: 'EADDRINUSE: address already in use :::3000', at: at(1) + 30, color: RED}]} />
        <Pill x={1400} y={480} at={at(1) + 30} accent={C.amber}>stop dev first</Pill>
        <Lbls at={at(1)} to={at(2)} labels={['observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <Term title="dev · npm run dev" lines={dev} x={40} y={90} w={900} h={600} size={30} marks={[{s: '(Turbopack)', at: at(2) + 20, color: C.amber}, {s: 'GET / 200', at: at(2) + 60, color: C.amber}]} />
        <Term title="prod · npm run start" lines={start.slice(start.findIndex((l) => l.startsWith('▲')))} x={980} y={90} w={900} h={600} size={30} />
        <Ring x={1000} y={170} w={380} h={60} at={at(2) + 20} color={C.blue} label="no (Turbopack)" />
        <Ring x={1000} y={420} w={860} h={200} at={at(2) + 60} color={C.blue} label="no request lines" />
        <Lbls at={at(2)} to={at(3)} labels={['dev', 'prod', 'observed']} />
      </Seg>
      <Seg from={at(3)} to={at(5)}>
        <Ed file="lib/events.ts" lines={EVENTS_TOP.slice(1, 4).map((t, i) => (i === 2 ? {t, n: 12 + i, swap: {at: at(3) + 20, t: '    title: "React Meetup 2",'}} : {t, n: 12 + i}))} y={90} w={1760} h={260}
          focus={[{at: at(3) + 20, lines: [2]}]} />
        <Shot src="x3-title-edit-prod.png" view={{x: 150, y: 85, w: 1000, h: 320}} x={80} y={380} w={1300} at={at(3) + 40} url="localhost:3000/events · refreshed"
          marks={[{x: 172, y: 164, w: 116, h: 26, at: at(3) + 80, color: C.amber}]} />
        <Card x={1420} y={380} w={420} h={300} at={at(3) + 80} accent={C.amber} pad={24}>
          <div style={{fontSize: 34, lineHeight: 1.3}}>file says <b>React Meetup 2</b></div>
          <div style={{fontSize: 34, lineHeight: 1.3, marginTop: 12}}>page still says <b>React Meetup</b></div>
        </Card>
        <Lbls at={at(3) + 40} to={at(4)} labels={['prod', 'observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Pill x={140} y={880} at={at(4)} accent={C.blue}>prod = the last build</Pill>
        <Pill x={760} y={880} at={at(4) + 20} accent={C.amber}>dev = rebuilds on save</Pill>
        <Pill x={1320} y={880} at={at(4) + 60} accent={C.green}>title put back</Pill>
        <Lbls at={at(4)} to={at(5)} labels={['prod', 'dev']} />
      </Seg>
      <Seg from={at(5)}>
        <T x={80} y={90} at={at(5)} size={52} weight={800}>Test it like a visitor</T>
        <CheckRow y={200} at={at(5) + 10} text="click the links" thumb="k36-final-home.png" />
        <CheckRow y={400} at={at(5) + 50} text="press Back" thumb="k37-final-events.png" />
        <CheckRow y={600} at={at(5) + 90} text="type /events directly" thumb="k37-final-events.png" />
        <CheckRow y={800} at={at(5) + 130} text="make the window phone width" thumb="k37c-final-events-phone.png" phone />
        <Lbls at={at(5)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
      </Seg>
    </AbsoluteFill>
  );
};
const CheckRow: React.FC<{y: number; at: number; text: string; thumb: string; phone?: boolean}> = ({y, at, text, thumb, phone}) => {
  const p = useOn(at);
  const t = useOn(at + 14);
  return (
    <div style={{position: 'absolute', left: 80, top: y, width: 1760, height: 180, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', boxSizing: 'border-box',
      borderRadius: 20, ...glass('#ffffff22'), opacity: p}}>
      <div style={{width: 64, height: 64, borderRadius: 32, border: `3px solid ${C.green}`, background: `${C.green}26`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${t})`}}><Icon name="check" size={38} color={C.green} /></div>
      <div style={{flex: 1, fontSize: 44, fontWeight: 650}}>{text}</div>
      <div style={{width: 300, height: 150, overflow: 'hidden', borderRadius: 12, background: '#fff', position: 'relative'}}>
        <Img src={staticFile(R(thumb))} style={{position: 'absolute', left: 0, top: 0, width: phone ? 300 : 480}} />
      </div>
    </div>
  );
};

/* ═════════════ X4 · prefetching in production ═════════════ */
export const X4: React.FC = () => {
  const {at} = useB(8);
  const prodHead = pick('k32-prefetch', '## PRODUCTION /events');
  const rows = span('k32-prefetch', '   Fetch GET /?_rsc=P-H0u8lsibt8NhEH', '   Fetch GET /?_rsc=_so3q9GgPDj4VsN9').map((l) => l.trim());
  const devLine = pick('k32-prefetch', '## DEV /events');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(2)}>
        <Shot src="k37-final-events.png" view={{x: 0, y: 0, w: 1280, h: 420}} x={40} y={90} w={1100} url="/events · production" />
        <NetPanel at={20} title="Network · reload, no clicks" head={prodHead.replace(/^## /, '')} rows={rows} rowsAt={at(1)}
          labels={['the / page', 'the /events page', '/ again (another _rsc key)']} />
        <Lbls at={at(1)} to={at(2)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
      </Seg>
      {/* [2]-[4] DG5 NAV step 4: prefetch lane (earlier steps from L3/L4 already drawn) */}
      <Seg from={at(2)} to={at(5)}>
        <Nav beats={{1: 0, 2: 0, 3.5: 0, 4: at(2)}} steps={{full: 1, soft: 2, kept: 3.5, prefetch: 4}} pages={['/', '/events']} links={['Home', 'Events']}
          softLabel="only the page" fullLabel="whole page" />
        <Lbls at={at(2)} to={at(3)} labels={['docs']} />
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <Pill x={120} y={930} at={at(3)} accent={C.blue}>only links on screen · spread out so many links don't flood the network</Pill>
        <Lbls at={at(3)} to={at(4)} labels={['docs']} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Deeper at={at(4)} to={at(5)} />
        <Card x={120} y={720} w={1680} h={270} at={at(4)} accent={C.violet} style={{background: 'rgba(8,10,15,0.96)'}}>
          <div style={{fontSize: 38, lineHeight: 1.6}}>
            <div><span style={{fontFamily: MONO}}>○</span> static page → the whole page is prefetched</div>
            <div><span style={{fontFamily: MONO}}>◐</span> page with per-request parts → only its prepared shell</div>
          </div>
        </Card>
        <Lbls at={at(4)} to={at(5)} labels={['docs']} />
      </Seg>
      {/* [5]-[7] the click: zero requests; dev vs prod; Partial Prefetching */}
      <Seg from={at(5)}>
        <Shot src="k37-final-events.png" view={{x: 0, y: 0, w: 1280, h: 420}} x={40} y={90} w={1100} url="/events · production" />
        <ClickResult at={at(5)} />
      </Seg>
      <Seg from={at(6)} to={at(7)}>
        <Card x={40} y={620} w={1100} h={370} at={at(6)} accent={C.amber}>
          <div style={{fontSize: 40, fontWeight: 750, marginBottom: 20}}>prefetch rows on load</div>
          <div style={{fontFamily: MONO, fontSize: 32, lineHeight: 1.6, color: '#C9CFDC'}}>{devLine.replace(/^## /, '')}</div>
          <div style={{fontFamily: MONO, fontSize: 32, lineHeight: 1.6, color: '#C9CFDC'}}>{prodHead.replace(/^## /, '')}</div>
        </Card>
        <Lbls at={at(6)} to={at(7)} labels={['dev', 'prod', 'observed']} />
      </Seg>
      <Seg from={at(7)}>
        <Card x={40} y={620} w={1100} h={370} at={at(7)} accent={C.green} style={{background: 'rgba(8,10,15,0.96)'}}>
          <div style={{fontFamily: MONO, fontSize: 34, color: '#C9CFDC'}}>{pick('k04-dev-terminal', '- Partial Prefetching enabled')}</div>
          <Mk x={30} y={110} at={at(7) + 20} text="Partial Prefetching: how much of each page is fetched ahead" size={34} />
        </Card>
        <Lbls at={at(7)} labels={['docs']} />
      </Seg>
    </AbsoluteFill>
  );
};
const NetPanel: React.FC<{at: number; title: string; head: string; rows: string[]; rowsAt: number; labels: string[]}> = ({at, title, head, rows, rowsAt, labels}) => (
  <Card x={1170} y={90} w={710} h={910} at={at} accent={C.blue} pad={26} style={{background: 'rgba(8,10,15,0.96)'}}>
    <div style={{fontSize: 36, fontWeight: 800}}>{title}</div>
    <div style={{fontSize: 32, color: C.dim, marginTop: 10, lineHeight: 1.3}}>{head}</div>
    {rows.map((r, i) => <NetRow key={i} at={rowsAt + i * 20} text={r} label={labels[i] ?? ''} />)}
  </Card>
);
const NetRow: React.FC<{at: number; text: string; label: string}> = ({at, text, label}) => {
  const p = useOn(at);
  return (
    <div style={{marginTop: 22, padding: '12px 16px', borderRadius: 12, border: `2px solid ${C.blue}`, background: `${C.blue}18`, opacity: p, transform: `translateX(${(1 - p) * 20}px)`}}>
      <div style={{fontFamily: MONO, fontSize: 30, wordBreak: 'break-all', lineHeight: 1.3}}>{text}</div>
      <div style={{fontSize: 32, fontWeight: 700, color: C.blue, marginTop: 6}}>→ {label}</div>
    </div>
  );
};
const ClickResult: React.FC<{at: number}> = ({at}) => {
  const lines = span('k14-a-vs-link', '"clicked": "Events"', '"otherRequests": 0');
  return (
    <Card x={1170} y={90} w={710} h={500} at={at} accent={C.green} pad={26} style={{background: 'rgba(8,10,15,0.96)'}}>
      <div style={{fontSize: 36, fontWeight: 800, marginBottom: 14}}>click Events (production)</div>
      <div style={{fontFamily: MONO, fontSize: 30, lineHeight: 1.45, color: '#C9CFDC', whiteSpace: 'pre'}}>{lines.map((l) => l.trim()).join('\n')}</div>
      <Mk x={26} y={420} at={at + 40} text="0 new requests" size={36} />
    </Card>
  );
};

/* ═════════════ X5 · the race, measured ═════════════ */
const CONDITION = 'production builds · localhost · Slow 4G + 4× CPU · cold cache · median of 5 · Chrome 158';
const COND_ITEMS = CONDITION.split(' · ');
/** RACE_V01 with the script's X5 step numbers (data untouched): 1 Next HTML · 2 React HTML + JS · 3 paint markers + gap ·
 *  4 CSS rows · 5 fonts share the Next lane + CSS end marker 1.27 s · 6 React JS outlined (+1 round trip + run) · 7 illustration lane. */
const N = RACE_V01_NUM;
const RACE_V01R: TimelineData = {
  ...RACE_V01,
  // one-line row labels ("Next.js · HTML"): the two-line label + sub was taller than a row and the labels stacked into each other
  rows: RACE_V01.rows.map((r0) => ({...r0, label: r0.sub ? `${r0.label} · ${r0.sub}` : r0.label, sub: undefined})).map((r) => {
    if (r.label.endsWith('CSS + 2 fonts')) {
      // label inside the bar: outside, the first-paint-gap bracket ran through "fonts" (G7 r3 N2)
      return {...r, blocks: r.blocks.map((b) => ({...b, text: 'CSS', label: 'in' as const, swap: {step: 5, text: `CSS + 2 fonts · ${N.next.cssAndFonts.toFixed(2)} s`}}))};
    }
    // the outlined React JS bar keeps its label inside the bar, so the swapped text never runs into the gap bracket
    return {...r, blocks: r.blocks.map((b) => ({...b, ...(b.outline ? {outline: {...b.outline, step: 6}, label: 'in' as const} : {}), ...(b.swap ? {swap: {...b.swap, step: 6}} : {})}))};
  }),
  // marker labels end at their own line (align left), so no later marker line runs through them (G7 r3 N2)
  markers: [...(RACE_V01.markers ?? []), {t: N.next.cssAndFonts, text: `Next.js CSS ${N.next.cssAndFonts.toFixed(2)} s`, step: 5, role: 'waiting' as const}]
    .map((m) => ({...m, align: 'left' as const})),
  brackets: [{from: N.next.paint, to: N.react.paint, rows: [0, 4], text: `first paint gap ${(N.react.paint - N.next.paint).toFixed(2)} s`, role: 'waiting', step: 3, side: 'right'}],
};
const RACE_CONDITION = `${CONDITION} (bars: one traced run) · recorded on 16.5.1`;

export const X5: React.FC = () => {
  const {at} = useB(15);
  return (
    <AbsoluteFill>
      {/* [0]-[3] the real clip */}
      <Seg from={0} to={at(4)}>
        {/* the clip carries its own headers and the medians caption; the pills sit above it, never on it */}
        <RaceClip x={310} y={170} w={1300} at={0} playFrom={at(3)} />
        <CondBar at={0} lightFrom={at(1)} step={20} />
        <Pill x={40} y={86} at={at(2)} accent={C.blue}>median of 5 · cold cache · runs varied ≈ 10 ms</Pill>
        <Pill x={1000} y={86} at={at(3)} accent={C.dim}>one traced run (1.39 s / 1.60 s) · medians below</Pill>
        <Lbls at={0} to={at(4)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
      </Seg>
      {/* [4]-[10] DG12 RACE steps 1-6 (condition bar is part of the diagram) */}
      <Seg from={at(4)} to={at(11)}>
        <Race beats={{1: at(4), 2: at(5), 3: at(6), 4: at(7), 5: at(8), 6: at(9)}} condition={RACE_CONDITION} {...RACE_V01R} labelW={400}
          illustration={{step: 7, text: 'bigger client JavaScript → the React JS bar grows (expected mechanism)'}} />
        <ConceptStrip at={at(7)} to={at(8)} />
        <BytesBar at={at(10)} />
      </Seg>
      {/* [11]-[13] what it does not prove */}
      <Seg from={at(11)} to={at(14)}>
        <NotProve at={at(11)} strikeAt={at(12)} greyAt={at(13)} />
        <CondBar at={at(11)} lightFrom={0} step={0} />
      </Seg>
      <Seg from={at(13)} to={at(14)}>
        <Lbls at={at(13)} to={at(14)} labels={['illustration']} />
      </Seg>
      {/* [14] back to the diagram: the illustration lane (expected mechanism, not measured) */}
      <Seg from={at(14)}>
        <Race beats={{1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: at(14)}} condition={RACE_CONDITION} {...RACE_V01R} labelW={400}
          illustration={{step: 7, text: 'bigger client JavaScript → the React JS bar grows (expected mechanism)'}} />
        <Lbls at={at(14)} labels={['illustration']} />
      </Seg>
    </AbsoluteFill>
  );
};
const CondBar: React.FC<{at: number; lightFrom: number; step: number}> = ({at, lightFrom, step}) => {
  const p = useOn(at);
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 940, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14,
      background: 'rgba(10,12,20,0.9)', border: `2px solid ${C.faint}`, fontSize: 34, opacity: p, zIndex: 8, whiteSpace: 'nowrap'}}>
      {COND_ITEMS.map((c, i) => <CondItem key={c} text={c} at={lightFrom + i * step} last={i === COND_ITEMS.length - 1} />)}
    </div>
  );
};
const CondItem: React.FC<{text: string; at: number; last: boolean}> = ({text, at, last}) => {
  const p = useOn(at, 12);
  return <span style={{color: p > 0.5 ? C.text : C.dim, fontWeight: p > 0.5 ? 700 : 500}}>{text}{last ? '' : ' ·'}</span>;
};
const ConceptStrip: React.FC<{at: number; to: number}> = ({at, to}) => {
  const p = useOn(at) * (1 - useOn(to, 10));
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 925, padding: '10px 26px', borderRadius: 16, background: 'rgba(8,10,15,0.94)', border: `2px solid ${C.cyan}`,
      fontSize: 34, opacity: p, zIndex: 9}}>
      <b style={{color: C.cyan}}>⚡ render-blocking CSS:</b> the browser draws nothing until the page's CSS has arrived
    </div>
  );
};
const BytesBar: React.FC<{at: number}> = ({at}) => {
  const p = useOn(at);
  const q = useOn(at + 20, 40);
  const max = 209.8;
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 905, height: 96, display: 'flex', flexDirection: 'column', gap: 6, opacity: p, zIndex: 9, fontSize: 32}}>
      <BarLine label="Next.js 209.8 KB · 15 requests" frac={(209.8 / max) * q} color={C.blue} />
      <BarLine label="React 72.0 KB · 4 requests" frac={(72.0 / max) * q} color={C.dim} />
    </div>
  );
};
const BarLine: React.FC<{label: string; frac: number; color: string}> = ({label, frac, color}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
    <span style={{width: 560, whiteSpace: 'nowrap'}}>{label}</span>
    <div style={{flex: 1, height: 30, borderRadius: 8, background: '#ffffff10'}}><div style={{width: `${frac * 100}%`, height: '100%', borderRadius: 8, background: color}} /></div>
    <span style={{width: 360, color: C.dim, whiteSpace: 'nowrap'}}>framework, fonts, prefetches</span>
  </div>
);
const NotProve: React.FC<{at: number; strikeAt: number; greyAt: number}> = ({at, strikeAt, greyAt}) => (
  <Card x={80} y={90} w={1760} h={830} at={at} accent={RED} pad={44} style={{background: 'rgba(8,10,15,0.96)'}}>
    <div style={{fontSize: 56, fontWeight: 850}}>What this does not prove</div>
    <div style={{display: 'flex', gap: 40, marginTop: 30}}>
      <div style={{flex: 1, fontSize: 38, lineHeight: 1.6}}>
        <InPos at={at + 20}><div>• tiny page, 4 events</div></InPos>
        <InPos at={at + 40}><div>• localhost: no real server distance</div></InPos>
        <InPos at={at + 60}><div>• the React app has no router or data fetch</div></InPos>
        <InPos at={at + 80}><div>• Next.js sent 2.9× more bytes</div></InPos>
      </div>
      <div style={{width: 640, position: 'relative'}}>
        {/* each strike lives inside its own line, so it always crosses the middle of its text (G7 r1 X5 strike) */}
        <InPos at={strikeAt}><div style={{position: 'relative', fontSize: 40, fontWeight: 750, margin: '16px 0'}}>“Next.js is always faster”<Strike x={0} y={24} w={540} at={strikeAt + 10} /></div></InPos>
        <InPos at={strikeAt + 20}><div style={{position: 'relative', fontSize: 40, fontWeight: 750, margin: '16px 0'}}>“better search rankings”<Strike x={0} y={24} w={500} at={strikeAt + 30} /></div></InPos>
      </div>
    </div>
    <div style={{marginTop: 40, fontSize: 36, color: C.dim}}>
      <InPos at={greyAt}><div>where the gap would grow (not measured): bigger bundles · data fetched after load</div></InPos>
    </div>
  </Card>
);

/* ═════════════ X6 · the build no longer lints: a check script ═════════════ */
export const X6: React.FC = () => {
  const {at} = useB(7);
  const buildPass = span('k16-lint-a', '$ npm run build', '(exit code 0)');
  const check = span('k34-check-script', '$ npm run check', '(exit code 1)');
  const clean = span('k33-lint-clean', '$ npm run lint', '(exit code 0)');
  const pkg = span('k34-check-script', '"scripts": {', '},');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(3)}>
        <Ed file="app/layout.tsx" lines={[{t: '          <nav className="mx-auto flex w-full max-w-5xl gap-4 px-8 py-4">', n: 29}, {t: '            <a href="/">Home</a>', bad: true}]} y={90} h={200} />
        <Term lines={[{t: '$ npm run build', at: 20}, ...buildPass.slice(1).map((t) => ({t, at: at(1)}))]} y={320} h={680}
          focus={[{at: at(1) + 30, line: buildPass.length - 1}]} />
        <Lbls at={at(1)} to={at(2)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <Card x={1060} y={110} w={780} h={300} at={at(2)} accent={C.amber} style={{background: 'rgba(8,10,15,0.96)'}}>
          <div style={{fontSize: 38, fontWeight: 800}}>Next.js 16</div>
          <div style={{fontSize: 36, marginTop: 14}}><span style={{fontFamily: MONO}}>next lint</span>: removed</div>
          <div style={{fontSize: 36, marginTop: 8}}><span style={{fontFamily: MONO}}>next build</span>: no longer lints</div>
        </Card>
        <Lbls at={at(2)} to={at(3)} labels={['docs', '16']} />
      </Seg>
      <Seg from={at(3)} to={at(5)}>
        <Ed file="package.json" lines={pkg.map((t) => ({t: t.replace(/^ {2}/, '')}))} y={140} h={520}
          focus={[{at: at(3) + 10, lines: [pkg.findIndex((l) => l.includes('"check"'))]}]}
          marks={[{s: '&&', at: at(4), color: C.amber}]} />
        <Pill x={560} y={720} at={at(4) + 6} accent={C.amber}><span style={{fontFamily: MONO}}>&&</span> = run the second only if the first succeeded</Pill>
      </Seg>
      <Seg from={at(5)} to={at(6)}>
        <Term title="npm run check · with the <a>" lines={check} x={40} y={90} w={1130} h={910} size={30} focus={[{at: at(5) + 20, line: check.length - 1}]} />
        <Term title="after the fix · lint, then build" lines={[...clean.slice(1), {t: '…', kind: 'dim'}, ...span('k29-build', '✓ Compiled successfully', '└ ○ /events').map((t) => ({t, at: at(5) + 120}))]}
          x={1190} y={90} w={690} h={910} size={30} at={at(5) + 90} />
        <Lbls at={at(5)} to={at(6)} labels={['observed', 'recorded on 16.5.1']} />
      </Seg>
      <Seg from={at(6)}>
        <BoxL x={140} y={380} w={420} h={240} at={at(6)} color={C.dim} title="push" sub="your change" />
        <Arr x1={570} y1={500} x2={720} y2={500} at={at(6) + 14} />
        <BoxL x={730} y={380} w={460} h={240} at={at(6) + 20} color={C.blue} title={<span style={{fontFamily: MONO}}>npm run check</span>} sub="lint, then build" />
        <Arr x1={1200} y1={500} x2={1350} y2={500} at={at(6) + 34} />
        <BoxL x={1360} y={380} w={420} h={240} at={at(6) + 40} color={C.green} title="merge" sub="into the main project" />
        <Pill x={760} y={700} at={at(6) + 60} accent={C.dim}>CI · a later video</Pill>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ X7 · upgrade; AGENTS.md; agent feedback ═════════════ */
export const X7: React.FC = () => {
  const {at} = useB(7);
  const up = span('k35b-upgrade-16.5.2', '~/projects/event-desk $ npx next upgrade', '"eslint-config-next"');
  const lsA = span('k03-starter-files', '$ ls -a', 'tsconfig.json');
  const agents = span('k03-starter-files', '## This is NOT the Next.js you know', 'This version has breaking changes');
  const docs = span('k03-starter-files', '$ ls node_modules/next/dist/docs', 'pages');
  const cfg = span('k03-starter-files', 'const nextConfig: NextConfig = {', 'partialPrefetching: true,');
  const fbIdx = cfg.findIndex((l) => l.includes('agentFeedback: true'));
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(3)}>
        <Term lines={[{t: '~/projects/event-desk $ npx next upgrade', at: 10, kind: 'cmd'}, ...up.slice(1).map((t) => ({t, at: at(1)}))]} y={90} h={910}
          focus={[{at: at(1) + 20, line: up.findIndex((l) => l.includes('Upgrading your project'))}, {at: at(2), line: up.findIndex((l) => l.includes('"next": "16.5.2"'))}]} />
        <Lbls at={at(1)} to={at(2)} labels={['observed']} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <Pill x={1120} y={120} at={at(2) + 10} accent={C.amber}>16.5.2 = security release · use the latest 16.5.x</Pill>
        <Lbls at={at(2)} to={at(3)} labels={['16.5.x']} />
      </Seg>
      <Seg from={at(3)} to={at(6)}>
        <Deeper at={at(3)} to={at(6)} />
        <Term title="~/projects/event-desk" lines={lsA} x={40} y={90} w={560} h={910} size={30} marks={[{s: 'AGENTS.md', at: at(3) + 10, color: C.amber}]} />
        <Seg from={at(4)} to={at(5)}>
          <Card x={640} y={90} w={1240} h={910} at={at(4)} accent={C.amber} pad={30} style={{background: 'rgba(8,10,15,0.96)'}}>
            <div style={{fontSize: 36, fontWeight: 800, marginBottom: 18, fontFamily: MONO}}>AGENTS.md</div>
            {agents.map((l, i) => <div key={i} style={{fontSize: 32, lineHeight: 1.45, color: '#E6E9F2', marginBottom: 14}}>{l}</div>)}
            <div style={{fontSize: 34, color: C.amber, marginTop: 20}}>→ points AI assistants at node_modules/next/dist/docs/</div>
          </Card>
          <Lbls at={at(4)} to={at(5)} labels={['docs']} />
        </Seg>
        <Seg from={at(5)} to={at(6)}>
          <Term title="the docs for your exact version" lines={docs} x={640} y={90} w={1240} h={600} size={32} />
          <T x={660} y={740} at={at(5) + 20} size={36} w={1200} color="#E6E9F2">the same docs this video was checked against</T>
        </Seg>
      </Seg>
      <Seg from={at(6)}>
        <Ed file="next.config.ts" lines={cfg.map((t, i) => (i === fbIdx ? {t, swap: {at: at(6) + 90, t: t.replace('true', 'false')}} : t))} y={90} h={620}
          focus={[{at: at(6) + 10, lines: [fbIdx - 1, fbIdx, fbIdx + 1]}]} />
        <Card x={80} y={740} w={1760} h={250} at={at(6) + 40} accent={C.cyan}>
          <div style={{fontSize: 36, lineHeight: 1.4}}>agent feedback: AI assistants draft Next.js issue reports, anonymized, for <b>your review</b>; nothing is sent until you do.</div>
          <div style={{fontSize: 32, color: C.dim, marginTop: 10}}>source: agentFeedback.md · set it to false to switch it off</div>
        </Card>
        <Lbls at={at(6)} labels={['docs']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ X8 · takeaway ═════════════ */
const Mini: React.FC<{lines: string[]; color?: string}> = ({lines, color = '#C9CFDC'}) => (
  <div style={{position: 'absolute', inset: 0, padding: 12, fontFamily: MONO, fontSize: 30, lineHeight: 1.2, color, whiteSpace: 'nowrap', overflow: 'hidden'}}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
);
const MiniRace: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14}}>
    <div style={{height: 26, width: `${(RACE_V01_NUM.next.html / 2) * 100}%`, background: C.blue, borderRadius: 6}} />
    <div style={{height: 26, width: `${(RACE_V01_NUM.react.js / 2) * 100}%`, background: C.amber, borderRadius: 6}} />
    <div style={{fontSize: 30, color: C.dim}}>measured</div>
  </div>
);
export const X8: React.FC = () => (
  <Takeaway checkpoint="v01-ch6-production" rows={[
    {text: 'The build checks types: a type error stops it', thumb: {node: <Mini lines={['error TS2322', 'Failed to type', 'check.']} color="#FCA5A5" />}},
    {text: 'npm run start serves the last build', thumb: {node: <Mini lines={['▲ Next.js 16.5.1', '✓ Ready in 174ms']} />}},
    {text: 'npm run check runs lint first, then the build', thumb: {node: <Mini lines={['"check":', 'npm run lint &&', 'npm run build']} />}},
    {text: 'The race: content in the HTML, not magic speed', thumb: {node: <MiniRace />}},
  ]} />
);

export const CH6: Record<string, React.FC> = {X1, X2, X3, X4, X5, X6, X7, X8};
