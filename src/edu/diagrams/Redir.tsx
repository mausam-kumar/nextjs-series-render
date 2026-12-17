/**
 * DG9 REDIR: redirect vs rewrite. Redirect = the address bar changes, two round trips; rewrite = the address stays,
 * content swaps behind it, one round trip. Chains count each hop (amber); a loop is red with the browser's error.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, RoleTag, StepProps, Txt, mix, useGrow} from './core';
import {RED} from './tokens';

export type RedirProps = StepProps & FrameProps & {
  steps?: Partial<Record<'redirect' | 'chain' | 'loop' | 'rewrite', number>>;
  from?: string; to?: string; status?: number;
  chain?: string[]; loop?: [string, string]; loopError?: string;
};

const SeqPanel: React.FC<{x: number; p: (d?: number) => number; title: string; from: string; to: string; status: number; rewrite?: boolean}> = ({x, p, title, from, to, status, rewrite}) => {
  const L = x + 60, R = x + 700;
  const swap = rewrite ? 0 : p(60);
  const y = (i: number) => 214 + i * 72;
  return (
    <>
      <Txt x={x} y={0} p={p(0)} size={36} weight={750}>{title}</Txt>
      <Box x={x} y={56} w={780} h={66} p={p(0)} color={C.faint} fillO={0.25} radius={33} center={false}>
        <div style={{position: 'absolute', left: 26, top: 10, fontFamily: MONO, fontSize: 34, opacity: swap > 0 && swap < 1 ? Math.abs(swap - 0.5) * 2 : 1}}>
          {swap > 0.5 ? to : from}
        </div>
      </Box>
      <Txt x={L - 50} y={140} p={p(4)} size={32} color={C.dim}>browser</Txt>
      <Txt x={R - 70} y={140} p={p(4)} size={32} color={C.blue}>server</Txt>
      <div style={{position: 'absolute', left: L, top: 186, width: 3, height: 270 * p(4), background: C.dim}} />
      <div style={{position: 'absolute', left: R, top: 186, width: 3, height: 270 * p(4), background: C.blue}} />
      {rewrite ? (
        <>
          <Arrow x1={L} y1={y(0)} x2={R} y2={y(0)} p={p(10)} color={C.text} width={4} label={`GET ${from}`} labelDy={-46} />
          <Arrow x1={R} y1={y(1) + 10} x2={R} y2={y(2) + 10} p={p(26)} color={C.blue} dashed width={4} bend={-60} head />
          <Txt x={R - 300} y={y(1) + 14} p={p(30)} size={32} color={C.blue}>{`serves ${to}`}</Txt>
          <Arrow x1={R} y1={y(3)} x2={L} y2={y(3)} p={p(40)} role="server" width={4} label="200 page" labelDy={-46} />
          <At x={x} y={470} p={p(56)}><RoleTag role="neutral" text="1 round trip · address stays" /></At>
        </>
      ) : (
        <>
          <Arrow x1={L} y1={y(0)} x2={R} y2={y(0)} p={p(10)} color={C.text} width={4} label={`GET ${from}`} labelDy={-46} />
          <Arrow x1={R} y1={y(1)} x2={L} y2={y(1)} p={p(22)} role="waiting" width={4} label={`${status} → ${to}`} labelDy={-46} />
          <Arrow x1={L} y1={y(2)} x2={R} y2={y(2)} p={p(34)} color={C.text} width={4} label={`GET ${to}`} labelDy={-46} />
          <Arrow x1={R} y1={y(3)} x2={L} y2={y(3)} p={p(46)} role="server" width={4} label="200 page" labelDy={-46} />
          <At x={x} y={470} p={p(56)}><RoleTag role="waiting" text="2 round trips · address changes" /></At>
        </>
      )}
    </>
  );
};

export const Redir: React.FC<RedirProps> = (props) => {
  const g = useGrow(props);
  const S = {redirect: 1, chain: 2, loop: 3, rewrite: 4, ...props.steps};
  const {from = '/old-events', to = '/events', status = 308, chain = ['/a', '/b', '/c'], loop = ['/a', '/b'], loopError = 'ERR_TOO_MANY_REDIRECTS'} = props;
  const CY = 590, LY = 750;
  return (
    <DiagramFrame {...props}>
      <SeqPanel x={0} p={(d = 0) => g.p(S.redirect, d)} title="redirect" from={from} to={to} status={status} />
      {props.steps?.rewrite !== undefined || !props.steps ? <SeqPanel x={900} p={(d = 0) => g.p(S.rewrite, d)} title="rewrite" from={from} to={to} status={status} rewrite /> : null}
      {/* chain */}
      {chain.map((c, i) => (
        <React.Fragment key={c}>
          <Box x={i * 360} y={CY} w={220} h={80} p={g.p(S.chain, i * 16)} color={C.text} fillO={0.1}><span style={{fontFamily: MONO, fontSize: 36}}>{c}</span></Box>
          {i > 0 ? <Arrow x1={(i - 1) * 360 + 225} y1={CY + 40} x2={i * 360 - 6} y2={CY + 40} p={g.p(S.chain, i * 16 - 6, 14)} role="waiting" width={4} label={`hop ${i}`} labelDy={-50} /> : null}
        </React.Fragment>
      ))}
      <Txt x={chain.length * 360 - 80} y={CY + 18} p={g.p(S.chain, chain.length * 16)} size={32} color={C.amber}>{`${chain.length - 1} extra round trips`}</Txt>
      {/* loop */}
      <Box x={0} y={LY} w={220} h={80} p={g.p(S.loop)} color={mix(C.text, RED, g.p(S.loop, 20))} fillO={0.1}><span style={{fontFamily: MONO, fontSize: 36}}>{loop[0]}</span></Box>
      <Box x={360} y={LY} w={220} h={80} p={g.p(S.loop, 6)} color={mix(C.text, RED, g.p(S.loop, 20))} fillO={0.1}><span style={{fontFamily: MONO, fontSize: 36}}>{loop[1]}</span></Box>
      <Arrow x1={225} y1={LY + 20} x2={354} y2={LY + 20} p={g.p(S.loop, 10, 12)} color={RED} width={4} bend={-30} />
      <Arrow x1={354} y1={LY + 62} x2={225} y2={LY + 62} p={g.p(S.loop, 20, 12)} color={RED} width={4} bend={-30} />
      <At x={640} y={LY + 14} p={g.p(S.loop, 30)}><RoleTag role="error" text={loopError} /></At>
    </DiagramFrame>
  );
};
