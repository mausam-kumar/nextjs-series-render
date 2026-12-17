/**
 * DG2 NEST: layouts as nested boxes (root layout > ... > page), boundaries, kept vs fetched.
 * Data is a tree; each box appears at its `step` (children after their parent, cause → effect).
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {DiagramFrame, FrameProps, Grow, RoleIcon, RoleTag, StepProps, mix, useGrow} from './core';
import {ICON, RED, Role, roleColor} from './tokens';

export type NestBox = {
  label: string;
  /** file path shown in mono, e.g. app/layout.tsx */
  file?: string;
  kind?: 'layout' | 'page' | 'loading' | 'error' | 'template' | 'group' | 'slot';
  step?: number;
  children?: NestBox[];
  dir?: 'row' | 'col';
  header?: {text: string; step?: number};
  tags?: {text: string; step?: number}[];
  /** page contents that replace each other (V01 step 2: pages slide into the children slot) */
  swap?: {text: string; step: number}[];
  /** role states over time: e.g. {step: 5, role: 'preserved', text: 'kept'} */
  states?: {step: number; role: Role; text?: string}[];
  lock?: {step: number; text: string};
};
export type NestProps = StepProps & FrameProps & {root: NestBox};

const KIND_COL: Record<string, string> = {layout: '#C9CFDC', page: C.text, loading: C.violet, error: RED, template: C.cyan, group: C.dim, slot: C.dim};
const KIND_TAG: Partial<Record<string, Role>> = {loading: 'suspense', error: 'error'};

const NestNode: React.FC<{b: NestBox; g: Grow; depth: number; parentStep: number; idx: number}> = ({b, g, depth, parentStep, idx}) => {
  const st = b.step ?? parentStep;
  const p = g.p(st, st === parentStep ? 8 + idx * 8 : idx * 6, 18);
  if (p <= 0.001) return null;
  // latest reached state
  const state = (b.states ?? []).filter((s) => g.has(s.step)).slice(-1)[0];
  const ps = state ? g.p(state.step, 6) : 0;
  const base = KIND_COL[b.kind ?? 'layout'];
  const col = state ? mix(base, roleColor(state.role), ps) : base;
  const dashed = b.kind === 'loading' || b.kind === 'error' || b.kind === 'slot' || b.kind === 'group';
  const swapNow = (b.swap ?? []).filter((s) => g.has(s.step)).slice(-1)[0];
  const swapP = swapNow ? g.p(swapNow.step, 0, 14) : 1;
  const kindRole = KIND_TAG[b.kind ?? ''];
  const kids = b.children ?? [];
  return (
    <div style={{flex: `${p} 1 0`, minWidth: 0, minHeight: 0, opacity: p, display: 'flex', flexDirection: 'column', gap: 14, padding: '16px 20px 20px',
      borderRadius: 20, border: `3px ${dashed ? 'dashed' : 'solid'} ${col}`, background: `${col}${depth % 2 ? '14' : '0c'}`, boxSizing: 'border-box',
      position: 'relative', overflow: 'hidden'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', minHeight: 48}}>
        <span style={{fontSize: 36, fontWeight: 750, color: b.kind === 'slot' ? C.dim : C.text, whiteSpace: 'nowrap'}}>{b.label}</span>
        {b.file ? <span style={{fontFamily: MONO, fontSize: 32, color: C.dim, whiteSpace: 'nowrap'}}>{b.file}</span> : null}
        {kindRole ? <RoleTag role={kindRole} text={b.kind === 'loading' ? 'loading boundary' : 'error boundary'} /> : null}
        {state && ps > 0.01 ? <RoleTag role={state.role} text={state.text} o={ps} /> : null}
        {b.lock && g.has(b.lock.step) ? (
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 32, color: C.dim, opacity: g.p(b.lock.step, 4)}}>
            <RoleIcon d={ICON.lock} size={32} color={C.dim} />{b.lock.text}
          </span>
        ) : null}
      </div>
      {b.header ? (
        <div style={{height: 64 * g.p(b.header.step ?? st, 6), opacity: g.p(b.header.step ?? st, 6), borderRadius: 12, background: `${C.text}1a`,
          border: `2px solid ${C.text}55`, display: 'flex', alignItems: 'center', paddingLeft: 20, fontSize: 34, fontWeight: 650, overflow: 'hidden', flexShrink: 0}}>
          {b.header.text}
        </div>
      ) : null}
      {(b.tags ?? []).length ? (
        <div style={{display: 'flex', gap: 14, flexShrink: 0}}>
          {(b.tags ?? []).map((t) => {
            const pt = g.p(t.step ?? st, 8);
            return pt > 0.001 ? (
              <span key={t.text} style={{fontFamily: MONO, fontSize: 32, padding: '4px 16px', borderRadius: 10, border: `2px solid ${C.dim}`, color: C.text,
                opacity: pt}}>{t.text}</span>
            ) : null;
          })}
        </div>
      ) : null}
      {swapNow ? (
        <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 36, opacity: swapP,
          transform: `translateX(${(1 - swapP) * 40}px)`}}>{swapNow.text}</div>
      ) : null}
      {kids.length ? (
        <div style={{flex: 1, display: 'flex', flexDirection: b.dir === 'col' ? 'column' : 'row', gap: 20, minHeight: 0}}>
          {kids.map((k, i) => <NestNode key={k.label + i} b={k} g={g} depth={depth + 1} parentStep={st} idx={i} />)}
        </div>
      ) : null}
    </div>
  );
};

export const Nest: React.FC<NestProps> = (props) => {
  const g = useGrow(props);
  return (
    <DiagramFrame {...props}>
      <div style={{position: 'absolute', inset: 0, display: 'flex'}}>
        <NestNode b={props.root} g={g} depth={0} parentStep={props.root.step ?? 1} idx={0} />
      </div>
    </DiagramFrame>
  );
};
