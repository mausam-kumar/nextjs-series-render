/**
 * V01R · Next.js 16 Getting Started (the rewrite; script = lessons/V01/script.json, 60 scenes).
 * The legacy render's components stay untouched in ../V01; this composition only imports from them.
 * Timing: public/lessons/V01R/timing.json. Until the rewrite's voice exists it is PROVISIONAL (tools/v01r_prep.py estimate);
 * the voice builder's timing.json replaces it with the same shape, and the duration follows automatically.
 * Audio: add <Audio src={staticFile('lessons/V01R/voice.wav')} /> once the voice exists (not added now: the file does not exist).
 */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background, C, FONT} from '../../theme';
import {LessonTrack, Progress} from '../../edu/kit';
import type {SceneTiming} from '../../edu/kit';
import {RoleIcon} from '../../edu/diagrams/core';
import {ICON} from '../../edu/diagrams/tokens';
import timingJson from '../../../public/lessons/V01R/timing.json';
import {SCENES} from './scenes';

const timing = timingJson as unknown as {fps: number; total: number; provisional?: boolean; scenes: SceneTiming[]};
export const V01R_TOTAL = timing.total;

/** Absolute frame of beat `b` of scene `id`. */
const abs = (id: string, b: number) => {
  const s = timing.scenes.find((x) => x.id === id);
  if (!s) return 1e9;
  const sents = s.sents ?? [0];
  return s.from + (sents[Math.min(b, sents.length - 1)] ?? 0);
};

/** Open questions (script_src.py OPEN + the SCREEN chip lines): planted at a beat, ticked at a beat, partial ticks in between. */
type Q = {text: string; plant: [string, number]; answer: [string, number]; partial?: [string, number][]};
const QUESTIONS: Q[] = [
  {text: 'Save dead?', plant: ['H1', 3], answer: ['C5', 5]},
  {text: 'why empty?', plant: ['H1', 4], answer: ['D9', 3]},
  {text: 'these lines?', plant: ['S7', 6], answer: ['X7', 6], partial: [['X2', 7], ['X4', 7]]},
  {text: 'where does it run?', plant: ['P2', 4], answer: ['C2', 1]},
  {text: 'and in production?', plant: ['L4', 5], answer: ['X4', 5]},
  {text: 'who stops it?', plant: ['D6', 2], answer: ['X2', 4]},
  {text: 'why the terminal?', plant: ['D7', 6], answer: ['C2', 0]},
  {text: 'twice?', plant: ['D9', 7], answer: ['C6', 5]},
];
const GONE_AFTER = 150; // an answered chip stays ticked for 5 s, then leaves the rail

const RailChip: React.FC<{q: Q}> = ({q}) => {
  const f = useCurrentFrame();
  const at = abs(...q.plant), ans = abs(...q.answer);
  const parts = (q.partial ?? []).map((p) => abs(...p));
  const p = interpolate(f, [at, at + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const a = interpolate(f, [ans, ans + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const out = interpolate(f, [ans + GONE_AFTER, ans + GONE_AFTER + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const done = parts.filter((x) => f >= x).length;
  const vis = p * (1 - out);
  const col = a > 0.5 ? C.green : C.amber;
  return (
    <div style={{display: vis > 0.001 ? 'flex' : 'none', alignItems: 'center', gap: 10, padding: '4px 18px 4px 10px', borderRadius: 999, fontSize: 32, fontWeight: 650,
      background: 'rgba(10,12,20,0.88)', border: `3px solid ${col}`, opacity: vis, whiteSpace: 'nowrap'}}>
      <RoleIcon d={a > 0.5 ? ICON.check : ICON.question} size={30} color={col} stroke={2.8} />
      <span>{q.text}</span>
      {parts.length && a < 0.5 ? <span style={{color: C.green}}>{`✓ ${done}/${parts.length + 1}`}</span> : null}
      {a > 0.5 ? <span style={{color: C.green}}>answered</span> : null}
    </div>
  );
};
/** The rail: a row of open-question chips along the top-left (y 10-62), kept clear of the GO DEEPER pill (top-right). */
const QuestionRail: React.FC = () => (
  <div style={{position: 'absolute', left: 30, top: 10, right: 520, display: 'flex', flexWrap: 'nowrap', gap: 10, overflow: 'hidden', zIndex: 45}}>
    {QUESTIONS.map((q) => <RailChip key={q.text} q={q} />)}
  </div>
);

const ProvisionalTag: React.FC = () =>
  timing.provisional ? (
    <div style={{position: 'absolute', left: 30, bottom: 14, fontSize: 32, fontWeight: 700, color: C.amber, opacity: 0.85, zIndex: 46}}>provisional timing · no voice yet</div>
  ) : null;

export const V01R: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FONT, color: C.text}}>
    <Background />
    <LessonTrack timing={timing} scenes={SCENES} />
    <QuestionRail />
    <ProvisionalTag />
    <Progress total={timing.total} />
  </AbsoluteFill>
);
