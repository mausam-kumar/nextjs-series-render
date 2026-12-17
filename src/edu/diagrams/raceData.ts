/**
 * DG12 RACE data for V01 6.5, transcribed from lessons/V01/captures/hook/results.md (measured 2026-12-16).
 * Every bar end and marker below is a number from that file; change them only together with a new measurement.
 *   medians of 5 cold loads: events in DOM  Next 0.59 s · React 1.58 s;  paint (FCP = visible)  Next 1.40 s · React 1.60 s
 *   traced run (request timings): Next HTML 0.58 s, CSS (sharing the pipe with 2 Geist fonts) lands 1.27 s;
 *                                 React HTML 0.57 s (empty root div), CSS 1.17 s, JS 69 KB gzip 1.54 s
 */
import type {TimelineData} from './Timeline';

export const RACE_V01_NUM = {
  next: {html: 0.58, eventsInDom: 0.59, cssAndFonts: 1.27, paint: 1.4},
  react: {html: 0.57, css: 1.17, js: 1.54, eventsInDom: 1.58, paint: 1.6},
} as const;

export const RACE_V01_CONDITION =
  'production builds · localhost · Slow 4G + 4× CPU · cold cache · median of 5 (bars: one traced run) · Chrome 158 · recorded on 16.5.1';

const N = RACE_V01_NUM;
/** Steps: 1 Next HTML · 2 React HTML + JS · 3 paint markers · 4 CSS rows (fonts share the Next lane) · 5 JS outline. */
export const RACE_V01: TimelineData = {
  axis: {from: 0, to: 2, ticks: [0, 0.5, 1, 1.5, 2]},
  rows: [
    {label: 'Next.js', sub: 'HTML', step: 1, blocks: [{from: 0, to: N.next.html, role: 'server', text: `events in the HTML · ${N.next.eventsInDom.toFixed(2)} s`}]},
    {label: 'Next.js', sub: 'CSS + 2 fonts', step: 4, blocks: [{from: N.next.html, to: N.next.cssAndFonts, role: 'waiting', text: `CSS + fonts · ${N.next.cssAndFonts.toFixed(2)} s`}]},
    {label: 'React', sub: 'HTML', step: 2, blocks: [{from: 0, to: N.react.html, role: 'inactive', text: `empty HTML · ${N.react.html.toFixed(2)} s`}]},
    {label: 'React', sub: 'CSS', step: 4, blocks: [{from: N.react.html, to: N.react.css, role: 'waiting', text: `CSS · ${N.react.css.toFixed(2)} s`}]},
    {label: 'React', sub: 'JS 69 KB', step: 2, blocks: [{from: N.react.html, to: N.react.js, role: 'waiting', text: `JS 69 KB → events ${N.react.eventsInDom.toFixed(2)} s`,
      outline: {step: 5}, swap: {step: 5, text: `+1 round trip + run → ${N.react.eventsInDom.toFixed(2)} s`}}]},
  ],
  markers: [
    {t: N.next.paint, text: `Next.js paint ${N.next.paint.toFixed(2)} s`, step: 3},
    {t: N.react.paint, text: `React paint ${N.react.paint.toFixed(2)} s`, step: 3},
  ],
};
