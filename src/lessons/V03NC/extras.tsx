/**
 * V03NC screen pieces (lesson-local: nothing in ../../codealong, ../V02N or ../V03N changes).
 * - DevToolsSensors: Chrome DevTools docked under the page (C7–C13), first on Elements, then with the Sensors drawer
 *   (⋮ → More tools → Sensors). Chrome's own UI can't be screenshotted over CDP, so it is drawn. The Mumbai preset values
 *   are Chrome's (latitude 19.075984, longitude 72.877656, Asia/Kolkata, mr-IN); the capture set the same zone with
 *   Emulation.setTimezoneOverride (captures/facts-vis.json C7: the browser zone reads Asia/Calcutta, the same zone).
 * - BrowserTabs: the browser's tab strip with two tabs (D17: "open the events page in a second browser tab"), drawn over
 *   the BrowserWindow's own one-tab strip, with either tab active.
 */
import React from 'react';
import {FONT, K, MONO} from '../../codealong/tokens';

const RING: React.CSSProperties = {position: 'absolute', border: `4px solid ${K.focusBar}`, borderRadius: 8, boxShadow: '0 0 0 6px rgba(79,140,255,0.15)', boxSizing: 'border-box'};
const MAIN_TABS = ['Elements', 'Console', 'Sources', 'Network', 'Performance'];
export type SensorsState = {
  sensors: boolean; // the Sensors drawer is open
  location: string; // the Location select's value ('No override' | 'Mumbai')
  selectHi?: boolean; // the select is being clicked
  tzFocus?: boolean; // outline the Timezone ID field
  dotsHi?: boolean; // the ⋮ button is being clicked
};
/** Height: from `top` to `bottom` of the page area (window coordinates of the page area). */
export const DevToolsSensors: React.FC<{w: number; top: number; bottom: number; s: SensorsState; opacity?: number}> = ({w, top, bottom, s, opacity = 1}) => {
  // the drawer's text is read on screen (Timezone ID), so it is drawn larger once Sensors is open (≥ 16 px on the frame)
  const k = s.sensors ? 1.05 : 0.82;
  const mumbai = s.location === 'Mumbai';
  const field = (label: string, value: string, wv: number, focus?: boolean): React.ReactNode => (
    <div style={{display: 'flex', flexDirection: 'column', gap: 2 * k}}>
      <span style={{fontSize: 15 * k, color: '#5F6368'}}>{label}</span>
      <span style={{position: 'relative', width: wv * k, height: 30 * k, border: '1px solid #C6C8CC', borderRadius: 4, padding: `0 ${8 * k}px`, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 17 * k, color: '#1F1F1F', background: mumbai ? '#FFFFFF' : '#F1F3F4'}}>
        {value}
        {focus ? <span style={{...RING, left: -6, top: -4, right: -6, bottom: -6}} /> : null}
      </span>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 0, top, width: w, height: bottom - top, background: '#FFFFFF', borderTop: '2px solid #CBCDD1', fontFamily: FONT, color: '#1F1F1F', opacity, overflow: 'hidden', zIndex: 7}}>
      {/* main tab bar, with the ⋮ menu button at the right */}
      <div style={{height: 38 * k, display: 'flex', alignItems: 'stretch', background: '#F1F3F4', borderBottom: '1px solid #D7D9DC', fontSize: 18 * k, paddingLeft: 12 * k}}>
        {MAIN_TABS.map((t) => (
          <div key={t} style={{padding: `0 ${13 * k}px`, display: 'flex', alignItems: 'center', color: t === 'Elements' ? '#1A73E8' : '#474747', borderBottom: t === 'Elements' ? '3px solid #1A73E8' : '3px solid transparent'}}>
            {t}
          </div>
        ))}
        <span style={{flex: 1}} />
        <span style={{width: 34 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 * k, color: '#474747', background: s.dotsHi ? '#DADCE0' : undefined, borderRadius: 4}}>⋮</span>
        <span style={{width: 34 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 * k, color: '#474747'}}>×</span>
      </div>
      {/* the Elements tree (a few real lines of the page); hidden under the Sensors drawer, which takes the space */}
      <div style={{display: s.sensors ? 'none' : undefined}}>
      <div style={{padding: `${4 * k}px ${14 * k}px`, fontFamily: MONO, fontSize: 16 * k, lineHeight: `${24 * k}px`, color: '#881280'}}>
        <div>
          <span style={{color: '#1F1F1F'}}>{'<!DOCTYPE html>'}</span>
        </div>
        <div>
          ▶ {'<html '}
          <span style={{color: '#994500'}}>lang</span>
          <span style={{color: '#1F1F1F'}}>=</span>
          <span style={{color: '#1A1AA6'}}>"en"</span>
          {'>…</html>'}
        </div>
      </div>
      </div>
      {s.sensors ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 38 * k + 2, bottom: 0, borderTop: '1px solid #CBCDD1', background: '#FFFFFF'}}>
          <div style={{height: 34 * k, display: 'flex', alignItems: 'stretch', background: '#F1F3F4', borderBottom: '1px solid #D7D9DC', fontSize: 17 * k, paddingLeft: 8 * k}}>
            <span style={{width: 28 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 * k, color: '#474747'}}>⋮</span>
            <div style={{padding: `0 ${12 * k}px`, display: 'flex', alignItems: 'center', color: '#474747'}}>Console</div>
            <div style={{padding: `0 ${12 * k}px`, display: 'flex', alignItems: 'center', gap: 8 * k, color: '#1A73E8', borderBottom: '3px solid #1A73E8'}}>
              Sensors <span style={{color: '#5F6368'}}>×</span>
            </div>
          </div>
          <div style={{padding: `${8 * k}px ${18 * k}px`, display: 'flex', flexDirection: 'column', gap: 8 * k}}>
            <div style={{fontSize: 18 * k, fontWeight: 600}}>Location</div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 18 * k}}>
              <span style={{position: 'relative', height: 32 * k, minWidth: 190 * k, border: '1px solid #C6C8CC', borderRadius: 4, padding: `0 ${10 * k}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 * k, fontSize: 18 * k, background: s.selectHi ? '#E8F0FE' : '#FFFFFF', outline: s.selectHi ? '2px solid #1A73E8' : undefined}}>
                {s.location}
                <span style={{fontSize: 14 * k, color: '#5F6368'}}>▾</span>
              </span>
              {field('Latitude', mumbai ? '19.075984' : '', 120)}
              {field('Longitude', mumbai ? '72.877656' : '', 120)}
            </div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 18 * k, paddingLeft: (190 + 38) * k}}>
              {field('Timezone ID', mumbai ? 'Asia/Kolkata' : '', 150, s.tzFocus)}
              {field('Locale', mumbai ? 'mr-IN' : '', 90)}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
/** The ⋮ button and the Location select in page-area coordinates (for the pointer), for a panel starting at `top`. */
export const sensorsPoints = (w: number, top: number) => {
  const k = 0.82;
  const k2 = 1.05;
  return {
    dots: {x: w - 34 * k * 1.5, y: top + 19 * k},
    // the select is clicked only with the drawer open (drawn at k2)
    select: {x: 113 * k2, y: top + 38 * k2 + 2 + 34 * k2 + 8 * k2 + 24 * k2 + 8 * k2 + 31 * k2},
  };
};

/** Chrome's tab strip with two tabs (macOS), drawn over the BrowserWindow's own strip. Window coordinates. */
export const BrowserTabs: React.FC<{x: number; y: number; w: number; titles: [string, string]; active: 0 | 1; second: number}> = ({x, y, w, titles, active, second}) => {
  const tab = (t: string, on: boolean, a = 1): React.ReactNode => (
    <div style={{position: 'relative', height: 40, padding: '0 22px', background: on ? '#FFFFFF' : 'transparent', borderRadius: '10px 10px 0 0', display: 'flex', alignItems: 'center', fontSize: 20, color: on ? '#3C4043' : '#5F6368', whiteSpace: 'nowrap', opacity: a, width: TAB_W, boxSizing: 'border-box'}}>
      {t}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x + 1, top: y + 1, width: w - 2, height: 49, background: '#DEE1E6', borderRadius: '13px 13px 0 0', display: 'flex', alignItems: 'flex-end', padding: '0 14px', gap: 9, fontFamily: FONT, zIndex: 9, boxSizing: 'border-box'}}>
      <div style={{display: 'flex', gap: 8, alignSelf: 'center', marginRight: 10}}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
        ))}
      </div>
      {tab(titles[0], active === 0)}
      {tab(titles[1], active === 1, second)}
      <span style={{alignSelf: 'center', fontSize: 26, color: '#5F6368', marginLeft: 6}}>+</span>
    </div>
  );
};
export const TAB_W = 164;
/** Centre of tab i of the strip (window coordinates). */
export const browserTabCenter = (x: number, y: number, i: 0 | 1) => ({x: x + 1 + 14 + 3 * 13 + 2 * 8 + 10 + 9 + i * (TAB_W + 9) + TAB_W / 2, y: y + 1 + 49 - 20});
