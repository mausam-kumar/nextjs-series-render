/**
 * DG3 PARAMS: an address part flies into a params object; optional "always a string" circle,
 * a Number() cast, and the value flowing into JSX. One row per example; rows stack downwards.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, RoleIcon, StepProps, Txt, cw, useGrow} from './core';
import {ICON} from './tokens';

export type ParamsRow = {
  url: string;
  /** address parts that fly into the object, in order */
  pick: string[];
  /** the resulting object, as code, e.g. "{ slug: 'react-meetup' }" */
  obj: string;
  step: number;
  label?: string;
  quotes?: {step: number; text?: string};
  cast?: {step: number; code: string; result?: string};
  into?: {step: number; code: string};
  note?: {step: number; text: string};
};
export type ParamsProps = StepProps & FrameProps & {rows: ParamsRow[]; rowH?: number};

const SZ = 40;

export const Params: React.FC<ParamsProps> = (props) => {
  const g = useGrow(props);
  const {rows, rowH = 300} = props;
  const c = cw(SZ);
  return (
    <DiagramFrame {...props}>
      {rows.map((r, i) => {
        const y0 = i * rowH + 60;
        const p = g.p(r.step);
        const objW = r.obj.length * c + 56;
        const OX = Math.min(900, 1680 - objW);
        return (
          <React.Fragment key={i}>
            <Txt x={0} y={y0 - 54} p={p} size={32} color={C.dim}>address</Txt>
            <Txt x={0} y={y0} p={p} size={SZ} mono>{r.url}</Txt>
            {r.pick.map((part, j) => {
              const ux = r.url.lastIndexOf(part) * c;
              const ox = OX + 29 + r.obj.indexOf(part) * c;
              const fp = g.p(r.step, 14 + j * 10, 24);
              const x = ux + (ox - ux) * fp;
              const lift = Math.sin(fp * Math.PI) * -60;
              return (
                <React.Fragment key={part + j}>
                  <Box x={ux - 8} y={y0 - 6} w={part.length * c + 16} h={62} p={p} color={C.text} fillO={0.06} radius={10} />
                  {fp > 0.001 && fp < 0.999 ? (
                    <div style={{position: 'absolute', left: x, top: y0 + 18 + lift, fontFamily: MONO, fontSize: SZ, fontWeight: 700}}>{part}</div>
                  ) : null}
                </React.Fragment>
              );
            })}
            <Arrow x1={r.url.length * c + 30} y1={y0 + 26} x2={OX - 20} y2={y0 + 26} p={g.p(r.step, 6, 14)} color={C.dim} width={3} />
            <Txt x={OX} y={y0 - 54} p={g.p(r.step, 10)} size={32} color={C.dim}>{r.label ?? 'params'}</Txt>
            <Box x={OX} y={y0 - 10} w={objW} h={76} p={g.p(r.step, 10)} color={C.text} fillO={0.1} radius={14} center={false}>
              <div style={{position: 'absolute', left: 26, top: 8, fontFamily: MONO, fontSize: SZ, whiteSpace: 'pre', opacity: g.p(r.step, 14 + r.pick.length * 10, 10)}}>{r.obj}</div>
            </Box>
            {r.quotes ? (() => {
              const q1 = r.obj.indexOf("'"), q2 = r.obj.lastIndexOf("'");
              const pq = g.p(r.quotes.step);
              return (
                <>
                  {[q1, q2].map((q) => (
                    <div key={q} style={{position: 'absolute', left: OX + 29 + q * c - 12, top: y0 - 2, width: c + 24, height: 62, borderRadius: '50%',
                      border: `3px solid ${C.amber}`, opacity: pq}} />
                  ))}
                  <Txt x={OX + objW + 24} y={y0 + 8} p={pq} size={32} color={C.amber}>{r.quotes.text ?? 'always a string'}</Txt>
                </>
              );
            })() : null}
            {r.cast ? (
              <At x={OX} y={y0 + 100} p={g.p(r.cast.step, 10)} style={{display: 'flex', alignItems: 'center', gap: 20, fontFamily: MONO, fontSize: SZ}}>
                <span>{r.cast.code}</span>
                {r.cast.result ? <span style={{color: C.dim}}>→ {r.cast.result}</span> : null}
                <RoleIcon d={ICON.check} size={40} color={C.green} stroke={3} />
              </At>
            ) : null}
            {r.into ? (
              <>
                <Arrow x1={OX + objW / 2} y1={y0 + 70} x2={OX + objW / 2} y2={y0 + 140} p={g.p(r.into.step, 0, 14)} color={C.dim} width={3} />
                <Box x={OX} y={y0 + 146} w={r.into.code.length * c + 56} h={72} p={g.p(r.into.step, 12)} color={C.text} fillO={0.1} radius={14}>
                  <span style={{fontFamily: MONO, fontSize: SZ}}>{r.into.code}</span>
                </Box>
              </>
            ) : null}
            {r.note ? <Txt x={0} y={y0 + 90} p={g.p(r.note.step, 8)} size={32} color={C.dim} w={840}>{r.note.text}</Txt> : null}
          </React.Fragment>
        );
      })}
    </DiagramFrame>
  );
};
