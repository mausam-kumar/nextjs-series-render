// Ep5 "Dynamic Routes" (lesson V01NE): the whole video, recorded for real. Scene ids = the script's (lessons/V01NE/script.json).
// Start state: nextjs-code 01-first-app/part-11-build-for-visitors WITHOUT node_modules in PROJECT; a copy WITH node_modules
// in S1DIR serves the S1 preview on port 3000 and is stopped (off camera) at S2, before the viewer-style npm install / npm run dev.
// Needs vscode-settings.V01NE.json (TypeScript checks on: the params hover in D5 and the red line + hover in M2 are real)
// and stage.html loading diagrams_v01ne.js after diagrams.js (diagrams v01ne_routes, v01ne_dynamic).
// Real capture: assets/v01ne-c13-view-source.png (V02NA c13: view-source of a missing event, the robots noindex tag; M5.2).
// End state = 01-first-app/part-16-pages-made-early (part 12 after D6, 13 after L5B, 14 after M6, 15 after K2, 16 after A3).
const T0_POINTS = ['Dynamic routes: one page for every event', 'A page for missing events', 'Links, and pages made early'];
const LBL = { start: 'The starter app', dynamic: 'One page for every event', loading: 'Show something while it waits',
  missing: "Events that don't exist", link: 'Link the cards', ahead: 'Make the pages early' };

export const V01NE = {
  async setup(H) {
    const { page, ed, sleep, S } = H;
    H.s1pid = H.bg('npx next dev -p 3000 > /tmp/s1-dev.log 2>&1', process.env.S1DIR);
    await H.waitHttp(H.APP);
    await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
    await page.keyboard.press('Control+KeyP'); await sleep(800);
    await page.keyboard.type('app/events/page.tsx', { delay: 40 }); await sleep(900);
    await page.keyboard.press('Enter'); await sleep(1500);
    // a taller terminal panel (made now, hidden again; S2 opens it) and a narrower file tree
    await page.keyboard.press('Control+Backquote'); await sleep(3000);
    const pb = await ed.locator('.part.panel').boundingBox(); await H.drag(pb.x + pb.width / 2, pb.y - 1, pb.x + pb.width / 2, pb.y - 200);
    await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(800);
    const sb = await ed.locator('.part.sidebar').boundingBox(); await H.drag(sb.x + sb.width + 1, sb.y + sb.height / 2, sb.x + sb.width - 30, sb.y + sb.height / 2);
    await H.park(); await S('go', H.APP + '/events'); await sleep(7000); await H.sync();
    await S('card', 'Dynamic Routes', "In this video you'll learn:", T0_POINTS);
    await H.pointAt(900, 420, 10);
  },
  async run(H, c) {
    const { S, sleep, page, ed, app } = H;
    const term = () => ed.locator('.terminal-wrapper .xterm-rows > div').filter({ visible: true }); // only the shown terminal (two exist from A1)
    const termLine = t => term().filter({ hasText: t }).first();
    const termLast = t => term().filter({ hasText: t }).last();
    const waitTerm = async (t, secs = 60, last = false) => { for (let i = 0; i < secs * 2 && !(await term().filter({ hasText: t }).count()); i++) await sleep(500);
      return last ? termLast(t) : termLine(t); };
    const tx = async (text, key, frac = 0.85) => H.type(text, Math.max(1, c.budget(key) * frac));
    const pause = k => c.do(k, async () => { await S('label', '⏸  Pause and think'); });
    const header = () => app().locator('header >> visible=true').first();
    const card1 = () => app().locator('article >> visible=true').first();
    const list = () => app().locator('ul >> visible=true').first();
    const h1 = () => app().locator('h1 >> visible=true').first();
    const badge = () => app().getByRole('button', { name: /issue/i }).first(); // Next.js dev tools badge ("Open 1 issue")
    const squiggle = () => ed.locator('.squiggly-error >> visible=true').first();
    const hover = () => ed.locator('.monaco-hover >> visible=true').first();
    const slugTab = () => H.tab('page.tsx', '[slug]');
    const caretBefore = async (lineText, n) => { await H.clickLine(lineText); await H.keys('ArrowLeft', n, 40); };
    const showHover = async () => { await page.keyboard.press('Control+KeyK'); await page.keyboard.press('Control+KeyI'); await sleep(900); };
    const reloadApp = async () => { await H.pointTo(page.locator('.nav'), { dx: 0.92 }); await S('click');
      const f = H.appFrame(); if (f) await f.evaluate(() => location.reload()).catch(() => {}); await sleep(900); await H.sync(); };
    const openInTree = async (folder, file) => { // expand the folder only when the file row is not shown yet
      if (!(await H.treeItem(file).count())) { await H.click(H.treeItem(folder)); await sleep(500); }
      await H.click(H.treeItem(file)); await sleep(600);
    };
    const newIn = async (folder, kind, name, secs = 1.8) => {
      await H.rightClick(H.treeItem(folder)); await sleep(700); await H.click(H.menuItem(kind === 'folder' ? /^New Folder/ : /^New File/)); await sleep(500);
      await H.type(name, secs); await sleep(300); await page.keyboard.press('Enter'); await sleep(600);
    };

    // ---------------- T0: title card
    await c.do('T0.0', async () => {});
    for (let i = 1; i <= 3; i++) await c.do(`T0.${i}`, async () => S('cardPoint', i - 1));
    // ---------------- S1: the starter app (preview server, events page)
    await c.do('S1.0', async () => { await S('hideCard'); await sleep(700); await S('label', '👍 Like  ·  🔔 Subscribe'); });
    await c.do('S1.1', async () => S('label', LBL.start));
    await c.do('S1.2', async () => { await H.pointTo(list(), { dx: 0.2, dy: 0.3 }); await sleep(c.budget('S1.2') * 400); await H.pointTo(card1(), { dx: 0.4, dy: 0.3 }); });
    await c.do('S1.3', async () => S('label', 'Starter code: link in the description'));
    // ---------------- S2: npm install, npm run dev in VS Code's terminal
    await c.do('S2.0', async () => {
      await S('layout', 'editor'); await S('label', 'Ctrl + `'); H.kill(H.s1pid);
      await sleep(900); await sleep(c.budget('S2.0') * 350); await page.keyboard.press('Control+Backquote'); await sleep(1800);
      await H.type('npm install', 1.4); await page.keyboard.press('Enter');
    });
    await c.do('S2.1', async () => {
      await S('label', LBL.start);
      for (let i = 0; i < 40 && !(await H.treeItem('node_modules').count()); i++) await sleep(500);
      await H.box(H.treeItem('node_modules'));
    });
    await c.do('S2.2', async () => {
      await H.unbox(); await H.waitHttp(H.APP, false, 10);
      await waitTerm('found', 30); // npm install finished
      await H.type('npm run dev', 1.4); await page.keyboard.press('Enter');
      await waitTerm('Ready in', 20);
      await sleep(1500); await H.box(termLine('> next dev'));
    });
    await c.do('S2.3', async () => { await H.box(await waitTerm('Local:', 20)); });
    // ---------------- S3: open the app, go to the events page, a title is not a link yet
    await c.do('S3.0', async () => {
      await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(300);
      await S('go', 'about:blank'); await S('tab', 'New Tab'); await S('layout', 'split'); H.addrLock = true; await S('addr', '', true); await sleep(900);
      await H.pointTo(page.locator('#addr'), { dx: 0.3 });
      await H.typeAddrFull('localhost:3000', 1.6); await H.enterAddr('/');
      await sleep(3000); await H.sync();
    });
    await c.do('S3.1', async () => { await H.clickApp(header().getByRole('link', { name: 'Events' })); await sleep(900); await H.box(card1()); });
    await c.do('S3.2', async () => { await H.unbox(); await H.clickApp(app().getByRole('heading', { name: 'React Meetup' })); });

    // ---------------- D0-D1: the address of one event; the slug in the data file
    await c.do('D0.0', async () => { await S('label', LBL.dynamic); await H.pointTo(page.locator('#addrText'), { dx: 0.9 }); });
    await c.do('D0.1', async () => { H.addrLock = true; await S('addr', 'localhost:3000/events/react-meetup', false); await H.box(page.locator('#addr'), 1, 3); });
    await c.do('D0.2', async () => { await H.unbox(); H.addrLock = false; await H.sync(); await H.park(); });
    await c.do('D1.0', async () => { await S('layout', 'editor'); await sleep(800); await openInTree('lib', 'events.ts'); await H.boxLine('export const events'); });
    await c.do('D1.1', async () => { await H.unbox(); await H.boxLine('slug: "react-meetup"'); });
    await c.do('D1.2', async () => { await H.unbox(); await sleep(c.budget('D1.2') * 300); await H.boxLine('slug: "nextjs-workshop"', 1); await H.boxLine('slug: "typescript-night"', 2); });
    // ---------------- D2 / D2B: diagrams
    await c.do('D2.0', async () => { await H.unbox(); await S('diagram', 'v01ne_routes', 'Routes from folders'); await S('step', 0); });
    await c.do('D2.1', async () => S('step', 1));
    await c.do('D2.2', async () => { await S('step', 2); await sleep(c.budget('D2.2') * 450); await S('step', 3); });
    await c.do('D2B.0', async () => { await S('diagram', 'v01ne_dynamic', 'One folder for every event'); await S('step', 0); });
    await c.do('D2B.1', async () => S('step', 1));
    await c.do('D2B.2', async () => { await S('step', 2); await sleep(c.budget('D2B.2') * 750); await S('hideDiagram'); });
    // ---------------- D3: the [slug] folder and its page.tsx, in the real explorer
    await c.do('D3.0', async () => { await H.pointTo(H.treeItem('events'), { dx: 0.3 }); await sleep(400); await H.rightClick(H.treeItem('events')); await sleep(700);
      await H.click(H.menuItem(/^New Folder/)); });
    await c.do('D3.1', async () => { await sleep(300); await H.type('[slug]', 1.6); await sleep(400); await page.keyboard.press('Enter'); await sleep(700); await H.box(H.treeItem('[slug]')); });
    await c.do('D3.2', async () => { await sleep(c.budget('D3.2') * 450); await H.unbox(); await newIn('[slug]', 'file', 'page.tsx'); });
    // ---------------- D4-D6: the page function (part 12)
    await c.do('D4.0', async () => H.focusEditor());
    await c.do('D4.1', async () => tx('export default async function EventPage(', 'D4.1', 0.6));
    await c.do('D4.2', async () => H.boxLine('EventPage('));
    await c.do('D4.3', async () => { await H.unbox(); await sleep(c.budget('D4.3') * 200); await tx('{\n  params,\n}: PageProps<"/events/[slug]">) {', 'D4.3', 0.6); });
    await c.do('D5.0', async () => H.boxLine('PageProps<'));
    await c.do('D5.1', async () => { await H.unbox(); await caretBefore('  params,', 3); await H.pointTo(H.line('  params,'), { dx: 0.05 }); await showHover();
      await H.box(hover(), 1, 3); });
    await c.do('D5.3', async () => { await H.unbox(); await page.keyboard.press('Escape'); });
    await c.do('D6.0', async () => H.boxLine('export default async function'));
    await c.do('D6.1', async () => { await H.unbox(); await H.clickLine('}: PageProps<'); await tx('\n  const { slug } = await params;\n', 'D6.1', 0.5); });
    await c.do('D6.2', async () => tx('\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">', 'D6.2', 0.7));
    await c.do('D6.3', async () => { await tx('You asked for {slug}</h1>\n    </main>\n  );\n}\n', 'D6.3', 0.6); await H.save(); });
    // ---------------- D7 / D7B: the real dynamic route
    await c.do('D7.0', async () => { await S('layout', 'split'); await sleep(900); await H.pointTo(page.locator('#addrText'), { dx: 0.95 });
      await H.typeAddr('/react-meetup', 1.8); await H.enterAddr('/events/react-meetup'); await sleep(2500); await H.sync(); });
    await c.do('D7.1', async () => { await H.box(page.locator('#addr'), 1, 3); await H.box(h1(), 2); });
    await c.do('D7.2', async () => { await H.unbox(); await H.pointTo(page.locator('#addrText'), { dx: 0.95 }); await H.eraseAddr('react-meetup'.length, 1.2);
      await H.typeAddr('hello', 1.0); });
    await pause('D7.3');
    await c.do('D7B.0', async () => { await S('label', LBL.dynamic); await H.enterAddr('/events/hello'); await sleep(1500); await H.box(h1()); });
    await c.do('D7B.1', async () => { await H.unbox(); await H.box(badge(), 1, 4); });

    // ---------------- L1-L5B: loading.tsx (part 13)
    await c.do('L1.0', async () => { await H.unbox(); await S('label', LBL.loading); await H.pointTo(badge()); await S('click');
      await badge().click().catch(e => H.log('badge click', e.message.split('\n')[0])); await H.park(); });
    await c.do('L1.1', async () => { await sleep(c.budget('L1.1') * 500); await page.keyboard.press('Escape'); await H.blurApp(); });
    await c.do('L2.0', async () => { await S('layout', 'editor'); await sleep(800); await H.click(H.treeItem('next.config.ts')); await sleep(500); await H.boxLine('cacheComponents: true'); });
    await c.do('L3.0', async () => { await H.unbox(); await H.box(H.treeItem('[slug]')); });
    await c.do('L3.1', async () => { await H.unbox(); await newIn('[slug]', 'file', 'loading.tsx'); });
    await c.do('L3.2', async () => { await H.focusEditor(); await sleep(c.budget('L3.2') * 250);
      await tx('export default function Loading() {\n  return (\n    <main className="p-8">\n      <p>Loading event...</p>\n    </main>\n  );\n}\n', 'L3.2', 0.7); });
    await c.do('L3.3', async () => { await H.save(); await H.box(H.treeItem('loading.tsx'), 1); });
    await c.do('L4.0', async () => { await H.unbox(); await S('layout', 'split'); await S('label', '⌘ R  /  Ctrl + R'); await sleep(900); await reloadApp(); await sleep(1500);
      const p = await page.locator('#page').boundingBox(); await S('box', p.x + 4, p.y + p.height - 70, 150, 62, 1, 2); });
    await c.do('L4.1', async () => { await H.unbox(); await S('label', LBL.loading); });
    await c.do('L4.2', async () => { await S('layout', 'editor'); await sleep(800); await H.click(slugTab()); });
    await c.do('L5.0', async () => { await H.clickLine('const { slug } = await params;'); await sleep(c.budget('L5.0') * 300);
      await tx('\n  await new Promise((resolve) => setTimeout(resolve, 3000));', 'L5.0', 0.5); });
    await c.do('L5.1', async () => { await sleep(c.budget('L5.1') * 300); await H.save(); });
    await pause('L5.2');
    await c.do('L5B.0', async () => { await S('label', LBL.loading); await S('layout', 'split'); await sleep(900); await reloadApp(); });
    await c.do('L5B.2', async () => { await H.clickLine('setTimeout(resolve, 3000)'); await sleep(400); await page.keyboard.press('Control+Shift+KeyK'); await sleep(400); await H.save(); });

    // ---------------- M1-M7: find the event, notFound, not-found.tsx (part 14)
    await c.do('M1.0', async () => { await S('label', LBL.missing); await S('layout', 'editor'); });
    await c.do('M1.1', async () => { await H.focusEditor(); await page.keyboard.press('Control+Home'); await sleep(c.budget('M1.1') * 300);
      await tx('import { events } from "@/lib/events";\n\n', 'M1.1', 0.5); });
    await c.do('M1.2', async () => { await H.clickLine('const { slug } = await params;'); await sleep(c.budget('M1.2') * 300); await tx('\n  const event = events.find(', 'M1.2', 0.4); });
    await c.do('M1.3', async () => { await tx('(item) => item.slug === slug);', 'M1.3', 0.5); await H.boxLine('events.find('); });
    await c.do('M2.0', async () => { await H.unbox(); await caretBefore('You asked for {slug}', '</h1>'.length); await H.keys('Shift+ArrowLeft', 'You asked for {slug}'.length, 40);
      await sleep(400); await H.type('{event.title}', 1.5); });
    await c.do('M2.1', async () => { await sleep(600); await H.keys('ArrowLeft', 9, 40); await H.pointTo(squiggle()); await showHover(); await H.box(hover(), 1, 3); });
    await c.do('M2.2', async () => { await H.unbox(); await page.keyboard.press('Escape'); await H.boxLine('events.find('); });
    await c.do('M3.0', async () => { await H.unbox(); await H.clickLine('events.find('); });
    await c.do('M3.1', async () => { await sleep(c.budget('M3.1') * 300); await tx('\n  if (!event) notFound();', 'M3.1', 0.5); });
    await c.do('M3.2', async () => { await page.keyboard.press('Control+Home'); await tx('import { notFound } from "next/navigation";\n', 'M3.2', 0.5); });
    await c.do('M3.3', async () => { await H.boxLine('if (!event) notFound();'); await sleep(c.budget('M3.3') * 500); await H.unbox(); await H.boxLine('{event.title}'); });
    await c.do('M4.0', async () => { await H.unbox(); await H.clickLine('{event.title}</h1>'); await sleep(c.budget('M4.0') * 300);
      await tx('\n      <p className="mt-2">{event.city}, {event.date}</p>\n      <p className="mt-4 font-semibold">{event.seatsLeft} seats left</p>', 'M4.0', 0.6); });
    await c.do('M4.1', async () => H.save());
    await pause('M4.2');
    // the save refreshed the hidden page by itself (dev server); reload anyway before it is shown, so the answer is certain
    await c.do('M5.0', async () => { await S('label', LBL.missing); const f = H.appFrame(); if (f) await f.evaluate(() => location.reload()).catch(() => {}); await sleep(600);
      await S('layout', 'split'); await sleep(1500); await H.sync(); await H.box(app().getByText('This page could not be found', { exact: false }).first()); });
    await c.do('M5.1', async () => { await H.unbox(); await H.pointTo(page.locator('#addrText'), { dx: 0.95 }); await H.eraseAddr('hello'.length, 0.8);
      await H.typeAddr('react-meetup', 1.6); await H.enterAddr('/events/react-meetup'); await sleep(1500); await H.box(h1()); });
    await c.do('M5.2', async () => { await H.unbox(); await S('label', 'Not found adds a noindex tag'); await S('shot', 'assets/v01ne-c13-view-source.png'); await sleep(500);
      const r = await page.evaluate(() => window.S.shotRect(0.255, 0.018, 0.49, 0.035)); await S('box', ...r, 1, 4); });
    await c.do('M6.0', async () => { await H.unbox(); await S('shot', ''); await S('label', LBL.missing); await S('layout', 'editor'); });
    await c.do('M6.1', async () => newIn('[slug]', 'file', 'not-found.tsx', 2.0));
    await c.do('M6.2', async () => { await H.focusEditor(); await sleep(c.budget('M6.2') * 250);
      await tx('export default function EventNotFound() {\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Event not found</h1>\n', 'M6.2', 0.7); });
    await c.do('M6.3', async () => { await sleep(c.budget('M6.3') * 350);
      await tx('      <Link className="mt-4 inline-block underline" href="/events">\n        Back to all events\n      </Link>\n    </main>\n  );\n}\n', 'M6.3', 0.6); });
    await c.do('M6.4', async () => { await H.boxLine('<Link className'); await sleep(c.budget('M6.4') * 400); await H.unbox();
      await page.keyboard.press('Control+Home'); await H.type('import Link from "next/link";\n\n', 2.0); await H.save(); });
    await c.do('M7.0', async () => { await S('layout', 'split'); await sleep(900); await H.pointTo(page.locator('#addrText'), { dx: 0.95 });
      await H.eraseAddr('react-meetup'.length, 1.0); await H.typeAddr('hello', 0.8); await H.enterAddr('/events/hello'); await sleep(1500); await H.box(h1()); });
    await c.do('M7.1', async () => { await H.unbox(); await H.clickApp(app().getByRole('link', { name: 'Back to all events' })); });

    // ---------------- K1-K3: link the cards (part 15)
    await c.do('K1.0', async () => { await S('label', LBL.link); await S('layout', 'editor'); });
    await c.do('K1.1', async () => { await openInTree('components', 'event-card.tsx'); await H.boxLine('<h2 className="font-semibold">'); });
    await c.do('K1.2', async () => { await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+Home'); await tx('import Link from "next/link";\n', 'K1.2', 0.5); });
    await c.do('K2.0', async () => { await caretBefore('<h2 className="font-semibold">', '{event.title}</h2>'.length); await sleep(c.budget('K2.0') * 250);
      await tx('\n        <Link className="underline" href={``}>\n          ', 'K2.0', 0.35);
      await page.keyboard.press('End'); await H.keys('ArrowLeft', '</h2>'.length, 40); await H.type('\n        </Link>\n      ', 1.2);
      await caretBefore('href={``}>', 3); });
    await c.do('K2.1', async () => { await sleep(c.budget('K2.1') * 450); await tx('/events/${event.slug}', 'K2.1', 0.4); });
    await c.do('K2.2', async () => { await H.boxLine('${event.slug}'); await sleep(c.budget('K2.2') * 450); await H.unbox(); await H.boxLine('className="underline"'); });
    await c.do('K2.3', async () => { await sleep(c.budget('K2.3') * 400); await H.unbox(); await H.save(); });
    await c.do('K3.0', async () => { await S('layout', 'split'); await sleep(1500); await H.box(card1().getByRole('link').first()); });
    await c.do('K3.1', async () => { await H.unbox(); await H.clickApp(app().getByRole('link', { name: 'Next.js Workshop' })); await sleep(1500); await H.box(page.locator('#addr'), 1, 3); });
    await c.do('K3.2', async () => { await H.unbox(); await H.clickApp(header().getByRole('link', { name: 'Events' })); await H.pointTo(list(), { dx: 0.5, dy: 0.4 }); });

    // ---------------- A1-A4: npm run build in a second terminal, generateStaticParams (part 16)
    await c.do('A1.0', async () => { await S('label', LBL.ahead); await S('layout', 'editor'); await sleep(800); await H.focusEditor(); await page.keyboard.press('Control+Backquote'); });
    await c.do('A1.2', async () => {
      const plus = ed.getByRole('button', { name: /New Terminal/ }).first();
      if (await plus.count()) { await H.pointTo(plus); await S('click'); }
      await page.keyboard.press('Control+Shift+Backquote'); await sleep(1500); });
    await c.do('A1.3', async () => { await H.type('npm run build', 1.6); await page.keyboard.press('Enter'); });
    await c.do('A2.0', async () => { await waitTerm('(Static)', 120); await sleep(500); await H.box(term().filter({ hasText: /\/events\s*$/ }).first(), 1); await H.box(termLine('(Static)'), 2); });
    await c.do('A2.1', async () => { await H.unbox(); await H.box(termLast('/events/[slug]'), 1); await H.box(termLine('(Partial Prerender)'), 2); });
    await c.do('A2.2', async () => { await H.unbox(2); });
    await c.do('A3.0', async () => { await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(400); await H.click(slugTab()); });
    await c.do('A3.1', async () => { await H.clickLine('export default async function EventPage', { end: false }); await page.keyboard.press('Home');
      await sleep(c.budget('A3.1') * 250); await tx('export function generateStaticParams() {\n', 'A3.1', 0.4); });
    await c.do('A3.2', async () => { await sleep(c.budget('A3.2') * 300); await tx('  return events.map((event) => ({ slug: event.slug }));\n}\n\n', 'A3.2', 0.5); });
    await c.do('A3.3', async () => { await H.boxLine('({ slug: event.slug })'); await sleep(c.budget('A3.3') * 600); await H.unbox(); await H.save(); });
    await c.do('A4.0', async () => { await page.keyboard.press('Control+Backquote'); await sleep(900); await sleep(c.budget('A4.0') * 300);
      await page.keyboard.press('ArrowUp'); await sleep(500); await page.keyboard.press('Enter'); });
    await c.do('A4.1', async () => { await waitTerm('typescript-night', 120); await sleep(500);
      await H.box(termLast('/events/react-meetup'), 1); await sleep(c.budget('A4.1') * 250); await H.box(termLast('/events/typescript-night'), 2); });
    await c.do('A4.2', async () => { await H.unbox(); await H.box(term().filter({ hasText: /◐\s*\/events\/\[slug\]/ }).last()); });
    await c.do('A4.3', async () => H.unbox());

    // ---------------- Z1: recap
    await c.do('Z1.0', async () => { await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await S('layout', 'split'); await S('label', 'Recap'); await H.pointTo(list()); });
    await c.do('Z1.1', async () => { await H.clickApp(app().getByRole('link', { name: 'React Meetup' })); await sleep(1200); await H.box(page.locator('#addr'), 1, 3); });
    await c.do('Z1.2', async () => { await H.unbox(); await H.pointTo(page.locator('#addrText'), { dx: 0.95 }); await H.eraseAddr('react-meetup'.length, 1.0);
      await H.typeAddr('hello', 0.8); await H.enterAddr('/events/hello'); });
    await c.do('Z1.3', async () => { await sleep(1000); await H.clickApp(app().getByRole('link', { name: 'Back to all events' })); await H.pointTo(list()); });
    await c.do('Z1.4', async () => { await S('label', ''); await H.pointAt(900, 520); });
  },
};
