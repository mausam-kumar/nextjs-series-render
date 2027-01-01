import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Brand, C, Chapter, Progress, Source, useBeat, useFonts, ease} from '../kit';
import {S0, S1, S2} from './scenes1';
import {S3, S4, S5, S6, S7} from './scenes2';
import TIMING from './timing.json';

type Sc = {id: string; from: number; dur: number; sents: number[]};
const SCENES = (TIMING as {scenes: Sc[]}).scenes;
export const T01_TOTAL = (TIMING as {total: number}).total;
export const HAS_VOICE = (TIMING as {voice?: boolean}).voice !== false;

const COMP: Record<string, React.FC<{bt: ReturnType<typeof useBeat>}>> = {S0, S1, S2, S3, S4, S5, S6, S7};
const ACCENT: Record<string, string> = {S0: C.green, S1: C.green, S2: C.red, S3: C.blue, S4: C.amber, S5: C.blue, S6: C.green, S7: C.lime};
const CHAPTER: Record<string, [string, string] | null> = {
  S0: null, S1: ['01', 'What AI does well'], S2: ['01', 'Where AI fails'], S3: ['02', 'The job data'], S4: ['02', 'India'],
  S5: ['02', 'Said vs happened'], S6: ['03', 'What to learn'], S7: ['03', 'My plan'],
};
// source shown per beat (scene -> beat -> text); a beat without an entry keeps the last one shown in the scene
const SRC: Record<string, Record<number, string | null>> = {
  S0: {0: null},
  S1: {0: null, 1: null, 3: 'Google CEO via Semafor · Apr 2026', 6: null},
  S2: {0: null, 1: 'arXiv preprint 2611.29822 · Nov 2026', 4: 'WebAIM Million · Feb 2026', 6: 'HTTP Archive Web Almanac 2025', 8: 'Stack Overflow Developer Survey · Dec 2026', 9: 'METR study · Jul 2025 · update Feb 2026', 14: null},
  S3: {0: null, 1: 'Indeed Hiring Lab via FRED · to 11 Dec 2026', 3: null, 4: 'Indeed Hiring Lab · Q1 2026 data', 5: 'Indeed Hiring Lab · Jul 2026', 6: 'Stanford Digital Economy Lab · 2025', 9: 'Stanford Digital Economy Lab · Aug 2026', 10: null},
  S4: {0: null, 1: 'Quess report via BW Businessworld · 30 Dec 2026', 2: 'Nasscom via Business Today · Feb 2026', 4: 'Business Today · 17 Dec 2026', 6: null},
  S5: {0: null, 1: 'Windows Central · Redwood Research', 3: 'Business Today · Jul 2025', 4: null, 5: 'The Register · Aug 2025', 6: 'Axios · Feb 2026', 7: null},
  S6: {0: null},
  S7: {0: null},
};
const srcAt = (id: string, b: number) => {
  const m = SRC[id] || {};
  for (let i = b; i >= 0; i--) if (i in m) return m[i];
  return null;
};

const Scene: React.FC<{sc: Sc}> = ({sc}) => {
  const bt = useBeat(sc.sents);
  const Comp = COMP[sc.id];
  const ch = CHAPTER[sc.id];
  const src = srcAt(sc.id, bt.b);
  const inF = ease(bt.frame, 12), outF = 1 - ease(bt.frame - (sc.dur - 10), 10);
  return (
    <AbsoluteFill style={{opacity: Math.min(inF, outF)}}>
      <Bg accent={ACCENT[sc.id]}>
        <Brand />
        {ch && <Chapter n={ch[0]} label={ch[1]} />}
        <AbsoluteFill style={{transform: `scale(${1 + 0.03 * Math.min(1, bt.f / Math.max(30, (sc.sents[bt.b + 1] ?? sc.dur) - sc.sents[bt.b]))})`}}>
          <Comp bt={bt} />
        </AbsoluteFill>
        <Source text={src ?? undefined} />
      </Bg>
    </AbsoluteFill>
  );
};

export const T01: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.from} durationInFrames={sc.dur}>
          <Scene sc={sc} />
        </Sequence>
      ))}
      <Progress p={frame / T01_TOTAL} />
      {HAS_VOICE && <Audio src={staticFile('T01/voice.wav')} />}
    </AbsoluteFill>
  );
};
