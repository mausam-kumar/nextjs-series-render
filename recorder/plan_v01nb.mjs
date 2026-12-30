// Ep2 "Pages, Links and Layouts" (lesson V01NB): the whole video, recorded for real. Scene ids = the script's.
// v12: record with install_in_project=yes. The dev server runs in PROJECT from the start (the viewer already has the
// app running from video 1), so there is no on-camera npm install.
const T0_POINTS = ['Routing: pages and addresses', 'Links between pages', 'A header on every page'];
const LBL = { start: 'The starter app', page: 'A second page', list: 'Show a list', link: 'Link the pages', layout: 'A header on every page' };

export const V01NB = {
  async setup(H) {
    const { page, ed, sleep, S } = H;
    H.s1pid = H.bg('npx next dev -p 3000 > /tmp/s1-dev.log 2>&1', process.env.HOME + '/work/event-desk');
    await H.waitHttp(H.APP);
    await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
    await page.keyboard.press('Control+KeyP'); await sleep(800);
    await page.keyboard.type('app/page.tsx', { delay: 40 }); await sleep(900);
    await page.keyboard.press('Enter'); await sleep(1500);
    // a taller terminal panel (made now, hidden again; S2 opens it) and a narrower file tree
    await page.keyboard.press('Control+Backquote'); await sleep(3000);
    const pb = await ed.locator('.part.panel').boundingBox(); await H.drag(pb.x + pb.width / 2, pb.y - 1, pb.x + pb.width / 2, pb.y - 160);
    await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(800);
    const sb = await ed.locator('.part.sidebar').boundingBox(); await H.drag(sb.x + sb.width + 1, sb.y + sb.height / 2, sb.x + sb.width - 30, sb.y + sb.height / 2);
    await H.park(); await S('go', H.APP); await sleep(7000); await H.sync();
    await S('card', 'Pages, Links and Layouts', "In this video you'll learn:", T0_POINTS);
    await H.pointAt(900, 420, 10);
  },
  async run(H, c) {
    const { S, sleep, page, ed, app } = H;
    const term = () => ed.locator('.terminal-wrapper .xterm-rows > div');
    const termLine = t => term().filter({ hasText: t }).first();
    const tx = async (text, key, frac = 0.85) => H.type(text, Math.max(1, c.budget(key) * frac));
    const pause = k => c.do(k, async () => { await S('label', '⏸  Pause and think'); });
    // v12b: make sure the editor really has the keyboard (the hidden app can take focus when a new page file appears)
    const editorFocus = async () => {
      for (let i = 0; i < 4; i++) {
        await H.focusEditor(); await sleep(300);
        if (await ed.locator('.editor-instance .monaco-editor.focused >> visible=true').count()) return true;
        H.log('editor focus retry', i + 1); await sleep(600);
      }
      return false;
    };
    // v11: "Topic N of 3" progress card at the start of each of the three topics (done = ticked, current = marked)
    const topicCard = async i => {
      const pts = T0_POINTS.map((p, k) => k < i ? `<span style="opacity:.5">✓&nbsp; ${p}</span>` : k === i ? `<b>▶</b>${p}` : `<span style="opacity:.5">${p}</span>`);
      await S('card', `Topic ${i + 1} of 3`, 'In this video', pts); for (let k = 0; k < 3; k++) await S('cardPoint', k);
    };

    // ---------------- T0: title card
    await c.do('T0.0', async () => {});
    for (let i = 1; i <= 3; i++) await c.do(`T0.${i}`, async () => S('cardPoint', i - 1));
    // ---------------- S1: the starter app (preview server)
    await c.do('S1.0', async () => { await S('hideCard'); await sleep(700); await S('label', '👍 Like  ·  🔔 Subscribe'); });
    await c.do('S1.1', async () => S('label', LBL.start));
    await c.do('S1.2', async () => H.pointTo(app().locator('h1 >> visible=true').first(), { dx: 0.6, dy: 0.6 }));
    await c.do('S1.3', async () => S('label', 'Starter code: link in the description'));
    // ---------------- S3 (v12): the dev server is already running; the home page file
    await c.do('S3.0', async () => { await S('label', 'npm run dev → localhost:3000'); await sleep(c.budget('S3.0') * 450); await H.box(page.locator('#addr'), 1, 3); });
    await c.do('S3.1', async () => { await H.unbox(); await S('label', LBL.start); await H.boxLine('Event Desk'); await sleep(c.budget('S3.1') * 500);
      await H.unbox(); await H.box(app().locator('h1 >> visible=true').first()); });
    // ---------------- E0 / E0B: routing diagrams
    await c.do('E0.0', async () => { await H.unbox(); await topicCard(0); await sleep(c.budget('E0.0') * 380); await S('label', LBL.page);
      await S('diagram', 'paths', 'Pages and paths'); await S('step', 0); await S('hideCard'); });
    await c.do('E0.1', async () => S('step', 1));
    await c.do('E0.2', async () => { await S('diagram', 'request', 'Routing'); await S('step', 0);
      await sleep(c.budget('E0.2') * 250); await S('step', 1); await sleep(c.budget('E0.2') * 300); await S('step', 2); });
    await c.do('E0.3', async () => { await S('diagram', 'folders', 'Routes in code, or routes from folders'); await S('step', 0); });
    await c.do('E0B.0', async () => S('step', 1));
    await c.do('E0B.1', async () => S('step', 2));
    await c.do('E0B.2', async () => { await S('step', 3); await S('label', 'App Router = the app folder'); });  // v12b: App Router named before we build
    await c.do('E0B.3', async () => { await S('label', LBL.page); await S('step', 4); await sleep(c.budget('E0B.3') * 700); await S('hideDiagram'); });
    // ---------------- E1 / E1B: the real 404
    await c.do('E1.1', async () => H.pointTo(page.locator('#addrText'), { dx: 0.95 }));
    await c.do('E1.2', async () => { H.addrLock = true; await H.typeAddr('/events', Math.min(2.5, c.budget('E1.2') * 0.8)); });
    await pause('E1.4');
    await c.do('E1B.0', async () => { await S('label', LBL.page); await H.enterAddr('/events'); });
    // ---------------- E2 / E3: folder and page.tsx in the real explorer
    await c.do('E2.0', async () => { await S('layout', 'editor'); await H.pointAt(115, 250); });
    await c.do('E2.1', async () => { await H.rightClick(H.treeItem('app')); await sleep(700); await H.click(H.menuItem(/^New Folder/)); });
    await c.do('E2.2', async () => { await sleep(300); await H.type('events', 1.6); await sleep(400); await page.keyboard.press('Enter'); });
    await c.do('E3.0', async () => H.pointTo(H.treeItem('events'), { dx: 0.3 }));
    await c.do('E3.1', async () => { await H.rightClick(H.treeItem('events')); await sleep(700); await H.click(H.menuItem(/^New File/)); await sleep(500);
      await H.type('page.tsx', 1.8); await sleep(300); await page.keyboard.press('Enter'); });
    // ---------------- E4 / E5: the page function
    await c.do('E4.0', async () => { await editorFocus(); await sleep(c.budget('E4.0') * 550); await S('label', 'Pages are Server Components'); });
    await c.do('E4.1', async () => { await S('label', LBL.page); await editorFocus(); await tx('export default function EventsPage() {', 'E4.1'); });
    await c.do('E5.0', async () => { await editorFocus(); await H.clickLine('EventsPage'); await page.keyboard.press('End'); await H.type('\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Events</h1>\n    </main>\n  );\n}\n',
      Math.max(4, (c.tOf('E5.2') - c.now()) * 0.9)); });
    await c.do('E5.2', async () => { await H.save(); if (!(await H.line('font-bold">Events</h1>').count())) H.log('WARNING: events page code missing after E5'); });
    // ---------------- E6: the page is already there (fast refresh)
    await c.do('E6.0', async () => S('layout', 'split'));
    await c.do('E6.1', async () => { await H.box(app().locator('h1 >> visible=true').first()); });
    await c.do('E6.2', async () => { await H.unbox(); await H.pointTo(page.locator('#addrText'), { dx: 0.9 }); await H.box(page.locator('#addr'), 1, 3); });
    // ---------------- E7 / E7B / E8: a build error on purpose
    await c.do('E7.0', async () => H.unbox());
    await c.do('E7.1', async () => { await H.clickLine('font-bold">Events</h1>'); await H.keys('Shift+ArrowLeft', 5, 110); await sleep(400); await page.keyboard.press('Backspace'); });
    await pause('E7.3');
    await c.do('E7B.0', async () => { await S('label', LBL.page); await H.save(); await sleep(2500);
      await H.box(app().getByText('Build Error', { exact: false }).first()); });
    await c.do('E8.0', async () => { await H.unbox(); await H.box(app().locator('[data-nextjs-codeframe]').first()); });
    await c.do('E8.1', async () => { await H.unbox(); await H.boxLine('font-bold">Events'); });
    await c.do('E8.2', async () => { await H.unbox(); await H.clickLine('font-bold">Events'); await H.type('</h1>', 1.5); await sleep(300); await H.save(); });

    // ---------------- F1-F5: a list of events
    await c.do('F1.0', async () => S('label', LBL.list));
    await c.do('F1.1', async () => { await H.focusEditor(); await page.keyboard.press('Control+Home'); });
    await c.do('F1.2', async () => tx('const events = [\n', 'F1.2', 0.6));
    await c.do('F2.0', async () => H.boxLine('const events'));
    await c.do('F2.1', async () => { await H.unbox(); await tx('  { id: 1, title: "React Meetup" },\n', 'F2.1'); });
    await c.do('F2.2', async () => tx('  { id: 2, title: "Next.js Workshop" },\n  { id: 3, title: "TypeScript Night" },\n];\n\n', 'F2.2'));
    await c.do('F3.0', async () => { await H.clickLine('font-bold">Events</h1>'); await page.keyboard.press('Enter'); await tx('      <ul className="mt-4">', 'F3.0', 0.5); });
    await c.do('F3.1', async () => { await page.keyboard.press('Enter'); await H.type('        {', 0.8); await sleep(300); await H.boxLine('        {'); });
    await c.do('F3.2', async () => { await H.unbox(); await H.type('events.map((event) => (', 2.2); await sleep(500); await H.boxLine('events.map'); });
    await c.do('F4.0', async () => { await H.unbox(); await tx('\n          <li key={event.id}>{event.title}</li>', 'F4.0'); });
    await c.do('F4.1', async () => H.boxLine('<li key'));
    await c.do('F4.2', async () => { await H.unbox(); await tx('\n        ))}\n      </ul>', 'F4.2', 0.6); await H.save(); });
    await c.do('F5.0', async () => { await sleep(600); await H.box(app().locator('ul >> visible=true').first()); });
    await c.do('F5.1', async () => { await H.unbox(); await H.boxLine('events.map'); });
    await c.do('F5.2', async () => { await H.unbox(); await H.boxLine('<li key'); });

    // ---------------- G1-G5: public files, Link
    await c.do('G1.0', async () => { await H.unbox(); await topicCard(1); await sleep(c.budget('G1.0') * 330); await S('hideCard'); await S('label', LBL.link); });
    await c.do('G1.1', async () => { await H.pointTo(page.locator('#addrText'), { dx: 0.95 }); await H.eraseAddr('/events'.length, 1.2); await H.enterAddr('/');
      await sleep(c.budget('G1.1') * 400); await H.click(H.tab('page.tsx', false)); });
    await c.do('G1.2', async () => { await S('label', '⌘ A  /  Ctrl + A'); await sleep(500); await page.keyboard.press('Control+KeyA'); await sleep(900);
      await page.keyboard.press('Delete'); });
    await c.do('G2.0', async () => { await S('label', LBL.link); await tx('import Link from "next/link";\n\n', 'G2.0', 0.6); });
    await c.do('G2.1', async () => tx('export default function Home() {\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Event Desk</h1>\n', 'G2.1'));
    await c.do('G3.0', async () => tx('      <Link className="underline" href="/events">\n', 'G3.0', 0.7));
    await c.do('G3.1', async () => tx('        See all events\n      </Link>\n    </main>\n  );\n}\n', 'G3.1'));
    await c.do('G3.2', async () => { await H.save(); await sleep(1500); await H.box(app().getByRole('link', { name: 'See all events' })); });
    await c.do('G4.0', async () => { const l = app().getByRole('link', { name: 'See all events' }); await H.box(l); await sleep(900); await H.clickApp(l); await H.unbox(); });
    await c.do('G4.1', async () => H.box(page.locator('#addr'), 1, 3));
    await c.do('G4.2', async () => { await H.unbox(); await H.boxLine('<Link className'); await sleep(c.budget('G4.2') * 550); await H.unbox();
      await S('diagram', 'linkvsa', 'Anchor tag or Link?'); await S('step', 0); });
    await c.do('G4.3', async () => S('step', 1));
    await c.do('G4.4', async () => S('step', 2));
    await c.do('G4.5', async () => { await S('step', 3); await S('label', 'Client-side navigation'); });
    await c.do('G4.6', async () => { await S('step', 4); await S('label', 'Prefetching: early loading (live app)'); await sleep(c.budget('G4.6') * 850); await S('hideDiagram'); await S('label', LBL.link); });
    await c.do('G5.0', async () => { await H.unbox(); await H.click(H.tab('page.tsx', 'events')); await sleep(500); await page.keyboard.press('Control+Home');
      await H.type('import Link from "next/link";\n\n', 2.5); });
    await c.do('G5.1', async () => { await H.clickLine('</ul>'); await tx('\n      <Link className="underline" href="/">\n        Back home\n      </Link>', 'G5.1'); });
    await c.do('G5.2', async () => { await H.save(); await sleep(1200); await H.clickApp(app().getByRole('link', { name: 'Back home' })); });
    // ---------------- G5N: DevTools (real captures of the same app, shown in the browser frame)
    await c.do('G5N.0', async () => { await S('label', '⌥ ⌘ I  /  Ctrl + Shift + I'); await sleep(600); await S('shot', 'assets/n-g5n-network-home.png'); });
    await c.do('G5N.1', async () => { await S('label', LBL.link); await sleep(c.budget('G5N.1') * 600);
      const r = await page.evaluate(() => window.S.shotRect(0.05, 0.075, 0.2, 0.04)); await H.pointAt(r[0] + r[2] / 2, r[1] + r[3] / 2); await S('click');
      await S('shot', 'assets/n-g5n-network-events.png'); await app().getByRole('link', { name: 'See all events' }).dispatchEvent('click'); await sleep(500); await H.blurApp(); await H.unhover(); await H.park(); });
    await c.do('G5N.2', async () => { await sleep(c.budget('G5N.2') * 250); const r = await page.evaluate(() => window.S.shotRect(0.48, 0.672, 0.112, 0.092)); await S('box', ...r, 1, 4); });
    // v11b: the same click with a plain <a> (real capture of the same app, home link as <a>): a document row and 22 requests
    await c.do('G5N.3', async () => { await H.unbox(); await S('label', 'Test: the same link as an anchor tag <a>'); await sleep(700);
      await S('shot', 'assets/n-g5n-network-anchor.png'); await sleep(c.budget('G5N.3') * 450);
      const r = await page.evaluate(() => window.S.shotRect(0.004, 0.716, 0.6, 0.031)); await S('box', ...r, 1, 4); });
    await c.do('G5N.4', async () => { await H.unbox(); const r = await page.evaluate(() => window.S.shotRect(0.006, 0.968, 0.122, 0.03)); await S('box', ...r, 1, 4);
      await sleep(c.budget('G5N.4') * 800); await H.unbox(); });
    await c.do('G5N.5', async () => { await H.unbox(); await S('label', 'Our test, on the dev server'); await sleep(c.budget('G5N.5') * 850); await S('label', LBL.link); });
    await c.do('G5N.6', async () => { await H.unbox(); await S('shot', ''); await sleep(800); await H.clickApp(app().getByRole('link', { name: 'Back home' })); });

    // ---------------- H1-H5: the layout
    await c.do('H1.0', async () => { await topicCard(2); await sleep(c.budget('H1.0') * 800); await S('label', LBL.layout); });
    await c.do('H1.1', async () => { await S('hideCard'); await sleep(500); await H.boxLine('href="/">'); });
    await c.do('H1.2', async () => { await H.unbox(); await H.click(H.tab('page.tsx', false)); await sleep(600); await H.boxLine('href="/events">');
      await H.box(app().getByRole('link', { name: 'See all events' }), 2); });
    await c.do('H1.3', async () => S('label', '10 pages = 10 copies of the links'));
    await c.do('H1.4', async () => { await H.unbox(); await S('label', LBL.layout); await sleep(c.budget('H1.4') * 600); await S('layout', 'editor'); });
    // v11: no label while we work in the full editor: the label pill covered the boxed {children} line
    await c.do('H2.0', async () => { await S('label', ''); await H.click(H.treeItem('layout.tsx')); });
    await c.do('H2.2', async () => { await H.clickLine('{children}'); await H.boxLine('{children}'); });
    await c.do('H3.0', async () => { await H.unbox(); await H.clickLine('import { Geist'); await page.keyboard.press('Enter'); await H.type('import Link from "next/link";', 2.5); });
    await c.do('H3.1', async () => { await H.clickLine('<body className'); await H.keys('ArrowLeft', '{children}</body>'.length, 60); await sleep(300);
      await page.keyboard.press('Enter'); await tx('        <header className="flex gap-4 border-b p-4">', 'H3.1', 0.5); });
    await c.do('H3.2', async () => tx('\n          <Link href="/">Home</Link>\n          <Link href="/events">Events</Link>\n        </header>\n        ', 'H3.2'));
    await c.do('H3.3', async () => { await page.keyboard.press('End'); await H.keys('ArrowLeft', '</body>'.length, 60); await page.keyboard.press('Enter');
      await H.type('      ', 0.5); await sleep(400); await H.save(); await H.boxLine('<header'); });
    await c.do('H4.0', async () => { await H.unbox(); await S('label', LBL.layout); await S('layout', 'split'); await sleep(1500); await H.box(app().locator('header >> visible=true').first()); });
    await c.do('H4.1', async () => H.unbox());
    await c.do('H4.2', async () => H.pointTo(app().locator('header >> visible=true').first().getByRole('link', { name: 'Events' }), { dx: 0.5, dy: 1.6 }));
    await pause('H4.3');
    await c.do('H4C.0', async () => { await S('label', LBL.layout); await H.clickApp(app().locator('header >> visible=true').first().getByRole('link', { name: 'Events' })); });
    await c.do('H4C.1', async () => H.box(app().locator('header >> visible=true').first()));
    await c.do('H4D.0', async () => { await H.unbox(); await S('diagram', 'layout', 'How a layout works'); await S('step', 0); });
    await c.do('H4D.1', async () => S('step', 1));
    await c.do('H4D.2', async () => S('step', 2));
    await c.do('H4D.3', async () => { await S('step', 3); await sleep(c.budget('H4D.3') * 380); await S('step', 4); await sleep(c.budget('H4D.3') * 450); await S('hideDiagram'); });
    await c.do('H4B.0', async () => { await H.click(H.tab('page.tsx', 'events')); await H.clickLine('href="/">', { end: false }); await H.keys('Control+Shift+KeyK', 3, 450); });
    await c.do('H4B.1', async () => { await page.keyboard.press('Control+Home'); await sleep(300); await H.keys('Control+Shift+KeyK', 2, 450); });
    await c.do('H4B.2', async () => { await H.click(H.tab('page.tsx', false)); await H.clickLine('href="/events">', { end: false }); await H.keys('Control+Shift+KeyK', 3, 450);
      await page.keyboard.press('Control+Home'); await sleep(300); await H.keys('Control+Shift+KeyK', 2, 450); await H.save();
      await H.click(H.tab('page.tsx', 'events')); await H.save(); });
    await c.do('H4B.3', async () => { await sleep(c.budget('H4B.3') * 300); await H.clickApp(app().locator('header >> visible=true').first().getByRole('link', { name: 'Home' })); });
    await c.do('H5.0', async () => { await H.click(H.tab('layout.tsx')); await H.box(page.locator('#tabTitle'), 1, 3); });
    await c.do('H5.1', async () => { await H.unbox(); await sleep(c.budget('H5.1') * 500); await H.clickLine('title:'); await H.boxLine('title:'); });
    await c.do('H5.2', async () => { await H.unbox(); await H.clickLine('title:'); await H.keys('ArrowLeft', 2, 80); await H.keys('Shift+ArrowLeft', 'Create Next App'.length, 50);
      await sleep(400); await H.type('Event Desk', 1.5); await sleep(300); await S('label', '⌘ S  /  Ctrl + S'); await H.save(); });
    await c.do('H5.3', async () => { await S('label', LBL.layout); await sleep(800); await H.box(page.locator('#tabTitle'), 1, 3); await sleep(c.budget('H5.3') * 400);
      await H.clickApp(app().locator('header >> visible=true').first().getByRole('link', { name: 'Events' })); await H.box(page.locator('#tabTitle'), 1, 3); });
    // ---------------- Z1: recap
    await c.do('Z1.0', async () => { await H.unbox(); await S('label', 'Recap'); await H.pointTo(app().locator('h1 >> visible=true').first()); });
    await c.do('Z1.1', async () => { await H.clickApp(app().locator('header >> visible=true').first().getByRole('link', { name: 'Home' })); await sleep(1800);
      await H.clickApp(app().locator('header >> visible=true').first().getByRole('link', { name: 'Events' })); });
    await c.do('Z1.2', async () => H.pointTo(app().locator('ul >> visible=true').first()));
    await c.do('Z1.3', async () => { await H.pointTo(app().locator('header >> visible=true').first()); await sleep(c.budget('Z1.3') * 400); await H.pointTo(page.locator('#tabTitle')); });
    // v12: the "Your turn" challenge
    await c.do('Z1.4', async () => { await S('label', ''); await S('card', 'Your turn', 'A small challenge', ['Create <code>app/about/page.tsx</code>', 'Show an About heading',
      'Add an About link to the header', 'Check the header on all three pages']); for (let k = 0; k < 4; k++) { await S('cardPoint', k); await sleep(c.budget('Z1.4') * 180); } });
    await c.do('Z1.5', async () => { await S('hideCard'); await H.pointAt(900, 520); });
  },
};
