/**
 * DG11 TREE: component tree with the server/client boundary. Server components blue, a "use client" leaf green,
 * HTML-only arrow to the browser, a hydration timeline under the leaf (HTML → download → hydrated), the leaf's
 * first HTML made on the server, and the "whole page is a client file" state. Default steps follow V01
 * (5a–5d = 5.1–5.4, 6b = 6.5).
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, Mark, RoleIcon, RoleTag, StepProps, Txt, mix, useGrow} from './core';
import {ICON} from './tokens';

type K = 'root' | 'cards' | 'html' | 'leaves' | 'timeline' | 'tlHtml' | 'tlDownload' | 'tlHydrate' | 'tlPhone' | 'serverOutline' | 'runMarks' | 'allClient' | 'back';
export type TreeProps = StepProps & FrameProps & {
  steps?: Partial<Record<K, number>>;
  root?: string; card?: string; leaf?: string; cards?: number;
  download?: string[];
  showBrowser?: boolean;
};

export const Tree: React.FC<TreeProps> = (props) => {
  const g = useGrow(props);
  const S: Record<K, number | undefined> = {root: 1, cards: 2, html: 3, leaves: 4, timeline: 5, tlHtml: 5.1, tlDownload: 5.2, tlHydrate: 5.3, tlPhone: 5.4,
    serverOutline: 6, runMarks: 6.5, allClient: 8, back: 9, ...props.steps};
  const {root = 'EventsPage', card = 'EventCard', leaf = 'SaveButton', cards = 4, download = ['React', 'Next.js', 'SaveButton']} = props;
  const allC = g.span(S.allClient, S.back);
  const srvCol = mix(C.blue, C.green, allC);
  const TW = 1100, CW = 245, cx = (i: number) => i * ((TW - CW) / Math.max(1, cards - 1));
  const RX = (TW - 400) / 2;
  const pOutline = g.p(S.serverOutline);
  const hasTl = g.has(S.timeline);
  // timeline geometry
  const TY = 600, T0 = 330;
  const stretch = g.p(S.tlPhone, 0, 26) * 300;
  const segs = [
    {k: S.tlHtml, x: T0, w: 300, role: 'server' as const, text: 'HTML', sub: 'visible, not working'},
    {k: S.tlDownload, x: T0 + 300, w: 420 + stretch, role: 'waiting' as const, text: 'downloading', sub: ''},
    {k: S.tlHydrate, x: T0 + 720 + stretch, w: 300, role: 'client' as const, text: 'hydrated', sub: 'click works'},
  ];
  return (
    <DiagramFrame {...props}>
      {/* root and cards (server by default) */}
      <Box x={RX - 120} y={0} w={640} h={96} p={g.p(S.root)} color={srvCol} fillO={0.18} center={false}
        tag={{role: allC > 0.5 ? 'client' : 'server', text: allC > 0.5 ? 'client' : 'server (default)', p: 1}} tagPos="tr">
        <div style={{position: 'absolute', left: 24, top: 24, fontSize: 36, fontWeight: 700}}>{root}</div>
      </Box>
      {Array.from({length: cards}, (_, i) => (
        <React.Fragment key={i}>
          <Arrow x1={RX + 200} y1={98} x2={cx(i) + CW / 2} y2={176} p={g.p(S.cards, i * 6, 12)} color={C.dim} width={3} head={false} />
          <Box x={cx(i)} y={180} w={CW} h={86} p={g.p(S.cards, 6 + i * 6)} color={srvCol} fillO={0.18}>
            <span style={{fontSize: 34, fontWeight: 650}}>{card}</span>
          </Box>
        </React.Fragment>
      ))}

      {/* use client boundary + leaves */}
      <div style={{position: 'absolute', left: 0, top: 352, width: TW * g.p(S.leaves), borderTop: `3px dashed ${C.green}`, opacity: 0.9 * (1 - allC)}} />
      <Txt x={TW + 20} y={330} p={g.p(S.leaves, 10) * (1 - allC)} size={32} mono color={C.green}>"use client"</Txt>
      {Array.from({length: cards}, (_, i) => {
        const pl = g.p(S.leaves, 12 + i * 6);
        return (
          <React.Fragment key={'l' + i}>
            <Arrow x1={cx(i) + CW / 2} y1={268} x2={cx(i) + CW / 2} y2={378} p={pl} color={C.dim} width={3} head={false} />
            <Box x={cx(i)} y={380} w={CW} h={80} p={pl} role="client" fillO={0.2}
              style={{outline: pOutline > 0.01 ? `5px solid ${C.blue}` : undefined, outlineOffset: 6}}>
              <span style={{fontSize: 34, fontWeight: 650}}>{leaf}</span>
            </Box>
          </React.Fragment>
        );
      })}
      <At x={0} y={480} p={g.p(S.leaves, 36) * (1 - allC) * (hasTl ? 0 : 1)}><RoleTag role="client" text="client: runs in the browser too" /></At>
      {S.serverOutline ? <At x={0} y={480} p={g.span(S.serverOutline, S.allClient, 10)}><RoleTag role="server" text="its first HTML is made on the server" /></At> : null}
      {S.runMarks ? (
        <At x={680} y={480} p={g.span(S.runMarks, S.allClient, 10)} style={{display: 'flex', gap: 16}}>
          <RoleTag role="server" text="1 server: HTML" /><RoleTag role="client" text="2 browser: hydrate" />
        </At>
      ) : null}
      {S.allClient ? <At x={TW - 620} y={480} p={allC}><RoleTag role="client" text="everything sent to the browser" /></At> : null}
      {S.back ? <Mark x={TW + 20} y={400} p={g.p(S.back, 12)} text="leaves only" /> : null}

      {/* browser receiving HTML only */}
      {props.showBrowser !== false && S.html ? (
        <>
          <Box x={1300} y={0} w={380} h={300} p={g.p(S.html, 12)} color={C.dim} fillO={0.06} center>
            <RoleIcon d={ICON.browser} size={64} color={C.dim} />
            <span style={{fontSize: 34, marginTop: 10}}>browser</span>
          </Box>
          <Arrow x1={RX + 530} y1={48} x2={1290} y2={120} p={g.p(S.html, 0, 20)} role="server" width={5} label="HTML only" labelDy={-56} />
        </>
      ) : null}

      {/* hydration timeline under the leaf */}
      {hasTl ? (
        <>
          <Txt x={0} y={TY + 4} p={g.p(S.timeline)} size={34} weight={700}>{leaf}</Txt>
          <div style={{position: 'absolute', left: T0, top: TY + 118, width: 1320 * g.p(S.timeline), height: 3, background: C.dim}} />
          <Txt x={T0 + 1330} y={TY + 96} p={g.p(S.timeline)} size={32} color={C.dim}>time</Txt>
          {segs.map((s) => {
            const p = g.p(s.k, 0, 18);
            return p <= 0.001 ? null : (
              <React.Fragment key={s.text}>
                <Box x={s.x} y={TY} w={s.w * p} h={84} p={Math.min(1, p * 2)} role={s.role} fillO={0.3} radius={10} center={false}>
                  <div style={{position: 'absolute', left: 14, top: 18, fontSize: 34, fontWeight: 650, whiteSpace: 'nowrap', opacity: p}}>{s.text}</div>
                </Box>
                {s.sub ? <Txt x={s.x} y={TY + 132} p={g.p(s.k, 10)} size={32} color={C.dim}>{s.sub}</Txt> : null}
              </React.Fragment>
            );
          })}
          {g.has(S.tlDownload) ? (
            <At x={T0 + 300} y={TY + 186} p={g.p(S.tlDownload, 14)} style={{display: 'flex', gap: 10}}>
              {download.map((d) => <span key={d} style={{fontFamily: MONO, fontSize: 32, padding: '2px 12px', border: `2px solid ${C.amber}`, borderRadius: 8}}>{d}</span>)}
            </At>
          ) : null}
          {S.tlPhone ? (
            <At x={T0} y={TY - 70} p={g.p(S.tlPhone, 10)} style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <RoleIcon d={ICON.phone} size={40} color={C.amber} />
              <span style={{fontSize: 32, color: C.amber}}>slow phone: visible but not ready yet</span>
              <span style={{fontFamily: MONO, fontSize: 32, color: C.dim, border: `2px dashed ${C.dim}`, borderRadius: 8, padding: '0 10px'}}>illustration</span>
            </At>
          ) : null}
        </>
      ) : null}
    </DiagramFrame>
  );
};
