import React from 'react';
import {Composition} from 'remotion';
import {T01, T01_TOTAL} from './T01/T01';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="T01" component={T01} durationInFrames={T01_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
