/**
 * V01N rework (2026-12-23): the two new full-screen diagrams (FORMAT-CODEALONG.md §5; E6D was dropped in review r1), in the same white look as the kit's DiagramScreen (M5). Each part appears on the frame the voice names it
 * (frames come from the caller's clock: at / mid on script beats). Text is at least 30 px.
 *   H4D · the layout wraps every page ({children})
 *   P1D · development vs production
 * v5 (2026-12-27, REWRITE-V5-NOTES.md): two concept diagrams before code, same white look, no hooks (f comes from the caller):
 *   A0B · what a real site needs on top of React, and Next.js giving it in one tool
 *   E0 + E0B · one screen: pages and paths, browser asks the server, routes in code (React) vs routes from folders (Next.js)
 */
import React from 'react';
import {FONT, MONO, K} from '../../codealong/tokens';
import {fade, prog} from '../../codealong/timeline';

const INK = '#1F2933';
const SOFT = '#F1F4F8';
const DIM = '#6B7785';

const Screen: React.FC<{f: number; show: number; hide: number; children: React.ReactNode}> = ({f, show, hide, children}) => {
  const o = Math.min(fade(f, show, 15), 1 - fade(f, hide, 15));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, background: '#FFFFFF', opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
};
const built = (f: number, at: number) => {
  const t = prog(f, at, at + 14);
  return {opacity: t, transform: `translateY(${(1 - t) * 14}px)`};
};
const Chip: React.FC<{x: number; y: number; w: number; text: string; f: number; at: number; mono?: boolean; dashed?: boolean; h?: number; size?: number}> = ({x, y, w, text, f, at, mono = true, dashed, h = 92, size = 44}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px ${dashed ? 'dashed' : 'solid'} ${INK}`, borderRadius: 16,
    background: dashed ? '#FFFFFF' : SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono ? MONO : FONT, fontSize: size,
    fontWeight: mono ? 500 : 700, fontVariantLigatures: 'none', ...built(f, at)}}>{text}</div>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; at: number}> = ({x1, y1, x2, y2, f, at}) => {
  const t = prog(f, at, at + 18);
  if (t <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const xe = x1 + (x2 - x1) * t;
  const ye = y1 + (y2 - y1) * t;
  return (
    <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={x1} y1={y1} x2={xe - 12 * Math.cos(a)} y2={ye - 12 * Math.sin(a)} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {t > 0.9 ? <path d={`M ${x2} ${y2} L ${x2 - 30 * Math.cos(a - 0.5)} ${y2 - 30 * Math.sin(a - 0.5)} L ${x2 - 30 * Math.cos(a + 0.5)} ${y2 - 30 * Math.sin(a + 0.5)} z`} fill={INK} /> : null}
    </svg>
  );
};
/** H4D: the layout frame, its header, the {children} slot, then the two pages filling it in turn. */
export const LayoutFrameDiagram: React.FC<{f: number; t: {show: number; frame: number; header: number; slot: number; home: number; events: number; hide: number}}> = ({f, t}) => {
  const page = f >= t.events ? {file: 'app/events/page.tsx', url: '/events', at: t.events} : {file: 'app/page.tsx', url: '/', at: t.home};
  const pg = f >= t.home ? fade(f, page.at, 12) : 0;
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      <div style={{position: 'absolute', left: 380, top: 110, width: 1160, height: 790, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 26, ...built(f, t.frame)}}>
        <div style={{position: 'absolute', left: 36, top: -34, padding: '0 18px', background: '#FFFFFF', fontFamily: MONO, fontSize: 44, fontVariantLigatures: 'none'}}>app/layout.tsx</div>
        <div style={{position: 'absolute', left: 48, top: 56, fontFamily: MONO, fontSize: 38, color: DIM, fontVariantLigatures: 'none', ...built(f, t.header)}}>{'<html>  <body>'}</div>
        <div style={{position: 'absolute', left: 48, right: 48, top: 130, height: 110, borderRadius: 14, background: SOFT, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 56, padding: '0 40px', fontSize: 46, fontWeight: 700, ...built(f, t.header)}}>
          <span>Home</span>
          <span>Events</span>
          <span style={{marginLeft: 'auto', fontSize: 32, fontWeight: 500, color: DIM}}>header</span>
        </div>
        <div style={{position: 'absolute', left: 48, right: 48, top: 290, height: 430, borderRadius: 18, border: `4px dashed ${INK}`, ...built(f, t.slot)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: MONO, fontSize: 40, color: DIM, fontVariantLigatures: 'none', opacity: 1 - pg * 0.35}}>{'{children}'}</div>
          {f >= t.home ? (
            <div style={{position: 'absolute', left: 40, right: 40, top: 90, bottom: 40, borderRadius: 14, background: SOFT, border: `4px solid ${K.focusBar}`, opacity: pg,
              transform: `translateY(${(1 - pg) * 30}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
              <div style={{fontFamily: MONO, fontSize: 48, fontVariantLigatures: 'none'}}>{page.file}</div>
              <div style={{fontSize: 38, color: DIM}}>at {page.url}</div>
            </div>
          ) : null}
        </div>
      </div>
    </Screen>
  );
};

/** P1D: two lanes, development (top) and production (bottom). */
export const DevProdDiagram: React.FC<{f: number; t: {show: number; lanes: number; dev: number; build: number; start: number; hide: number}}> = ({f, t}) => {
  const lane = (y: number, title: string) => (
    <div style={{position: 'absolute', left: 90, top: y, fontSize: 48, fontWeight: 700, width: 380, ...built(f, t.lanes)}}>{title}</div>
  );
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {lane(150, 'Development')}
      <Chip x={90} y={240} w={300} text="save" f={f} at={t.dev} mono={false} size={42} />
      <Arrow x1={410} y1={286} x2={560} y2={286} f={f} at={t.dev + 10} />
      <Chip x={580} y={240} w={560} text="rebuild what changed" f={f} at={t.dev + 18} mono={false} size={42} />
      <Arrow x1={1160} y1={286} x2={1310} y2={286} f={f} at={t.dev + 28} />
      <Chip x={1330} y={240} w={480} text="page updates" f={f} at={t.dev + 36} mono={false} size={42} />
      {f >= t.dev + 46 ? (
        <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0, opacity: prog(f, t.dev + 46, t.dev + 60)}}>
          <path d="M 1570 342 C 1570 430, 240 430, 240 350" fill="none" stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
          <path d="M 240 340 l -18 30 l 36 0 z" fill={INK} />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: 60, right: 60, top: 500, height: 4, background: '#D3D8DE', ...built(f, t.lanes)}} />
      {lane(560, 'Production')}
      <Chip x={90} y={650} w={420} text="npm run build" f={f} at={t.build} />
      <Arrow x1={530} y1={696} x2={660} y2={696} f={f} at={t.build + 10} />
      <Chip x={680} y={650} w={300} text=".next" f={f} at={t.build + 18} />
      <div style={{position: 'absolute', left: 680, top: 752, width: 300, textAlign: 'center', fontSize: 32, color: DIM, ...built(f, t.build + 22)}}>the ready app</div>
      <Arrow x1={1000} y1={696} x2={1110} y2={696} f={f} at={t.start} />
      <Chip x={1130} y={650} w={400} text="npm run start" f={f} at={t.start + 8} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 1580 + i * 0, top: 600 + i * 74, width: 230, height: 60, borderRadius: 10, border: `3px solid ${INK}`, background: SOFT,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, ...built(f, t.start + 18 + i * 6)}}>visitor {i + 1}</div>
      ))}
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// v5 helpers
// ---------------------------------------------------------------------------------------------------------------------
const FOCUS = K.focusBar;
const vis = (f: number, a: number, b: number) => Math.min(fade(f, a, 12), 1 - fade(f, b, 12));
/** A rounded box with an optional title; built in on `at`. */
const Box: React.FC<{x: number; y: number; w: number; h: number; f: number; at: number; title?: string; size?: number; dashed?: boolean; o?: number; children?: React.ReactNode}> = ({
  x, y, w, h, f, at, title, size = 48, dashed, o = 1, children}) => {
  const b = built(f, at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px ${dashed ? 'dashed' : 'solid'} ${INK}`, borderRadius: 22,
      background: '#FFFFFF', ...b, opacity: b.opacity * o}}>
      {title ? <div style={{position: 'absolute', left: 32, top: 22, right: 24, fontSize: size, fontWeight: 700, lineHeight: 1.15}}>{title}</div> : null}
      {children}
    </div>
  );
};
/** A blank page (no names): a grey heading bar and a few lines; `heading` puts a real heading in it instead. */
const MiniPage: React.FC<{w: number; h: number; heading?: string}> = ({w, h, heading}) => (
  <div style={{width: w, height: h, boxSizing: 'border-box', border: `3px solid ${INK}`, borderRadius: 12, background: '#FFFFFF', padding: Math.round(w * 0.09), overflow: 'hidden'}}>
    {heading ? <div style={{fontSize: 36, fontWeight: 700, marginBottom: 14}}>{heading}</div> : <div style={{width: '55%', height: Math.max(10, h * 0.07), borderRadius: 4, background: '#9AA3AE', marginBottom: h * 0.08}} />}
    {[0.9, 0.75, 0.85, 0.6].map((k, i) => (
      <div key={i} style={{width: `${k * 100}%`, height: Math.max(6, h * 0.035), borderRadius: 3, background: '#D3D8DE', marginBottom: h * 0.06}} />
    ))}
  </div>
);
/** An address bar: mono text in a light pill. `path` is outlined on its own when `pathOn`. */
const AddrBar: React.FC<{x: number; y: number; w: number; host: string; path: string; pathOn?: boolean; size?: number}> = ({x, y, w, host, path, pathOn, size = 32}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', borderRadius: 35, background: SOFT, border: `3px solid #C4CAD2`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: size, fontVariantLigatures: 'none', whiteSpace: 'pre'}}>
    <span style={{color: DIM}}>{host}</span>
    <span style={{outline: pathOn ? `5px solid ${FOCUS}` : 'none', outlineOffset: 6, borderRadius: 6, color: INK}}>{path}</span>
  </div>
);
const Folder: React.FC<{file?: boolean}> = ({file}) =>
  file ? (
    <svg width={40} height={48} viewBox="0 0 40 48"><path d="M 4 3 L 26 3 L 36 13 L 36 45 L 4 45 z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M 26 3 L 26 13 L 36 13" fill="none" stroke={INK} strokeWidth={4} /></svg>
  ) : (
    <svg width={52} height={42} viewBox="0 0 52 42"><path d="M 3 6 L 18 6 L 23 12 L 49 12 L 49 39 L 3 39 z" fill="#FFD479" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></svg>
  );
/** One tree row: an icon and a mono name; built in on `at`. */
const TreeRow: React.FC<{x: number; y: number; name: string; f: number; at: number; file?: boolean}> = ({x, y, name, f, at, file}) => (
  <div style={{position: 'absolute', left: x, top: y, height: 72, display: 'flex', alignItems: 'center', gap: 18, fontFamily: MONO, fontSize: 40, fontVariantLigatures: 'none', ...built(f, at)}}>
    <Folder file={file} />
    {name}
  </div>
);
/** The one focus outline (a soft blue ring). */
const Ring: React.FC<{x: number; y: number; w: number; h: number; o: number}> = ({x, y, w, h, o}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `5px solid ${FOCUS}`, borderRadius: 18, boxShadow: '0 0 0 8px rgba(79,140,255,0.15)', opacity: o}} />;

// ---------------------------------------------------------------------------------------------------------------------
/** A0B: React pieces → the browser; what a real site also needs (addresses, a server, fast pages); then loose libraries
 * versus one Next.js frame around it all. The React box's outline is there from the first frame. */
export type A0BT = {show: number; react: number; blocks: number; browser: number; arrow: number; card1: number; card2: number; card3: number; libs: number; frame: number; hide: number};
export const NextAddsDiagram: React.FC<{f: number; t: A0BT}> = ({f, t}) => {
  const libO = vis(f, t.libs, t.frame + 10);
  const fr = prog(f, t.frame, t.frame + 26);
  const FW = 1300, FH = 850, per = 2 * (FW + FH);
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {/* React with three pieces of a page */}
      <Box x={90} y={84} w={640} h={330} f={f} at={t.react} title="React" size={54}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 36 + i * 196, top: 132, width: 172, height: 160, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 14, background: SOFT,
            padding: 18, ...built(f, t.blocks + i * 6)}}>
            <div style={{width: '70%', height: 16, borderRadius: 4, background: '#9AA3AE', marginBottom: 16}} />
            <div style={{width: '90%', height: 10, borderRadius: 3, background: '#C4CAD2', marginBottom: 12}} />
            <div style={{width: '60%', height: 10, borderRadius: 3, background: '#C4CAD2'}} />
          </div>
        ))}
      </Box>
      {/* the browser */}
      <Box x={1400} y={84} w={440} h={766} f={f} at={t.browser} title="Browser">
        <div style={{position: 'absolute', left: 28, top: 110, width: 376, height: 620, border: `3px solid ${INK}`, borderRadius: 14, overflow: 'hidden'}}>
          <div style={{height: 54, background: '#E5E8EC', display: 'flex', alignItems: 'center', gap: 9, padding: '0 14px'}}>
            {[0, 1, 2].map((i) => <span key={i} style={{width: 13, height: 13, borderRadius: 7, background: '#B8BEC6'}} />)}
            <span style={{flex: 1, height: 28, marginLeft: 10, borderRadius: 14, background: '#FFFFFF'}} />
          </div>
          <div style={{padding: 22}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{height: 150, border: '3px solid #C4CAD2', borderRadius: 12, marginBottom: 20, padding: 18, boxSizing: 'border-box', opacity: prog(f, t.arrow + 18 + i * 5, t.arrow + 30 + i * 5)}}>
                <div style={{width: '60%', height: 14, borderRadius: 4, background: '#9AA3AE', marginBottom: 14}} />
                <div style={{width: '85%', height: 10, borderRadius: 3, background: '#D3D8DE'}} />
              </div>
            ))}
          </div>
        </div>
      </Box>
      <Arrow x1={740} y1={250} x2={1388} y2={250} f={f} at={t.arrow} />
      {/* the three needs, one per sentence */}
      <Box x={90} y={500} w={390} h={350} f={f} at={t.card1} title="Pages with addresses" size={40}>
        <AddrBar x={40} y={150} w={306} host="" path="/" />
        <AddrBar x={40} y={240} w={306} host="" path="/events" />
      </Box>
      <Box x={510} y={500} w={390} h={350} f={f} at={t.card2} title="A server" size={40}>
        <div style={{position: 'absolute', left: 40, top: 130, width: 170, height: 180, boxSizing: 'border-box', border: `4px solid ${INK}`, borderRadius: 14, background: SOFT, padding: '26px 22px'}}>
          {[0, 1, 2].map((i) => <div key={i} style={{height: 22, borderRadius: 6, background: '#9AA3AE', marginBottom: 20}} />)}
        </div>
        <svg width={150} height={60} style={{position: 'absolute', left: 222, top: 190}}>
          <line x1={4} y1={30} x2={118} y2={30} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M 146 30 L 116 14 L 116 46 z" fill={INK} />
        </svg>
      </Box>
      <Box x={930} y={500} w={390} h={350} f={f} at={t.card3} title="Fast pages" size={40}>
        <svg width={260} height={160} viewBox="0 0 260 160" style={{position: 'absolute', left: 64, top: 140}}>
          <path d="M 20 140 A 110 110 0 0 1 240 140" fill="none" stroke="#D3D8DE" strokeWidth={22} strokeLinecap="round" />
          <path d="M 20 140 A 110 110 0 0 1 240 140" fill="none" stroke="#3BB273" strokeWidth={22} strokeLinecap="round" strokeDasharray={346} strokeDashoffset={346 * (1 - 0.85 * prog(f, t.card3 + 8, t.card3 + 30))} />
          <line x1={130} y1={140} x2={130 + 92 * Math.cos(Math.PI * (1 - 0.85 * prog(f, t.card3 + 8, t.card3 + 30)))} y2={140 - 92 * Math.sin(Math.PI * (1 - 0.85 * prog(f, t.card3 + 8, t.card3 + 30)))} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <circle cx={130} cy={140} r={12} fill={INK} />
        </svg>
      </Box>
      {/* with React alone: loose libraries, added by hand */}
      {libO > 0
        ? [0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 790 + i * 196, top: 318 + Math.sin((f + i * 20) / 14) * 6, width: 176, height: 70, boxSizing: 'border-box', border: `4px dashed ${INK}`, borderRadius: 14,
              background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 600, transform: `rotate(${(i - 1) * 4}deg)`, opacity: libO * prog(f, t.libs + i * 6, t.libs + i * 6 + 12)}}>
              library
            </div>
          ))
        : null}
      {/* Next.js: one frame around React and the three needs */}
      {fr > 0 ? (
        <>
          <svg width={1920} height={990} style={{position: 'absolute', left: 0, top: 0}}>
            <rect x={52} y={36} width={FW} height={FH} rx={30} fill="none" stroke={FOCUS} strokeWidth={7} strokeDasharray={per} strokeDashoffset={per * (1 - fr)} />
          </svg>
          <div style={{position: 'absolute', left: 92, top: 6, padding: '0 20px', background: '#FFFFFF', fontSize: 52, fontWeight: 700, color: FOCUS, opacity: prog(f, t.frame + 10, t.frame + 24)}}>Next.js</div>
        </>
      ) : null}
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** E0 + E0B (one screen): a website's pages and their addresses; the browser asks the server for a path; in a React app the
 * routes are written in code; in Next.js a folder inside app gives the path and page.tsx gives the content.
 * The "Website" box is there from the first frame. */
export type E0T = {
  show: number; site: number; addrs: number; path: number; // E0[0–1]
  flow: number; ask: number; back: number; // E0[2]
  code: number; lines: number; // E0[3]
  next: number; nextArrow: number; // E0B[0]
  home: number; focus: number; // E0B[1]
  pageRow: number; pageArrow: number; // E0B[2]
  hide: number;
};
export const PathsDiagram: React.FC<{f: number; t: E0T}> = ({f, t}) => {
  const siteO = 1 - fade(f, t.flow, 12);
  const flowO = vis(f, t.flow + 4, t.code);
  const codeO = (1 - 0.5 * fade(f, t.next, 14));
  const travel = prog(f, t.back + 10, t.back + 40);
  const NX = 980, NY = 110; // the Next.js card
  return (
    <Screen f={f} show={t.show} hide={t.hide}>
      {/* [0–1] the website: three blank pages, each with its full address; then the path part */}
      {siteO > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: siteO}}>
          <Box x={160} y={70} w={1600} h={660} f={f} at={t.site} title="Website" size={54}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: 200 + i * 480, top: 110, ...built(f, t.site + 8 + i * 5)}}>
                <MiniPage w={240} h={270} />
              </div>
            ))}
            {(['/', '/events', '/about'] as const).map((p, i) => (
              <div key={p} style={{...built(f, t.addrs + i * 8)}}>
                <AddrBar x={96 + i * 480} y={420} w={448} host="localhost:3000" path={p} pathOn={i === 1 && f >= t.path} />
              </div>
            ))}
            <div style={{position: 'absolute', left: 884, top: 512, fontSize: 36, fontWeight: 700, color: FOCUS, ...built(f, t.path)}}>path</div>
          </Box>
        </div>
      ) : null}
      {/* [2] the browser asks the server for /events; the page comes back */}
      {flowO > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: flowO}}>
          <Box x={140} y={130} w={700} h={620} f={f} at={t.flow + 4}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 104, background: '#E5E8EC', borderRadius: '18px 18px 0 0', display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px'}}>
              {[0, 1, 2].map((i) => <span key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#B8BEC6'}} />)}
              <span style={{flex: 1, marginLeft: 12, height: 62, borderRadius: 31, background: '#FFFFFF', display: 'flex', alignItems: 'center', paddingLeft: 22, fontFamily: MONO, fontSize: 32, fontVariantLigatures: 'none', whiteSpace: 'pre'}}>
                <span style={{color: DIM}}>localhost:3000</span>/events
              </span>
            </div>
            <div style={{position: 'absolute', left: 32, bottom: 26, fontSize: 40, fontWeight: 700}}>Browser</div>
          </Box>
          <Box x={1240} y={200} w={540} h={440} f={f} at={t.flow + 10} title="Server" size={54}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: 40 + i * 156, top: 140}}>
                <MiniPage w={136} h={170} />
              </div>
            ))}
          </Box>
          <div style={{position: 'absolute', left: 900, top: 262, width: 280, textAlign: 'center', fontFamily: MONO, fontSize: 38, fontVariantLigatures: 'none', ...built(f, t.ask + 10)}}>/events</div>
          <Arrow x1={850} y1={330} x2={1228} y2={330} f={f} at={t.ask} />
          <Arrow x1={1228} y1={540} x2={850} y2={540} f={f} at={t.back} />
          {f >= t.back + 10 ? (
            <div style={{position: 'absolute', left: 1110 + (330 - 1110) * travel, top: 460 + (300 - 460) * travel, transform: `scale(${1 + 1.6 * travel})`, transformOrigin: 'top left'}}>
              <MiniPage w={110} h={140} />
            </div>
          ) : null}
        </div>
      ) : null}
      {/* [3] a React app: routes written in code */}
      <Box x={90} y={NY} w={850} h={640} f={f} at={t.code + 4} title="React app: routes in code" size={44} o={codeO}>
        <div style={{position: 'absolute', left: 40, top: 120, padding: '10px 24px', border: `3px dashed ${INK}`, borderRadius: 12, fontSize: 34, ...built(f, t.code + 14)}}>router library</div>
        {[
          ['"/"', '<HomePage />'],
          ['"/events"', '<EventsPage />'],
        ].map(([p, c], i) => (
          <div key={p} style={{position: 'absolute', left: 40, top: 250 + i * 96, right: 30, height: 76, borderRadius: 10, background: SOFT, display: 'flex', alignItems: 'center', padding: '0 24px',
            fontFamily: MONO, fontSize: 34, fontVariantLigatures: 'none', whiteSpace: 'pre', ...built(f, t.lines + i * 10)}}>
            {`path: ${p.padEnd(10)}→ ${c}`}
          </div>
        ))}
      </Box>
      {/* E0B: Next.js, routes from folders */}
      <Box x={NX} y={NY} w={850} h={640} f={f} at={t.next} title="Next.js: routes from folders" size={44}>
        <TreeRow x={40} y={140} name="app" f={f} at={t.next + 8} />
        <TreeRow x={100} y={240} name="events" f={f} at={t.next + 14} />
        <TreeRow x={160} y={340} name="page.tsx" f={f} at={t.pageRow} file />
        <Chip x={530} y={144} w={250} h={68} text="/" f={f} at={t.home} size={38} />
        <Chip x={530} y={244} w={250} h={68} text="/events" f={f} at={t.nextArrow + 12} size={38} />
        <div style={{position: 'absolute', left: 540, top: 350, ...built(f, t.pageArrow + 12)}}>
          <MiniPage w={240} h={230} heading="Events" />
        </div>
      </Box>
      <Arrow x1={NX + 200} y1={NY + 176} x2={NX + 518} y2={NY + 176} f={f} at={t.home} />
      <Arrow x1={NX + 340} y1={NY + 276} x2={NX + 518} y2={NY + 276} f={f} at={t.nextArrow} />
      <Arrow x1={NX + 440} y1={NY + 376} x2={NX + 530} y2={NY + 440} f={f} at={t.pageArrow} />
      {/* one focus: the events row and its path, together */}
      <Ring x={NX + 84} y={NY + 228} w={712} h={96} o={vis(f, t.focus, t.pageRow)} />
    </Screen>
  );
};
