/**
 * DG6 HISTORY: the browser history stack as plates (analogy registered for V02B).
 * push adds a plate, replace swaps the top one (a red crossed ghost of the old one), back lifts one off
 * (Forward can put it back), reset starts a new example. The ops are replayed up to the current step.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, RoleTag, StepProps, Txt, useGrow} from './core';
import {RED} from './tokens';

export type HistoryOp = {step: number; op: 'push' | 'replace' | 'back' | 'forward' | 'reset'; label?: string; entries?: string[]};
export type HistoryProps = StepProps & FrameProps & {
  initial: string[];
  initialStep?: number;
  ops?: HistoryOp[];
  buttons?: {step: number; back?: string; forward?: string};
};

type Plate = {key: string; label: string; born: number; delay: number; liftedAt?: number; ghost?: {label: string; at: number}};

export const History: React.FC<HistoryProps> = (props) => {
  const g = useGrow(props);
  const {initial, initialStep = 1, ops = [], buttons} = props;
  // replay
  let plates: Plate[] = initial.map((l, i) => ({key: `i${i}`, label: l, born: initialStep, delay: i * 8}));
  let idx = plates.length - 1;
  let lastOp: HistoryOp | null = null;
  let n = 0;
  for (const o of ops) {
    if (!g.has(o.step)) break;
    lastOp = o;
    if (o.op === 'reset') {
      plates = (o.entries ?? []).map((l, i) => ({key: `r${o.step}-${i}`, label: l, born: o.step, delay: i * 8}));
      idx = plates.length - 1;
    } else if (o.op === 'push') {
      plates = plates.slice(0, idx + 1).map((p) => p);
      plates.push({key: `p${n++}`, label: o.label ?? `page ${plates.length + 1}`, born: o.step, delay: 0});
      idx = plates.length - 1;
    } else if (o.op === 'replace') {
      const old = plates[idx];
      plates[idx] = {key: `x${n++}`, label: o.label ?? old.label, born: o.step, delay: 10, ghost: {label: old.label, at: o.step}};
    } else if (o.op === 'back' && idx > 0) {
      plates[idx] = {...plates[idx], liftedAt: o.step};
      idx -= 1;
    } else if (o.op === 'forward' && idx < plates.length - 1) {
      idx += 1;
      plates[idx] = {...plates[idx], liftedAt: undefined};
    }
  }
  const thin = plates.length > 4;
  const PH = thin ? 70 : 96, GAP = thin ? 10 : 16, X = 560, PW = 460, BASE = 700;
  const py = (i: number) => BASE - i * (PH + GAP);
  const topLifted = plates.map((p, i) => ({p, i})).filter(({p}) => p.liftedAt !== undefined).slice(-1)[0];
  return (
    <DiagramFrame {...props}>
      <Txt x={X} y={BASE + PH + 26} p={g.p(initialStep)} size={32} color={C.dim} w={PW} align="center">history stack</Txt>
      {plates.map((pl, i) => {
        const pb = g.p(pl.born, pl.delay, 18);
        const lift = pl.liftedAt !== undefined ? g.p(pl.liftedAt, 0, 20) : 0;
        const y = py(i) - (1 - pb) * 80 - lift * 40;
        const x = X + lift * 520;
        return (
          <React.Fragment key={pl.key}>
            {pl.ghost ? (
              <Box x={X - 500} y={py(i)} w={PW - 40} h={PH} p={g.p(pl.ghost.at, 0, 10)} color={RED} fillO={0.06} dashed>
                <span style={{fontFamily: MONO, fontSize: 34, textDecoration: 'line-through', color: RED}}>{pl.ghost.label}</span>
              </Box>
            ) : null}
            {pl.ghost ? <At x={X - 500} y={py(i) - 56} p={g.p(pl.ghost.at, 12)}><RoleTag role="discarded" text="replaced" /></At> : null}
            <Box x={x} y={y} w={PW} h={PH} p={pb * (1 - 0.45 * lift)} color={i === idx ? C.text : C.dim} fillO={i === idx ? 0.16 : 0.08} dashed={lift > 0.5} radius={PH / 2}>
              <span style={{fontFamily: MONO, fontSize: thin ? 32 : 36, fontWeight: i === idx ? 700 : 500}}>{pl.label}</span>
            </Box>
          </React.Fragment>
        );
      })}
      {topLifted ? (
        <Txt x={X + 520} y={py(topLifted.i) - 40 - 56} p={g.p(topLifted.p.liftedAt, 14)} size={32} color={C.dim}>Forward can put it back</Txt>
      ) : null}
      {/* you are here */}
      <Arrow x1={X - 150} y1={py(idx) + PH / 2} x2={X - 16} y2={py(idx) + PH / 2} p={g.p(initialStep, 20)} color={C.text} width={4} />
      <Txt x={X - 400} y={py(idx) + PH / 2 - 22} p={g.p(initialStep, 20)} size={32} w={240} align="right">you are here</Txt>
      {buttons ? (
        <>
          <Box x={1220} y={30} w={200} h={80} p={g.p(buttons.step)} color={C.text} fillO={0.1}><span style={{fontSize: 36, fontWeight: 700}}>← Back</span></Box>
          <Box x={1440} y={30} w={240} h={80} p={g.p(buttons.step, 6)} color={C.text} fillO={0.1}><span style={{fontSize: 36, fontWeight: 700}}>Forward →</span></Box>
          <Txt x={1220} y={130} p={g.p(buttons.step, 12)} size={32} color={C.dim}>lifts a plate · puts it back</Txt>
          <Txt x={1220} y={190} p={g.p(buttons.step, 18)} size={32} mono>{buttons.back ?? 'router.back()'}</Txt>
          <Txt x={1220} y={240} p={g.p(buttons.step, 22)} size={32} mono>{buttons.forward ?? 'router.forward()'}</Txt>
        </>
      ) : null}
    </DiagramFrame>
  );
};
