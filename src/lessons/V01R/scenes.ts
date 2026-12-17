/** Every V01R scene component, by script id (lessons/V01/script.json). */
import type React from 'react';
import {CH0} from './ch0';
import {CH1} from './ch1';
import {CH2} from './ch2';
import {CH3} from './ch3';
import {CH4} from './ch4';
import {CH5} from './ch5';
import {CH6} from './ch6';
import {CH7} from './ch7';

export const SCENES: Record<string, React.FC> = {...CH0, ...CH1, ...CH2, ...CH3, ...CH4, ...CH5, ...CH6, ...CH7};
