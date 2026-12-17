/**
 * DG7 KEEP: what survives a navigation. Top: the page you left is kept hidden (Activity, cacheComponents on)
 * or removed (off). Bottom: rows layout / template / Activity across two pages. Refresh: server parts redrawn,
 * client state kept.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {At, Box, DiagramFrame, FrameProps, RoleTag, StepProps, Txt, mix, useGrow} from './core';
import {RED} from './tokens';

export type KeepProps = StepProps & FrameProps & {
  steps: Partial<Record<'cards' | 'hidden' | 'removed' | 'layoutRow' | 'templateRow' | 'activityRow' | 'refresh', number>>;
  /** [page you left, page in front] */
  pages?: [string, string];
  /** pages for the rows, left → right */
  rowPages?: [string, string];
  chips?: {text: string; step: number}[];
};

export const Keep: React.FC<KeepProps> = (props) => {
  const g = useGrow(props);
  const {steps: S, pages = ['/events', '/events/react-meetup'], rowPages = ['overview', 'schedule'], chips = []} = props;
  const pc = g.p(S.cards ?? S.hidden ?? S.removed);
  const behind = Math.max(g.p(S.hidden, 0, 22), g.p(S.removed, 0, 22));
  const pHid = g.p(S.hidden, 18);
  const pRem = g.p(S.removed, 18);
  const pRef = g.p(S.refresh);
  const backCol = pRem > 0 ? mix(C.dim, RED, pRem) : pHid > 0 ? mix(C.dim, C.green, pHid) : C.text;
  const hasRows = S.layoutRow || S.templateRow || S.activityRow;
  const R0 = 470;
  const CH = hasRows ? 250 : 340;
  const cols = [380, 1050], colW = 600;
  const rowY = (i: number) => R0 + i * 130;
  return (
    <DiagramFrame {...props}>
      {/* cards (centred and enlarged when there are no rows, so the lower third is used) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1680, height: 860, transform: hasRows ? undefined : 'translateY(170px) scale(1.15)', transformOrigin: '0 0'}}>
      <Box x={0} y={40 + (1 - behind) * 60} w={640} h={CH} p={pc * (1 - 0.45 * behind)} color={backCol} fillO={0.08} center={false}
        style={{transform: `scale(${1 - 0.06 * behind})`}}>
        <div style={{position: 'absolute', left: 24, top: 18, fontFamily: MONO, fontSize: 36, textDecoration: pRem > 0.5 ? 'line-through' : undefined}}>{pages[0]}</div>
      </Box>
      <Box x={260} y={110} w={720} h={CH} p={g.p(S.hidden ?? S.removed ?? S.cards, 12)} color={C.text} fillO={0.12} center={false}>
        <div style={{position: 'absolute', left: 24, top: 18, fontFamily: MONO, fontSize: 36}}>{pages[1]}</div>
        {S.refresh ? (
          <>
            <Box x={24} y={84} w={330} h={CH - 104} p={pRef} role="server" fillO={0.18}><span style={{fontSize: 32}}>event details</span><span style={{fontSize: 32, color: C.dim}}>redrawn</span></Box>
            <Box x={370} y={84} w={320} h={CH - 104} p={g.p(S.refresh, 10)} role="preserved" fillO={0.18}><span style={{fontSize: 32}}>your note</span><span style={{fontSize: 32, color: C.dim}}>kept</span></Box>
          </>
        ) : null}
      </Box>
      {S.hidden ? <At x={1020} y={60} p={g.span(S.hidden, S.removed, 18)}><RoleTag role="preserved" text={`${pages[0]} hidden, kept`} /></At> : null}
      {S.removed ? <At x={1020} y={60} p={pRem}><RoleTag role="discarded" text={`${pages[0]} removed`} /></At> : null}
      {S.refresh ? <Txt x={1020} y={150} p={g.p(S.refresh, 20)} size={34}>router.refresh() keeps state</Txt> : null}
      {chips.map((c, i) => (
        <At key={c.text} x={1020 + 0} y={250 + i * 64} p={g.p(c.step, 10 + i * 4)}>
          <span style={{fontFamily: MONO, fontSize: 32, padding: '4px 16px', borderRadius: 10, border: `2px solid ${C.dim}`}}>{c.text}</span>
        </At>
      ))}
      </div>

      {/* rows */}
      {hasRows ? rowPages.map((rp, j) => <Txt key={rp} x={cols[j]} y={R0 - 60} p={g.p(S.layoutRow ?? S.templateRow ?? S.activityRow)} size={32} color={C.dim}>{j === 0 ? rp : `→ ${rp}`}</Txt>) : null}
      {S.layoutRow ? (
        <>
          <Txt x={0} y={rowY(0) + 20} p={g.p(S.layoutRow)} size={36} weight={750}>layout</Txt>
          <Box x={cols[0]} y={rowY(0)} w={cols[1] + colW - cols[0]} h={96} p={g.p(S.layoutRow, 8)} role="preserved" fillO={0.16} tag={{role: 'preserved', text: 'one copy, kept'}} center={false} />
        </>
      ) : null}
      {S.templateRow ? (
        <>
          <Txt x={0} y={rowY(1) + 20} p={g.p(S.templateRow)} size={36} weight={750}>template</Txt>
          <Box x={cols[0]} y={rowY(1)} w={colW} h={96} p={g.p(S.templateRow, 8)} color={mix(C.text, RED, g.p(S.templateRow, 24))} fillO={0.08} tag={{role: 'discarded', text: 'thrown away', p: g.p(S.templateRow, 24)}} center={false} />
          <Box x={cols[1]} y={rowY(1)} w={colW} h={96} p={g.p(S.templateRow, 30)} color={C.text} fillO={0.12} center={false}>
            <div style={{position: 'absolute', left: 22, top: 26, fontSize: 34}}>new copy, fresh state</div>
          </Box>
        </>
      ) : null}
      {S.activityRow ? (
        <>
          <Txt x={0} y={rowY(2) + 20} p={g.p(S.activityRow)} size={36} weight={750}>Activity</Txt>
          <Box x={cols[0]} y={rowY(2)} w={colW} h={96} p={g.p(S.activityRow, 8)} role="preserved" fillO={0.08} dashed tag={{role: 'preserved', text: 'hidden, kept'}} center={false} />
          <Box x={cols[1]} y={rowY(2)} w={colW} h={96} p={g.p(S.activityRow, 20)} color={C.text} fillO={0.12} center={false}>
            <div style={{position: 'absolute', left: 22, top: 26, fontSize: 34}}>visible</div>
          </Box>
        </>
      ) : null}
    </DiagramFrame>
  );
};
