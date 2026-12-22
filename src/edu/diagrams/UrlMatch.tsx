/**
 * DG1 URL-MATCH: an address split into parts and segments, each segment matched to a folder.
 * Default step numbers follow V02 (bar 1, parts 2, segments 3, query 4, hash 5, queryDim 6, folders 7);
 * override any of them through `steps` (V01 uses bar 1, folders 2...).
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, Mark, RoleTag, StepProps, Txt, cw, mix, useGrow} from './core';
import {RED} from './tokens';

export type UrlFolder = {
  name: string; depth?: number; step?: number;
  /** index of the path segment this row matches (draws a joining line) */
  seg?: number;
  state?: 'match' | 'unused' | 'missing' | 'private'; stateStep?: number; note?: string;
};
export type UrlMatchProps = StepProps & FrameProps & {
  url: string;
  /** Addresses typed one after another during the bar step (V02 step 1). */
  typing?: string[];
  steps?: Partial<Record<'bar' | 'parts' | 'segments' | 'query' | 'hash' | 'queryDim' | 'queryGlow' | 'folders', number>>;
  /** Part label under the bar, e.g. 'routing = address → page'. */
  caption?: string;
  /** Dashed empty slot in the folder area until the first folder appears (V01 step 1). */
  placeholder?: string;
  queryNote?: string;
  hashTarget?: string;
  folders?: UrlFolder[];
  dropSeg?: {index: number; step: number; label?: string};
  ladder?: {rungs: string[]; step: number; winner?: number; note?: string};
  /** part boxes sit on character-cell edges instead of 8 px over the neighbour (no border through a glyph; V02) */
  tight?: boolean;
};

const parse = (url: string) => {
  const m = url.match(/^((?:[a-z]+:\/\/)?[^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i) ?? [url, '', url, '', ''];
  return {origin: m[1] ?? '', path: m[2] ?? '', query: m[3] ?? '', hash: m[4] ?? ''};
};

export const UrlMatch: React.FC<UrlMatchProps> = (props) => {
  const g = useGrow(props);
  const {url, typing, caption, placeholder, queryNote, hashTarget = 'Schedule', folders = [], dropSeg, ladder} = props;
  const S = {bar: 1, parts: 2, segments: 3, query: 4, hash: 5, queryDim: 6, queryGlow: undefined as number | undefined, folders: 7, ...props.steps};
  const u = parse(url);
  const segs = u.path.split('/').filter(Boolean);

  // ---- bar geometry
  const BAR_H = 120, PAD = 40;
  const size = Math.max(34, Math.min(56, (1680 - PAD * 2) / Math.max(1, url.length * 0.6)));
  const cwb = cw(size);
  const offOrigin = 0, offPath = u.origin.length, offQuery = offPath + u.path.length, offHash = offQuery + u.query.length;
  const xOf = (i: number) => PAD + i * cwb;
  const segOff: number[] = [];
  {
    let i = offPath;
    for (const s of segs) { i = u.path.indexOf(s, i - offPath) + offPath; segOff.push(i); i += s.length; }
  }
  // typed text during the bar step
  const since = g.since(S.bar);
  const typed = typing && typing.length && since >= 0 && !g.has(S.parts)
    ? typing[Math.min(typing.length - 1, Math.floor(since / 36))] : url;

  // ---- segment row geometry
  const SROW = 300, SSZ = 40, scw = cw(SSZ);
  const segW = segs.map((s) => s.length * scw + 48);
  const segX: number[] = [];
  segW.reduce((x, w) => { segX.push(x); return x + w + 30; }, 0);
  const qX = 880, hX = 1290;

  const pParts = g.p(S.parts);
  const pDim = g.span(S.queryDim, S.queryGlow);
  const partBlocks = [
    {k: 'origin', off: offOrigin, len: u.origin.length, grey: true},
    {k: 'path', off: offPath, len: u.path.length},
    {k: 'query', off: offQuery, len: u.query.length},
    {k: 'hash', off: offHash, len: u.hash.length},
  ].filter((b) => b.len > 0);

  // ---- folders
  const F_Y = 520, ROW = 64;
  const firstFolderStep = Math.min(...folders.map((f) => f.step ?? S.folders), 99);

  return (
    <DiagramFrame {...props}>
      {/* address bar */}
      <Box x={0} y={0} w={1680} h={BAR_H} p={g.p(S.bar)} color={C.faint} fillO={0.25} center={false} radius={60}>
        <div style={{position: 'absolute', left: PAD, top: (BAR_H - size * 1.3) / 2 - 3, fontFamily: MONO, fontSize: size, lineHeight: 1.3, whiteSpace: 'pre'}}>
          {typed === url
            ? partBlocks.map((b) => (
              <span key={b.k} style={{color: b.k === 'origin' ? mix(C.text, C.dim, pParts) : b.k === 'query' && pDim > 0 ? mix(C.text, C.dim, pDim) : C.text}}>
                {url.slice(b.off, b.off + b.len)}
              </span>
            ))
            : typed}
        </div>
      </Box>
      {caption ? <Txt x={0} y={BAR_H + 20} p={g.span(S.bar, S.parts, 10)} size={34} color={C.dim}>{caption}</Txt> : null}

      {/* part blocks under the bar */}
      {partBlocks.map((b, i) => {
        const p = g.p(S.parts, i * 6);
        const x = props.tight ? xOf(b.off) + 2 : xOf(b.off) - 8, w = props.tight ? b.len * cwb - 4 : b.len * cwb + 16;
        return (
          <React.Fragment key={b.k}>
            <Box x={x} y={14} w={w} h={BAR_H - 28} p={p} color={b.grey ? C.dim : C.text} fillO={0} radius={12} />
            <Txt x={x} y={BAR_H + 14} w={Math.max(w, 150)} p={p} size={32} color={b.grey ? C.dim : C.text} align="left">{b.k}</Txt>
          </React.Fragment>
        );
      })}

      {/* segments lift out of the path */}
      {segs.map((s, i) => {
        const p = g.p(S.segments, i * 8, 22);
        const tx = xOf(segOff[i]) - 24, ty = 14;
        const x = tx + (segX[i] - tx) * p, y = ty + (SROW - ty) * p;
        const drop = dropSeg && dropSeg.index === i ? g.p(dropSeg.step) : 0;
        const col = drop > 0 ? mix(C.text, RED, drop) : C.text;
        return p <= 0.001 ? null : (
          <React.Fragment key={s + i}>
            <Box x={x} y={y + drop * 90} w={segW[i]} h={76} color={col} fillO={0.1} radius={14} style={{transform: `rotate(${drop * 8}deg)`}}>
              <span style={{fontFamily: MONO, fontSize: SSZ}}>{s}</span>
            </Box>
            <Txt x={x} y={y + 90 + drop * 90} w={segW[i]} align="center" p={p * (1 - drop)} size={32} color={C.dim}>segment</Txt>
            {drop > 0 ? <At x={x} y={y + 196} p={drop}><RoleTag role="error" text={dropSeg?.label ?? 'no folder'} /></At> : null}
          </React.Fragment>
        );
      })}

      {/* query: key and value */}
      {u.query ? (() => {
        const p = g.p(S.query, 0, 22);
        const [k, v] = u.query.slice(1).split('=');
        const w = u.query.length * scw + 48;
        const o = 1 - 0.6 * pDim;
        return p <= 0.001 ? null : (
          <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
            <Box x={qX} y={SROW + (1 - p) * -200} w={w} h={76} color={pDim > 0.5 ? C.dim : C.text} fillO={0.1} radius={14} p={p}>
              <span style={{fontFamily: MONO, fontSize: SSZ}}>{u.query}</span>
            </Box>
            <Txt x={qX + 24 + scw} y={SROW + 90} p={g.p(S.query, 12)} size={32} color={C.dim}>key</Txt>
            <Txt x={qX + 24 + scw * (2 + (k?.length ?? 0))} y={SROW + 90} p={g.p(S.query, 18)} size={32} color={C.dim}>{v !== undefined ? 'value' : ''}</Txt>
          </div>
        );
      })() : null}
      {queryNote ? <At x={qX} y={SROW + 150} p={g.p(S.queryDim, 10)}><RoleTag role="waiting" text={queryNote} /></At> : null}
      {S.queryGlow ? <At x={qX} y={SROW + 150} p={g.p(S.queryGlow, 6)}><Mark ok x={0} y={0} text="answered" /></At> : null}

      {/* hash: jumps down the page */}
      {u.hash ? (() => {
        const p = g.p(S.hash, 0, 22);
        const w = u.hash.length * scw + 48;
        const pm = g.p(S.hash, 14);
        return (
          <>
            <Box x={hX} y={SROW + (1 - p) * -200} w={w} h={76} p={p} color={C.text} fillO={0.1} radius={14}>
              <span style={{fontFamily: MONO, fontSize: SSZ}}>{u.hash}</span>
            </Box>
            <Box x={hX} y={SROW + 130} w={390} h={290} p={pm} color={C.faint} fillO={0.2} center={false}>
              {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 24, top: 26 + i * 30, width: 300 - i * 60, height: 14, borderRadius: 7, background: C.faint}} />)}
              <div style={{position: 'absolute', left: 24, top: 150, fontSize: 36, fontWeight: 750}}>{hashTarget}</div>
              <div style={{position: 'absolute', left: 24, top: 210, width: 280, height: 14, borderRadius: 7, background: C.faint}} />
            </Box>
            <Arrow x1={hX + w / 2} y1={SROW + 80} x2={hX + 10} y2={SROW + 300} p={g.p(S.hash, 22)} color={C.text} bend={-40} />
          </>
        );
      })() : null}

      {/* folder rows joined to segments */}
      {placeholder ? (
        <Box x={0} y={F_Y} w={520} h={110} p={g.span(S.bar, firstFolderStep)} color={C.dim} dashed fillO={0.05}>
          <span style={{fontSize: 36, color: C.dim}}>{placeholder}</span>
        </Box>
      ) : null}
      {folders.map((fo, i) => {
        const st = fo.step ?? S.folders;
        const p = g.p(st, i * 5);
        const ps = g.p(fo.stateStep ?? st, 8);
        const y = F_Y + i * ROW, x = (fo.depth ?? 0) * 44;
        const stCol = fo.state === 'match' ? C.text : fo.state === 'missing' ? RED : fo.state ? C.dim : C.text;
        const col = mix(C.text, stCol, ps);
        const segReached = g.has(S.segments);
        const sx = fo.seg !== undefined ? (segReached ? segX[fo.seg] + segW[fo.seg] / 2 : xOf(segOff[fo.seg] ?? 0) + 40) : 0;
        const sy = segReached ? SROW + 132 : BAR_H + 4;
        const nameW = fo.name.length * cw(36) + 12;
        const ry = y + 24;
        const noteX = fo.seg !== undefined ? Math.max(x + nameW + 10, sx + 22) : x + nameW + 10;
        const pl = g.p(st, 10 + i * 5, 20);
        const solid = fo.state === 'match' && ps > 0.5;
        // land on the name's top if the segment is above it, else run across to the nearer end of the name
        const over = sx >= x && sx <= x + nameW;
        const ex = over ? sx : sx > x + nameW ? x + nameW : x - 10, ey = over ? y - 4 : ry;
        const d = over ? `M${sx} ${sy} L${sx} ${ey}` : `M${sx} ${sy} L${sx} ${ry} L${ex} ${ry}`;
        return (
          <React.Fragment key={fo.name + i}>
            <Txt x={x} y={y} p={p} size={36} mono color={col} weight={fo.state === 'match' ? 700 : 500}>{fo.name}</Txt>
            {fo.seg !== undefined && pl > 0.001 ? (
              <svg width={1680} height={860} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                {/* elbow: down from the segment, then across to the folder name, so it never crosses other rows' text */}
                <path d={d} fill="none" stroke={solid ? C.text : C.dim} strokeWidth={3} pathLength={1}
                  strokeDasharray={solid ? `${pl} 1` : '0.012 0.012'} opacity={solid ? 1 : pl} />
                <circle cx={ex} cy={ey} r={6} fill={solid ? C.text : C.dim} opacity={pl} />
              </svg>
            ) : null}
            {fo.state === 'match' ? <Mark x={noteX} y={y + 2} p={ps} text={fo.note ?? 'match'} size={32} /> : null}
            {fo.state === 'unused' ? <Txt x={noteX} y={y + 2} p={ps} size={32} color={C.dim}>{fo.note ?? 'not used'}</Txt> : null}
            {fo.state === 'private' ? <Txt x={noteX} y={y + 2} p={ps} size={32} color={C.dim}>{fo.note ?? 'not an address'}</Txt> : null}
            {fo.state === 'missing' ? <At x={noteX} y={y - 4} p={ps}><RoleTag role="error" text={fo.note ?? 'no page.tsx → 404'} /></At> : null}
          </React.Fragment>
        );
      })}

      {/* precedence ladder */}
      {ladder ? (
        <>
          <Txt x={880} y={F_Y - 50} p={g.p(ladder.step)} size={32} color={C.dim}>{ladder.note ?? 'tried top-down'}</Txt>
          {ladder.rungs.map((r, i) => {
            const p = g.p(ladder.step, 8 + i * 10);
            const win = ladder.winner === i;
            return (
              <React.Fragment key={r}>
                <Box x={880 + i * 30} y={F_Y + 10 + i * 100} w={560} h={80} p={p} color={win ? C.text : C.dim} fillO={win ? 0.14 : 0.06} radius={14}>
                  <span style={{fontFamily: MONO, fontSize: 36}}>{r}</span>
                </Box>
                <Txt x={836 + i * 30} y={F_Y + 28 + i * 100} p={p} size={32} color={C.dim}>{`${i + 1}`}</Txt>
                {win ? <Mark x={1460 + i * 30} y={F_Y + 28 + i * 100} p={g.p(ladder.step, 20 + ladder.rungs.length * 10)} /> : null}
              </React.Fragment>
            );
          })}
        </>
      ) : null}
    </DiagramFrame>
  );
};
