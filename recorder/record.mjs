// Real-screen recorder (runs on a GitHub Actions Linux runner under Xvfb, see .github/workflows/record.yml).
// Real Chrome (headed, kiosk) shows stage.html: real VS Code (code-server) on the left, the real Next.js dev app in a
// browser frame on the right, Mermaid diagrams full screen. ffmpeg x11grab records the screen at 30 fps.
// Every action starts at its voice beat (timing JSON: {fps, scenes:[{id, from, sents:[...]}]}).
// Usage: node record.mjs <plan name> <timing.json> <project dir> <out dir>
import { chromium } from 'playwright-core';
import fs from 'fs';
import { spawn } from 'child_process';
import { PLANS } from './plans.mjs';

const [, , PLAN, TIMING, PROJECT, OUT] = process.argv;
const T = JSON.parse(fs.readFileSync(TIMING, 'utf8'));
const FPS = T.fps || 30;
const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const log = (...a) => console.log(new Date().toISOString().slice(11, 23), ...a);
fs.mkdirSync(OUT, { recursive: true });

// ---- beat times (seconds from the start of the first scene)
const base = T.scenes[0].from;
const beats = [];
for (const s of T.scenes) s.sents.forEach((f, k) => beats.push({ key: `${s.id}.${k}`, t: (s.from - base + f) / FPS }));
const end = (T.scenes.at(-1).from - base + T.scenes.at(-1).dur) / FPS;
const tOf = key => { const b = beats.find(b => b.key === key); if (!b) throw new Error('no beat ' + key); return b.t; };
const nextT = key => { const i = beats.findIndex(b => b.key === key); return i + 1 < beats.length ? beats[i + 1].t : end; };

// Chrome as an app window (no tab strip, no address bar) that fills the virtual screen: 1280x720 CSS px at REC_SCALE
// (1.5 = 1920x1080; 2 = 2560x1440 for a sharper upload, v12 2026-12-30)
const REC_SCALE = Number(process.env.REC_SCALE || 1.5), REC_W = Math.round(1280 * REC_SCALE), REC_H = Math.round(720 * REC_SCALE);
const ctx = await chromium.launchPersistentContext(fs.mkdtempSync('/tmp/chrome-'), {
  executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: false, viewport: null,
  ignoreDefaultArgs: ['--enable-automation'],
  args: ['--app=http://127.0.0.1:5555/stage.html', '--window-position=0,0', '--window-size=1280,720', `--force-device-scale-factor=${REC_SCALE}`, '--test-type',
         '--no-first-run', '--no-default-browser-check', '--disable-infobars', '--hide-scrollbars', '--disable-features=Translate',
         '--password-store=basic', '--disable-session-crashed-bubble'],
});
await new Promise(r => setTimeout(r, 2500));
const page = ctx.pages().find(p => p.url().includes('stage.html')) || ctx.pages()[0];
const browser = ctx;
page.on('console', m => { if (m.type() === 'error') log('stage console:', m.text().slice(0, 200)); });
if (!page.url().includes('stage.html')) await page.goto('http://127.0.0.1:5555/stage.html');
log('viewport', await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]));
const S = (fn, ...args) => page.evaluate(([fn, args]) => window.S[fn](...args), [fn, args]);

// ---- helpers usable by plans
const ed = page.frameLocator('#ed');
const H = {
  page, ed, S, sleep, log,
  async pointTo(locator, { dx = 0.5, dy = 0.5, ms = 650 } = {}) {
    const b = await locator.boundingBox();
    const x = b.x + b.width * dx, y = b.y + b.height * dy;
    await S('pointer', x, y); await sleep(ms); return { x, y };
  },
  async pointAt(x, y, ms = 650) { await S('pointer', x, y); await sleep(ms); },
  async park() { await page.mouse.move(420, 660); }, // the real mouse rests on the editor (no hover popups there)
  async click(locator, opts = {}) { await H.pointTo(locator); await S('click'); await locator.click(opts); await H.park(); },
  async rightClick(locator) { await H.pointTo(locator); await S('click'); await locator.click({ button: 'right' }); },
  // type text so it ends within `seconds` (8-30 chars per second)
  async type(text, seconds) {
    const cps = Math.min(30, Math.max(8, text.length / Math.max(0.5, seconds)));
    for (const ch of text) {
      if (ch === '\n') await page.keyboard.press('Enter'); else await page.keyboard.type(ch);
      await sleep(1000 / cps);
    }
  },
  async typeAddr(text, seconds) { // the drawn address bar
    const cur = await page.evaluate(() => document.getElementById('addrText').textContent);
    for (let i = 1; i <= text.length; i++) { await S('addr', cur + text.slice(0, i), true); await sleep(seconds * 1000 / text.length); }
  },
  async focusEditor() { const sc = await ed.locator('.editor-instance .monaco-editor .editor-scrollable >> visible=true').first().boundingBox();
    const x = sc.x + Math.min(200, sc.width * 0.4), y = sc.y + 20; await H.pointAt(x, y); await page.mouse.click(x, y); },
  async drag(x1, y1, x2, y2) { await page.mouse.move(x1, y1); await page.mouse.down(); await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 5 });
    await page.mouse.move(x2, y2, { steps: 5 }); await page.mouse.up(); await sleep(400); },
  // ---- editor: lines of the open file, tabs, keys
  lines: () => ed.locator('.editor-instance .monaco-editor .view-lines >> visible=true').first().locator('.view-line'),
  line: text => H.lines().filter({ hasText: text }).first(),
  async clickLine(text, { end = true } = {}) { // put the caret at the end of the first line that contains `text`
    let l = H.line(text);
    if (!(await l.count())) { // not rendered (scrolled away): find it with Ctrl+F, then close the find box
      await page.keyboard.press('Control+KeyF'); await sleep(300); await page.keyboard.type(text); await page.keyboard.press('Enter');
      await sleep(300); await page.keyboard.press('Escape'); await sleep(300); l = H.line(text);
    }
    const b = await l.boundingBox(); const sc = await ed.locator('.editor-instance .monaco-editor .editor-scrollable >> visible=true').first().boundingBox();
    const x = Math.max(b.x, sc.x) + 12, y = b.y + b.height / 2; // the visible part of the line (it may be scrolled sideways)
    await H.pointAt(x, y); await S('click'); await page.mouse.click(x, y);
    if (end) await page.keyboard.press('End');
  },
  async keys(key, n = 1, gap = 120) { for (let i = 0; i < n; i++) { await page.keyboard.press(key); await sleep(gap); } },
  tab: (name, desc) => { let t = ed.locator('.tabs-container .tab').filter({ hasText: name }); return desc === undefined ? t.first() : (desc ? t.filter({ hasText: desc }) : t.filter({ hasNotText: 'events' })).first(); },
  async save() { await page.keyboard.press('Control+KeyS'); await sleep(400); },
  // ---- outlines (box 1 or 2) around any element (editor, app frame, stage)
  async box(locator, n = 1, pad = 6) { try { const b = await locator.boundingBox({ timeout: 3000 }); if (b) await S('box', b.x, b.y, b.width, b.height, n, pad); } catch (e) { log('box miss', e.message.split('\n')[0]); } },
  async boxLine(text, n = 1) { const l = H.line(text); const b = await l.boundingBox().catch(() => null); if (!b) return log('boxLine miss', text);
    await S('box', b.x, b.y, Math.min(b.width, 900), b.height, n, 4); },
  unbox: n => S('unbox', n),
  // ---- the app frame (real Next.js page)
  app: () => page.frameLocator('#app'),
  appFrame: () => page.frames().find(f => f.url().startsWith('http://localhost:3000')),
  addrLock: false,
  async sync() { // the drawn address bar and tab title follow the real frame
    if (H.addrLock) return; const f = H.appFrame(); if (!f) return;
    const u = new URL(f.url()); const a = 'localhost:3000' + (u.pathname === '/' ? '' : u.pathname);
    let t = ''; try { t = await f.title(); } catch {}
    await S('addr', a, false); await S('tab', t || u.pathname.split('/').pop() || 'localhost:3000');
  },
  async typeAddrFull(text, seconds) { H.addrLock = true; for (let i = 0; i <= text.length; i++) { await S('addr', text.slice(0, i), true); await sleep(seconds * 1000 / Math.max(1, text.length)); } },
  async eraseAddr(n, seconds) { H.addrLock = true; const cur = await page.evaluate(() => document.getElementById('addrText').textContent);
    for (let i = 1; i <= n; i++) { await S('addr', cur.slice(0, cur.length - i), true); await sleep(seconds * 1000 / n); } },
  async enterAddr(path) { await S('click'); await S('go', H.APP + path); await sleep(600); H.addrLock = false; await H.sync(); },
  async clickApp(locator) { await H.pointTo(locator); await S('click'); await locator.click(); await H.unhover(); await H.park(); await sleep(700); await H.blurApp(); await H.sync(); },
  // v12c: leave the hovered link INSIDE the app frame first (an empty corner); moving straight into another iframe
  // never clears Chrome's link-URL bubble, which then stays on screen for minutes
  async unhover() { for (const f of page.frames().filter(f => f.url().startsWith('http://localhost:3000'))) {
      const el = await f.frameElement().catch(() => null); const b = el && await el.boundingBox().catch(() => null);
      if (b && b.width > 50 && b.height > 50) { await page.mouse.move(b.x + b.width - 12, b.y + b.height - 12, { steps: 3 }); await sleep(150); } } },
  // v12b: every app frame (the stage keeps more than one), else a focused link keeps Chrome's URL bubble on screen
  async blurApp() { for (const f of page.frames().filter(f => f.url().startsWith('http://localhost:3000')))
    await f.evaluate(() => { const a = document.activeElement; if (a && a.blur) a.blur(); }).catch(() => {}); },
  // ---- processes
  bg(cmd, cwd) { const p = spawn('bash', ['-c', cmd], { cwd, detached: true, stdio: 'ignore' }); p.unref(); return p.pid; },
  kill(pid) { try { process.kill(-pid, 'SIGTERM'); } catch (e) { log('kill', e.message); } },
  async waitHttp(url, ok = true, secs = 90) { for (let i = 0; i < secs * 2; i++) { const up = await fetch(url).then(r => true, () => false); if (up === ok) return true; await sleep(500); } return false; },
  treeItem: name => ed.getByRole('treeitem', { name, exact: true }),
  menuItem: re => ed.getByRole('menuitem', { name: re }),
  APP: 'http://localhost:3000',
};

// ---- set up (not recorded): VS Code with the project, dev server running in its terminal, home page open
const plan = PLANS[PLAN];
await S('layout', 'split');
await page.evaluate(u => { document.getElementById('ed').src = u; }, 'http://127.0.0.1:8080/?folder=' + encodeURIComponent(PROJECT));
await ed.locator('.monaco-workbench').waitFor({ timeout: 120000 });
await sleep(4000);
await plan.setup(H);
log('setup done');

// ---- record
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', String(FPS), '-video_size', `${REC_W}x${REC_H}`,
  '-i', process.env.DISPLAY || ':99', '-c:v', 'libx264', '-preset', REC_SCALE > 1.5 ? 'ultrafast' : 'veryfast', '-crf', REC_SCALE > 1.5 ? '12' : '16', '-pix_fmt', 'yuv420p', `${OUT}/raw.mp4`],
  { stdio: ['pipe', 'inherit', 'inherit'] });
await sleep(2500);
// sync marker: a magenta square for 0.3 s; the timeline (t0) starts 1.3 s after it appears (finish.py cuts there)
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'sync'; d.style.cssText = 'position:fixed;left:0;top:0;width:24px;height:24px;background:#ff00ff;z-index:99'; document.body.appendChild(d); setTimeout(() => d.remove(), 300); });
const t0 = Date.now() + 1300;
await sleep(1300);
log('t0 (1.3 s after the sync marker)');
const at = async key => { await sleep(t0 + tOf(key) * 1000 - Date.now()); log('beat', key); };
const syncLoop = setInterval(() => { H.sync().catch(() => {}); }, 700);
const errors = [];
const ctl = {
  async do(key, fn) { await at(key); try { await fn(); } catch (e) { log('STEP ERROR', key, e.message.split('\n')[0]); errors.push(key);
    await page.screenshot({ path: `${OUT}/err_${key}.png` }).catch(() => {}); } }, at, tOf, nextT, budget: key => nextT(key) - tOf(key), now: () => (Date.now() - t0) / 1000 };
try {
  await plan.run(H, ctl);
} catch (e) { log('PLAN ERROR', e.message); await page.screenshot({ path: `${OUT}/error.png` }); process.exitCode = 1; }
await sleep(t0 + end * 1000 + 800 - Date.now());
clearInterval(syncLoop);
ff.stdin.write('q'); await new Promise(r => ff.on('close', r));
fs.writeFileSync(`${OUT}/record.json`, JSON.stringify({ plan: PLAN, end, beats, errors }, null, 1));
log('step errors:', errors.length ? errors.join(' ') : 'none');
log('recorded', end.toFixed(1), 's');
await browser.close();
