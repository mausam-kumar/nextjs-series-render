import React from 'react';
import {Composition} from 'remotion';
import {V01R, V01R_TOTAL} from './lessons/V01R/V01R';
import {V01CA, V01CA_TOTAL} from './lessons/V01CA/V01CA';
import {V01N, V01N_TOTAL} from './lessons/V01N/V01N';

// One <Composition> per Next.js-series video (1920x1080, 30 fps).
// To add a video (e.g. V02, V02B, V03, V03B): copy src/lessons/<ID>/ and the files it imports,
// add public/lessons/<ID>/timing.json (+ the capture images it uses, listed in .gitignore),
// then register it below with the same id as its folder.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="V01R" component={V01R} durationInFrames={V01R_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V01CA" component={V01CA} durationInFrames={V01CA_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V01N" component={V01N} durationInFrames={V01N_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
