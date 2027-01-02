import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bg, Brand, C, Chapter, Progress, Source, useBeat, useFonts, ease} from '../kit';
import {S0, S1, S2} from './scenes1';
import {S3, S4, S5, S6} from './scenes2';
import TIMING from './timing.json';

type Sc = {id: string; from: number; dur: number; sents: number[]};
const SCENES = (TIMING as {scenes: Sc[]}).scenes;
export const T01_TOTAL = (TIMING as {total: number}).total;
export const HAS_VOICE = (TIMING as {voice?: boolean}).voice !== false;

const COMP: Record<string, React.FC<{bt: ReturnType<typeof useBeat>}>> = {S0, S1, S2, S3, S4, S5, S6};
const ACCENT: Record<string, string> = {S0: C.red, S1: C.green, S2: C.red, S3: C.blue, S4: C.amber, S5: C.green, S6: C.lime};
const CHAPTER: Record<string, [string, string] | null> = {
  S0: null, S1: ['01', 'What AI can do now'], S2: ['02', 'Where AI still fails'], S3: ['03', 'The jobs'], S4: ['04', 'India'],
  S5: ['05', 'What to learn'], S6: ['06', 'The answer'],
};
// source shown per beat (scene -> beat -> text); a beat without an entry keeps the last one shown in the scene
const SRC: Record<string, Record<number, string | null>> = {
  S0: {0: 'Quess report via BW Businessworld · 30 Dec 2026', 1: 'GitHub Octoverse · Oct 2026', 4: null},
  S1: {0: null, 1: 'METR · 20 Nov 2026', 2: 'METR · 20 Nov 2026 · METR test tasks · wide uncertainty range', 4: 'METR · 20 Nov 2026 · doubling about every 3.5 months', 5: "Google Q3 2026 earnings call · Oct 2026 · Google's own claim", 6: null},
  S2: {0: null, 1: 'arXiv preprint 2611.29822 · not yet peer-reviewed · Nov 2026', 7: null, 8: 'HTTP Archive · Chrome UX Report · Nov 2026', 10: 'Chrome UX Report · all mobile sites · Jan → Nov 2026', 11: null},
  S3: {0: null, 1: 'Indeed Hiring Lab via FRED · to 11 Dec 2026', 3: null, 5: 'Indeed Hiring Lab · Q1 2026 data', 6: 'Indeed Hiring Lab · May 2025 → May 2026', 7: 'Stanford study 2025 (updated Aug 2026) · data to Jul 2025 · not only AI, say authors', 8: 'Stanford Digital Economy Lab · Aug 2026', 9: null},
  S4: {0: null, 1: 'GitHub Octoverse · Oct 2026', 2: 'Quess report via BW Businessworld · 30 Dec 2026', 3: 'Nasscom president via Nikkei Asia · Nov 2026', 4: 'Cognizant and Pearson study (Jun 2026) via Business Today · Nov 2026', 5: 'Cognizant India via Business Today · 16 Nov 2026', 6: 'People Matters · TCS, Apr–Sep 2026', 7: null},
  S5: {0: null, 4: 'Stack Overflow Developer Survey · Dec 2026', 5: 'arXiv preprint 2611.29822 · Nov 2026', 6: 'Chrome UX Report · Nov 2026', 7: 'Indeed Hiring Lab · Jul 2026 · 37% of the rise in US software posts were AI jobs'},
  S6: {0: null},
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
        <AbsoluteFill style={{transform: `scale(${1 + 0.04 * (bt.frame / sc.dur)})`}}>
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
