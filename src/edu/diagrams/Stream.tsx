/**
 * DG4 STREAM: Suspense / streaming timeline. Shell (blue) leaves first, Suspense parts (purple) arrive later,
 * waiting is amber. Use brackets for "perceived" vs "actual" whenever speed is discussed (STANDARDS §9).
 */
import React from 'react';
import {C} from '../../theme';
import {DiagramFrame, FrameProps, StepProps, Txt, useGrow} from './core';
import {Timeline, TimelineData} from './Timeline';

export type StreamProps = StepProps & FrameProps & TimelineData & {
  /** short line under the axis, e.g. 'illustration' or 'E007 timings, dev' */
  note?: {text: string; step?: number};
  labelW?: number;
};

export const Stream: React.FC<StreamProps> = (props) => {
  const g = useGrow(props);
  const {note, labelW = 360} = props;
  return (
    <DiagramFrame {...props}>
      <Timeline g={g} axis={props.axis} rows={props.rows} markers={props.markers} brackets={props.brackets} labelW={labelW} h={note ? 800 : 860} />
      {note ? <Txt x={0} y={800} p={g.p(note.step ?? 1, 20)} size={32} color={C.dim}>{note.text}</Txt> : null}
    </DiagramFrame>
  );
};
