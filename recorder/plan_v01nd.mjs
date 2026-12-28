// Ep4 "Server and Client Components" (lesson V01ND): the whole video, recorded for real. Scene ids = the script's
// (lessons/V01ND/script.json). Needs diagrams_v01nd.js loaded in stage.html (after diagrams.js) and the default
// vscode-settings.json (no TypeScript squiggles needed).
// Start state: nextjs-code 01-first-app/part-08-style-the-cards WITHOUT node_modules in PROJECT; a copy WITH node_modules
// in S1DIR serves the S1 preview on port 3000 and is stopped (off camera) at S2, before the viewer-style npm install / dev.
// Typed code: M1 adds a console.log to app/events/page.tsx and M6 removes it (= part-09-where-code-runs); N1 types a
// button with onClick into components/event-card.tsx and N3 deletes it again; N4-N8 type components/save-button.tsx
// (18 lines); N9 adds the import + <SaveButton /> to the card; N11 deletes "use client" and N11B types it back.
// End state = part-10-save-button exactly.
// Not real in the app iframe: View Page Source (M3.3-M4B) = real captures assets/n-m4-source-head.png (the <head> part
// only, cropped) and assets/n-m4-source.png (Chrome's find match on "React Meetup"), from lessons/V01N/captures.
const T0_POINTS = ['Where our code runs', 'Why pages run on the server', 'A Save button that works'];
const LBL = { start: 'The starter app', server: 'Where code runs', client: 'A Save button' };

export const V01ND = {
  async setup(H) {
    const { page, ed, sleep, S } = H;
    H.s1pid = H.bg('npx next dev -p 3000 > /tmp/s1-dev.log 2>&1', process.env.S1DIR);
    await H.waitHttp(H.APP);
    await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
    // open the events page (the explorer reveals app > events, so M1 can click it in the tree)
    await page.keyboard.press('Control+KeyP'); await sleep(800);
    await page.keyboard.type('app/events/page.tsx', { delay: 40 }); await sleep(900);
    await page.keyboard.press('Enter'); await sleep(1500);
    // a taller terminal panel (made now, hidden again; S2 opens it) and a narrower file tree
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
    const pause = k => c.do(k, async () => { await S('label', '⏸  Pause and think'); });
    const header = () => app().locator('header >> visible=true').first();
    const list = () => app().locator('ul >> visible=true').first();
    const card1 = () => app().locator('article >> visible=true').first();
    const saveBtn = () => app().locator('article button >> visible=true').first();
    const overlay = t => app().getByText(t).first();
    const boxLines = async (a, b) => { // one outline from the line with `a` to the line with `b`
      const r1 = await H.line(a).boundingBox().catch(() => null), r2 = await H.line(b).boundingBox().catch(() => null);
      if (!r1 || !r2) return H.log('boxLines miss', a, b);
      await S('box', r1.x, r1.y, Math.min(Math.max(r1.width, r2.width), 900), r2.y + r2.height - r1.y, 1, 4);
    };
    const caretBefore = async (lineText, n) => { await H.clickLine(lineText); await H.keys('ArrowLeft', n, 40); };
    const openTree = async (folder, file) => { // expand `folder` in the explorer if needed, then open `file`
      const f = H.treeItem(folder);
      if ((await f.getAttribute('aria-expanded')) !== 'true') { await H.click(f); await sleep(500); }
      await H.click(H.treeItem(file).first()); await sleep(600);
    };
    const shotBox = async (fx, fy, fw, fh, n = 1) => { const r = await page.evaluate(a => window.S.shotRect(...a), [fx, fy, fw, fh]); await S('box', ...r, n, 4); };
    const reloadApp = async () => { await S('click'); await S('go', H.APP + '/events'); await sleep(1500); await H.sync(); };

    // ---------------- T0: title card
    await c.do('T0.0', async () => {});
    for (let i = 1; i <= 3; i++) await c.do(`T0.${i}`, async () => S('cardPoint', i - 1));
    // ---------------- S1: the starter app (preview server, events page)
    await c.do('S1.0', async () => { await S('hideCard'); await sleep(700); await S('label', '👍 Like  ·  🔔 Subscribe'); });
    await c.do('S1.1', async () => S('label', LBL.start));
    await c.do('S1.2', async () => { await H.pointTo(list(), { dx: 0.15, dy: 0.3 }); await sleep(c.budget('S1.2') * 450);
      await H.pointTo(app().getByText('42 seats left').first(), { dx: 0.5, dy: 0.5 }); });
    await c.do('S1.3', async () => S('label', 'Starter code: link in the description'));
    // ---------------- S2: npm install, npm run dev in VS Code's terminal
    await c.do('S2.0', async () => {
      await S('layout', 'editor'); await S('label', 'Ctrl + `'); H.kill(H.s1pid);
      await sleep(900); await page.keyboard.press('Control+Backquote'); await sleep(1800);
      await sleep(c.budget('S2.0') * 400);
      await H.type('npm install', 1.4); await page.keyboard.press('Enter');
    });
    await c.do('S2.1', async () => {
      await S('label', LBL.start);
      for (let i = 0; i < 40 && !(await H.treeItem('node_modules').count()); i++) await sleep(500);
      await H.box(H.treeItem('node_modules'));
    });
    await c.do('S2.2', async () => {
      await H.unbox(); await H.waitHttp(H.APP, false, 10);
      await waitTerm('found', 60); // npm install finished
      await H.type('npm run dev', 1.4); await page.keyboard.press('Enter');
      await waitTerm('Ready in'); await sleep(1500); await H.box(termLine('> next dev'));
    });
    await c.do('S2.3', async () => { await waitTerm('Local:'); await sleep(c.budget('S2.3') * 300); await H.box(termLine('Local:')); });
    // ---------------- S3: open the app, go to the events page
    await c.do('S3.0', async () => {
      await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(300);
      await S('go', 'about:blank'); await S('tab', 'New Tab'); await S('layout', 'split'); H.addrLock = true; await S('addr', '', true); await sleep(900);
      await H.pointTo(page.locator('#addr'), { dx: 0.3 });
      await H.typeAddrFull('localhost:3000', 1.6); await H.enterAddr('/');
      await sleep(3000); await H.sync(); await H.pointTo(header(), { dx: 0.1, dy: 0.5 });
    });
    await c.do('S3.1', async () => { await H.clickApp(header().getByRole('link', { name: 'Events' })); await sleep(800); await H.box(list()); });
    await c.do('S3.2', async () => { await H.unbox(); await H.pointTo(card1(), { dx: 0.7, dy: 0.4 }); });

    // ---------------- M1-M6: where code runs
    await c.do('M1.0', async () => S('label', LBL.server));
    await c.do('M1.1', async () => { await H.click(H.treeItem('page.tsx').first()); await sleep(600); }); // app/events/page.tsx (first page.tsx row)
    await c.do('M1.2', async () => { await boxLines('import { events }', 'import { EventCard }'); await sleep(c.budget('M1.2') * 450);
      await boxLines('{events.map', '))}'); });
    await c.do('M1.3', async () => { await H.unbox(); await sleep(c.budget('M1.3') * 450);
      await H.clickLine('return (', { end: false }); // the caret goes before return: a new line above it (the end of line 4, Enter)
      await page.keyboard.press('ArrowUp'); await page.keyboard.press('End'); await page.keyboard.press('Enter'); });
    await c.do('M1.4', async () => { await sleep(c.budget('M1.4') * 300); await tx('  console.log("rendering EventsPage");', 'M1.4', 0.4);
      await sleep(600); await H.boxLine('console.log'); });
    await c.do('M2.0', async () => { await H.unbox(); await S('label', '⌘ S  /  Ctrl + S'); await H.save(); await sleep(c.budget('M2.0') * 250);
      await S('label', '⌘ R  /  Ctrl + R'); await reloadApp(); });
    await c.do('M2.1', async () => S('label', LBL.server));
    await pause('M2.2');
    await c.do('M2B.0', async () => { await S('label', 'Ctrl + `'); await H.focusEditor(); await page.keyboard.press('Control+Backquote'); await sleep(1500); });
    await c.do('M2B.1', async () => { await S('label', LBL.server); await waitTerm('rendering EventsPage', 10); await H.box(termLast('rendering EventsPage')); });
    await c.do('M2B.2', async () => { await H.unbox(); await sleep(c.budget('M2B.2') * 200); await reloadApp(); await sleep(1200);
      await H.box(termLast('rendering EventsPage')); });
    await c.do('M2B.3', async () => H.unbox());
    await c.do('M3.0', async () => { await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); });
    await c.do('M3.1', async () => { await H.boxLine('import { EventCard }'); await sleep(c.budget('M3.1') * 450); await H.boxLine('<EventCard event'); });
    await c.do('M3.2', async () => { await H.unbox(); await sleep(c.budget('M3.2') * 500); await H.pointTo(list(), { dx: 0.8, dy: 0.9 }); });
    await c.do('M3.3', async () => { // the right-click menu of Chrome can't be shown inside the iframe: pointer + click ring + label
      await H.pointTo(app().locator('main >> visible=true').first(), { dx: 0.85, dy: 0.95 }); await S('click');
      await S('label', 'Right-click → View Page Source'); });
    await c.do('M4.0', async () => {
      await S('layout', 'browser'); H.addrLock = true; await S('addr', 'view-source:localhost:3000/events', false); await S('tab', 'view-source:localhost:3000/events');
      await S('shot', 'assets/n-m4-source-head.png'); await sleep(1200); await shotBox(0.02, 0.1, 0.96, 0.24); });
    await c.do('M4.1', async () => H.unbox());
    await pause('M4.2');
    await c.do('M4B.0', async () => { await S('label', '⌘ F  /  Ctrl + F'); await sleep(c.budget('M4B.0') * 300);
      await S('shot', 'assets/n-m4-source.png'); await sleep(600); await shotBox(0.543, 0.383, 0.076, 0.019); });
    await c.do('M4B.1', async () => { await S('label', LBL.server); await sleep(c.budget('M4B.1') * 400); await shotBox(0.941, 0.383, 0.022, 0.019, 2); });
    await c.do('M4B.2', async () => H.unbox());
    await c.do('M4B.3', async () => { await sleep(c.budget('M4B.3') * 450); await S('shot', ''); await S('layout', 'split'); H.addrLock = false; await H.sync(); });
    await c.do('M5.0', async () => { await S('diagram', 'whereCode', 'Where our code runs'); await S('step', 0); });
    await c.do('M5.1', async () => S('step', 1));
    await c.do('M5.2', async () => S('step', 2));
    await c.do('M5.3', async () => { await S('step', 3); await sleep(c.budget('M5.3') * 800); await S('hideDiagram'); });
    await c.do('M6.0', async () => { await sleep(600); await H.pointTo(list(), { dx: 0.3, dy: 0.3 }); });
    await c.do('M6.1', async () => { await sleep(c.budget('M6.1') * 450); await H.clickLine('console.log', { end: false });
      await page.keyboard.press('Control+Shift+KeyK'); await sleep(400); await H.save(); }); // = part-09

    // ---------------- N1-N12: a Save button
    await c.do('N1.0', async () => S('label', LBL.client));
    await c.do('N1.1', async () => { await openTree('components', 'event-card.tsx'); await sleep(c.budget('N1.1') * 300);
      await boxLines('<article className', '</article>'); });
    await c.do('N1.2', async () => { await H.unbox(); await sleep(c.budget('N1.2') * 450); await H.clickLine('seats left</p>'); await page.keyboard.press('Enter');
      await H.type('      <button>Save</button>', 2.2); });
    await c.do('N1.3', async () => { await sleep(c.budget('N1.3') * 250); await caretBefore('<button>Save</button>', '>Save</button>'.length);
      await tx(' onClick={() => console.log("saved")}', 'N1.3', 0.5); });
    await c.do('N1B.0', async () => H.boxLine('<button onClick'));
    await pause('N1B.1');
    await c.do('N2.0', async () => { await H.unbox(); await S('label', LBL.client); await H.save(); await sleep(2500); await H.box(overlay('Runtime Error')); });
    await c.do('N2.1', async () => { await H.unbox(); await H.box(overlay('Event handlers cannot be passed')); await sleep(c.budget('N2.1') * 350);
      await H.box(overlay(/onClick=\{function onClick\}/), 2); });
    await c.do('N2.2', async () => { await H.unbox(); await H.box(overlay(/app\/events\/page\.tsx \(\d+:\d+\)/)); });
    await c.do('N3.0', async () => { await H.unbox(); await H.boxLine('<button onClick'); });
    await c.do('N3.1', async () => H.unbox());
    await c.do('N3.2', async () => H.pointTo(overlay('Runtime Error'), { dx: 0.5, dy: 2 }));
    await c.do('N3.3', async () => { await sleep(c.budget('N3.3') * 350); await H.clickLine('<button onClick', { end: false });
      await page.keyboard.press('Control+Shift+KeyK'); await sleep(400); await H.save(); await sleep(3000); // = part-09 again
      if (await app().getByText('Runtime Error').count()) { await S('label', '⌘ R  /  Ctrl + R'); await reloadApp(); await sleep(800); await S('label', LBL.client); } });
    await c.do('N4.0', async () => { await S('layout', 'editor'); await sleep(900); await H.rightClick(H.treeItem('components')); await sleep(700);
      await H.click(H.menuItem(/^New File/)); await sleep(500); await H.type('save-button.tsx', 2.0); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('N4.1', async () => { await sleep(500); await H.focusEditor(); await sleep(c.budget('N4.1') * 400); await H.type('"use client";', 1.4); });
    await c.do('N4.2', async () => H.boxLine('"use client"'));
    await c.do('N5.0', async () => { await H.unbox(); await H.type('\n\n', 0.5); });
    await c.do('N5.1', async () => { await sleep(c.budget('N5.1') * 400); await tx('import { useState } from "react";', 'N5.1', 0.5); });
    await c.do('N5.2', async () => { await H.boxLine('import { useState }'); await sleep(c.budget('N5.2') * 450); await H.boxLine('"use client"'); });
    await c.do('N6.0', async () => { await H.unbox(); await sleep(c.budget('N6.0') * 400); await tx('\n\nexport function SaveButton() {', 'N6.0', 0.5); });
    await c.do('N6.1', async () => { await sleep(c.budget('N6.1') * 300); await tx('\n  const [saved, setSaved] = useState(false);\n', 'N6.1', 0.6); });
    await c.do('N6.2', async () => { const l = H.line('const [saved');
      await H.box(l.locator('span span').filter({ hasText: /^saved$/ }).first(), 1, 3); await sleep(c.budget('N6.2') * 450);
      await H.unbox(); await H.box(l.locator('span span').filter({ hasText: /^setSaved$/ }).first(), 1, 3); });
    await c.do('N7.0', async () => { await H.unbox(); await tx('\n  return (\n    <button\n      type="button"', 'N7.0', 0.6); });
    await c.do('N7.1', async () => { await sleep(c.budget('N7.1') * 400); await tx('\n      aria-pressed={saved}', 'N7.1', 0.5); });
    await c.do('N7.2', async () => { await sleep(c.budget('N7.2') * 250); await tx('\n      onClick={() => setSaved(!saved)}', 'N7.2', 0.5); await H.boxLine('onClick={() => setSaved'); });
    await c.do('N8.0', async () => { await H.unbox(); await sleep(c.budget('N8.0') * 300); await tx('\n      className="mt-3 rounded-lg border px-3 py-1"\n    >', 'N8.0', 0.5); });
    await c.do('N8.1', async () => { await sleep(c.budget('N8.1') * 350); await tx('\n      {saved ? "Saved" : "Save"}', 'N8.1', 0.5); });
    await c.do('N8.2', async () => H.boxLine('{saved ?'));
    await c.do('N8.3', async () => { await H.unbox(); await sleep(c.budget('N8.3') * 300); await H.type('\n    </button>\n  );\n}\n', 2.0); await H.save(); }); // = part-10 save-button.tsx
    await c.do('N9.0', async () => { await S('layout', 'split'); await sleep(900); await H.click(H.tab('event-card.tsx')); });
    await c.do('N9.1', async () => { await sleep(c.budget('N9.1') * 300); await H.clickLine('import type { EventItem }');
      await tx('\nimport { SaveButton } from "@/components/save-button";', 'N9.1', 0.45); await sleep(400);
      await H.box(H.line('@/components/save-button').locator('span span').filter({ hasText: /@\// }).first(), 1, 3); });
    await c.do('N9.2', async () => { await H.unbox(); await H.clickLine('seats left</p>'); await H.type('\n      <SaveButton />', 1.6); await sleep(300);
      await H.save(); await sleep(2500); if (!(await saveBtn().count())) await reloadApp(); }); // = part-10 event-card.tsx
    await c.do('N9.3', async () => { await H.clickApp(saveBtn()); await sleep(c.budget('N9.3') * 300); await H.clickApp(saveBtn()); });
    await c.do('N10.0', async () => H.pointTo(saveBtn(), { dx: 0.5, dy: 0.7 }));
    await c.do('N10D.0', async () => { await S('diagram', 'hydration', 'Two steps: HTML, then hydration'); await S('step', 0); });
    await c.do('N10D.1', async () => S('step', 1));
    await c.do('N10D.2', async () => S('step', 2));
    await c.do('N10D.3', async () => { await S('step', 3); await sleep(c.budget('N10D.3') * 800); await S('hideDiagram'); });
    await c.do('N11.0', async () => { await sleep(600); await H.click(H.tab('save-button.tsx')); await page.keyboard.press('Control+Home'); await sleep(c.budget('N11.0') * 300);
      await H.keys('Control+Shift+KeyK', 2, 500); });
    await c.do('N11.1', async () => { await H.save(); await sleep(2500); await H.box(overlay('Build Error')); });
    await c.do('N11.2', async () => { await H.unbox(); await H.box(overlay(/You're importing a module that depends on/)); });
    await c.do('N11.3', async () => { await H.unbox(); await H.box(overlay('Import trace')); });
    await c.do('N11B.0', async () => { await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+Home'); await H.type('"use client";\n\n', 1.6);
      await sleep(300); await H.save(); await sleep(2500); // = part-10 again
      if (!(await saveBtn().count())) await reloadApp();
      await H.clickApp(saveBtn()); await sleep(1200); await H.clickApp(saveBtn()); });
    await c.do('N12.0', async () => { await H.click(H.tab('save-button.tsx')); await page.keyboard.press('Control+Home'); await H.boxLine('"use client"'); });
    await c.do('N12.1', async () => { await H.unbox(); await H.click(H.tab('page.tsx')); await sleep(500); await H.boxLine('import { events }'); });
    await c.do('N12.2', async () => { await H.unbox(); await H.clickApp(saveBtn()); });
    // ---------------- Z1: recap
    await c.do('Z1.0', async () => { await S('label', 'Recap'); await H.pointTo(list(), { dx: 0.5, dy: 0.2 }); });
    await c.do('Z1.1', async () => H.pointTo(H.tab('page.tsx')));
    await c.do('Z1.2', async () => H.pointTo(card1(), { dx: 0.6, dy: 0.4 }));
    await c.do('Z1.3', async () => { await H.clickApp(app().locator('article button >> visible=true').nth(1)); await sleep(c.budget('Z1.3') * 300);
      await H.click(H.tab('save-button.tsx')); await page.keyboard.press('Control+Home'); await H.boxLine('"use client"'); });
    await c.do('Z1.4', async () => { await H.unbox(); await S('label', ''); await H.pointAt(900, 520); });
  },
};
