/**
 * DG5 NAV: browser ↔ server. Client navigation swaps only the page inside the kept layout; a full load replaces
 * everything; prefetch moves the fetch earlier (not removed); slow network and prefetch off.
 * Each feature appears at the step given in `steps` (unset = not used in this scene).
 * The bottom panel shows either the soft-vs-full comparison or the time axis.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, Mark, RoleTag, StepProps, Txt, mix, useGrow} from './core';
import {RED} from './tokens';

export type NavProps = StepProps & FrameProps & {
  steps: Partial<Record<'base' | 'full' | 'soft' | 'kept' | 'compare' | 'prefetch' | 'partial' | 'time' | 'moved' | 'slow' | 'noPrefetch', number>>;
  pages?: [string, string];
  links?: string[];
  url?: string;
  softLabel?: string;
  fullLabel?: string;
  bottom?: 'compare' | 'time' | 'none';
};

export const Nav: React.FC<NavProps> = (props) => {
  const g = useGrow(props);
  const {steps: S, pages = ['/events', '/events/react-meetup'], links = ['meetup', 'conf', 'summit'], url = 'localhost:3000',
    softLabel = 'only the page', fullLabel = 'whole page', bottom = 'none'} = props;
  const base = S.base ?? 1;
  const pB = g.p(base);
  const pSoft = g.p(S.soft, 10);
  const pFull = g.p(S.full);
  const pKept = g.p(S.kept ?? S.soft, 22);
  const swapP = Math.max(g.p(S.soft, 26, 14), g.p(S.full, 26, 14));
  const pNo = g.p(S.noPrefetch);
  const pSlow = g.p(S.slow);
  const pagesTxt = swapP > 0.5 ? pages[1] : pages[0];

  // geometry
  const SX = 1220, SY = 40, SW = 460, SH = 300;
  const LY = 440, LW = 236, lx = (i: number) => 30 + i * 256;
  const fullRed = g.span(S.full, S.soft);
  return (
    <DiagramFrame {...props}>
      {/* browser */}
      <Box x={0} y={0} w={820} h={540} p={pB} role="client" color={fullRed > 0 ? mix(C.green, RED, fullRed) : C.green} fillO={0.06} center={false}
        tag={{role: 'client', text: 'browser'}} tagPos="tr">
        <div style={{position: 'absolute', left: 24, top: 20, fontFamily: MONO, fontSize: 32, color: C.dim}}>{url}</div>
      </Box>
      <Box x={30} y={80} w={760} h={84} p={g.p(base, 8)} color={pKept > 0 ? mix(C.text, C.green, pKept) : C.dim} fillO={0.1}
        tag={S.soft || S.kept ? {role: 'preserved', text: 'layout kept', p: pKept} : undefined} center={false}>
        <div style={{position: 'absolute', left: 22, top: 18, fontSize: 34, fontWeight: 650}}>layout · header</div>
      </Box>
      <Box x={30} y={186} w={760} h={220} p={g.p(base, 12)} color={swapP > 0.01 ? mix(C.dim, C.blue, Math.min(1, swapP * 2)) : C.dim} fillO={0.08}>
        <div style={{fontFamily: MONO, fontSize: 38, opacity: Math.abs(swapP - 0.5) * 2, transform: `translateX(${swapP > 0 && swapP < 1 ? (swapP < 0.5 ? -20 : 20) * (1 - Math.abs(swapP - 0.5) * 2) : 0}px)`}}>
          {pagesTxt}
        </div>
        <div style={{fontSize: 32, color: C.dim, marginTop: 8}}>page</div>
      </Box>
      {links.map((l, i) => (
        <Box key={l} x={lx(i)} y={LY} w={LW} h={70} p={g.p(base, 16 + i * 4)} color={i === 2 && pSlow > 0 ? mix(C.text, C.dim, pSlow) : C.text} fillO={0.08}>
          <span style={{fontFamily: MONO, fontSize: 32}}>{l}</span>
        </Box>
      ))}
      {/* server */}
      <Box x={SX} y={SY} w={SW} h={SH} p={pB} role="server" tag={{role: 'server'}} tagPos="tr" center={false}>
        <div style={{position: 'absolute', left: 26, top: 120, fontSize: 34, color: C.text, width: 400}}>renders pages</div>
      </Box>

      {/* full page load */}
      <Arrow x1={SX} y1={220} x2={830} y2={220} p={g.p(S.full, 0, 20)} role="server" width={16} label={fullLabel} />
      {S.full ? <At x={300} y={560} p={g.span(S.full, S.soft, 20)}><RoleTag role="discarded" text="everything replaced" /></At> : null}

      {/* soft navigation: only the page travels */}
      <Arrow x1={SX} y1={300} x2={800} y2={300} p={g.p(S.soft, 0, 20)} role="server" width={5} label={softLabel} labelDy={-50} />

      {/* prefetch arrows */}
      {S.prefetch || S.partial ? links.map((l, i) => {
        const pp = g.p(S.prefetch ?? S.partial, i * 6, 20);
        const stall = i === 1 ? pSlow : 0;
        const notStarted = i === 2 ? pSlow : 0;
        const col = stall > 0 ? mix(C.blue, C.amber, stall) : C.blue;
        const pp2 = pp * (1 - 0.5 * stall) * (1 - notStarted) * (1 - pNo);
        return (
          <React.Fragment key={'pf' + l}>
            <Arrow x1={SX + 160 + i * 70} y1={SY + SH} x2={lx(i) + LW / 2 + 40} y2={LY - 4} p={pp2} color={col} dashed width={4} bend={-30} head={stall < 0.5} />
            {i === 0 && S.prefetch ? <Txt x={SX - 40} y={SY + SH + 70} p={g.span(S.prefetch, S.noPrefetch, 20)} size={32} color={C.blue}>prefetch, before any click</Txt> : null}
          </React.Fragment>
        );
      }) : null}
      {S.slow ? (
        <>
          <At x={lx(1) + 60} y={LY + 90} p={pSlow}><RoleTag role="waiting" text="slow network" /></At>
          <At x={lx(2) + 30} y={LY + 160} p={g.p(S.slow, 10)}><RoleTag role="inactive" text="not started yet" /></At>
        </>
      ) : null}
      {S.noPrefetch ? <At x={30} y={LY + 90} p={pNo}><RoleTag role="inactive" text="no prefetch" /></At> : null}
      {S.partial ? (
        <>
          <At x={SX - 120} y={SY + SH + 120} p={g.p(S.partial, 10)}><RoleTag role="server" text="shell: before the click" /></At>
          <Arrow x1={SX} y1={SY + SH - 40} x2={lx(0) + LW} y2={LY + 20} p={g.p(S.partial, 30, 20)} role="suspense" width={5} bend={40} />
          <At x={SX - 120} y={SY + SH + 190} p={g.p(S.partial, 40)}><RoleTag role="suspense" text="streamed part: after it" /></At>
        </>
      ) : null}

      {/* bottom panel: soft vs full */}
      {bottom === 'compare' && S.compare ? (() => {
        const cols = ['state', 'scroll', 'scripts'];
        const soft = ['kept', 'kept', 'keep running'];
        const full: {role: 'discarded' | 'waiting'; t: string}[] = [{role: 'discarded', t: 'discarded'}, {role: 'discarded', t: 'reset to top'}, {role: 'waiting', t: 'start over'}];
        return (
          <>
            {cols.map((c, i) => <Txt key={c} x={360 + i * 440} y={630} p={g.p(S.compare, i * 4)} size={32} color={C.dim}>{c}</Txt>)}
            <Txt x={0} y={690} p={g.p(S.compare)} size={34}>soft navigation</Txt>
            <Txt x={0} y={780} p={g.p(S.compare, 6)} size={34}>full page load</Txt>
            {cols.map((c, i) => <Mark key={'s' + c} x={360 + i * 440} y={690} p={g.p(S.compare, 30 + i * 6)} text={soft[i]} />)}
            {cols.map((c, i) => <At key={'f' + c} x={360 + i * 440} y={774} p={g.p(S.compare, 12 + i * 6)}><RoleTag role={full[i].role} text={full[i].t} /></At>)}
          </>
        );
      })() : null}

      {/* bottom panel: time axis, fetch moved earlier */}
      {bottom === 'time' && S.time ? (() => {
        const pt = g.p(S.time);
        const AX = 360, AW = 1300, AY = 800, clickX = 1020;
        const moved = g.span(S.moved, S.noPrefetch, 0);
        const bx = 1030 - 520 * moved;
        const wait = pNo;
        return (
          <>
            <Txt x={0} y={AY - 50} p={pt} size={34}>time</Txt>
            <div style={{position: 'absolute', left: AX, top: AY, width: AW * pt, height: 3, background: C.dim}} />
            <div style={{position: 'absolute', left: clickX, top: AY - 150, width: 3, height: 160 * pt, background: C.text}} />
            <Txt x={clickX - 40} y={AY + 14} p={pt} size={32}>click</Txt>
            <Box x={bx} y={AY - 110} w={260} h={70} p={g.p(S.time, 10)} role="server" fillO={0.3}>
              <span style={{fontSize: 32, fontWeight: 650}}>fetch</span>
            </Box>
            {S.moved ? <Txt x={430} y={AY + 14} p={g.span(S.moved, S.noPrefetch, 16)} size={32} color={C.blue}>moved earlier, not removed</Txt> : null}
            {S.noPrefetch ? (
              <Box x={clickX + 280} y={AY - 110} w={320} h={70} p={wait} role="waiting" fillO={0.25}><span style={{fontSize: 32}}>wait</span></Box>
            ) : null}
          </>
        );
      })() : null}
    </DiagramFrame>
  );
};
