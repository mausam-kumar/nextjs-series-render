/**
 * DG12 RACE: measured load timeline from real traces. The condition bar is always visible, because the numbers
 * only mean something with their conditions. Never use it without real numbers: every bar and marker comes from a
 * data object transcribed from the measurement (see raceData.ts). No illustrative bar inside the measured rows; an
 * expected-mechanism extension is a separate later step (`illustration`) in its own lane with an AccuracyLabel.
 */
import React from 'react';
import {C} from '../../theme';
import {At, DiagramFrame, FrameProps, RoleIcon, StepProps, Txt, useGrow} from './core';
import {AccuracyLabel} from './Chips';
import {Timeline, TimelineData} from './Timeline';
import {ICON} from './tokens';

export type RaceProps = StepProps & FrameProps & TimelineData & {
  /** e.g. 'production builds · localhost · Slow 4G + 4× CPU · cold cache · median of 5 · Chrome 158 · recorded on 16.5.1' */
  condition: string;
  labelW?: number;
  /** separate illustrative extension, shown below the measured chart from its own step */
  illustration?: {step: number; text: string};
};

export const Race: React.FC<RaceProps> = (props) => {
  const g = useGrow(props);
  const {condition, labelW = 330, illustration} = props;
  const ill = illustration ? g.p(illustration.step) : 0;
  return (
    <DiagramFrame {...props}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1680, height: 104, display: 'flex', alignItems: 'flex-start', gap: 14, padding: '8px 22px',
        boxSizing: 'border-box', borderRadius: 14, background: 'rgba(255,255,255,0.06)', border: `2px solid ${C.faint}`, fontSize: 32, lineHeight: 1.35, color: C.text}}>
        <RoleIcon d={ICON.flag} size={32} color={C.dim} />
        <span style={{color: C.dim, fontWeight: 700, flexShrink: 0}}>measured</span>
        {/* wraps at the separators only, so no value is split across lines */}
        <span style={{flex: 1, minWidth: 0}}>{condition.split(' · ').map((c, i, a) => (
          <span key={i} style={{whiteSpace: 'nowrap'}}>{c}{i < a.length - 1 ? ' · ' : ''}<wbr /></span>
        ))}</span>
      </div>
      <Timeline g={g} axis={props.axis} rows={props.rows} markers={props.markers} brackets={props.brackets} labelW={labelW} y={124} h={illustration ? 656 : 736} padTop={50} />
      {illustration ? (
        <At x={0} y={800} p={ill} style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <AccuracyLabel kind="illustration" text="illustration, not measured" />
          <Txt x={0} y={0} p={1} size={32} color={C.dim} style={{position: 'relative'}}>{illustration.text}</Txt>
        </At>
      ) : null}
    </DiagramFrame>
  );
};
