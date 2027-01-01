// Ep4 "Server and Client Components" (lesson V01ND, script v2, 2027-01-01): the whole video, recorded for real. Scene ids =
// the script's (lessons/V01ND/script.json). v1 = plan_v01nd.v1.mjs.bak. Needs diagrams_v01nd.js loaded in stage.html (after
// diagrams.js) and the default vscode-settings.json.
// Record with install_in_project=yes, code_part=01-first-app/part-08-style-the-cards. A copy in S1DIR serves the T0/S1 view on
// port 3000; at S3.0 it is stopped (off camera) and the viewer-style `npm run dev` runs in VS Code's terminal in PROJECT.
// Typed code: M1 adds a console.log to app/events/page.tsx and M6 removes it (= part-09); N1 types a button with onClick into
// components/event-card.tsx and N3 deletes it again; N4-N8 type components/save-button.tsx (17 lines, v2 label, no
// aria-pressed); N9 adds the import + <SaveButton /> to the card; N11 deletes "use client" and N11B types it back.
// End state = nextjs-code part-10-save-button (commit 3c2ad10) exactly.
// Not real in the app iframe: View Page Source = real captures: assets/n-m4-source-head.png, assets/n-m4-source.png (V01N),
// assets/n-m4b-vite-source.png (a built Vite React app, `vite preview`), assets/n-n10b-source-save.png (part-10 v2, find "Save</button>").
const T0_POINTS = ['Where our code runs', 'A Save button that works', 'What happens when the page loads'];
const LBL = { start: 'The starter app', server: 'Where our code runs', client: 'A Save button that works', share: 'What happens when the page loads' };

export const V01ND = {
  async setup(H) {
    const { page, ed, sleep, S } = H;
    H.s1pid = H.bg('npx next dev -p 3000 > /tmp/s1-dev.log 2>&1', process.env.S1DIR);
    await H.waitHttp(H.APP);
    await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
    await page.keyboard.press('Control+KeyP'); await sleep(800);
    await page.keyboard.type('app/events/page.tsx', { delay: 40 }); await sleep(900);
    await page.keyboard.press('Enter'); await sleep(1500);
    // a taller terminal panel (made now, hidden again; S3 opens it) and a narrower file tree
    await page.keyboard.press('Control+Backquote'); await sleep(3000);
    const pb = await ed.locator('.part.panel').boundingBox(); await H.drag(pb.x + pb.width / 2, pb.y - 1, pb.x + pb.width / 2, pb.y - 160);
    await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(800);
    const sb = await ed.locator('.part.sidebar').boundingBox(); await H.drag(sb.x + sb.width + 1, sb.y + sb.height / 2, sb.x + sb.width - 30, sb.y + sb.height / 2);
    await H.park(); await S('go', H.APP + '/events'); await sleep(7000); await H.sync();
    await S('card', 'Server and Client Components', "In this video you'll learn:", T0_POINTS);
    await H.pointAt(900, 420, 10);
  },
  async run(H, c) {
    const { S, sleep, page, ed, app } = H;
    const term = () => ed.locator('.terminal-wrapper .xterm-rows > div');
    const termLine = t => term().filter({ hasText: t }).first();
    const termLast = t => term().filter({ hasText: t }).last();
    const waitTerm = async (t, n = 40) => { for (let i = 0; i < n && !(await termLine(t).count()); i++) await sleep(500); };
    const tx = async (text, key, frac = 0.85) => H.type(text, Math.max(1, c.budget(key) * frac));
    const wait = async (key, f) => sleep(c.budget(key) * f * 1000);
    const pause = k => c.do(k, async () => { await S('label', '⏸  Pause and think'); });
    const header = () => app().locator('header >> visible=true').first();
    const list = () => app().locator('ul >> visible=true').first();
    const card1 = () => app().locator('article >> visible=true').first();
    const btn = (i = 0) => app().locator('article button >> visible=true').nth(i);
    const overlay = t => app().getByText(t).first();
    const boxLines = async (a, b) => { // one outline from the line with `a` to the line with `b`
      const r1 = await H.line(a).boundingBox().catch(() => null), r2 = await H.line(b).boundingBox().catch(() => null);
      if (!r1 || !r2) return H.log('boxLines miss', a, b);
      await S('box', r1.x, r1.y, Math.min(Math.max(r1.width, r2.width), 900), r2.y + r2.height - r1.y, 1, 4);
    };
    const caretBefore = async (lineText, n) => { await H.clickLine(lineText); await H.keys('ArrowLeft', n, 40); };
    const openTree = async (folder, file) => {
      const f = H.treeItem(folder);
      if ((await f.getAttribute('aria-expanded')) !== 'true') { await H.click(f); await sleep(500); }
      await H.click(H.treeItem(file).first()); await sleep(600);
    };
    const shotBox = async (fx, fy, fw, fh, n = 1) => { const r = await page.evaluate(a => window.S.shotRect(...a), [fx, fy, fw, fh]); await S('box', ...r, n, 4); };
    const reloadApp = async () => { await S('click'); await S('go', H.APP + '/events'); await sleep(1500); await H.sync(); };
    const topicCard = async i => {
      const pts = T0_POINTS.map((p, k) => k < i ? `<span style="opacity:.5">✓&nbsp; ${p}</span>` : k === i ? `<b>▶</b>${p}` : `<span style="opacity:.5">${p}</span>`);
      await S('card', `Topic ${i + 1} of 3`, 'In this video', pts); for (let k = 0; k < 3; k++) await S('cardPoint', k);
    };
    const viewSource = async () => { // the right-click menu of Chrome can't be shown inside the iframe: pointer + click ring + label
      await H.pointTo(app().locator('main >> visible=true').first(), { dx: 0.85, dy: 0.95 }); await S('click');
      await S('label', 'Right-click → View Page Source'); };
    const showSource = async (img, addr = 'view-source:localhost:3000/events') => {
      await S('layout', 'browser'); H.addrLock = true; await S('addr', addr, false); await S('tab', addr); await S('shot', img); await sleep(900); };
    const hideSource = async () => { await S('shot', ''); await S('layout', 'split'); H.addrLock = false; await S('tab', 'Event Desk'); await H.sync(); };

    // ---------------- T0: title card
    await c.do('T0.0', async () => {});
    for (let i = 1; i <= 3; i++) await c.do(`T0.${i}`, async () => S('cardPoint', i - 1));
    // ---------------- S1: the starter app (preview server, events page)
    await c.do('S1.0', async () => { await S('hideCard'); await sleep(700); await S('label', LBL.start);
      await H.pointTo(list(), { dx: 0.15, dy: 0.3 }); await wait('S1.0', 0.4); await H.pointTo(list(), { dx: 0.85, dy: 0.3 }); });
    await c.do('S1.1', async () => S('label', 'Starter code: link in the description'));
    // ---------------- S3: npm run dev in VS Code's terminal, then the events page
    await c.do('S3.0', async () => {
      await S('label', 'Ctrl + `'); H.kill(H.s1pid); await sleep(700);
      await H.focusEditor(); await page.keyboard.press('Control+Backquote'); await sleep(1500);
      await H.waitHttp(H.APP, false, 10);
      await H.type('npm run dev', 1.4); await page.keyboard.press('Enter');
      await waitTerm('Local:', 60); await sleep(800); await H.box(termLine('Local:'));
    });
    await c.do('S3.1', async () => { await S('label', LBL.start); await waitTerm('Ready in'); await H.unbox(); await H.box(termLine('Ready in'));
      await wait('S3.1', 0.5); await H.unbox(); await H.pointTo(page.locator('#addr'), { dx: 0.3 }); });
    await c.do('S3.2', async () => {
      await S('go', 'about:blank'); await S('tab', 'New Tab'); H.addrLock = true; await S('addr', '', true); await sleep(500);
      await H.typeAddrFull('localhost:3000', 1.6); await H.enterAddr('/'); await sleep(3000); await H.sync();
      await H.clickApp(header().getByRole('link', { name: 'Events' })); await sleep(1500); await H.box(card1());
      await wait('S3.2', 0.2); await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); // terminal closes; the server keeps running
    });

    // ---------------- Topic 1: where our code runs (M1-M6)
    await c.do('M1.0', async () => { await H.unbox(); await topicCard(0); await wait('M1.0', 0.45); await S('hideCard'); await sleep(600);
      await S('label', LBL.server); await H.box(card1()); });
    await c.do('M1.1', async () => { await H.unbox(); await S('label', 'Vite React app → runs in the browser'); await wait('M1.1', 0.5);
      await H.box(page.locator('#addr'), 1, 3); await S('label', LBL.server); });
    await c.do('M1.2', async () => { await H.unbox(); await H.click(H.treeItem('page.tsx').first()); await sleep(600); });
    await c.do('M1.3', async () => { await boxLines('import { events }', 'import { EventCard }'); await wait('M1.3', 0.45); await boxLines('{events.map', '))}'); });
    await c.do('M1.4', async () => { await H.unbox(); await wait('M1.4', 0.45);
      await H.clickLine('return (', { end: false }); await page.keyboard.press('ArrowUp'); await page.keyboard.press('End'); await page.keyboard.press('Enter'); });
    await c.do('M1.5', async () => { await wait('M1.5', 0.3); await tx('  console.log("rendering EventsPage");', 'M1.5', 0.45); });
    await c.do('M1.6', async () => H.boxLine('console.log'));
    await c.do('M2.0', async () => { await H.unbox(); await S('label', '⌘ S  /  Ctrl + S'); await H.save(); await wait('M2.0', 0.3);
      await S('label', '⌘ R  /  Ctrl + R'); await reloadApp(); });
    await c.do('M2.1', async () => { await S('label', LBL.server); await H.box(list()); await wait('M2.1', 0.5); await H.unbox(); await H.pointTo(H.tab('page.tsx')); });
    await pause('M2.2');
    await c.do('M2B.0', async () => { await S('label', 'Ctrl + `'); await H.focusEditor(); await page.keyboard.press('Control+Backquote'); await sleep(1500); });
    await c.do('M2B.1', async () => { await S('label', LBL.server); await waitTerm('rendering EventsPage', 10); await H.box(termLast('rendering EventsPage')); });
    await c.do('M2B.2', async () => { await H.unbox(); await wait('M2B.2', 0.15); await reloadApp(); await sleep(1200); await H.box(termLast('rendering EventsPage')); });
    await c.do('M2B.3', async () => { await S('label', 'Also in the browser console, with a "Server" label (dev mode)'); await wait('M2B.3', 0.8); await S('label', LBL.server); });
    await c.do('M3.0', async () => { await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(500); await H.box(H.treeItem('app').first()); });
    await c.do('M3.1', async () => { await H.unbox(); await S('label', 'Server Component (the default)'); await H.boxLine('export default function EventsPage'); });
    await c.do('M3.2', async () => { await H.unbox(); await H.boxLine('import { EventCard }'); await wait('M3.2', 0.45); await H.unbox(); await H.boxLine('<EventCard event'); });
    await c.do('M3.3', async () => { await H.unbox(); await wait('M3.3', 0.3); await viewSource(); });
    await c.do('M4.0', async () => { await showSource('assets/n-m4-source-head.png'); await shotBox(0.02, 0.1, 0.96, 0.12); await wait('M4.0', 0.45); await shotBox(0.02, 0.22, 0.96, 0.12); });
    await c.do('M4.1', async () => { await wait('M4.1', 0.15); await H.unbox(); await S('label', LBL.server); });
    await pause('M4.2');
    await c.do('M4B.0', async () => { await H.unbox(); await S('label', '⌘ F  /  Ctrl + F'); await wait('M4B.0', 0.3);
      await S('shot', 'assets/n-m4-source.png'); await sleep(600); await shotBox(0.543, 0.383, 0.076, 0.019); });
    await c.do('M4B.1', async () => { await S('label', LBL.server); await wait('M4B.1', 0.4); await shotBox(0.941, 0.383, 0.022, 0.019, 2); });
    await c.do('M4B.2', async () => { await H.unbox(); await S('addr', 'view-source:localhost:4173', false); await S('tab', 'view-source:localhost:4173');
      await S('shot', 'assets/n-m4b-vite-source.png'); await S('label', 'Vite React app'); await sleep(900); await shotBox(0.049, 0.289, 0.128, 0.021); });
    await c.do('M4B.3', async () => { await H.unbox(); await S('label', LBL.server); await S('addr', 'view-source:localhost:3000/events', false);
      await S('tab', 'view-source:localhost:3000/events'); await S('shot', 'assets/n-m4-source.png'); await sleep(500); await shotBox(0.543, 0.383, 0.076, 0.019);
      await wait('M4B.3', 0.6); await H.unbox(); await hideSource(); });
    await c.do('M4B.4', async () => { await S('label', '👍 Like  ·  🔔 Subscribe'); await wait('M4B.4', 0.9); await S('label', LBL.server); });
    await c.do('M5.0', async () => { await S('diagram', 'whereCode', 'Where our code runs'); await S('step', 0); });
    await c.do('M5.1', async () => S('step', 1));
    await c.do('M5.2', async () => S('step', 2));
    await c.do('M5.3', async () => { await S('step', 3); await wait('M5.3', 0.8); await S('hideDiagram'); });
    await c.do('M6.0', async () => { await sleep(600); await H.box(card1()); });
    await c.do('M6.1', async () => { await H.unbox(); await wait('M6.1', 0.45); await H.clickLine('console.log', { end: false });
      await page.keyboard.press('Control+Shift+KeyK'); await sleep(400); await H.save(); }); // = part-09

    // ---------------- Topic 2: a Save button that works (N1-N9C)
    await c.do('N1.0', async () => { await topicCard(1); await wait('N1.0', 0.5); await S('hideCard'); await S('label', LBL.client); });
    await c.do('N1.1', async () => { await openTree('components', 'event-card.tsx'); await wait('N1.1', 0.3); await boxLines('<article className', '</article>'); });
    await c.do('N1.2', async () => { await H.unbox(); await wait('N1.2', 0.45); await H.clickLine('seats left</p>'); await page.keyboard.press('Enter');
      await H.type('      <button>Save</button>', 2.2); });
    await c.do('N1.3', async () => { await wait('N1.3', 0.25); await caretBefore('<button>Save</button>', '>Save</button>'.length);
      await tx(' onClick={() => console.log("saved")}', 'N1.3', 0.5); });
    await c.do('N1B.0', async () => H.boxLine('<button onClick'));
    await pause('N1B.1');
    await c.do('N2.0', async () => { await H.unbox(); await S('label', LBL.client); await H.save(); await sleep(2500); await H.box(overlay('Runtime Error')); });
    await c.do('N2.1', async () => { await H.unbox(); await H.box(overlay('Event handlers cannot be passed')); });
    await c.do('N2.2', async () => { await wait('N2.2', 0.4); await H.box(overlay(/onClick=\{function onClick\}/), 2); });
    await c.do('N2.3', async () => { await H.unbox(); await H.box(overlay(/app\/events\/page\.tsx \(\d+:\d+\)/)); });
    await c.do('N3.0', async () => { await H.unbox(); await H.boxLine('<button onClick'); });
    await c.do('N3.1', async () => S('label', 'click handler → browser?'));
    await c.do('N3.2', async () => { await H.unbox(); await S('label', 'Client Component'); await H.box(overlay('Event handlers cannot be passed')); });
    await c.do('N3.3', async () => { await H.unbox(); await S('label', LBL.client); await wait('N3.3', 0.35); await H.clickLine('<button onClick', { end: false });
      await page.keyboard.press('Control+Shift+KeyK'); await sleep(400); await H.save(); await sleep(3000); // = part-09 again
      if (await app().getByText('Runtime Error').count()) { await S('label', '⌘ R  /  Ctrl + R'); await reloadApp(); await sleep(800); await S('label', LBL.client); } });
    await c.do('N4.0', async () => { await S('layout', 'editor'); await sleep(900); await H.rightClick(H.treeItem('components')); await sleep(700);
      await H.click(H.menuItem(/^New File/)); await sleep(500); await H.type('save-button.tsx', 2.0); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('N4.1', async () => { await sleep(500); await H.focusEditor(); await wait('N4.1', 0.4); await H.type('"use client";', 1.4); });
    await c.do('N4.2', async () => { await H.boxLine('"use client"'); await S('label', 'use client = browser part starts here'); });
    await c.do('N4.3', async () => { await wait('N4.3', 0.5); await S('label', LBL.client); await H.unbox(); });
    await c.do('N5.0', async () => { await H.type('\n\n', 0.5); await S('label', 'state'); });
    await c.do('N5.1', async () => { await S('label', LBL.client); await wait('N5.1', 0.4); await tx('import { useState } from "react";', 'N5.1', 0.5); });
    await c.do('N5.2', async () => { await H.boxLine('import { useState }'); await wait('N5.2', 0.45); await H.unbox(); await H.boxLine('"use client"'); });
    await c.do('N6.0', async () => { await H.unbox(); await wait('N6.0', 0.4); await tx('\n\nexport function SaveButton() {', 'N6.0', 0.5); });
    await c.do('N6.1', async () => { await wait('N6.1', 0.3); await tx('\n  const [saved, setSaved] = useState(false);\n', 'N6.1', 0.6); });
    await c.do('N6.2', async () => { const l = H.line('const [saved');
      await H.box(l.locator('span span').filter({ hasText: /^saved$/ }).first(), 1, 3); await wait('N6.2', 0.45);
      await H.unbox(); await H.box(l.locator('span span').filter({ hasText: /^setSaved$/ }).first(), 1, 3); });
    await c.do('N7.0', async () => { await H.unbox(); await tx('\n  return (\n    <button\n      type="button"', 'N7.0', 0.6); });
    await c.do('N7.1', async () => { await wait('N7.1', 0.3); await tx('\n      onClick={() => setSaved(!saved)}', 'N7.1', 0.55); });
    await c.do('N7.2', async () => H.boxLine('onClick={() => setSaved'));
    await c.do('N8.0', async () => { await H.unbox(); await wait('N8.0', 0.35); await tx('\n      className="mt-3 rounded-lg border px-3 py-1"\n    >', 'N8.0', 0.5); });
    await c.do('N8.1', async () => S('label', 'Save → Remove from saved'));
    await c.do('N8.2', async () => { await wait('N8.2', 0.2); await tx('\n      {saved ? "Remove from saved" : "Save"}', 'N8.2', 0.5); await H.boxLine('{saved ?'); });
    await c.do('N8.3', async () => { await H.unbox(); await S('label', LBL.client); const l = H.line('{saved ?');
      await H.box(l.locator('span span').filter({ hasText: /Remove from saved/ }).first(), 1, 3); await wait('N8.3', 0.45);
      await H.unbox(); await H.box(l.locator('span span').filter({ hasText: /^"Save"$/ }).first(), 1, 3); });
    await c.do('N8.4', async () => { await H.unbox(); await wait('N8.4', 0.3); await H.type('\n    </button>\n  );\n}\n', 2.0); await H.save(); }); // = part-10 save-button.tsx
    await c.do('N9.0', async () => { await S('layout', 'split'); await sleep(900); await H.click(H.tab('event-card.tsx')); });
    await c.do('N9.1', async () => { await wait('N9.1', 0.3); await H.clickLine('import type { EventItem }');
      await tx('\nimport { SaveButton } from "@/components/save-button";', 'N9.1', 0.45); await sleep(400);
      await H.box(H.line('@/components/save-button').locator('span span').filter({ hasText: /@\// }).first(), 1, 3); });
    await c.do('N9.2', async () => { await H.unbox(); await H.clickLine('seats left</p>'); await H.type('\n      <SaveButton />', 1.6); await sleep(300);
      await H.save(); await sleep(2500); if (!(await btn().count())) await reloadApp(); }); // = part-10 event-card.tsx
    await c.do('N9.3', async () => { await H.clickApp(btn(0)); await wait('N9.3', 0.3); await H.box(btn(1), 1, 4); await H.box(btn(2), 2, 4); });
    await c.do('N9.4', async () => { await H.unbox(); await H.clickApp(btn(1)); await wait('N9.4', 0.2);
      for (let i = 0; i < 3; i++) { await H.unbox(); await H.box(btn(i), 1, 4); await wait('N9.4', 0.12); } });
    await c.do('N9.5', async () => { await H.unbox(); await S('label', '3 instances · 3 states'); await H.box(btn(2), 1, 4); });
    await c.do('N9B.0', async () => { await H.unbox(); await S('label', LBL.client); await H.box(btn(0), 1, 4); await H.box(btn(1), 2, 4);
      await wait('N9B.0', 0.5); await S('label', '⌘ R  /  Ctrl + R'); });
    await pause('N9B.1');
    await c.do('N9C.0', async () => { await H.unbox(); await S('label', LBL.client); await reloadApp(); await sleep(800); await H.box(list()); });
    await c.do('N9C.1', async () => { await H.unbox(); await H.click(H.tab('save-button.tsx')); await sleep(500);
      await H.box(H.line('useState(false)').locator('span span').filter({ hasText: /^false$/ }).first(), 1, 3); });

    // ---------------- Topic 3: what happens when the page loads (N10-N12)
    await c.do('N10.0', async () => { await H.unbox(); await topicCard(2); await wait('N10.0', 0.45); await S('hideCard'); await S('label', LBL.share); await H.box(btn(0), 1, 4); });
    await c.do('N10.1', async () => { await H.unbox(); await wait('N10.1', 0.35); await viewSource(); await wait('N10.1', 0.2); await S('label', '⌘ F  /  Ctrl + F'); });
    await c.do('N10B.0', async () => { await showSource('assets/n-n10b-source-save.png'); await S('label', LBL.share); await shotBox(0.135, 0.467, 0.08, 0.021); });
    await c.do('N10B.1', async () => { await wait('N10B.1', 0.6); await H.unbox(); await hideSource(); });
    await c.do('N10D.0', async () => { await S('diagram', 'hydration', 'What happens on the first page load'); await S('step', 0); });
    await c.do('N10D.1', async () => S('step', 1));
    await c.do('N10D.2', async () => S('step', 2));
    await c.do('N10D.3', async () => S('step', 3));
    await c.do('N10E.0', async () => { await S('hideDiagram'); await sleep(500); await S('diagram', 'compare', 'Server Component vs Client Component'); await S('step', 0); });
    await c.do('N10E.1', async () => S('step', 1));
    await c.do('N10E.2', async () => S('step', 2));
    await c.do('N10E.3', async () => { await S('step', 3); await wait('N10E.3', 0.8); await S('hideDiagram'); });
    await c.do('N11.0', async () => { await sleep(600); await H.click(H.tab('save-button.tsx')); await page.keyboard.press('Control+Home'); await wait('N11.0', 0.3);
      await H.keys('Control+Shift+KeyK', 2, 500); });
    await c.do('N11.1', async () => { await H.save(); await sleep(2500); await H.box(overlay('Build Error')); });
    await c.do('N11.2', async () => { await H.unbox(); await H.box(overlay(/You're importing a module that depends on/)); });
    await c.do('N11.3', async () => { await H.unbox(); await H.box(overlay('Import trace')); });
    await c.do('N11B.0', async () => { await wait('N11B.0', 0.45); await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+Home');
      await H.type('"use client";\n\n', 1.6); });
    await c.do('N11B.1', async () => { await H.save(); await sleep(2500); if (!(await btn().count())) await reloadApp(); // = part-10 again
      await H.clickApp(btn(0)); await sleep(1200); await H.clickApp(btn(0)); });
    await c.do('N12.0', async () => { await H.click(H.tab('save-button.tsx')); await page.keyboard.press('Control+Home'); await H.boxLine('"use client"'); await wait('N12.0', 0.3);
      await H.unbox(); await H.click(H.tab('page.tsx')); await sleep(400); await H.boxLine('import { events }'); await wait('N12.0', 0.25);
      await H.unbox(); await H.click(H.tab('event-card.tsx')); await sleep(400); await H.boxLine('import type { EventItem }'); });
    await c.do('N12.1', async () => { await H.unbox(); await S('label', 'clicks · state → use client'); await H.box(btn(0), 1, 4); await wait('N12.1', 0.45); await H.unbox(); await H.box(list()); });
    await c.do('N12.2', async () => { await H.unbox(); await S('label', LBL.share); await H.click(H.tab('page.tsx')); await sleep(400); await H.boxLine('import { events }'); });
    await c.do('N12.3', async () => { await H.unbox(); await H.clickApp(btn(0)); });
    // ---------------- Z1: recap + your turn
    await c.do('Z1.0', async () => { await S('label', 'Recap'); await H.pointTo(list(), { dx: 0.5, dy: 0.2 }); });
    await c.do('Z1.1', async () => H.pointTo(H.tab('page.tsx')));
    await c.do('Z1.2', async () => { await H.click(H.tab('save-button.tsx')); await page.keyboard.press('Control+Home'); await H.boxLine('"use client"'); });
    await c.do('Z1.3', async () => { await H.unbox(); await H.clickApp(btn(1)); });
    await c.do('Z1.4', async () => { await S('label', ''); await H.pointAt(900, 520);
      const pts = ['A <b>Like</b> button next to Save', 'Each click adds 1 to the likes', 'EventCard stays a Server Component'];
      await S('card', 'Your turn', 'A small challenge', pts); const b = c.budget('Z1.4');
      for (let k = 0; k < 2; k++) { await sleep(b * 300); await S('cardPoint', k); } });
    await c.do('Z1.5', async () => S('cardPoint', 2));
    await c.do('Z1.6', async () => {});
  },
};
