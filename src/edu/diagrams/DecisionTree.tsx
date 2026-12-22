/**
 * End-of-video decision tree: one branch grows per step while the voice gives real situations.
 * Each branch draws in cause → effect order: the link from the question, the situation, then the choice.
 */
import React from 'react';
import {C, FONT, MONO} from '../../theme';
import {Arrow, Box, DiagramFrame, FrameProps, RoleTag, StepProps, useGrow} from './core';
import {Role, roleColor} from './tokens';

export type DecisionBranch = {when: string; then: string; role?: Role; tag?: string; step?: number; mono?: boolean};
/** `wide` (opt-in): narrower question column, wider answer boxes, and tags inline when rows are short. */
export type DecisionTreeProps = StepProps & FrameProps & {question: string; branches: DecisionBranch[]; questionStep?: number; wide?: boolean};

export const DecisionTree: React.FC<DecisionTreeProps> = (props) => {
  const g = useGrow(props);
  const {question, branches, questionStep = 1, wide} = props;
  const n = Math.max(1, branches.length);
  const rowH = Math.min(170, 860 / n), bh = Math.min(120, rowH - 24);
  const top = (860 - rowH * n) / 2;
  const [QW, WX, WW, TX, TW] = wide ? [300, 400, 520, 980, 700] : [420, 560, 620, 1260, 420];
  return (
    <DiagramFrame {...props}>
      <Box x={0} y={430 - 110} w={QW} h={220} p={g.p(questionStep)} color={C.text} fillO={0.12}>
        <span style={{fontSize: 38, fontWeight: 750, padding: '0 20px', lineHeight: 1.2}}>{question}</span>
      </Box>
      {branches.map((b, i) => {
        const st = b.step ?? i + 1 + questionStep;
        const cy = top + i * rowH + rowH / 2;
        const col = roleColor(b.role ?? 'neutral');
        return (
          <React.Fragment key={i}>
            <Arrow x1={QW + 6} y1={430} x2={WX - 10} y2={cy} p={g.p(st, 0, 14)} color={C.dim} width={3} head={false} />
            <Box x={WX} y={cy - bh / 2} w={WW} h={bh} p={g.p(st, 8)} color={C.dim} fillO={0.08} center={false}>
              <div style={{position: 'absolute', left: 22, right: 18, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 34, lineHeight: 1.15}}>{b.when}</div>
            </Box>
            <Arrow x1={WX + WW + 8} y1={cy} x2={TX - 10} y2={cy} p={g.p(st, 20, 10)} color={C.dim} width={4} />
            <Box x={TX} y={cy - bh / 2} w={TW} h={bh} p={g.p(st, 28)} color={col} fillO={0.18}>
              <span style={{fontSize: 34, fontWeight: 750, fontFamily: b.mono ? MONO : undefined, whiteSpace: wide ? 'nowrap' : undefined}}>{b.then}
                {wide && bh < 110 && b.tag ? <span style={{fontFamily: FONT, fontSize: 30, fontWeight: 650, marginLeft: 14, padding: '2px 10px', borderRadius: 8, border: `2px solid ${col}`, color: col}}>{b.tag}</span> : null}</span>
              {b.role && b.role !== 'neutral' && bh >= 110 ? <RoleTag role={b.role} text={b.tag} size={32} style={{marginTop: 4}} /> : null}
            </Box>
          </React.Fragment>
        );
      })}
    </DiagramFrame>
  );
};
