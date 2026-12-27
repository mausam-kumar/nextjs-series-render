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
import {Img, staticFile} from 'remotion';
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

// =====================================================================================================================
// v6 (Ep1 split, 2026-12-27; script.md W1–W6 + Z1): "Why Next.js?" before any code. All six scenes share one white
// paper (V01N draws it from the title card's fade to A1), so changing from one scene to the next never dips to the dark
// desk. Each scene is a layer that fades in/out on its own; every part builds on the beat (or the sentence) that names it.
// No hooks in here: the frame comes from the caller. No decorative motion: things move only when they travel somewhere.
// =====================================================================================================================
const RED = '#D64545';
const GREEN = '#2E9E5B';
const ease = (k: number) => 1 - Math.pow(1 - k, 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Layer: React.FC<{o: number; children: React.ReactNode}> = ({o, children}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, fontFamily: FONT, color: INK}}>{children}</div>;
const abs = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box'});

/** The white paper behind W1–W6 (full frame: no bottom label is used there). */
export const Paper: React.FC<{f: number; show: number; hide: number}> = ({f, show, hide}) => {
  const o = Math.min(fade(f, show, 14), 1 - fade(f, hide, 14));
  return o <= 0 ? null : <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: '#FFFFFF', opacity: o}} />;
};

/** The one heading of a scene, top left; it changes on a beat. */
const Heading: React.FC<{f: number; steps: [number, string][]}> = ({f, steps}) => {
  let i = -1;
  steps.forEach(([t], k) => {
    if (f >= t) i = k;
  });
  if (i < 0) return null;
  const [t, text] = steps[i];
  const k = fade(f, t, 10);
  return (
    <div style={{...abs(90, 40), height: 70, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 700, whiteSpace: 'nowrap', opacity: k}}>
      <div style={{width: 10, height: 54, borderRadius: 5, background: FOCUS}} />
      {text}
    </div>
  );
};

/** A browser window sketch: a grey bar with three dots and an address pill; `children` is the page. */
const BrowserSketch: React.FC<{x: number; y: number; w: number; h: number; o?: number; children?: React.ReactNode}> = ({x, y, w, h, o = 1, children}) => (
  <div style={{...abs(x, y, w, h), border: `4px solid ${INK}`, borderRadius: 16, overflow: 'hidden', background: '#FFFFFF', opacity: o}}>
    <div style={{height: 56, background: '#E5E8EC', display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px'}}>
      {[0, 1, 2].map((i) => <span key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#B8BEC6'}} />)}
      <span style={{flex: 1, height: 30, marginLeft: 12, borderRadius: 15, background: '#FFFFFF'}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 56, bottom: 0}}>{children}</div>
  </div>
);
/** A server rack: three units with a light each. */
const Rack: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <div style={{...abs(x, y, w, h), border: `4px solid ${INK}`, borderRadius: 14, background: SOFT, padding: 18, display: 'flex', flexDirection: 'column', gap: 16}}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{flex: 1, borderRadius: 8, background: '#FFFFFF', border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 12}}>
        <span style={{width: 16, height: 16, borderRadius: 8, background: GREEN}} />
        <span style={{flex: 1, height: 10, borderRadius: 5, background: '#C4CAD2'}} />
      </div>
    ))}
  </div>
);
/** Page content lines (a heading bar and three cards); `k` 0..1 = how much of it is there (top to bottom). */
const PageFill: React.FC<{k: number; pad?: number}> = ({k, pad = 26}) => (
  <div style={{position: 'absolute', inset: pad}}>
    <div style={{width: '55%', height: 26, borderRadius: 5, background: '#6B7785', marginBottom: 26, opacity: prog(k, 0, 0.25)}} />
    {[0, 1, 2].map((i) => (
      <div key={i} style={{height: 92, border: '3px solid #9AA3AE', borderRadius: 12, marginBottom: 18, padding: 16, boxSizing: 'border-box', opacity: prog(k, 0.25 + i * 0.25, 0.5 + i * 0.25)}}>
        <div style={{width: '60%', height: 16, borderRadius: 4, background: '#9AA3AE', marginBottom: 14}} />
        <div style={{width: '80%', height: 10, borderRadius: 3, background: '#D3D8DE'}} />
      </div>
    ))}
  </div>
);
/** A loading spinner (it turns: it means "still working"). */
const Spinner: React.FC<{x: number; y: number; r: number; f: number; o?: number}> = ({x, y, r, f, o = 1}) => (
  <svg width={2 * r + 12} height={2 * r + 12} style={{position: 'absolute', left: x - r - 6, top: y - r - 6, opacity: o}}>
    <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke="#D3D8DE" strokeWidth={10} />
    <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke={FOCUS} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${r * 1.6} ${r * 10}`}
      transform={`rotate(${(f * 9) % 360} ${r + 6} ${r + 6})`} />
  </svg>
);
const Lock: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg width={64 * s} height={80 * s} viewBox="0 0 64 80" style={{position: 'absolute', left: x, top: y, opacity: o}}>
    <path d="M 16 36 L 16 24 A 16 16 0 0 1 48 24 L 48 36" fill="none" stroke={INK} strokeWidth={7} />
    <rect x={6} y={34} width={52} height={42} rx={8} fill="#FFD479" stroke={INK} strokeWidth={5} />
    <circle cx={32} cy={52} r={5} fill={INK} />
    <rect x={30} y={54} width={4} height={12} fill={INK} />
  </svg>
);
const Clock: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg width={70 * s} height={70 * s} viewBox="0 0 70 70" style={{position: 'absolute', left: x, top: y, opacity: o}}>
    <circle cx={35} cy={35} r={29} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    <path d="M 35 17 L 35 36 L 48 44" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </svg>
);
/** The yellow "JS" block (the big JavaScript file). */
const JsBlock: React.FC<{x: number; y: number; w: number; h: number; size?: number; o?: number; s?: number}> = ({x, y, w, h, size = 64, o = 1, s = 1}) => (
  <div style={{...abs(x, y, w, h), border: `5px solid ${INK}`, borderRadius: 16, background: '#F7DF1E', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: size, fontWeight: 800, opacity: o, transform: `scale(${s})`}}>JS</div>
);
/** A loose piece (dashed: not connected yet) with a title; `pulse` 0..1 rings it once. */
const Piece: React.FC<{x: number; y: number; w: number; h: number; title: string; f: number; at: number; pulse?: number; size?: number; children?: React.ReactNode}> = ({
  x, y, w, h, title, f, at, pulse = 0, size = 44, children}) => (
  <div style={{...abs(x, y, w, h), ...built(f, at)}}>
    <div style={{position: 'absolute', inset: 0, border: `4px dashed ${INK}`, borderRadius: 18, background: '#FFFFFF'}} />
    <div style={{position: 'absolute', left: 26, top: 18, fontSize: size, fontWeight: 700}}>{title}</div>
    {children}
    {pulse > 0 ? <div style={{position: 'absolute', inset: -10, border: `6px solid ${FOCUS}`, borderRadius: 24, opacity: pulse}} /> : null}
  </div>
);
/** A chat message with a shared link and its link preview: `filled` = a real title and picture. */
const ChatLink: React.FC<{x: number; y: number; w: number; link: string; previewO: number; filled?: number; small?: boolean}> = ({x, y, w, link, previewO, filled = 0, small}) => {
  const ph = small ? 120 : 230;
  return (
    <div style={{...abs(x, y, w), border: `4px solid ${INK}`, borderRadius: '26px 26px 26px 6px', background: '#EAF6EC', padding: 22}}>
      <div style={{fontFamily: MONO, fontSize: 34, color: '#1A5FB4', textDecoration: 'underline', fontVariantLigatures: 'none', whiteSpace: 'nowrap'}}>{link}</div>
      <div style={{marginTop: 18, height: ph, borderRadius: 14, background: '#FFFFFF', border: '3px solid #C4CAD2', display: 'flex', gap: 20, padding: 16, boxSizing: 'border-box', opacity: previewO}}>
        <div style={{width: ph - 32, height: ph - 32, borderRadius: 10, background: '#E5E8EC', position: 'relative', overflow: 'hidden', flexShrink: 0}}>
          {filled > 0 ? (
            <svg width={ph - 32} height={ph - 32} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, opacity: filled}}>
              <rect width={100} height={100} fill="#4F8CFF" />
              <rect x={20} y={26} width={60} height={54} rx={6} fill="#FFFFFF" />
              <rect x={20} y={26} width={60} height={14} rx={4} fill="#1F2933" />
              {[0, 1, 2].map((i) => <rect key={i} x={28 + i * 17} y={50} width={10} height={10} rx={2} fill="#9AA3AE" />)}
              {[0, 1].map((i) => <rect key={i} x={28 + i * 17} y={65} width={10} height={10} rx={2} fill="#9AA3AE" />)}
            </svg>
          ) : null}
        </div>
        <div style={{flex: 1, position: 'relative'}}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - filled}}>
            <div style={{width: '70%', height: 20, borderRadius: 5, background: '#D3D8DE', marginTop: 8, marginBottom: 18}} />
            <div style={{width: '90%', height: 14, borderRadius: 4, background: '#E5E8EC', marginBottom: 12}} />
            {small ? null : <div style={{width: '60%', height: 14, borderRadius: 4, background: '#E5E8EC'}} />}
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: filled}}>
            <div style={{fontSize: 40, fontWeight: 700, marginTop: 4}}>Events · Event Desk</div>
            <div style={{fontSize: 32, color: DIM, marginTop: 12, lineHeight: 1.3}}>Meetups and workshops near you</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** The car (flat line drawing): React is the engine; the body, wheels, brakes and seats make it a car (Next.js). Each part
 * has its own opacity (0..1); `labels` draws the part names. viewBox 1600 × 760. */
/** `wheels` defaults to `body`; `engineIn` 0 = the engine alone, big and centred, 1 = in its place in the car (default 1). */
export type CarParts = {engine: number; body: number; wheels?: number; brakes: number; seats: number; whole: number; labels?: boolean; engineIn?: number};
export const Car: React.FC<{x: number; y: number; w: number; p: CarParts}> = ({x, y, w, p}) => {
  const u = 1600 / w; // viewBox units per screen pixel: labels stay at least 32 px (34 px for the Next.js name) when the car is small
  const fsR = Math.max(50, 32 * u), fsN = Math.max(72, 34 * u), ew = Math.max(250, fsR * 3.4), ex = 1450 - ew;
  const wh = p.wheels ?? p.body;
  const ek = ease(p.engineIn ?? 1);
  const ecx = ex + ew / 2, ecy = 350 + Math.max(110, fsR * 1.6) / 2;
  const eT = `translate(${lerp(800, ecx, ek)} ${lerp(360, ecy, ek)}) scale(${lerp(2.6, 1, ek)}) translate(${-ecx} ${-ecy})`;
  const lab = (o: number, tx: number, ty: number, text: string, size = 44, color = INK) =>
    o > 0 ? <text x={tx} y={ty} textAnchor="middle" fontFamily={FONT} fontSize={size} fontWeight={700} fill={color} opacity={o}>{text}</text> : null;
  const wheel = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={540} r={105} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      <circle cx={cx} cy={540} r={34} fill={SOFT} stroke={INK} strokeWidth={8} />
      <path d={`M ${cx + 72 * Math.cos(-0.7)} ${540 + 72 * Math.sin(-0.7)} A 72 72 0 0 1 ${cx + 72 * Math.cos(0.5)} ${540 + 72 * Math.sin(0.5)}`} fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={p.brakes} />
    </g>
  );
  return (
    <svg width={w} height={(w * 760) / 1600} viewBox="0 0 1600 760" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      {/* the whole car = Next.js */}
      {p.whole > 0 ? <rect x={60} y={40} width={1480} height={700} rx={40} fill="none" stroke={FOCUS} strokeWidth={8} strokeDasharray="22 16" opacity={p.whole} /> : null}
      {lab(p.whole, 800, 26, 'Next.js', fsN, FOCUS)}
      <g opacity={p.body}>
        <path d="M 130 500 L 130 380 Q 140 345 210 335 L 450 310 L 610 180 Q 630 160 670 160 L 1010 160 Q 1050 160 1080 190 L 1190 310 L 1430 340 Q 1490 350 1490 410 L 1490 500 Z"
          fill="#FFFFFF" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <path d="M 640 300 L 700 200 L 990 200 L 1060 300 Z" fill={SOFT} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
      <g opacity={p.seats}>
        {[720, 900].map((sx) => (
          <path key={sx} d={`M ${sx} 230 L ${sx} 300 L ${sx + 70} 300`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
      <g opacity={wh}>{[400, 1230].map(wheel)}</g>
      {/* the engine (React): there before anything else */}
      <g opacity={p.engine} transform={eT}>
        <rect x={ex} y={350} width={ew} height={Math.max(110, fsR * 1.6)} rx={14} fill="#E3EDFF" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={ex + 22 + i * ((ew - 80) / 3)} y={330} width={36} height={30} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={6} />)}
        <path d="M 1450 405 L 1490 405" stroke={INK} strokeWidth={8} />
        {lab(1, ex + ew / 2, 350 + Math.max(110, fsR * 1.6) / 2 + fsR * 0.36, 'React', fsR, INK)}
      </g>
      {p.labels ? (
        <>
          {lab(wh, 400, 700, 'wheels', 40, DIM)}
          {lab(p.brakes, 1230, 700, 'brakes', 40, RED)}
          {lab(p.seats, 830, 140, 'seats', 40, DIM)}
        </>
      ) : null}
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** A problem card that flips to its answer (W5, and the Z1 recap). */
export const PROBLEMS = ['Blank screen', 'Previews and search', 'Pages', 'Data and secrets', 'Setup'];
export const ANSWERS = ['Server sends ready HTML', 'Real content in previews', 'Folders become pages', 'Server code + secrets', 'All in one'];
const FlipCard: React.FC<{x: number; y: number; w: number; h: number; n: number; f: number; at: number; flip: number; focus?: boolean; check?: number; big?: boolean}> = ({
  x, y, w, h, n, f, at, flip, focus, check = 0, big}) => {
  const k = prog(f, flip, flip + 16);
  const back = k >= 0.5;
  const sy = Math.max(0.04, Math.abs(Math.cos(Math.PI * k)));
  const b = built(f, at);
  const ps = big ? 44 : 40;
  return (
    <div style={{...abs(x, y, w, h), opacity: b.opacity, transform: `${b.transform} scaleY(${sy})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 18, border: `4px solid ${focus ? FOCUS : INK}`, background: back ? '#F1FAF4' : '#FFFFFF',
        boxShadow: focus ? '0 0 0 8px rgba(79,140,255,0.15)' : 'none', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, background: back ? GREEN : RED}} />
        <div style={{position: 'absolute', left: 38, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{width: 58, height: 58, borderRadius: 29, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, flexShrink: 0}}>{n + 1}</div>
          {back ? (
            <div>
              <div style={{fontSize: 32, color: DIM, lineHeight: 1.15}}>{PROBLEMS[n]}</div>
              <div style={{fontSize: ps, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{ANSWERS[n]}</div>
            </div>
          ) : (
            <div style={{fontSize: ps, fontWeight: 700, whiteSpace: 'nowrap'}}>{PROBLEMS[n]}</div>
          )}
        </div>
        {check > 0 ? (
          <svg width={60} height={60} viewBox="0 0 60 60" style={{position: 'absolute', right: 26, top: h / 2 - 30, opacity: check}}>
            <circle cx={30} cy={30} r={27} fill={GREEN} />
            <path d="M 17 31 L 26 40 L 44 21" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** W1 · how a plain React app loads: Browser asks the Server, an almost empty HTML comes back, then the big JS file,
 * and only then the page. Timeline HTML → JavaScript → page under the boxes. */
export type W1T = {show: number; q: number; qText: number; qMove: number; boxes: number; ask: number; sheet: number; root: number; js: number; jsEnd: number;
  spin: number; fill: number; page: number; tl1: number; tl2: number; tl3: number; hide: number};
const TL_X = [380, 820, 1260];
const Timeline: React.FC<{f: number; at: [number, number, number]; y: number; s?: number; x0?: number}> = ({f, at, y, s = 1, x0 = 0}) => (
  <div style={{position: 'absolute', left: x0, top: y, width: 1920, height: 80, transform: `scale(${s})`, transformOrigin: 'left top'}}>
    {(['HTML', 'JavaScript', 'page'] as const).map((t, i) => (
      <div key={t} style={{...abs(TL_X[i], 0, 280, 76), borderRadius: 38, border: `4px solid ${INK}`, background: i === 2 ? '#E3EDFF' : SOFT, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: 40, fontWeight: 700, ...built(f, at[i])}}>{t}</div>
    ))}
    {[0, 1].map((i) => (
      <svg key={i} width={160} height={76} style={{position: 'absolute', left: TL_X[i] + 280, top: 0, opacity: prog(f, at[i + 1], at[i + 1] + 10)}}>
        <line x1={20} y1={38} x2={120} y2={38} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M 142 38 L 114 22 L 114 54 z" fill={INK} />
      </svg>
    ))}
  </div>
);
export const W1Diagram: React.FC<{f: number; t: W1T}> = ({f, t}) => {
  const o = vis(f, t.show, t.hide);
  if (o <= 0) return null;
  const mv = ease(prog(f, t.qMove, t.qMove + 24));
  const qx = lerp(960, 1800, mv), qy = lerp(400, 76, mv), qs = lerp(1, 0.28, mv);
  const sheetK = ease(prog(f, t.sheet, t.sheet + 36));
  const jsK = prog(f, t.js, t.jsEnd);
  const jsIn = 1 - prog(f, t.jsEnd, t.jsEnd + 14); // it goes into the page once it has arrived
  const fillK = f < t.page ? 0.25 * prog(f, t.fill, t.fill + 40) : 0.25 + 0.75 * prog(f, t.page, t.page + 40);
  const rootO = f >= t.root ? 1 - prog(f, t.page, t.page + 30) : 0;
  return (
    <Layer o={o}>
      {/* the big question, which then shrinks into the top corner */}
      <div style={{position: 'absolute', left: qx - 200, top: qy - 230, width: 400, height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 400,
        fontWeight: 800, color: FOCUS, opacity: prog(f, t.q, t.q + 14), transform: `scale(${qs * (0.9 + 0.1 * prog(f, t.q, t.q + 14))})`}}>?</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 660, textAlign: 'center', fontSize: 84, fontWeight: 700, opacity: prog(f, t.qText, t.qText + 14) * (1 - mv)}}>Why Next.js?</div>
      <Heading f={f} steps={[[t.qMove + 10, 'Why Next.js?'], [t.boxes, 'A plain React app']]} />
      {/* Browser and Server */}
      <Box x={90} y={150} w={600} h={700} f={f} at={t.boxes} title="Browser" size={50}>
        <BrowserSketch x={28} y={96} w={536} h={570}>
          {rootO > 0 ? (
            <div style={{position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, border: `4px dashed ${FOCUS}`, borderRadius: 12, opacity: rootO}}>
              <div style={{position: 'absolute', left: 16, bottom: 12, fontFamily: MONO, fontSize: 32, color: FOCUS, fontVariantLigatures: 'none'}}>{'<div id="root">'}</div>
            </div>
          ) : null}
          {fillK > 0 ? <PageFill k={fillK} pad={40} /> : null}
          {f >= t.spin && f < t.page + 10 ? <Spinner x={268} y={250} r={44} f={f} o={prog(f, t.spin, t.spin + 8) * (1 - prog(f, t.page, t.page + 10))} /> : null}
        </BrowserSketch>
      </Box>
      <Box x={1230} y={150} w={600} h={700} f={f} at={t.boxes + 6} title="Server" size={50}>
        <Rack x={150} y={150} w={300} h={420} />
      </Box>
      {/* the request */}
      <div style={{...abs(700, 196, 520), textAlign: 'center', fontSize: 38, fontWeight: 600, ...built(f, t.ask + 8)}}>give me the page</div>
      <Arrow x1={700} y1={276} x2={1216} y2={276} f={f} at={t.ask} />
      {/* the almost empty HTML file travels back */}
      {f >= t.sheet ? (
        <div style={{...abs(lerp(1300, 745, sheetK), 330, 430, 360), border: `4px solid ${INK}`, borderRadius: 14, background: SOFT, padding: '20px 26px', opacity: prog(f, t.sheet, t.sheet + 8),
          fontFamily: MONO, fontSize: 32, fontVariantLigatures: 'none', lineHeight: '50px', whiteSpace: 'pre'}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, marginBottom: 8}}>index.html</div>
          <div style={{color: DIM}}>{'<html>'}</div>
          <div style={{color: DIM}}>{'  <body>'}</div>
          <div>{'    '}<span style={{outline: f >= t.root ? `4px solid ${FOCUS}` : 'none', outlineOffset: 3, borderRadius: 4}}>{'<div id="root">'}</span></div>
          <div>{'    '}<span style={{outline: f >= t.root + 24 ? `4px solid ${FOCUS}` : 'none', outlineOffset: 3, borderRadius: 4}}>{'<script>'}</span></div>
        </div>
      ) : null}
      {/* the big JavaScript file, slowly */}
      {f >= t.js && jsIn > 0 ? <JsBlock x={lerp(1420, 300, ease(jsK))} y={712} w={210} h={130} o={prog(f, t.js, t.js + 8) * jsIn} s={1 - 0.5 * (1 - jsIn)} /> : null}
      <Timeline f={f} at={[t.tl1, t.tl2, t.tl3]} y={888} />
    </Layer>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** W2 · the problems: 1 blank screen (phone; laptop; the REAL Vite body source), 2 previews and search. */
export type W2T = {show: number; up: number; p1: number; laptop: number; slow: number; cap: number; div: number; script: number; chat: number; prev: number; nojs: number;
  same: number; search: number; ours: number; clock: number; hide: number; tl1: number; tl2: number; tl3: number};
/** The real capture: lessons/V01N/captures/w2-vite-body.png (940 × 140, view-source of a fresh Vite React app's dev server,
 * lines 16–19; each line 34 px: div y 36–70, script y 70–104). */
const CAP = {w: 940, h: 140, s: 1.96}; // 1842 px wide: the code reads at ~50 px
const WIN = {x: 30, y: 128, w: 1860, h: 922, bar: 76}; // the page-source window fills the frame under the heading
export const W2Diagram: React.FC<{f: number; t: W2T; capSrc: string}> = ({f, t, capSrc}) => {
  const o = vis(f, t.show, t.hide);
  if (o <= 0) return null;
  const up = ease(prog(f, t.up, t.up + 30));
  const bigO = 1 - prog(f, t.p1, t.p1 + 10);
  const p1O = vis(f, t.p1, t.cap);
  const capO = vis(f, t.cap, t.chat);
  const p2O = f >= t.chat ? 1 : 0;
  const slowK = prog(f, t.p1, t.cap);
  const cx = WIN.x + 3, cy = WIN.y + WIN.bar + Math.round((WIN.h - WIN.bar - CAP.h * CAP.s) / 2) - 40;
  const ring = (y0: number, x1: number) => ({x: cx + 110 * CAP.s, y: cy + y0 * CAP.s - 4, w: (x1 - 110) * CAP.s, h: 34 * CAP.s + 8});
  return (
    <Layer o={o}>
      <Timeline f={f} at={[t.tl1, t.tl2, t.tl3]} y={lerp(888, 52, up)} s={lerp(1, 0.55, up)} x0={lerp(0, 1000, up)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 130, fontWeight: 800, opacity: built(f, t.up + 10).opacity * bigO}}>Problems</div>
      <Heading f={f} steps={[[t.p1, 'Problem 1: blank screen'], [t.chat, 'Problem 2: previews and search']]} />
      {/* 1: the phone shows a white page while a slow bar crawls; then the fast laptop beside it */}
      <Layer o={p1O}>
        <div style={{...abs(1130, 170, 380, 720), border: `6px solid ${INK}`, borderRadius: 54, background: '#FFFFFF', ...built(f, t.p1)}}>
          <div style={{...abs(22, 70, 324, 560), border: '3px solid #D3D8DE', borderRadius: 10, background: '#FFFFFF'}} />
          <div style={{...abs(150, 650, 68, 14), borderRadius: 7, background: '#C4CAD2'}} />
        </div>
        <div style={{...abs(1130, 916, 380, 22), borderRadius: 11, background: '#E5E8EC', overflow: 'hidden', ...built(f, t.slow)}}>
          <div style={{width: `${8 + 24 * slowK}%`, height: '100%', background: RED}} />
        </div>
        <div style={{...abs(1020, 950, 600), textAlign: 'center', fontSize: 34, color: DIM, ...built(f, t.slow)}}>cheap phone, slow network</div>
        <div style={{...abs(250, 300, 660, 420), ...built(f, t.laptop)}}>
          <BrowserSketch x={40} y={0} w={580} h={380}><PageFill k={1} pad={24} /></BrowserSketch>
          <div style={{...abs(0, 380, 660, 30), borderRadius: '0 0 18px 18px', background: '#C4CAD2', border: `4px solid ${INK}`}} />
          <div style={{...abs(40, 450, 580, 22), borderRadius: 11, background: GREEN}} />
          <div style={{...abs(0, 484, 660), textAlign: 'center', fontSize: 34, color: DIM}}>fast laptop</div>
        </div>
      </Layer>
      {/* 1b: the real HTML of a new React app (Vite), the body only */}
      <Layer o={capO}>
        {/* a page-source window: the capture's own grey line-number gutter (240, 240, 240; 60 px + a 2 px rule) runs its full height */}
        <div style={{...abs(WIN.x, WIN.y, WIN.w, WIN.h), border: '3px solid #C4CAD2', borderRadius: 18, background: '#FFFFFF', overflow: 'hidden'}}>
          <div style={{height: WIN.bar, background: SOFT, borderBottom: '3px solid #C4CAD2', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 18, fontSize: 36, color: DIM}}>
            <span style={{fontWeight: 700, color: INK}}>Page source</span> · a new React app (Vite), the body
          </div>
          <div style={{position: 'absolute', left: 0, top: WIN.bar + 3, bottom: 0, width: 60 * CAP.s, background: 'rgb(240,240,240)', borderRight: `${2 * CAP.s}px solid rgb(187,187,187)`}} />
        </div>
        <Img src={staticFile(capSrc)} style={{position: 'absolute', left: cx, top: cy, width: CAP.w * CAP.s, height: CAP.h * CAP.s}} />
        <Ring {...ring(36, 462)} o={vis(f, t.div, t.script)} />
        <Ring {...ring(70, 930)} o={vis(f, t.script, t.chat)} />
      </Layer>
      {/* 2: a shared link gets a plain preview; the same for every page; then search */}
      <Layer o={p2O}>
        <div style={{...built(f, t.chat)}}>
          <ChatLink x={120} y={140} w={800} link="example.com/events" previewO={prog(f, t.prev, t.prev + 12)} />
        </div>
        {f >= t.nojs ? (
          <div style={{...abs(945, 300, 150, 110), opacity: prog(f, t.nojs, t.nojs + 10)}}>
            <JsBlock x={10} y={10} w={120} h={90} size={44} />
            <svg width={150} height={110} style={{position: 'absolute', inset: 0}}><line x1={8} y1={102} x2={142} y2={8} stroke={RED} strokeWidth={12} strokeLinecap="round" /></svg>
          </div>
        ) : null}
        {['example.com/events/react-meetup', 'example.com/about'].map((l, i) => (
          <div key={l} style={{...built(f, t.same + i * 8)}}>
            <ChatLink x={120} y={530 + i * 262} w={800} link={l} previewO={1} small />
          </div>
        ))}
        {/* search results: our page arrives last */}
        <div style={{...abs(1120, 170, 720, 820), border: `4px solid ${INK}`, borderRadius: 20, background: '#FFFFFF', ...built(f, t.search)}}>
          <div style={{...abs(30, 30, 660, 70), borderRadius: 35, border: '3px solid #C4CAD2', display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 36, color: DIM}}>event desk meetups</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{...abs(30, 140 + i * 150, 660, 120), padding: '12px 4px', ...built(f, t.search + 10 + i * 6)}}>
              <div style={{width: '35%', height: 14, borderRadius: 4, background: '#C4CAD2', marginBottom: 14}} />
              <div style={{width: '75%', height: 24, borderRadius: 5, background: '#9AA3AE', marginBottom: 14}} />
              <div style={{width: '90%', height: 14, borderRadius: 4, background: '#E5E8EC'}} />
            </div>
          ))}
          <div style={{...abs(20, 600, 680, 150), border: `4px solid ${FOCUS}`, borderRadius: 14, padding: '16px 20px', ...built(f, t.ours)}}>
            <div style={{fontFamily: MONO, fontSize: 32, color: GREEN, fontVariantLigatures: 'none'}}>example.com</div>
            <div style={{fontSize: 42, fontWeight: 700, color: '#1A5FB4', marginTop: 8}}>Events · Event Desk</div>
          </div>
          <Clock x={610} y={540} o={prog(f, t.clock, t.clock + 10)} />
        </div>
      </Layer>
    </Layer>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** W3 · problems 3–5: React alone, and the loose pieces you add and connect yourself (a messy web). */
export type W3T = {show: number; p4: number; setup: number; router: number; bars: number; data: number; lock: number; backend: number; bundler: number; routerPulse: number; dataPulse: number; server: number;
  speed: number; web: number; hide: number};
const RX = 760, RY = 420, RW = 400, RH = 230; // the React box
const PIECES = {
  router: {x: 110, y: 170, w: 500, h: 300},
  data: {x: 150, y: 680, w: 420, h: 250},
  backend: {x: 1380, y: 170, w: 420, h: 230},
  bundler: {x: 790, y: 150, w: 340, h: 130},
  server: {x: 1420, y: 720, w: 360, h: 140},
  speed: {x: 760, y: 840, w: 400, h: 140},
};
export const W3Diagram: React.FC<{f: number; t: W3T}> = ({f, t}) => {
  const o = vis(f, t.show, t.hide);
  if (o <= 0) return null;
  const pulse = (a: number) => vis(f, a, a + 26) * (f < a + 38 ? 1 : 0);
  const cxr = RX + RW / 2, cyr = RY + RH / 2;
  // the web: one curve per piece, drawn one by one; the control points pull them across each other (messy)
  const web: [keyof typeof PIECES, number, number][] = [['router', 420, -260], ['bundler', -420, 80], ['data', 380, 330], ['server', -420, -320], ['speed', 480, -120]];
  return (
    <Layer o={o}>
      <Heading f={f} steps={[[t.show + 4, 'Problem 3: pages'], [t.p4, 'Problem 4: data and secrets'], [t.setup, 'Problem 5: setup']]} />
      {/* lines: Backend's (W3[2]) and the messy web (W3[4]) */}
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {f >= t.backend ? <line x1={RX + RW} y1={RY + 40} x2={PIECES.backend.x} y2={PIECES.backend.y + PIECES.backend.h - 40} stroke={INK} strokeWidth={6} strokeDasharray={600}
          strokeDashoffset={600 * (1 - prog(f, t.backend + 10, t.backend + 30))} /> : null}
        {web.map(([k, dx, dy], i) => {
          const p = PIECES[k];
          const a = t.web + i * 22;
          if (f < a) return null;
          const ex = p.x + p.w / 2, ey = p.y + p.h / 2;
          return <path key={k} d={`M ${cxr} ${cyr} Q ${(cxr + ex) / 2 + dx} ${(cyr + ey) / 2 + dy} ${ex} ${ey}`} fill="none" stroke={RED} strokeWidth={6} pathLength={1}
            strokeDasharray={1} strokeDashoffset={1 - prog(f, a, a + 18)} />;
        })}
      </svg>
      <div style={{...abs(RX, RY, RW, RH), border: `5px solid ${INK}`, borderRadius: 22, background: '#E3EDFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 64, fontWeight: 800, ...built(f, t.show)}}>React</div>
      <Piece {...PIECES.router} title="Router" f={f} at={t.router} pulse={pulse(t.routerPulse)}>
        <div style={{...built(f, t.bars)}}>
          <AddrBar x={30} y={100} w={440} host="" path="/" size={36} />
          <AddrBar x={30} y={190} w={440} host="" path="/events" size={36} />
        </div>
      </Piece>
      <Piece {...PIECES.data} title="Data" f={f} at={t.data} pulse={pulse(t.dataPulse)}>
        <Spinner x={130} y={160} r={44} f={f} />
        <div style={{...abs(220, 130), fontSize: 34, color: DIM}}>loading…</div>
        {f >= t.lock ? <Lock x={330} y={-40} s={1.1} o={prog(f, t.lock, t.lock + 10)} /> : null}
      </Piece>
      <div style={{...abs(PIECES.backend.x, PIECES.backend.y, PIECES.backend.w, PIECES.backend.h), ...built(f, t.backend)}}>
        <Box x={0} y={0} w={PIECES.backend.w} h={PIECES.backend.h} f={f} at={t.backend} title="Backend" size={44}>
          <div style={{...abs(30, 100), fontSize: 34, color: DIM}}>a separate server</div>
        </Box>
      </div>
      <Piece {...PIECES.bundler} title="Bundler" f={f} at={t.bundler} />
      <Piece {...PIECES.server} title="Server" f={f} at={t.server} />
      <Piece {...PIECES.speed} title="Speed tools" f={f} at={t.speed} />
    </Layer>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** W4 · what React and Next.js are; library vs framework; the car. */
export type W4T = {show: number; blocks: number; next: number; sub: number; lib: number; fw: number; car: number; body: number; wheels: number; brakes: number; seats: number; whole: number; hide: number};
export const W4Diagram: React.FC<{f: number; t: W4T}> = ({f, t}) => {
  const o = vis(f, t.show, t.hide);
  if (o <= 0) return null;
  const aO = 1 - fade(f, t.car - 14, 14);
  const fwK = ease(prog(f, t.fw, t.fw + 24));
  return (
    <Layer o={o}>
      <Layer o={aO}>
        {/* React: a library, with three pieces of a page inside */}
        <div style={{...abs(110, 240, 680, 600), border: `5px solid ${INK}`, borderRadius: 24, background: '#FFFFFF', ...built(f, t.show)}}>
          <div style={{...abs(40, 30), fontSize: 72, fontWeight: 800}}>React</div>
          <div style={{...abs(44, 128), fontSize: 40, fontWeight: 600, color: f >= t.lib ? FOCUS : DIM}}>{f >= t.lib ? 'library: one job' : 'library'}</div>
          <div style={{...abs(40, 230, 600, 320), display: 'flex', gap: 24}}>
            {/* a button, a list, a form */}
            <div style={{flex: 1, border: `4px solid ${INK}`, borderRadius: 16, background: SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', ...built(f, t.blocks)}}>
              <div style={{padding: '14px 26px', borderRadius: 12, background: FOCUS, color: '#FFFFFF', fontSize: 34, fontWeight: 700}}>Save</div>
            </div>
            <div style={{flex: 1, border: `4px solid ${INK}`, borderRadius: 16, background: SOFT, padding: 26, boxSizing: 'border-box', ...built(f, t.blocks + 8)}}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 26}}>
                  <span style={{width: 14, height: 14, borderRadius: 7, background: INK}} />
                  <span style={{flex: 1, height: 12, borderRadius: 4, background: '#9AA3AE'}} />
                </div>
              ))}
            </div>
            <div style={{flex: 1, border: `4px solid ${INK}`, borderRadius: 16, background: SOFT, padding: 22, boxSizing: 'border-box', ...built(f, t.blocks + 16)}}>
              {[0, 1].map((i) => <div key={i} style={{height: 50, borderRadius: 8, border: '3px solid #9AA3AE', background: '#FFFFFF', marginBottom: 20}} />)}
              <div style={{height: 50, width: '60%', borderRadius: 8, background: INK}} />
            </div>
          </div>
        </div>
        {/* Next.js: a React framework; then the frame with every piece joined */}
        <div style={{...abs(960, lerp(290, 150, fwK)), fontSize: 120, fontWeight: 800, ...built(f, t.next)}}>Next.js</div>
        <div style={{...abs(966, lerp(450, 300, fwK)), fontSize: 42, color: DIM, opacity: prog(f, t.sub, t.sub + 14) * (1 - fwK)}}>a React framework · free · made by Vercel</div>
        <div style={{...abs(960, 330, 850, 560), border: `5px solid ${FOCUS}`, borderRadius: 24, background: '#F5F9FF', opacity: fwK}}>
          <div style={{...abs(40, 26), fontSize: 40, fontWeight: 700, color: FOCUS}}>framework: the whole structure</div>
          <svg width={850} height={560} style={{position: 'absolute', left: 0, top: 0}}>
            <line x1={240} y1={240} x2={610} y2={240} stroke={INK} strokeWidth={6} />
            <line x1={240} y1={420} x2={610} y2={420} stroke={INK} strokeWidth={6} />
            <line x1={240} y1={240} x2={240} y2={420} stroke={INK} strokeWidth={6} />
            <line x1={610} y1={240} x2={610} y2={420} stroke={INK} strokeWidth={6} />
          </svg>
          {['pages', 'server', 'data', 'tools'].map((s, i) => (
            <div key={s} style={{...abs(i % 2 ? 450 : 60, i < 2 ? 190 : 370, 340, 100), border: `4px solid ${INK}`, borderRadius: 16, background: '#FFFFFF', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 700}}>{s}</div>
          ))}
        </div>
      </Layer>
      {/* the car: React is the engine; Next.js is the whole car */}
      {f >= t.car - 14 ? (
        <Car x={160} y={190} w={1600} p={{engine: prog(f, t.car, t.car + 14), engineIn: prog(f, t.body, t.body + 24), body: prog(f, t.body + 10, t.body + 30), wheels: prog(f, t.wheels, t.wheels + 12), brakes: prog(f, t.brakes, t.brakes + 12),
          seats: prog(f, t.seats, t.seats + 12), whole: prog(f, t.whole, t.whole + 16), labels: true}} />
      ) : null}
    </Layer>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** W5 · the five problems, each flipping to how Next.js solves it, with its picture on the right. */
export type W5T = {show: number; slide: number; f1: number; f1b: number; f1c: number; f1d: number; f2: number; f2b: number; f3: number; f3b: number; f4: number; f4b: number; f4c: number;
  f5: number; f5b: number; f5c: number; hide: number};
export const W5Diagram: React.FC<{f: number; t: W5T}> = ({f, t}) => {
  const o = vis(f, t.show, t.hide);
  if (o <= 0) return null;
  const sl = ease(prog(f, t.slide, t.slide + 24));
  const flips = [t.f1, t.f2, t.f3, t.f4, t.f5];
  const cur = flips.filter((x) => f >= x).length - 1; // the card being talked about
  const pane = (i: number) => vis(f, flips[i] + 8, i < 4 ? flips[i + 1] : t.hide + 30);
  const snap = ease(prog(f, t.f5b, t.f5b + 30));
  const loose: [string, number, number, number, number][] = [
    // title, loose x/y, snapped x/y (inside the Next.js frame)
    ['Bundler', 900, 220, 960, 300], ['Router', 1420, 170, 1380, 300], ['Data', 1000, 520, 960, 460], ['Server', 1480, 470, 1380, 460], ['Speed tools', 1150, 760, 1170, 620],
  ];
  return (
    <Layer o={o}>
      {[0, 1, 2, 3, 4].map((i) => (
        <FlipCard key={i} x={lerp(580, 60, sl)} y={90 + i * 176} w={780} h={150} n={i} f={f} at={t.show + 4 + i * 8} flip={flips[i]} focus={cur === i && f < t.f5c}
          check={prog(f, t.f5c + i * 6, t.f5c + i * 6 + 10)} />
      ))}
      {/* 1: the server sends ready HTML; the page shows before the JavaScript; then JS makes the button work */}
      <Layer o={pane(0)}>
        <Box x={900} y={110} w={340} h={330} f={f} at={t.f1 + 8} title="Server" size={44}><Rack x={50} y={100} w={240} h={200} /></Box>
        <Arrow x1={1250} y1={275} x2={1370} y2={275} f={f} at={t.f1b - 10} />
        <div style={{...abs(1390, 110, 420, 330), border: `4px solid ${INK}`, borderRadius: 14, background: SOFT, padding: '22px 28px', ...built(f, t.f1b)}}>
          <div style={{fontSize: 40, fontWeight: 700, marginBottom: 18}}>HTML</div>
          {[0.7, 0.9, 0.8, 0.95, 0.6, 0.85].map((k, i) => <div key={i} style={{width: `${k * 100}%`, height: 16, borderRadius: 4, background: '#6B7785', marginBottom: 18}} />)}
        </div>
        <BrowserSketch x={1060} y={500} w={620} h={440} o={built(f, t.f1c).opacity}>
          <PageFill k={1} pad={26} />
          <div style={{...abs(400, 270, 170, 70), borderRadius: 12, background: FOCUS, color: '#FFFFFF', fontSize: 34, fontWeight: 700, display: 'flex', alignItems: 'center',
            justifyContent: 'center', outline: f >= t.f1d + 20 ? `5px solid ${GREEN}` : 'none', outlineOffset: 6}}>Save</div>
        </BrowserSketch>
        {f >= t.f1d ? <JsBlock x={lerp(1760, 1700, ease(prog(f, t.f1d, t.f1d + 20)))} y={760} w={140} h={100} size={46} o={prog(f, t.f1d, t.f1d + 10)} /> : null}
        <div style={{...abs(1060, 952, 620), textAlign: 'center', fontSize: 34, color: GREEN, fontWeight: 600, ...built(f, t.f1d + 20)}}>JavaScript makes the button work</div>
      </Layer>
      {/* 2: the preview now has a title and a picture */}
      <Layer o={pane(1)}>
        <div style={{...built(f, t.f2 + 8)}}>
          <ChatLink x={920} y={250} w={900} link="example.com/events" previewO={1} filled={prog(f, t.f2b, t.f2b + 16)} />
        </div>
      </Layer>
      {/* 3: a folder becomes a page with its own address */}
      <Layer o={pane(2)}>
        <div style={{...abs(900, 220, 920, 520), border: `4px solid ${INK}`, borderRadius: 22, ...built(f, t.f3 + 8)}}>
          <TreeRow x={50} y={60} name="app" f={f} at={t.f3 + 8} />
          <TreeRow x={110} y={160} name="events" f={f} at={t.f3 + 14} />
          <TreeRow x={170} y={260} name="page.tsx" f={f} at={t.f3 + 20} file />
        </div>
        <Arrow x1={1300} y1={430} x2={1440} y2={430} f={f} at={t.f3b} />
        <div style={{...built(f, t.f3b + 10)}}><AddrBar x={1450} y={395} w={330} host="" path="/events" pathOn size={40} /></div>
        <div style={{...abs(900, 790, 920), textAlign: 'center', fontSize: 40, color: DIM, ...built(f, t.f3b + 16)}}>no router library to add</div>
      </Layer>
      {/* 4: server code and secrets: the lock moves into the Server; the separate Backend fades */}
      <Layer o={pane(3)}>
        <Box x={880} y={200} w={560} h={520} f={f} at={t.f4 + 8} title="Server" size={50}>
          <div style={{...abs(40, 120), fontFamily: MONO, fontSize: 34, lineHeight: '56px', fontVariantLigatures: 'none', color: INK}}>
            <div>load data</div>
            <div>use secret keys</div>
          </div>
          <div style={{...abs(40, 380), fontSize: 34, color: DIM}}>never sent to the browser</div>
        </Box>
        <Lock x={lerp(1520, 1300, ease(prog(f, t.f4b, t.f4b + 26)))} y={lerp(120, 250, ease(prog(f, t.f4b, t.f4b + 26)))} s={1.5} o={built(f, t.f4 + 8).opacity} />
        <div style={{...abs(1500, 330, 340, 200), border: `4px dashed ${INK}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44,
          fontWeight: 700, opacity: built(f, t.f4 + 14).opacity * (1 - 0.85 * prog(f, t.f4c, t.f4c + 24))}}>Backend</div>
      </Layer>
      {/* 5: the loose pieces snap into one Next.js frame */}
      <Layer o={pane(4)}>
        <div style={{...abs(900, 200, 920, 640), border: `6px solid ${FOCUS}`, borderRadius: 28, background: '#F5F9FF', opacity: snap}}>
          <div style={{...abs(36, 24), fontSize: 52, fontWeight: 800, color: FOCUS}}>Next.js</div>
        </div>
        {loose.map(([name, lx, ly, sx, sy], i) => (
          <div key={name} style={{...abs(lerp(lx, sx, snap), lerp(ly, sy, snap), name === 'Speed tools' ? 400 : 380, 120), border: `4px ${snap > 0.95 ? 'solid' : 'dashed'} ${INK}`,
            borderRadius: 16, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 700, ...built(f, t.f5 + 8 + i * 5)}}>{name}</div>
        ))}
      </Layer>
    </Layer>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** W6 · what react.dev says (a clean text card, not a screenshot), its list, the Create React App note, the car. */
export type W6T = {show: number; quote: number; list: number; up: number; cra: number; dim: number; car: number; hide: number};
export const W6Diagram: React.FC<{f: number; t: W6T}> = ({f, t}) => {
  const o = vis(f, t.show, t.hide);
  if (o <= 0) return null;
  const up = ease(prog(f, t.up, t.up + 24));
  const listO = 1 - fade(f, t.car - 10, 12);
  const qy = lerp(100, 40, up);
  return (
    <Layer o={o}>
      <div style={{...abs(200, qy, 1520, 375), border: `4px solid ${INK}`, borderRadius: 24, background: SOFT, ...built(f, t.show)}}>
        <div style={{...abs(46, 6), fontSize: 200, fontWeight: 800, color: FOCUS, lineHeight: 1}}>“</div>
        <div style={{...abs(190, 56, 1270), fontSize: 54, fontWeight: 600, lineHeight: 1.3, opacity: prog(f, t.quote, t.quote + 16)}}>
          If you want to build a new app or website with React, we recommend starting with a framework.
        </div>
        <div style={{...abs(190, 300), fontSize: 34, color: DIM}}>Source: react.dev</div>
      </div>
      <Layer o={listO}>
        {['Next.js (App Router)', 'React Router (v7)', 'Expo (for native apps)'].map((s, i) => (
          <div key={s} style={{...abs(560, lerp(510, 445, up) + i * 92, 800, 78), borderRadius: 16, border: i === 0 ? `5px solid ${FOCUS}` : '3px solid #D3D8DE',
            background: i === 0 ? '#F5F9FF' : '#FFFFFF', display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 44, fontWeight: i === 0 ? 700 : 500,
            color: i === 0 ? INK : '#9AA3AE', ...built(f, t.list + 6 + i * 10)}}>{s}</div>
        ))}
        {f >= t.cra ? (
          <div style={{...built(f, t.cra), opacity: built(f, t.cra).opacity * (1 - 0.45 * prog(f, t.dim, t.dim + 30))}}>
            <div style={{...abs(560, 735, 800, 160), borderRadius: 18, border: '4px solid #9AA3AE', background: '#F4F5F7', padding: '22px 34px'}}>
              <div style={{fontSize: 46, fontWeight: 700, color: '#6B7785'}}>Create React App</div>
              <div style={{fontSize: 38, color: '#6B7785', marginTop: 10}}>not recommended for new apps</div>
            </div>
            <div style={{...abs(560, 910, 800), textAlign: 'center', fontSize: 32, color: DIM}}>Source: react.dev blog, Feb 2025</div>
          </div>
        ) : null}
      </Layer>
      {f >= t.car ? <div style={{opacity: prog(f, t.car, t.car + 16)}}><Car x={410} y={470} w={1100} p={{engine: 1, body: 1, brakes: 1, seats: 1, whole: 1}} /></div> : null}
    </Layer>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** Z1 · the recap card that slides in over the browser (the right half of the split): the five problems flip to their
 * answers, then the small Next.js car. `x` is the card's resting left edge. */
export type RecapT = {in: number; rows: number; flip: number; car: number; out: number};
export const RecapCard: React.FC<{f: number; t: RecapT; x: number; y: number; w: number; h: number}> = ({f, t, x, y, w, h}) => {
  if (f < t.in || f > t.out + 24) return null;
  const k = ease(prog(f, t.in, t.in + 20)) * (1 - ease(prog(f, t.out, t.out + 20)));
  return (
    <div style={{...abs(x + (1 - k) * (w + 60), y, w, h), borderRadius: 22, background: '#FFFFFF', boxShadow: '0 20px 60px rgba(0,0,0,0.45)', fontFamily: FONT, color: INK, overflow: 'hidden'}}>
      <div style={{...abs(30, 22), fontSize: 44, fontWeight: 800}}>Why Next.js?</div>
      {[0, 1, 2, 3, 4].map((i) => (
        <FlipCard key={i} x={24} y={92 + i * 108} w={w - 48} h={96} n={i} f={f} at={t.rows + i * 30} flip={t.flip + i * 18} />
      ))}
      {f >= t.car ? (
        <div style={{opacity: prog(f, t.car, t.car + 14)}}>
          <Car x={(w - 620) / 2} y={h - 318} w={620} p={{engine: 1, body: 1, brakes: 1, seats: 1, whole: 1}} />
        </div>
      ) : null}
    </div>
  );
};
