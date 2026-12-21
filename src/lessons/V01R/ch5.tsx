/** V01R · Chapter 5 · Server and Client Components (C1–C10, C8B). Script: lessons/V01/script.md "[Core] 5 · Server and Client Components".
 *  Code panels = real files of lessons/V01/steps/v01-ch5-server-client (or the script's demo code where the script defines it).
 *  Evidence = real captures only (k20–k28 text via cap/pick/span; k22/k23/k23b/k27 PNGs). E1/E11 recordings via NoJsClip and k42 text. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, MONO, glass, Icon} from '../../theme';
import {useOn} from '../../edu/kit';
import {Tree, EnvFlow, DecisionTree} from '../../edu/diagrams';
import {
  useB, Seg, InPos, Lbls, Deeper, Card, T, Pill, Arr, Mk, Strike, Ed, Term, Shot, ChapterCard, ConceptBand, Inset,
  CheckpointCard, BoxL, CheckChip, NoJsClip, pick, span, RED,
} from './kit';
import type {Ln} from './kit';

/* ═════════════ local helpers ═════════════ */
/** Real capture lines in a wrapping mono card; `hi` (a substring) is outlined from `hiAt`. */
const Src: React.FC<{lines: string[]; x: number; y: number; w: number; at: number; title?: string; hi?: string; hiAt?: number; accent?: string; size?: number}> = ({
  lines, x, y, w, at, title, hi, hiAt, accent = C.amber, size = 30,
}) => {
  const p = useOn(at);
  const hp = useOn(hiAt ?? 1e9);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, borderRadius: 18, overflow: 'hidden', ...glass('#ffffff22'), background: 'rgba(8,10,15,0.95)', opacity: p,
      transform: `translateY(${(1 - p) * 18}px)`}}>
      {title ? <div style={{padding: '12px 24px', fontFamily: MONO, fontSize: 30, color: C.dim, background: '#141824', borderBottom: '1px solid #ffffff14'}}>{title}</div> : null}
      <div style={{padding: '18px 26px', fontFamily: MONO, fontSize: size, lineHeight: 1.5, color: '#C9CFDC', fontVariantLigatures: 'none'}}>
        {lines.map((l, i) => {
          const k = hi ? l.indexOf(hi) : -1;
          return (
            <div key={i} style={{whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: '4px 0'}}>
              {k < 0 ? l : (
                <>
                  {l.slice(0, k)}
                  <span style={{color: C.text, background: `${accent}${Math.round(0x40 * hp).toString(16).padStart(2, '0')}`, outline: `3px solid ${hp > 0.5 ? accent : 'transparent'}`,
                    borderRadius: 6}}>{hi}</span>
                  {l.slice(k + (hi ?? '').length)}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
/** Big amber question chip (an open question brought to the centre of attention). */
const BigQ: React.FC<{text: string; x: number; y: number; at: number; done?: number}> = ({text, x, y, at, done}) => {
  const p = useOn(at);
  const d = useOn(done ?? 1e9);
  const col = d > 0.5 ? C.green : C.amber;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', borderRadius: 999, border: `4px solid ${col}`,
      background: 'rgba(10,12,20,0.9)', fontSize: 44, fontWeight: 800, opacity: p, transform: `scale(${0.9 + 0.1 * p})`, whiteSpace: 'nowrap'}}>
      <Icon name={d > 0.5 ? 'check' : 'search'} size={44} color={col} />{text}
    </div>
  );
};
/** Bundle bar that grows when a heavy library falls in (illustration). */
const BundleDrop: React.FC<{x: number; y: number; at: number; drop: number}> = ({x, y, at, drop}) => {
  const p = useOn(at);
  const d = useOn(drop, 30);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 430, height: 500, opacity: p}}>
      <div style={{position: 'absolute', left: 60, top: -40 + 220 * d, width: 300, height: 90, borderRadius: 14, background: `${C.amber}33`, border: `3px solid ${C.amber}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 32, fontWeight: 700, opacity: 1 - 0.7 * Math.max(0, d - 0.9) * 10}}>big-library</div>
      <div style={{position: 'absolute', left: 0, top: 300, fontSize: 32, fontWeight: 700, color: C.green}}>browser bundle</div>
      <div style={{position: 'absolute', left: 0, top: 350, width: 430, height: 70, borderRadius: 12, border: `3px solid ${C.green}`, overflow: 'hidden'}}>
        <div style={{width: `${30 + 60 * d}%`, height: '100%', background: `${C.green}55`}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 436, fontSize: 32, color: C.dim}}>every visitor downloads it</div>
    </div>
  );
};

/* ═════════════ code (real files) ═════════════ */
const CARD_CH4 = [
  'import type { EventItem } from "@/lib/events";',
  '',
  'export function EventCard({ event }: { event: EventItem }) {',
  '  return (',
  '    <article className="rounded-xl border p-4">',
  '      <h2 className="font-semibold">{event.title}</h2>',
  '      <p>',
  '        {event.city} · {event.date}',
  '      </p>',
  '      <p>{event.seatsLeft} seats left</p>',
  '    </article>',
  '  );',
  '}',
];
const SAVE = [
  '"use client";',
  '',
  'import { useState } from "react";',
  '',
  'export function SaveButton({ title }: { title: string }) {',
  '  const [saved, setSaved] = useState(false);',
  '',
  '  return (',
  '    <button',
  '      type="button"',
  '      aria-pressed={saved}',
  '      aria-label={`Save ${title}`}',
  '      onClick={() => setSaved(!saved)}',
  '      className="mt-3 rounded-lg border px-3 py-1 text-sm"',
  '    >',
  '      {saved ? "Saved" : "Save"}',
  '    </button>',
  '  );',
  '}',
];
const CARD_CH5 = [
  'import type { EventItem } from "@/lib/events";',
  'import { SaveButton } from "@/components/save-button";',
  '',
  'export function EventCard({ event }: { event: EventItem }) {',
  '  return (',
  '    <article className="rounded-xl border p-4">',
  '      <h2 className="font-semibold">{event.title}</h2>',
  '      <p>',
  '        {event.city} · {event.date}',
  '      </p>',
  '      <p>{event.seatsLeft} seats left</p>',
  '      <SaveButton title={event.title} />',
  '    </article>',
  '  );',
  '}',
];
/** Tree steps reached by the end of each scene (growth: a later scene starts where the last one ended). */
const T_C2 = {1: 0, 2: 0, 3: 0};
const T_C3 = {...T_C2, 4: 0};
const T_C5 = {...T_C3, 5: 0, 5.1: 0, 5.2: 0, 5.3: 0};
const T_C6 = {...T_C5, 6: 0, 6.5: 0};
const NO_PHONE = {tlPhone: undefined};

/* ═════════════ C1 · the onClick error ═════════════ */
export const C1: React.FC = () => {
  const {at} = useB(7);
  const cardWithButton: Ln[] = [...CARD_CH4.slice(0, 10), {t: '      <button onClick={() => console.log("saved")}>Save</button>', add: at(1) + 20}, ...CARD_CH4.slice(10)];
  return (
    <AbsoluteFill>
      <ChapterCard num={5} title="Server and Client Components" tier="Core" chips={['the error', 'the model', 'use client', 'hydration', 'secrets']} until={at(1)} />
      <Seg from={at(1)} to={at(2)}>
        <Card x={80} y={90} w={1760} h={110} at={at(1)} accent={C.cyan} pad={22}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, fontSize: 38}}>
            <span style={{color: C.cyan, fontWeight: 800, fontSize: 32, letterSpacing: 3}}>QUICK CONCEPT</span>
            <span style={{fontFamily: MONO}}>{'onClick={() => …}'}</span><span>= a function that runs on click</span>
          </div>
        </Card>
        <Ed file="components/event-card.tsx" lines={cardWithButton} y={230} h={770} at={at(1)} focus={[{at: at(1) + 30, lines: [10]}]} />
      </Seg>
      {/* [2]-[6] the real overlay (k22) */}
      <Seg from={at(2)} to={at(6) + 40}>
        <Shot src="k22-onclick-error-16.5.2.png" view={{x: 165, y: 145, w: 940, h: 150}} x={40} y={90} w={1840} at={at(2)} url="localhost:3000/events"
          marks={[{x: 182, y: 188, w: 112, h: 26, at: at(3)}, {x: 466, y: 188, w: 156, h: 26, at: at(3) + 20}]} />
        <Pill x={80} y={480} at={at(3) + 10} accent={RED}>event handler = our click function</Pill>
        <Pill x={900} y={480} at={at(3) + 30} accent={C.green}>Client Component = this chapter</Pill>
        {/* zoomed to 2.26x so the code reads at ~30 px (G7 r1 #16) */}
        <Shot src="k22-onclick-error-16.5.2.png" view={{x: 185, y: 305, w: 575, h: 150}} x={60} y={570} w={1300} at={at(4)} url="localhost:3000/events"
          marks={[{x: 194, y: 316, w: 324, h: 22, at: at(4) + 20}, {x: 188, y: 402, w: 570, h: 20, at: at(5), color: C.amber}]} />
        <Seg from={at(4)} to={at(5)}>
          <Card x={1400} y={570} w={460} h={190} at={at(4)} accent={RED} pad={22}>
            <div style={{fontSize: 44, fontWeight: 850, color: '#FCA5A5'}}>status 500</div>
            <div style={{fontSize: 32, color: '#C9CFDC', marginTop: 8}}>the server failed</div>
          </Card>
          <Card x={1400} y={790} w={460} h={190} at={at(4) + 30} accent={C.dim} dashed pad={22}>
            <div style={{fontSize: 34, color: '#C9CFDC'}}>you edited</div>
            <div style={{fontFamily: MONO, fontSize: 32, marginTop: 8}}>event-card.tsx</div>
          </Card>
        </Seg>
        <Seg from={at(5)}>
          <BoxL x={1400} y={570} w={460} h={140} at={at(5)} color={C.blue} title={<span style={{fontFamily: MONO, fontSize: 34}}>{'<EventCard … />'}</span>} sub="page.tsx line 10" />
          <Arr x1={1630} y1={716} x2={1630} y2={830} at={at(5) + 14} color={C.amber} />
          <BoxL x={1400} y={840} w={460} h={140} at={at(5) + 24} color={RED} title={<span style={{fontFamily: MONO, fontSize: 34}}>{'<button onClick>'}</span>} sub="inside the card" />
        </Seg>
        <Lbls at={at(2)} to={at(6)} labels={['dev', 'observed', 'Next 16.5.2']} />
      </Seg>
      {/* [6] the error pins to the corner; the chapter's question takes the frame */}
      <Seg from={at(6)}>
        <Card x={1260} y={90} w={600} h={200} at={at(6)} accent={RED} pad={22}>
          <div style={{fontSize: 32, color: '#FCA5A5', fontWeight: 750}}>pinned · Runtime Error</div>
          <div style={{fontSize: 32, marginTop: 8, lineHeight: 1.3}}>{pick('k22-onclick-error', 'Event handlers cannot be passed')}</div>
        </Card>
        <T x={120} y={380} at={at(6) + 10} size={72} weight={850} w={1680}>Why does a plain React button break here?</T>
        <Pill x={120} y={620} at={at(6) + 30} accent={C.blue} size={40}>where your code runs</Pill>
        <Pill x={620} y={620} at={at(6) + 40} accent={C.blue} size={40}>server</Pill>
        <Pill x={860} y={620} at={at(6) + 50} accent={C.green} size={40}>client</Pill>
        <T x={120} y={760} at={at(6) + 60} size={36} color={C.dim}>{pick('k22-onclick-error', ' GET /events 500')}</T>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C2 · the server component model + restaurant ═════════════ */
export const C2: React.FC = () => {
  const {at} = useB(9);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(6)}>
        <Tree beats={{1: at(0), 2: at(1), 3: at(2)}} />
        {/* [0] the clue from chapter 4 */}
        <Seg from={0} to={at(3)}>
          <Term title="Terminal (chapter 4)" lines={[pick('k20-console-log', 'rendering EventsPage'), pick('k20-console-log', 'GET /events 200')]} x={120} y={690} w={1100} h={230} at={0}
            focus={[{at: 20, line: 0}]} />
        </Seg>
        <Lbls at={at(1)} to={at(3)} labels={['docs']} />
        {/* [3] why the server is the default */}
        <Seg from={at(3)} to={at(5)}>
          <Pill x={120} y={650} at={at(3)} accent={C.blue}>reads data directly</Pill>
          <Pill x={120} y={730} at={at(3) + 20} accent={C.blue}>keeps secrets</Pill>
          <Pill x={120} y={810} at={at(3) + 40} accent={C.blue}>0 KB of JavaScript (its HTML output is still sent)</Pill>
          <Lbls at={at(3)} labels={['docs']} />
        </Seg>
        {/* [4] the click handler can't reach the browser */}
        <Seg from={at(4)} to={at(5)}>
          <Arr x1={1225} y1={373} x2={1392} y2={373} at={at(4)} color={RED} />
          <div style={{position: 'absolute', left: 1400, top: 160, width: 8, height: 300, background: RED, boxShadow: `0 0 20px ${RED}`}} />
          <T x={1180} y={300} at={at(4)} size={32} mono color="#FCA5A5">onClick</T>
          <Mk x={1430} y={480} at={at(4) + 16} ok={false} text="no code here" />
        </Seg>
        {/* [5] check-in */}
        <Seg from={at(5)}>
          <Card x={120} y={650} w={800} h={340} at={at(5)} accent={C.green} pad={30}>
            <div style={{fontSize: 40, fontWeight: 800}}>plain React app</div>
            <div style={{fontSize: 36, marginTop: 16, color: C.green}}>● every component in the browser (client)</div>
          </Card>
          <Card x={1000} y={650} w={800} h={340} at={at(5) + 12} accent={C.blue} pad={30}>
            <div style={{fontSize: 40, fontWeight: 800}}>Next.js</div>
            <div style={{fontSize: 36, marginTop: 16, color: C.blue}}>● server by default</div>
            <div style={{fontSize: 36, marginTop: 10, color: C.green}}>● client only where needed</div>
          </Card>
        </Seg>
      </Seg>
      {/* [6]-[8] restaurant (spoken analogy) + the real code it maps to */}
      <Seg from={at(6)}>
        <ConceptBand title="Kitchen and table" at={at(6)} accent={C.blue} />
        <BoxL x={60} y={230} w={860} h={340} at={at(6)} color={C.blue} title="Kitchen = server" sub="cooks · you never see the recipe 🔒" size={48} />
        <BoxL x={60} y={620} w={860} h={360} at={at(7)} color={C.green} title="Table = browser" sub="where you tap the button 👆" size={48} />
        <Pill x={84} y={490} at={at(8)} accent={C.blue} size={32}>also prepares the first HTML for client parts</Pill>
        <Ed file="components/event-card.tsx" lines={CARD_CH4.slice(2, 6)} x={980} y={230} w={880} size={30} at={at(6) + 10} accent={C.blue} />
        <T x={980} y={540} at={at(6) + 20} size={34} color={C.blue}>runs in the kitchen: server component</T>
        <Ed file="components/save-button.tsx (coming next)" lines={[SAVE[0], '', SAVE[12].trim()]} x={980} y={620} w={880} size={30} at={at(7) + 10} accent={C.green} />
        <T x={980} y={900} at={at(7) + 20} size={34} color={C.green}>runs at the table: client component</T>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C3 · "use client", state ═════════════ */
export const C3: React.FC = () => {
  const {at} = useB(10);
  const cardDel: Ln[] = [...CARD_CH4.slice(0, 10), {t: '      <button onClick={() => console.log("saved")}>Save</button>', del: at(0) + 20}, ...CARD_CH4.slice(10)];
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Ed file="components/event-card.tsx" lines={cardDel} at={0} />
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <Card x={80} y={160} w={620} h={760} at={at(1)} pad={30}>
          <div style={{fontFamily: MONO, fontSize: 34, lineHeight: 1.7}}>
            <div>📁 app/</div><div>📁 components/</div><div style={{paddingLeft: 40}}>event-card.tsx</div>
            <InPos at={at(1) + 20}><div style={{paddingLeft: 40, color: C.green, fontWeight: 800}}>save-button.tsx ← new</div></InPos>
            <div>📁 lib/</div>
          </div>
        </Card>
        <Ed file="components/save-button.tsx" lines={['']} x={760} y={160} w={1100} h={760} at={at(1) + 20} accent={C.green} />
      </Seg>
      {/* [2] the directive, and where it must go */}
      <Seg from={at(2)} to={at(3)}>
        <Ed file="components/save-button.tsx" lines={SAVE.slice(0, 6)} at={at(2)} accent={C.green} focus={[{at: at(2) + 10, lines: [0]}]} />
        <Ed file="wrong: under the imports" lines={[SAVE[2], '', {t: SAVE[0], bad: true}]} x={80} y={560} w={1100} at={at(2) + 40} accent={RED} />
        <Mk x={1240} y={680} at={at(2) + 60} ok={false} text="ignored" size={48} />
        <Lbls at={at(2)} labels={['docs']} />
      </Seg>
      {/* [3] the boundary in the tree */}
      <Seg from={at(3)} to={at(4)}>
        <Tree beats={{...T_C2, 4: at(3)}} />
      </Seg>
      {/* [4]-[9] the whole file */}
      <Seg from={at(4)}>
        <Ed file="components/save-button.tsx" lines={SAVE} x={60} y={90} w={1180} size={30} lh={46} at={at(4)} accent={C.green}
          focus={[{at: at(4), lines: [0, 2]}, {at: at(6), lines: [2, 5]}, {at: at(8), lines: [12]}, {at: at(9), lines: [15]}]}
          marks={[{s: '!saved', at: at(8) + 20}]} />
        <Seg from={at(4)} to={at(5)}>
          <Card x={1290} y={160} w={570} h={260} at={at(4) + 10} accent={C.green} pad={26}>
            <div style={{fontSize: 36, fontWeight: 750, color: C.green}}>the whole file</div>
            <div style={{fontSize: 34, marginTop: 10}}>+ everything it imports</div>
            <div style={{fontSize: 34, marginTop: 10}}>→ sent to the browser</div>
          </Card>
        </Seg>
        <Seg from={at(5)} to={at(6)}>
          <Inset x={1290} y={160} w={570} at={at(5)} title="QUICK CONCEPT · State">
            <div style={{fontSize: 38, lineHeight: 1.3}}>a value the component remembers</div>
            <div style={{fontFamily: MONO, fontSize: 32, marginTop: 20, color: C.amber}}>saved: false → true</div>
          </Inset>
        </Seg>
        <Seg from={at(6)} to={at(7)}>
          <Pill x={1290} y={200} at={at(6) + 10} accent={C.violet} mono size={32}>useState: from react</Pill>
          <Pill x={1290} y={300} at={at(6) + 30} accent={C.green} mono size={32}>saved = current value</Pill>
          <Pill x={1290} y={400} at={at(6) + 50} accent={C.amber} mono size={32}>setSaved = change it</Pill>
          <Pill x={1290} y={500} at={at(6) + 70} accent={C.dim} mono size={32}>false = start value</Pill>
        </Seg>
        <Seg from={at(7)} to={at(8)}>
          <BoxL x={1290} y={160} w={570} h={120} at={at(7)} color={C.amber} title={<span style={{fontFamily: MONO, fontSize: 36}}>setSaved(…)</span>} />
          <Arr x1={1575} y1={284} x2={1575} y2={350} at={at(7) + 12} color={C.dim} />
          <BoxL x={1290} y={356} w={570} h={120} at={at(7) + 20} color={C.green} title="React runs SaveButton again" size={34} />
          <Arr x1={1575} y1={480} x2={1575} y2={546} at={at(7) + 32} color={C.dim} />
          <BoxL x={1290} y={552} w={570} h={120} at={at(7) + 40} color={C.green} title="new button drawn" size={34} />
          <Pill x={1290} y={720} at={at(7) + 56} accent={C.green} size={38}>= render</Pill>
        </Seg>
        <Seg from={at(8)} to={at(9)}>
          <Pill x={1290} y={640} at={at(8) + 30} accent={C.amber} size={40} mono>! = not</Pill>
        </Seg>
        <Seg from={at(9)}>
          <Pill x={1290} y={720} at={at(9) + 10} accent={C.green} mono size={34}>true → "Saved"</Pill>
          <Pill x={1290} y={810} at={at(9) + 20} accent={C.dim} mono size={34}>false → "Save"</Pill>
        </Seg>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C4 · accessible button, render it, Fast Refresh keeps state ═════════════ */
const FocusDemo: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const p = useOn(at);
  const ring = useOn(at + 30);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: p}}>
      <div style={{fontSize: 34, color: '#C9CFDC', marginBottom: 20}}>Tab ⇥ reaches it</div>
      <div style={{display: 'inline-block', padding: '12px 30px', borderRadius: 12, border: '2px solid #C9CFDC', fontSize: 36, fontWeight: 650,
        outline: `5px solid ${ring > 0.5 ? C.blue : 'transparent'}`, outlineOffset: 6}}>Save</div>
    </div>
  );
};
export const C4: React.FC = () => {
  const {at} = useB(7);
  const strip: Ln[] = [{t: '      className="mt-3 rounded-lg border px-3 py-1 text-sm"', swap: {at: at(5) + 20, t: '      className="mt-3 rounded-lg border px-3 py-1 text-sm bg-amber-200"'}}];
  const stripBack: Ln[] = [{t: '      className="mt-3 rounded-lg border px-3 py-1 text-sm bg-amber-200"', swap: {at: at(6) + 120, t: '      className="mt-3 rounded-lg border px-3 py-1 text-sm"'}}];
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(3)}>
        <Ed file="components/save-button.tsx" lines={SAVE} x={60} y={90} w={1180} size={30} lh={46} at={0} accent={C.green}
          focus={[{at: 10, lines: [9]}, {at: at(1), lines: [10]}, {at: at(2), lines: [11]}]} />
        <Seg from={0} to={at(1)}><FocusDemo x={1300} y={300} at={10} /></Seg>
        <Seg from={at(1)} to={at(2)}>
          <Inset x={1290} y={200} w={570} at={at(1)} title="QUICK CONCEPT · ARIA">
            <div style={{fontSize: 40}}>🔊</div>
            <div style={{fontSize: 36, lineHeight: 1.3, marginTop: 10}}>labels for assistive tools, like screen readers</div>
          </Inset>
        </Seg>
        <Seg from={at(2)}>
          <Src title="Chrome accessibility tree" lines={[pick('k23-saved', 'pressed=true')]} x={1290} y={200} w={570} at={at(2) + 10}
            hi="Save React Meetup" hiAt={at(2) + 30} accent={C.green} />
          <Lbls at={at(2)} labels={['observed']} />
        </Seg>
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <Ed file="components/event-card.tsx" lines={CARD_CH5} at={at(3)} focus={[{at: at(3), lines: [1, 11]}]} />
      </Seg>
      <Seg from={at(4)}>
        <Shot src="k23-saved.png" view={{x: 120, y: 120, w: 720, h: 330}} at={at(4)} swaps={[{src: 'k23b-fast-refresh-state.png', at: at(6)}]}
          marks={[{x: 172, y: 246, w: 76, h: 38, at: at(4) + 20, until: at(5)}, {x: 172, y: 246, w: 76, h: 38, at: at(6) + 10, color: C.amber}]} />
        <Seg from={at(5)} to={at(6)}>
          <Ed file="components/save-button.tsx" lines={strip} x={80} y={850} w={1760} size={30} at={at(5)} marks={[{s: 'bg-amber-200', at: at(5) + 24}]} dirty={at(5) + 20} />
        </Seg>
        <Seg from={at(6)}>
          <Card x={1290} y={660} w={560} h={150} at={at(6) + 20} accent={C.green} pad={22}>
            <div style={{fontSize: 36, fontWeight: 800}}>0 document requests</div>
            <div style={{fontSize: 32, color: '#C9CFDC', marginTop: 6}}>still says Saved</div>
          </Card>
          <Ed file="components/save-button.tsx" lines={stripBack} x={80} y={850} w={1760} size={30} at={at(6) + 100} />
          <Lbls at={at(6)} labels={['dev', 'observed']} />
        </Seg>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C5 · hydration ═════════════ */
export const C5: React.FC = () => {
  const {at} = useB(6);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(5)}>
        <Tree beats={{...T_C3, 5: at(0), 5.1: at(1), 5.2: at(2), 5.3: at(3)}} steps={NO_PHONE} />
        <Seg from={0} to={at(3)}><BigQ text="Save dead?" x={1430} y={570} at={0} /></Seg>
        <Seg from={at(3)} to={at(4)}>
          <Inset x={1500} y={545} w={380} at={at(3)} title="QUICK CONCEPT" accent={C.green}>
            <div style={{fontSize: 40, fontWeight: 800}}>Hydration</div>
            <div style={{fontSize: 32, marginTop: 8, color: '#C9CFDC'}}>code attached to HTML already on screen</div>
          </Inset>
        </Seg>
        <Seg from={at(4)}>
          {/* right of the "use client" label and the hydrated bar (G7 r1 #26) */}
          <Card x={1500} y={545} w={380} at={at(4)} accent={C.amber} pad={22}>
            <div style={{fontSize: 34, fontWeight: 750}}>client JS</div>
            <div style={{fontSize: 34, marginTop: 8}}>12 files, 595,720 bytes</div>
            <div style={{fontSize: 32, color: C.dim, marginTop: 8}}>uncompressed</div>
          </Card>
          <Lbls at={at(4)} labels={['prod', 'observed', 'recorded on 16.5.1']} />
        </Seg>
      </Seg>
      {/* [5] JS off: the recording (pending) beside a timeline stuck at HTML */}
      <Seg from={at(5)}>
        {/* E1 recording, frame after the real click on Save (still "Save", aria-pressed false) */}
        <NoJsClip src="hook/nojs-next.mp4" url="localhost:4101/events" x={40} y={90} w={900} h={880} at={at(5)} startSec={8.5} frames={304} view={{x: 220, y: 110, w: 720}} />
        <T x={1000} y={120} at={at(5)} size={40} weight={800}>SaveButton, JavaScript off</T>
        <BoxL x={1000} y={260} w={260} h={120} at={at(5) + 10} color={C.blue} title="HTML" />
        <BoxL x={1290} y={260} w={260} h={120} at={at(5) + 20} color={C.dim} dashed title="download" dim={0.5} />
        <BoxL x={1580} y={260} w={260} h={120} at={at(5) + 30} color={C.dim} dashed title="hydrate" dim={0.5} />
        <Mk x={1300} y={410} at={at(5) + 40} ok={false} text="never happens" />
        <Card x={1000} y={540} w={840} h={200} at={at(5) + 50} accent={C.dim} pad={26}>
          <div style={{fontSize: 40, fontWeight: 800}}>JS off: no hydration</div>
          <div style={{fontSize: 34, color: '#C9CFDC', marginTop: 10}}>events visible · the button never wakes up</div>
        </Card>
        <BigQ text="Save dead?" x={1000} y={800} at={at(5) + 30} done={at(5) + 60} />
        <Lbls at={at(5)} labels={['JS off']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C6 · client components also render on the server; the payload ═════════════ */
/** k42 (E11, Next.js 16.5.2, step v01-final): the dev Link click's ?_rsc= response, and what prod did on the same click. */
const RSC_LINES: string[] = (() => {
  const get = pick('g2/k42-rsc-response', '[after click Events] GET').replace(/^## \[after click Events\] /, '');
  const m = get.match(/^GET (\S+)\s+status (\d+).*content-type (\S+)/);
  const ex = pick('g2/k42-rsc-response', '"$","article","react-meetup"');
  const i = ex.indexOf('["$","article","react-meetup"');
  const j = ex.indexOf('"React Meetup"}', i);
  const prod = pick('g2/k42-rsc-response', '## prod').replace(/^## prod \(npm run build \+ npm run start\): load \/, wait 4 s, click Events\. /, '');
  return [
    m ? `GET ${m[1]} · ${m[2]} · ${m[3]}` : get,
    `…${ex.slice(i, j + '"React Meetup"}'.length)}…`,
    `prod: ${prod}`,
  ];
})();
export const C6: React.FC = () => {
  const {at} = useB(9);
  const btnLine = pick('k21-view-source', 'aria-label="Save React Meetup"');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Tree beats={T_C5} steps={NO_PHONE} />
        <Card x={1420} y={480} w={440} h={250} at={0} accent={C.amber} pad={24}>
          <div style={{fontSize: 32, color: C.amber, fontWeight: 800}}>MYTH?</div>
          <div style={{fontSize: 36, marginTop: 8, lineHeight: 1.25}}>Client Components only run in the browser</div>
        </Card>
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <Src title="view-source:localhost:3000/events" lines={[btnLine]} x={80} y={160} w={1760} at={at(1)} size={34}
          hi={'<button aria-pressed="false" aria-label="Save React Meetup"'} hiAt={at(1) + 30} accent={C.green} />
        <T x={80} y={600} at={at(1) + 40} size={40}>the button&apos;s HTML is already in the page source</T>
        <Lbls at={at(1)} labels={['observed']} />
      </Seg>
      <Seg from={at(2)} to={at(5)}>
        <Tree beats={{...T_C5, 6: at(2), 6.5: at(4)}} steps={NO_PHONE} />
        <Card x={1420} y={480} w={440} h={250} at={at(2)} accent={RED} pad={24}>
          <div style={{fontSize: 36, lineHeight: 1.25, textDecoration: 'line-through', textDecorationColor: RED}}>Client Components only run in the browser</div>
          <Mk x={24} y={170} at={at(2) + 20} ok={false} text="myth" />
        </Card>
        <Seg from={at(3)} to={at(4)}>
          <Pill x={1420} y={760} at={at(3)} accent={C.green} size={32}>later navigations:</Pill>
          <Pill x={1420} y={840} at={at(3) + 10} accent={C.green} size={32}>rendered in the browser</Pill>
        </Seg>
        <Lbls at={at(2)} labels={['docs']} />
      </Seg>
      {/* [5]-[8] GO DEEPER: the payload */}
      <Seg from={at(5)}>
        <Deeper at={at(5)} />
        <Src title="the second match: inside <script>" lines={[pick('k21-view-source', 'at byte 8831'), pick('k21-view-source', '\\"children\\":\\"React Meetup\\"')]}
          x={80} y={130} w={1760} at={at(5)} hi="React Meetup" hiAt={at(5) + 20} accent={C.amber} />
        <Seg from={at(6)} to={at(8)}>
          <Inset x={80} y={520} w={860} at={at(6)} title="QUICK CONCEPT · payload">
            <div style={{fontSize: 36, lineHeight: 1.3}}>a compact description of the page, read by React in the browser during hydration</div>
          </Inset>
          <Arr x1={960} y1={640} x2={1180} y2={640} at={at(6) + 20} color={C.blue} />
          <BoxL x={1200} y={540} w={640} h={200} at={at(6) + 30} color={C.blue} title="component tree" sub="EventsPage → EventCard → SaveButton" size={38} />
        </Seg>
        <Seg from={at(7)} to={at(8)}>
          <Src title="final app: SaveButton's title prop in the payload" lines={[pick('k21-view-source', '{\\"title\\":\\"React Meetup\\"}')]} x={80} y={790} w={1760} at={at(7)}
            hi={'{\\"title\\":\\"React Meetup\\"}'} hiAt={at(7) + 20} accent={C.green} />
        </Seg>
        <Seg from={at(8)}>
          <Src title="dev · the Link click's ?_rsc= fetch: its response body" lines={RSC_LINES} x={80} y={520} w={1760} at={at(8)} size={30} hi="React Meetup" hiAt={at(8) + 30} accent={C.amber} />
          <Lbls at={at(8)} labels={['dev', 'prod', 'observed', 'Next 16.5.2']} />
        </Seg>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C7 · where "use client" goes; the measurement ═════════════ */
export const C7: React.FC = () => {
  const {at} = useB(9);
  const leaf = span('k24-grep-leaf', '$ npm run build', '(grep exit code 1)');
  const page = span('k25-grep-page', '$ grep -rl "seats left"', '(grep exit code 0)');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(3)}>
        <Tree beats={{...T_C6, 8: at(2)}} steps={NO_PHONE} />
        <Seg from={at(1)}>
          {/* lower-right empty corner: never over the tree's "use client" line or its chips */}
          <Card x={1450} y={888} w={420} h={116} at={at(1)} accent={C.green} pad={14} style={{background: 'rgba(8,10,15,0.96)'}}>
            <div style={{fontFamily: MONO, fontSize: 30, color: '#C9CFDC', whiteSpace: 'nowrap'}}>app/events/page.tsx</div>
            <div style={{fontFamily: MONO, fontSize: 30, marginTop: 6, whiteSpace: 'nowrap'}}><span style={{color: '#4A5163'}}>1 </span>
              <span style={{color: C.green, outline: `3px solid ${C.green}`, borderRadius: 6, padding: '0 4px'}}>&quot;use client&quot;</span>;</div>
          </Card>
        </Seg>
      </Seg>
      {/* [3]-[6] two production builds */}
      <Seg from={at(3)} to={at(7)}>
        <Term title="use client on the button" lines={leaf} x={60} y={90} w={890} h={780} at={at(3)} focus={[{at: at(4), line: leaf.length - 1}]} />
        <Term title="use client on the page" lines={page} x={970} y={90} w={890} h={330} at={at(5)} />
        <Seg from={at(4)}>
          <Card x={60} y={890} w={890} h={110} at={at(4) + 10} accent={C.green} pad={20}>
            <div style={{fontSize: 34}}>no browser file has &quot;seats left&quot; · client JS 12 files, 595,720 bytes</div>
          </Card>
        </Seg>
        <Seg from={at(5)}>
          <Card x={970} y={440} w={890} h={300} at={at(5) + 20} accent={C.amber} pad={26}>
            <div style={{fontSize: 36}}>1 extra chunk · 1,680 bytes (cards + data)</div>
            <div style={{fontSize: 36, marginTop: 14}}>total 596,994 bytes</div>
            <div style={{display: 'inline-block', marginTop: 14, padding: '4px 16px', border: `4px solid ${C.amber}`, borderRadius: 40, fontSize: 40, fontWeight: 850}}>+1,274 bytes</div>
          </Card>
        </Seg>
        <Seg from={at(6)}>
          <Card x={970} y={760} w={890} h={240} at={at(6)} accent={C.blue} pad={24}>
            <div style={{fontSize: 36, lineHeight: 1.3}}>a client file&apos;s imports and the components it renders join the browser bundle</div>
          </Card>
          <Lbls at={at(6)} labels={['docs']} />
        </Seg>
        <Lbls at={at(3)} to={at(6)} labels={['prod', 'observed']} />
      </Seg>
      {/* [7]-[8] back to the tree: big imports; keep use client at the leaves */}
      <Seg from={at(7)}>
        <Tree beats={{...T_C6, 8: 0, 9: at(8)}} steps={NO_PHONE} />
        <Seg from={at(7)} to={at(8)}>
          <BundleDrop x={1420} y={470} at={at(7)} drop={at(7) + 20} />
          <Lbls at={at(7)} labels={['illustration']} />
        </Seg>
        <Seg from={at(8)}>
          <Card x={1490} y={600} w={380} h={130} at={at(8)} accent={C.blue} pad={16} style={{background: 'rgba(8,10,15,0.96)'}}>
            <div style={{fontSize: 32, color: C.dim}}>both builds</div>
            <div style={{fontFamily: MONO, fontSize: 30, marginTop: 6, whiteSpace: 'nowrap'}}>{`${pick('k24-grep-leaf', '└ ○ /events').replace(/^└ /, '').trim()} · ${pick('k25-grep-page', '○  (Static)').includes('Static') ? 'Static' : '?'}`}</div>
          </Card>
        </Seg>
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C8 · environment variables ═════════════ */
// Script code (the lesson's code). NOTE: k28 was recorded with API_KEY / "Ticket API: connected"; its real output is shown verbatim.
const KEY_STATUS = [
  'export function KeyStatus() {',
  '  const hasKey = Boolean(process.env.SECRET_KEY);',
  '  return <p>{hasKey ? "Key is set" : "No key"}</p>;',
  '}',
];
const PAGE_KEY = [
  'import { EventCard } from "@/components/event-card";',
  'import { KeyStatus } from "@/components/key-status";',
  'import { events } from "@/lib/events";',
  '      <h1 className="mb-6 text-3xl font-semibold">All events</h1>',
  '      <KeyStatus />',
  '      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">',
];
export const C8: React.FC = () => {
  const {at} = useB(8);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(3)}>
        <EnvFlow beats={{1: at(0)}} />
        <Seg from={at(1)} to={at(2)}>
          <Inset x={120} y={760} w={1680} at={at(1)} title="QUICK CONCEPT · Environment variables">
            <div style={{display: 'flex', gap: 40, alignItems: 'center', fontSize: 38}}>
              <span>settings kept outside the code</span><span style={{fontFamily: MONO, color: C.amber}}>KEY=value</span>
            </div>
          </Inset>
        </Seg>
        <Seg from={at(2)}>
          <Card x={120} y={760} w={1000} h={220} at={at(2)} pad={26}>
            <div style={{fontSize: 34, color: C.dim}}>repository (git history)</div>
            <div style={{display: 'flex', gap: 20, marginTop: 18, alignItems: 'center'}}>
              {['commit', 'commit', 'commit'].map((c, i) => <span key={i} style={{padding: '6px 18px', borderRadius: 10, border: '2px solid #ffffff33', fontSize: 32}}>● {c}</span>)}
              <span style={{fontSize: 40, textDecoration: 'line-through', textDecorationColor: RED}}>🔑</span>
            </div>
          </Card>
          <BoxL x={1180} y={760} w={620} h={220} at={at(2) + 20} color={C.blue} dashed title={<span style={{fontFamily: MONO}}>.env.local</span>} sub="outside the repository" />
        </Seg>
      </Seg>
      {/* [3]-[4] the files */}
      <Seg from={at(3)} to={at(5)}>
        <Seg from={at(3)} to={at(4)}>
          <Ed file=".env.local" lines={['SECRET_KEY=sk_test_FAKE', 'NEXT_PUBLIC_SITE_NAME=Event Desk']} y={110} at={at(3)} />
          <Ed file=".gitignore" lines={[{t: '# env files (can opt-in for committing if needed)', n: 33}, '.env*']} y={420} at={at(3) + 20} marks={[{s: '.env*', at: at(3) + 40}]} />
          <Mk x={120} y={720} at={at(3) + 50} text="git ignores it" />
        </Seg>
        <Seg from={at(4)}>
          <Ed file="components/key-status.tsx" lines={KEY_STATUS} y={90} at={at(4)} marks={[{s: 'process.env.SECRET_KEY', at: at(4) + 20, color: C.blue}]} />
          <Ed file="app/events/page.tsx" lines={PAGE_KEY} y={480} at={at(4) + 30} focus={[{at: at(4) + 40, lines: [1, 4]}]} />
        </Seg>
      </Seg>
      {/* [5]-[7] the diagram again */}
      <Seg from={at(5)}>
        <EnvFlow beats={{1: 0, 2: at(5), 3: at(7)}} />
        <Seg from={at(5)} to={at(6)}>
          <Card x={120} y={780} w={1680} h={190} at={at(5) + 20} pad={24} style={{background: 'rgba(8,10,15,0.95)'}}>
            <div style={{fontFamily: MONO, fontSize: 32, lineHeight: 1.5}}>$ npm run build · $ grep -rl sk_test_FAKE .next</div>
            <div style={{fontSize: 34, marginTop: 8, color: C.green}}>0 files (server component only) · from the recording notes</div>
          </Card>
          <Lbls at={at(5)} labels={['prod', 'observed']} />
        </Seg>
        <Seg from={at(6)} to={at(7)}>
          <Src title=".env.local" lines={[pick('k28-env', 'NEXT_PUBLIC_SITE_NAME=')]} x={120} y={780} w={1680} at={at(6)} hi="NEXT_PUBLIC_" hiAt={at(6) + 10} accent={C.green} />
        </Seg>
        <Lbls at={at(7)} labels={['docs', 'observed']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C8B · the leak ═════════════ */
const LEAKY = [
  '"use client";',
  '',
  'export function LeakyKey() {',
  '  return <p>Key: {process.env.SECRET_KEY}</p>;',
  '}',
];
export const C8B: React.FC = () => {
  const {at} = useB(6);
  const pageDel: Ln[] = [
    PAGE_KEY[0], {t: PAGE_KEY[1], del: at(4) + 40}, {t: 'import { LeakyKey } from "@/components/leaky-key";', del: at(4) + 50}, PAGE_KEY[2], PAGE_KEY[3],
    {t: '      <KeyStatus />', del: at(4) + 60}, {t: '      <LeakyKey />', del: at(4) + 70}, PAGE_KEY[5],
  ];
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Ed file="components/leaky-key.tsx" lines={LEAKY} y={90} at={0} accent={RED} marks={[{s: '"use client"', at: 20, color: C.green}, {s: 'process.env.SECRET_KEY', at: 50, color: RED}]} />
        <Ed file="app/events/page.tsx" lines={[PAGE_KEY[0], PAGE_KEY[1], 'import { LeakyKey } from "@/components/leaky-key";', PAGE_KEY[3], '      <KeyStatus />', '      <LeakyKey />', PAGE_KEY[5]]}
          y={470} at={40} focus={[{at: 60, lines: [2, 5]}]} />
      </Seg>
      <Seg from={at(1)} to={at(2)}>
        <Src title="what the browser shows after hydration (production; recorded as text)" lines={[pick('k28-env', 'Browser shows:')]}
          x={80} y={200} w={1760} at={at(1)} size={40} hi="Key: " hiAt={at(1) + 20} accent={C.amber} />
        <T x={80} y={520} at={at(1) + 30} size={40}>the key shows up empty in the browser</T>
        <Lbls at={at(1)} labels={['prod', 'observed']} />
      </Seg>
      <Seg from={at(2)} to={at(3)}>
        <EnvFlow beats={{1: 0, 2: 0, 3: 0, 4: at(2)}} />
        <Lbls at={at(2)} labels={['prod', 'observed']} />
      </Seg>
      <Seg from={at(3)} to={at(4)}>
        <Src title="browser console (production)" lines={[pick('k28-env', 'Minified React error #418')]} x={80} y={160} w={1760} at={at(3)} size={32}
          hi="Minified React error #418" hiAt={at(3) + 20} accent={RED} />
        <Pill x={80} y={560} at={at(3) + 30} accent={RED} size={40}>browser result ≠ server HTML</Pill>
        <Lbls at={at(3)} labels={['prod', 'observed']} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <Card x={60} y={110} w={720} h={480} at={at(4)} pad={30}>
          {['components/key-status.tsx', 'components/leaky-key.tsx', '.env.local'].map((f) => <div key={f} style={{fontFamily: MONO, fontSize: 34, margin: '22px 0', opacity: 0.8}}>{f}</div>)}
        </Card>
        <Strike x={80} y={175} w={560} at={at(4) + 10} />
        <Strike x={80} y={258} w={560} at={at(4) + 20} />
        <Strike x={80} y={341} w={300} at={at(4) + 30} />
        <T x={60} y={630} at={at(4) + 30} size={38} color="#FCA5A5" w={720}>never read a secret in a client file</T>
        <Ed file="app/events/page.tsx" lines={pageDel} x={820} y={110} w={1040} size={30} at={at(4) + 30} />
      </Seg>
      <Seg from={at(5)}>
        <Deeper at={at(5)} />
        <Ed file="lib/secrets.ts" lines={[{t: 'import "server-only";', add: at(5) + 10}, '', 'export function getKey() { … }']} y={120} at={at(5)} marks={[{s: '"server-only"', at: at(5) + 20, color: C.blue}]} />
        <Card x={80} y={480} w={1760} h={300} at={at(5) + 30} accent={C.dim} pad={30}>
          <div style={{fontSize: 32, color: C.dim, fontWeight: 700}}>Next.js docs · server-and-client-components.md (not a capture)</div>
          <div style={{fontSize: 40, marginTop: 18, lineHeight: 1.3}}>&ldquo;Now, if you try to import the module into a Client Component, there will be a build-time error.&rdquo;</div>
        </Card>
        <Lbls at={at(5)} labels={['docs']} />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C9 · removing "use client" from the button ═════════════ */
export const C9: React.FC = () => {
  const {at} = useB(4);
  const trace = span('k27-usestate-error', 'Import trace:', './app/events/page.tsx');
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(1)}>
        <Ed file="components/save-button.tsx" lines={[{t: SAVE[0], del: 20}, {t: '', del: 20}, ...SAVE.slice(2)]} x={60} y={90} w={1800} size={30} lh={46} at={0} />
      </Seg>
      <Seg from={at(1)} to={at(3)}>
        {/* top of the overlay at 2x; the code line and the trace are repeated below at full size (G7 r1 #16) */}
        <Shot src="k27-usestate-error-16.5.2.png" view={{x: 175, y: 150, w: 920, h: 232}} x={40} y={90} w={1840} at={at(1)} url="localhost:3000/events"
          marks={[{x: 182, y: 186, w: 880, h: 54, at: at(1) + 20, until: at(2)}, {x: 196, y: 354, w: 310, h: 20, at: at(1) + 40, color: C.amber}]} />
        <Seg from={at(1)} to={at(2)}>
          <Ed file="components/save-button.tsx (1:10)" lines={[{t: 'import { useState } from "react";', n: 1, bad: true}]} x={40} y={700} w={1840} size={36} at={at(1) + 40}
            marks={[{s: 'useState', at: at(1) + 50, color: RED}]} />
        </Seg>
        <Seg from={at(2)}>
          <Src title="import trace (from the overlay)" lines={trace} x={40} y={650} w={1840} at={at(2)} size={30} hi="./components/event-card.tsx" hiAt={at(2) + 30} accent={C.blue} />
        </Seg>
        <Lbls at={at(1)} labels={['dev', 'observed', 'Next 16.5.2']} />
      </Seg>
      <Seg from={at(3)}>
        <Ed file="components/save-button.tsx" lines={[{t: SAVE[0], add: at(3) + 20}, {t: '', add: at(3) + 20}, ...SAVE.slice(2)]} x={60} y={90} w={1180} size={30} lh={46} at={at(3)}
          accent={C.green} marks={[{s: '"use client"', at: at(3) + 30, color: C.green}]} />
        <Card x={1290} y={200} w={570} h={260} at={at(3) + 10} accent={C.green} pad={26}>
          <div style={{fontSize: 38, fontWeight: 750}}>state lives in the browser</div>
          <div style={{fontSize: 34, marginTop: 12, color: '#C9CFDC'}}>→ this must be a client file</div>
        </Card>
        <Mk x={1290} y={520} at={at(3) + 50} text="overlay gone" />
      </Seg>
    </AbsoluteFill>
  );
};

/* ═════════════ C10 · decision tree + checkpoint ═════════════ */
export const C10: React.FC = () => {
  const {at} = useB(6);
  return (
    <AbsoluteFill>
      <Seg from={0} to={at(4)}>
        <DecisionTree beats={{1: at(0), 2: at(1), 3: at(2), 4: at(3)}} question="Does this component need the browser?" branches={[
          {when: 'onClick / onChange', then: '"use client"', role: 'client', step: 2, mono: true},
          {when: 'useState', then: '"use client"', role: 'client', step: 3, mono: true},
          {when: 'window / localStorage', then: '"use client"', role: 'client', step: 3, mono: true},
          {when: 'all answers no', then: 'Server Component', role: 'server', step: 4},
        ]} />
      </Seg>
      <Seg from={at(4)} to={at(5)}>
        <CheckpointCard at={at(4)} lines={[
          {text: 'Add a "Show details" toggle to each card', path: 'components/event-card.tsx'},
          {text: 'Which file gets "use client"?'},
        ]} />
      </Seg>
      <Seg from={at(5)}>
        <BoxL x={200} y={260} w={640} h={260} at={at(5)} color={C.blue} title="EventCard" sub="server · passes description" size={52} />
        <Arr x1={850} y1={390} x2={1060} y2={390} at={at(5) + 20} color={C.dim} label="description" />
        <BoxL x={1080} y={260} w={640} h={260} at={at(5) + 30} color={C.green} title="DetailsToggle" sub={'"use client" · new small file'} size={52} />
        <T x={200} y={620} at={at(5) + 50} size={40} w={1520}>The card stays on the server; only the toggle is client code.</T>
        <CheckChip name="v01-ch5-server-client" at={at(5) + 60} />
      </Seg>
    </AbsoluteFill>
  );
};

export const CH5: Record<string, React.FC> = {C1, C2, C3, C4, C5, C6, C7, C8, C8B, C9, C10};
