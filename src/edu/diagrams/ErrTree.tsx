/**
 * DG8 ERRTREE: error boundaries as nested boxes (fuse-box analogy, V02B).
 * When `throwAt` is reached, the thrower turns red, the nearest boundary above it catches (red fill, fallback),
 * and everything outside that boundary is marked kept (green). A boundary that sits inside the thrower
 * (error.tsx in the same folder as the layout) does not catch: the next one up does.
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {DiagramFrame, FrameProps, Grow, RoleTag, StepProps, mix, useGrow} from './core';
import {RED, Role} from './tokens';

export type ENode = {label: string; file?: string; kind?: 'layout' | 'page' | 'boundary' | 'component'; step?: number; children?: ENode[]; dir?: 'row' | 'col'};
export type ErrTreeProps = StepProps & FrameProps & {
  root: ENode;
  throwAt?: {label: string; step: number; text?: string};
  fork?: {step: number; expected?: string; unexpected?: string};
};

const findPath = (n: ENode, label: string, acc: ENode[] = []): ENode[] | null => {
  const here = [...acc, n];
  if (n.label === label) return here;
  for (const c of n.children ?? []) {
    const r = findPath(c, label, here);
    if (r) return r;
  }
  return null;
};

type Ctx = {g: Grow; thrower?: ENode; catcher?: ENode; outside: Set<ENode>; inside: Set<ENode>; pT: number; tText: string};

const Node: React.FC<{n: ENode; ctx: Ctx; parentStep: number; idx: number; depth: number}> = ({n, ctx, parentStep, idx, depth}) => {
  const {g, pT} = ctx;
  const st = n.step ?? parentStep;
  const p = g.p(st, st === parentStep ? 8 + idx * 8 : idx * 6, 18);
  if (p <= 0.001) return null;
  const isB = n.kind === 'boundary';
  let col = isB ? mix(RED, C.dim, 0.35) : n.kind === 'page' ? C.text : '#C9CFDC';
  let tag: {role: Role; text: string} | null = null;
  if (ctx.thrower === n) { col = mix(col, RED, pT); tag = {role: 'error', text: ctx.tText}; }
  else if (ctx.catcher === n) { col = mix(col, RED, pT); tag = {role: 'error', text: 'catches: shows fallback'}; }
  else if (ctx.outside.has(n)) { col = mix(col, C.green, pT); tag = {role: 'preserved', text: 'kept'}; }
  const caught = ctx.catcher === n ? pT : 0;
  return (
    <div style={{flex: `${p} 1 0`, minWidth: 0, minHeight: 0, opacity: p, display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 18px 18px',
      borderRadius: 20, border: `3px ${isB ? 'dashed' : 'solid'} ${col}`, background: caught > 0 ? `${RED}${Math.round(20 + caught * 30).toString(16)}` : `${col}${depth % 2 ? '12' : '0a'}`,
      boxSizing: 'border-box', position: 'relative', overflow: 'hidden'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', minHeight: 46}}>
        <span style={{fontSize: 34, fontWeight: 750, whiteSpace: 'nowrap'}}>{n.label}</span>
        {n.file ? <span style={{fontFamily: MONO, fontSize: 32, color: C.dim, whiteSpace: 'nowrap'}}>{n.file}</span> : null}
        {tag && pT > 0.01 ? <RoleTag role={tag.role} text={tag.text} o={pT} /> : null}
      </div>
      {n.children?.length ? (
        <div style={{flex: 1, display: 'flex', flexDirection: n.dir === 'row' ? 'row' : 'column', gap: 16, minHeight: 0}}>
          {n.children.map((c, i) => <Node key={c.label + i} n={c} ctx={ctx} parentStep={st} idx={i} depth={depth + 1} />)}
        </div>
      ) : null}
    </div>
  );
};

export const ErrTree: React.FC<ErrTreeProps> = (props) => {
  const g = useGrow(props);
  const {root, throwAt, fork} = props;
  const thrown = throwAt && g.has(throwAt.step);
  const path = thrown ? findPath(root, throwAt!.label) : null;
  let catcher: ENode | undefined;
  const outside = new Set<ENode>(), inside = new Set<ENode>();
  if (path) {
    // nearest boundary that is an ancestor of the thrower and already on screen
    for (let i = path.length - 2; i >= 0; i--) if (path[i].kind === 'boundary' && g.has(path[i].step ?? 1)) { catcher = path[i]; break; }
    const ci = catcher ? path.indexOf(catcher) : -1;
    path.forEach((n, i) => { if (i < ci) outside.add(n); });
    const mark = (n: ENode) => { inside.add(n); (n.children ?? []).forEach(mark); };
    if (catcher) mark(catcher); else mark(root);
    // siblings of the path outside the boundary are kept too
    const addSibs = (n: ENode) => { if (inside.has(n)) return; if (!path.includes(n)) { const all = (x: ENode) => { outside.add(x); (x.children ?? []).forEach(all); }; all(n); return; } (n.children ?? []).forEach(addSibs); };
    if (ci > 0) addSibs(root);
  }
  const ctx: Ctx = {g, thrower: path ? path[path.length - 1] : undefined, catcher, outside, inside, pT: thrown ? g.p(throwAt!.step, 0, 20) : 0, tText: throwAt?.text ?? 'throws'};
  const top = fork ? 170 : 0;
  return (
    <DiagramFrame {...props}>
      {fork ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: 1680, height: 140, display: 'flex', alignItems: 'center', gap: 30, opacity: g.p(fork.step)}}>
          <span style={{fontSize: 36, fontWeight: 750}}>a problem:</span>
          <RoleTag role="waiting" text={fork.expected ?? 'expected → handle it in the page'} o={g.p(fork.step, 8)} />
          <RoleTag role="error" text={fork.unexpected ?? 'unexpected → error.tsx'} o={g.p(fork.step, 16)} />
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, top, width: 1680, height: 860 - top, display: 'flex'}}>
        <Node n={root} ctx={ctx} parentStep={root.step ?? 1} idx={0} depth={0} />
      </div>
    </DiagramFrame>
  );
};
