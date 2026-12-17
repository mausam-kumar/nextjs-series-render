/**
 * DG10 FLOW: request flow (stages joined by arrows, left → right) and, optionally, click → visible lanes on a
 * time axis below. Stages appear in order (cause → effect); a container groups stages (e.g. "server");
 * a split fans a request to several floors (each with its own lock); a loop is drawn in red.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, RoleIcon, RoleTag, StepProps, Txt, useGrow} from './core';
import {ICON, RED, Role, roleColor} from './tokens';
import {Timeline, TimelineData} from './Timeline';

export type FlowStage = {
  text: string; role?: Role; step?: number; mono?: boolean; sub?: string; w?: number; dashed?: boolean;
  marker?: {text: string; role?: Role; step?: number};
  split?: {step?: number; floors: {label: string; lock?: boolean}[]};
};
export type FlowRow = {
  label?: string; step?: number; stages: FlowStage[];
  container?: {label: string; role: Role; from: number; to: number; step?: number};
  loop?: {from: number; to: number; text: string; step: number};
};
export type FlowProps = StepProps & FrameProps & {
  rows: FlowRow[];
  rowH?: number;
  lanes?: TimelineData & {y?: number; h?: number};
};

export const Flow: React.FC<FlowProps> = (props) => {
  const g = useGrow(props);
  const {rows, rowH = 250, lanes} = props;
  const SH = 100, GAP = 100;
  return (
    <DiagramFrame {...props}>
      {rows.map((r, ri) => {
        const rs = r.step ?? 1;
        const nFloors = Math.max(0, ...r.stages.map((s) => s.split?.floors.length ?? 0));
        const y = ri * rowH + (r.label ? 56 : 0) + (r.container ? 30 : 0) + Math.max(0, (nFloors - 1) * 65 - (r.label ? 56 : 0));
        const reserve = nFloors ? 460 : 0;
        const widths = r.stages.map((s) => s.w ?? Math.max(220, s.text.length * (s.mono ? 21 : 20) + 70));
        const xs: number[] = [];
        let gap = GAP;
        const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1) + (r.container ? 60 : 0) + reserve;
        if (total > 1680) gap = Math.max(50, (1680 - reserve - widths.reduce((a, b) => a + b, 0) - (r.container ? 60 : 0)) / Math.max(1, widths.length - 1));
        widths.reduce((x, w) => { xs.push(x); return x + w + gap; }, r.container && r.container.from === 0 ? 30 : 0);
        return (
          <React.Fragment key={ri}>
            {r.label ? <Txt x={0} y={ri * rowH} p={g.p(rs)} size={34} weight={750}>{r.label}</Txt> : null}
            {r.container ? (() => {
              const c = r.container;
              const cx = xs[c.from] - 30, cw = xs[c.to] + widths[c.to] + 30 - cx;
              return (
                <Box x={cx} y={y - 30} w={cw} h={SH + 60} p={g.p(c.step ?? rs)} role={c.role} fillO={0.06} dashed
                  tag={{role: c.role, text: c.label}} tagPos="tl-out" center={false} />
              );
            })() : null}
            {r.stages.map((s, si) => {
              const st = s.step ?? rs;
              const d = st === rs ? si * 12 : 0;
              const p = g.p(st, d);
              const col = roleColor(s.role ?? 'neutral');
              return (
                <React.Fragment key={si}>
                  {si > 0 ? (
                    <Arrow x1={xs[si - 1] + widths[si - 1] + 8} y1={y + SH / 2} x2={xs[si] - 8} y2={y + SH / 2} p={g.p(st, Math.max(0, d - 8), 12)} color={C.dim} width={4} />
                  ) : null}
                  <Box x={xs[si]} y={y} w={widths[si]} h={SH} p={p} color={col} fillO={s.role && s.role !== 'neutral' ? 0.2 : 0.08} dashed={s.dashed}>
                    <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: s.mono ? MONO : undefined, fontSize: 34, fontWeight: 650}}>{s.text}</span>
                    {s.sub ? <span style={{fontSize: 32, color: C.dim}}>{s.sub}</span> : null}
                  </Box>
                  {s.marker ? <At x={xs[si] + 10} y={y + SH + 14} p={g.p(s.marker.step ?? st, d + 10)}><RoleTag role={s.marker.role ?? 'neutral'} text={s.marker.text} /></At> : null}
                  {s.split ? s.split.floors.map((fl, fi) => {
                    const ps = g.p(s.split?.step ?? st, 14 + fi * 10);
                    const nf = s.split?.floors.length ?? 1;
                    const fx = xs[si] + widths[si] + 100, fy = y + SH / 2 - (nf * 130 - 40) / 2 + fi * 130;
                    return (
                      <React.Fragment key={fl.label}>
                        <Arrow x1={xs[si] + widths[si] + 8} y1={y + SH / 2} x2={fx - 8} y2={fy + 45} p={ps} color={C.dim} width={4} />
                        <Box x={fx} y={fy} w={360} h={90} p={ps} role="server" fillO={0.12}>
                          <span style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 34}}>
                            {fl.lock ? <RoleIcon d={ICON.lock} size={34} color={C.text} /> : null}{fl.label}
                          </span>
                        </Box>
                      </React.Fragment>
                    );
                  }) : null}
                </React.Fragment>
              );
            })}
            {r.loop ? (
              <>
                <Arrow x1={xs[r.loop.to] + widths[r.loop.to] / 2} y1={y + SH + 6} x2={xs[r.loop.from] + widths[r.loop.from] / 2} y2={y + SH + 6} p={g.p(r.loop.step, 0, 24)}
                  color={RED} width={4} bend={-90} />
                <At x={xs[r.loop.from]} y={y + SH + 80} p={g.p(r.loop.step, 20)}><RoleTag role="error" text={r.loop.text} /></At>
              </>
            ) : null}
          </React.Fragment>
        );
      })}
      {lanes ? <Timeline g={g} axis={lanes.axis} rows={lanes.rows} markers={lanes.markers} brackets={lanes.brackets} y={lanes.y ?? rows.length * rowH} h={lanes.h ?? 860 - rows.length * rowH} labelW={360} padTop={60} /> : null}
    </DiagramFrame>
  );
};
