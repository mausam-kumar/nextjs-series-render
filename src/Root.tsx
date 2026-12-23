import React from 'react';
import {Composition} from 'remotion';
import {V01R, V01R_TOTAL} from './lessons/V01R/V01R';
import {V01CA, V01CA_TOTAL} from './lessons/V01CA/V01CA';
import {V01N, V01N_TOTAL} from './lessons/V01N/V01N';
import {V02NA, V02NA_TOTAL} from './lessons/V02NA/V02NA';
import {V02NB, V02NB_TOTAL} from './lessons/V02NB/V02NB';
import {V02NC, V02NC_TOTAL} from './lessons/V02NC/V02NC';
import {V03NA, V03NA_TOTAL} from './lessons/V03NA/V03NA';
import {V03NB, V03NB_TOTAL} from './lessons/V03NB/V03NB';
import {V03NC, V03NC_TOTAL} from './lessons/V03NC/V03NC';

// One <Composition> per Next.js-series video (1920x1080, 30 fps).
// To add a video (e.g. V02, V02B, V03, V03B): copy src/lessons/<ID>/ and the files it imports,
// add public/lessons/<ID>/timing.json (+ the capture images it uses, listed in .gitignore),
// then register it below with the same id as its folder.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="V01R" component={V01R} durationInFrames={V01R_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V01CA" component={V01CA} durationInFrames={V01CA_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V01N" component={V01N} durationInFrames={V01N_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V02NA" component={V02NA} durationInFrames={V02NA_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V02NB" component={V02NB} durationInFrames={V02NB_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V02NC" component={V02NC} durationInFrames={V02NC_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V03NA" component={V03NA} durationInFrames={V03NA_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V03NB" component={V03NB} durationInFrames={V03NB_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="V03NC" component={V03NC} durationInFrames={V03NC_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
