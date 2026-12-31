// Ep3 "Components, TypeScript and Tailwind" (lesson V01NC, script v5): the whole video, recorded for real. Scene ids = the script's.
// v5 (2026-12-31): record with install_in_project=yes, code_part=01-first-app/part-05-header-on-every-page. The dev server runs in
// PROJECT from the start (no on-camera npm install). Needs diagrams_v01nc.js in stage.html.
// Start state: part-05 WITHOUT node_modules in PROJECT; a copy WITH node_modules in S1DIR serves the S1 preview on
// port 3000 and is stopped (off camera) at S2, before the viewer-style npm install / npm run dev.
// Needs vscode-settings.V01NC.json (TypeScript checks on: the red lines and the hover message in J9B/J10/J12 are real).
// End state = nextjs-code 01-first-app/part-08-style-the-cards (lib/events.ts, components/event-card.tsx, app/events/page.tsx).
const T0_POINTS = ['Event data in its own file', 'A card for each event', 'Cards that fit every screen'];
const LBL = { start: 'The starter app', data: 'Event data in its own file', card: 'A card for each event', style: 'Cards that fit every screen' };

const EVENTS_2_3 = '\n  {\n    slug: "nextjs-workshop",\n    title: "Next.js Workshop",\n    city: "Pune",\n    date: "Sun 28 Feb",\n    seatsLeft: 18,\n  },' +
  '\n  {\n    slug: "typescript-night",\n    title: "TypeScript Night",\n    city: "Delhi",\n    date: "Fri 12 Mar",\n    seatsLeft: 30,\n  },';

export const V01NC = {
  async setup(H) {
    const { page, ed, sleep, S } = H;
    H.s1pid = H.bg('npx next dev -p 3000 > /tmp/s1-dev.log 2>&1', process.env.HOME + '/work/event-desk');
    await H.waitHttp(H.APP);
    await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
    await page.keyboard.press('Control+KeyP'); await sleep(800);
    await page.keyboard.type('app/events/page.tsx', { delay: 40 }); await sleep(900);
    await page.keyboard.press('Enter'); await sleep(1500);
    await page.keyboard.press('Control+Backquote'); await sleep(3000);
    const pb = await ed.locator('.part.panel').boundingBox(); await H.drag(pb.x + pb.width / 2, pb.y - 1, pb.x + pb.width / 2, pb.y - 160);
    await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(800);
    const sb = await ed.locator('.part.sidebar').boundingBox(); await H.drag(sb.x + sb.width + 1, sb.y + sb.height / 2, sb.x + sb.width - 30, sb.y + sb.height / 2);
    await H.park(); await S('go', H.APP); await sleep(7000); await H.sync();
    await S('go', H.APP + '/events'); await sleep(5000); await S('go', H.APP); await sleep(3000); await H.sync(); // warm up /events (first compile off camera)
    await S('card', 'Components, TypeScript and Tailwind', "In this video you'll learn:", T0_POINTS);
    await H.pointAt(900, 420, 10);
  },
  async run(H, c) {
    const { S, sleep, page, ed, app } = H;
    const tx = async (text, key, frac = 0.85) => H.type(text, Math.max(1, c.budget(key) * frac));
    const wait = (key, f) => sleep(c.budget(key) * f * 1000);
    const pause = k => c.do(k, async () => { await S('label', '⏸  Pause and think'); });
    const header = () => app().locator('header >> visible=true').first();
    const card1 = () => app().locator('article >> visible=true').first();
    const list = () => app().locator('ul >> visible=true').first();
    const squiggle = () => ed.locator('.squiggly-error >> visible=true').first();
    const hover = () => ed.locator('.monaco-hover >> visible=true').first();
    const tok = (lineText, re, n = 0) => H.line(lineText).locator('span > span').filter({ hasText: re }).nth(n); // one token of a line
    const boxLines = async (a, b) => { // one outline from the line with `a` to the line with `b`
      const r1 = await H.line(a).boundingBox().catch(() => null), r2 = await H.line(b).boundingBox().catch(() => null);
      if (!r1 || !r2) return H.log('boxLines miss', a, b);
      await S('box', r1.x, r1.y, Math.min(Math.max(r1.width, r2.width), 900), r2.y + r2.height - r1.y, 1, 4);
    };
    const rightClickEmptyTree = async () => {
      const v = await ed.locator('.explorer-folders-view').first().boundingBox();
      const x = v.x + 70, y = v.y + v.height - 40;
      await H.pointAt(x, y); await S('click'); await page.mouse.click(x, y, { button: 'right' }); await sleep(700);
    };
    const caretBefore = async (lineText, n) => { await H.clickLine(lineText); await H.keys('ArrowLeft', n, 40); };
    // the real TypeScript hover for the red line: caret into the squiggle, then Ctrl+K Ctrl+I (show hover)
    const showError = async () => {
      for (let i = 0; i < 12 && !(await squiggle().count()); i++) await sleep(500);
      const b = await squiggle().boundingBox(); const x = b.x + Math.min(b.width / 2, 20), y = b.y + b.height / 2;
      await H.pointAt(x, y); await S('click'); await page.mouse.click(x, y); await H.park();
      await page.keyboard.press('Control+KeyK'); await page.keyboard.press('Control+KeyI'); await sleep(1000);
      await H.box(hover(), 1, 3);
    };
    const hideError = async () => { await H.unbox(); await page.keyboard.press('Escape'); await sleep(300); };
    const topicCard = async i => {
      const pts = T0_POINTS.map((p, k) => k < i ? `<span style="opacity:.5">✓&nbsp; ${p}</span>` : k === i ? `<b>▶</b>${p}` : `<span style="opacity:.5">${p}</span>`);
      await S('card', `Topic ${i + 1} of 3`, 'In this video', pts); for (let k = 0; k < 3; k++) await S('cardPoint', k);
    };
    const openQuick = async name => { await page.keyboard.press('Control+KeyP'); await sleep(600); await H.type(name, 0.9); await sleep(500); await page.keyboard.press('Enter'); await sleep(900); };

    // ---------------- T0: title card
    await c.do('T0.0', async () => {});
    for (let i = 1; i <= 3; i++) await c.do(`T0.${i}`, async () => S('cardPoint', i - 1));
    // ---------------- S1 / S3: the starter app (dev server already running)
    await c.do('S1.0', async () => { await S('hideCard'); await sleep(700); await S('label', '👍 Like  ·  🔔 Subscribe'); });
    await c.do('S1.1', async () => { await S('label', LBL.start); await H.pointTo(app().locator('h1 >> visible=true').first(), { dx: 0.6, dy: 0.6 }); });
    await c.do('S1.2', async () => S('label', 'Starter code: link in the description'));
    await c.do('S3.0', async () => { await S('label', 'npm run dev → localhost:3000'); await wait('S3.0', 0.3); await H.box(page.locator('#addr'), 1, 3);
      await wait('S3.0', 0.45); await H.unbox(); await S('label', LBL.start); });
    await c.do('S3.1', async () => { await H.clickApp(header().getByRole('link', { name: 'Events' })); await sleep(900); await H.box(list()); });

    // ---------------- J1-J12: event data in its own file
    await c.do('J1.0', async () => { await H.unbox(); await topicCard(0); await wait('J1.0', 0.4); await S('hideCard'); await sleep(500);
      await boxLines('const events = [', '];'); });
    await c.do('J1.1', async () => S('label', LBL.data));
    await c.do('J1.2', async () => { await H.unbox(); await H.pointTo(H.lines().first(), { dx: 0.15, dy: 0.5 }); });
    await c.do('J1D.0', async () => { await S('diagram', 'v01nc_data', 'Where the data lives'); await S('step', 0); });
    await c.do('J1D.1', async () => { await S('step', 1); await wait('J1D.1', 0.45); await S('step', 2); });
    await c.do('J1D.2', async () => { await S('step', 3); await wait('J1D.2', 0.75); await S('step', 4); await wait('J1D.2', 0.15); await S('hideDiagram'); });
    await c.do('J2.0', async () => { await S('layout', 'editor'); await sleep(900); await wait('J2.0', 0.25); await rightClickEmptyTree(); await H.click(H.menuItem(/^New Folder/)); });
    await c.do('J2.1', async () => { await sleep(300); await H.type('lib', 1.0); await sleep(400); await page.keyboard.press('Enter');
      await wait('J2.1', 0.3); await H.box(H.treeItem('lib')); await wait('J2.1', 0.3); await H.box(H.treeItem('app')); });
    await c.do('J3.0', async () => { await H.unbox(); await H.rightClick(H.treeItem('lib')); await sleep(700); await H.click(H.menuItem(/^New File/)); await sleep(500);
      await H.type('events.ts', 1.6); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('J3.1', async () => { await sleep(600); await H.box(H.tab('events.ts'), 1, 3); });
    await c.do('J4.0', async () => { await H.unbox(); await H.focusEditor(); });
    await c.do('J4.1', async () => { await H.box(H.treeItem('page.tsx').first()); await wait('J4.1', 0.3); await H.box(H.treeItem('layout.tsx'));
      await wait('J4.1', 0.3); await H.box(H.treeItem('events.ts')); await wait('J4.1', 0.25); await H.unbox(); await H.focusEditor(); });
    await c.do('J4.2', async () => { await wait('J4.2', 0.3); await tx('export type EventItem = {', 'J4.2', 0.35); await H.box(tok('export type', /^export$/), 1, 3); });
    await c.do('J5.0', async () => { await H.unbox(); await wait('J5.0', 0.2); await tx('\n  slug: string;', 'J5.0', 0.3); await S('label', 'Later: localhost:3000/events/react-meetup'); });
    await c.do('J5.1', async () => { await H.box(tok('slug: string', /^slug$/), 1, 3); await wait('J5.1', 0.45); await H.box(tok('slug: string', /^string$/), 1, 3);
      await wait('J5.1', 0.3); await S('label', LBL.data); });
    await c.do('J5.2', async () => { await H.unbox(); await tx('\n  title: string;\n  city: string;\n  date: string;\n  seatsLeft: number;\n};\n', 'J5.2', 0.75);
      await H.box(tok('seatsLeft: number', /^number$/), 1, 3); });
    await c.do('J6.0', async () => { await H.unbox(); await wait('J6.0', 0.3); await tx('\nexport const events: EventItem[] = [', 'J6.0', 0.55); });
    await c.do('J6.1', async () => H.boxLine('export const events'));
    await c.do('J7.0', async () => { await H.unbox(); await tx('\n  {\n    slug: "react-meetup",\n    title: "React Meetup",', 'J7.0'); });
    await c.do('J7.1', async () => { await tx('\n    city: "Bengaluru",\n    date: "Sun 14 Feb",\n    seatsLeft: 42,\n  },', 'J7.1', 0.55); await H.boxLine('seatsLeft: 42'); });
    await c.do('J7.2', async () => { // 42 -> "42": the real red line and hover; then the quotes go again
      await H.unbox(); await caretBefore('seatsLeft: 42', 1); await page.keyboard.type('"'); await sleep(250); await H.keys('ArrowLeft', 3, 150);
      await page.keyboard.type('"'); await sleep(1800); await wait('J7.2', 0.15); await showError();
      await wait('J7.2', 0.45); await hideError();
      await caretBefore('seatsLeft: "42"', 1); await page.keyboard.press('Backspace'); await sleep(200); await H.keys('ArrowLeft', 2, 150); await page.keyboard.press('Backspace'); });
    await c.do('J8.0', async () => { await S('label', 'Paste from the description: ⌘ V / Ctrl + V'); await H.clickLine('},'); await wait('J8.0', 0.4);
      await page.keyboard.insertText(EVENTS_2_3); });
    await c.do('J8.1', async () => { await S('label', LBL.data); await wait('J8.1', 0.4); await H.type('\n];\n', 0.8); await H.save(); });
    await c.do('J9.0', async () => { await wait('J9.0', 0.55); await caretBefore('title: "React Meetup"', ': "React Meetup",'.length);
      await H.keys('Backspace', 2, 200); await H.type('el', 0.5); });
    await c.do('J9.1', async () => { for (let i = 0; i < 8 && !(await squiggle().count()); i++) await sleep(500); await H.box(squiggle(), 1, 3); });
    await pause('J9.2');
    await c.do('J9B.0', async () => { await H.unbox(); await S('label', LBL.data); await showError(); });
    await c.do('J9B.1', async () => { await hideError(); await wait('J9B.1', 0.62);
      await caretBefore('export const events', ' = ['.length); await H.keys('Shift+ArrowLeft', ': EventItem[]'.length, 60); await sleep(600); await page.keyboard.press('Backspace'); });
    await c.do('J9B.2', async () => { await sleep(1200); await H.boxLine('titel'); });
    await c.do('J9B.3', async () => { await H.unbox(); await wait('J9B.3', 0.15); await page.keyboard.press('Control+KeyZ'); await sleep(1600); await H.box(squiggle(), 1, 3);
      await wait('J9B.3', 0.3); await H.unbox(); await caretBefore('titel', ': "React Meetup",'.length); await H.keys('Backspace', 2, 200); await H.type('le', 0.5);
      await sleep(600); await H.save(); });
    await c.do('J10.0', async () => { await S('layout', 'split'); await H.click(H.tab('page.tsx')); });
    await c.do('J10.1', async () => { await wait('J10.1', 0.4); await H.clickLine('const events = [', { end: false }); await page.keyboard.press('Home');
      await H.keys('Shift+ArrowDown', 6, 150); await sleep(500); await page.keyboard.press('Delete'); });
    await c.do('J10.2', async () => { await sleep(1200); await H.box(squiggle(), 1, 3); });
    await c.do('J11.0', async () => { await H.unbox(); await page.keyboard.press('Control+Home'); await wait('J11.0', 0.3); await tx('import { events } from "', 'J11.0', 0.35); });
    await c.do('J11.1', async () => { await S('label', 'Counting folders'); await wait('J11.1', 0.3); await tx('../../lib/events";\n\n', 'J11.1', 0.4); });
    await c.do('J11.2', async () => { await wait('J11.2', 0.4); await caretBefore('import { events }', 'lib/events";'.length);
      await H.keys('Shift+ArrowLeft', '../../'.length, 80); await sleep(500); await H.type('@/', 0.5);
      await S('label', 'Import alias: @/ = the project folder'); await H.boxLine('import { events }'); });
    await c.do('J11.3', async () => { await H.unbox(); await openQuick('tsconfig.json'); await H.clickLine('"@/*"'); await H.boxLine('"@/*"');
      await wait('J11.3', 0.7); await H.unbox(); await page.keyboard.press('Control+KeyW'); await sleep(600); await S('label', LBL.data); });
    await c.do('J12.0', async () => { await sleep(400); await H.box(squiggle(), 1, 3); });
    await c.do('J12.1', async () => { await H.unbox(); await wait('J12.1', 0.35); await caretBefore('key={event.id}', '}>{event.title}</li>'.length);
      await H.keys('Backspace', 2, 200); await H.type('slug', 0.8); });
    await c.do('J12.2', async () => { await H.save(); await sleep(1500); await H.box(list()); });
    await c.do('J12.3', async () => { await H.unbox(); await wait('J12.3', 0.3); await caretBefore('{event.title}</li>', '</li>'.length);
      await tx(' in {event.city}', 'J12.3', 0.4); await H.save(); });
    await c.do('J12.4', async () => { await sleep(900); await H.box(list()); });

    // ---------------- K1-K7: a card component
    await c.do('K1.0', async () => { await H.unbox(); await topicCard(1); await wait('K1.0', 0.35); await S('hideCard'); await S('label', LBL.card); await H.box(list()); });
    await c.do('K1.1', async () => { await H.unbox(); await boxLines('{events.map', '))}'); });
    await c.do('K1.2', async () => { await H.unbox(); await wait('K1.2', 0.55); await H.box(H.treeItem('lib')); });
    await c.do('K1D.0', async () => { await H.unbox(); await S('diagram', 'v01nc_card', 'Page and card'); await S('step', 0); });
    await c.do('K1D.1', async () => S('step', 1));
    await c.do('K1D.2', async () => S('step', 2));
    await c.do('K1D.3', async () => { await S('step', 3); await wait('K1D.3', 0.8); await S('hideDiagram'); });
    await c.do('K2.0', async () => { await S('layout', 'editor'); await sleep(900); await wait('K2.0', 0.25); await rightClickEmptyTree(); await H.click(H.menuItem(/^New Folder/)); await sleep(300);
      await H.type('components', 1.4); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('K2.1', async () => { await H.rightClick(H.treeItem('components')); await sleep(700); await H.click(H.menuItem(/^New File/)); await sleep(500);
      await H.type('event-card.tsx', 2.0); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('K3.0', async () => { await sleep(500); await H.focusEditor(); await wait('K3.0', 0.3);
      await tx('import type { EventItem } from "@/lib/events";\n\n', 'K3.0', 0.5); });
    await c.do('K3.1', async () => { await H.box(tok('import type', /^type$/), 1, 3); await wait('K3.1', 0.4); await H.boxLine('import type'); });
    await c.do('K4.0', async () => { await H.unbox(); await wait('K4.0', 0.4); await tx('export function EventCard(', 'K4.0', 0.4); });
    await c.do('K4.1', async () => H.box(tok('export function', /^export$/), 1, 3));
    await c.do('K4.2', async () => { await H.unbox(); await wait('K4.2', 0.5); await H.type('{ event }', 1.2); });
    await c.do('K4.3', async () => { await wait('K4.3', 0.3); await tx(': { event: EventItem }) {', 'K4.3', 0.5); await H.boxLine('export function'); });
    await c.do('K5.0', async () => { await H.unbox(); await tx('\n  return (\n    <article>', 'K5.0', 0.5); });
    await c.do('K5.1', async () => tx('\n      <h2>{event.title}</h2>', 'K5.1', 0.6));
    await c.do('K5.2', async () => tx('\n      <p>{event.city}, {event.date}</p>\n      <p>{event.seatsLeft} seats left</p>', 'K5.2'));
    await c.do('K5.3', async () => { await H.type('\n    </article>\n  );\n}\n', 2.0); await H.save(); });
    await c.do('K6.0', async () => { await S('layout', 'split'); await H.click(H.tab('page.tsx')); });
    await c.do('K6.1', async () => { await H.clickLine('import { events }'); await wait('K6.1', 0.3);
      await tx('\nimport { EventCard } from "@/components/event-card";', 'K6.1', 0.5); });
    await c.do('K6.2', async () => { await wait('K6.2', 0.25); await caretBefore('<li key', '</li>'.length);
      await H.keys('Shift+ArrowLeft', '{event.title} in {event.city}'.length, 40); await sleep(400);
      await tx('\n            <EventCard />\n          ', 'K6.2', 0.3); });
    await c.do('K6.3', async () => { for (let i = 0; i < 8 && !(await squiggle().count()); i++) await sleep(500); await H.boxLine('<EventCard />'); });
    await pause('K6.4');
    await c.do('K6B.0', async () => { await H.unbox(); await S('label', LBL.card); await showError(); });
    await c.do('K6B.1', async () => { await hideError(); await wait('K6B.1', 0.3); await caretBefore('<EventCard />', ' />'.length); await tx(' event={event}', 'K6B.1', 0.35); });
    await c.do('K6B.2', async () => { const b = c.budget('K6B.2'); await H.box(tok('<EventCard event', /^event$/, 0), 1, 3); await sleep(b * 300);
      await H.box(tok('<EventCard event', /^event$/, 1), 1, 3); await sleep(b * 300); await H.box(tok('events.map', /^event$/), 1, 3); });
    await c.do('K6B.3', async () => { await H.unbox(); await H.boxLine('<EventCard event'); });
    await c.do('K7.0', async () => { await H.unbox(); await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('K7.1', async () => { await H.unbox(); await H.boxLine('<li key'); });
    await c.do('K7.2', async () => { await H.unbox(); await H.boxLine('{events.map'); await wait('K7.2', 0.45); await H.boxLine('<EventCard event'); });
    await c.do('K7.3', async () => { await H.unbox(); await H.click(H.tab('event-card.tsx')); await S('label', 'Server Component (the default)');
      await wait('K7.3', 0.7); await H.click(H.tab('page.tsx')); });

    // ---------------- L1-L6B: style the cards
    await c.do('L1.0', async () => { await topicCard(2); await wait('L1.0', 0.35); await S('hideCard'); await S('label', LBL.style); await H.box(list()); });
    await c.do('L1.1', async () => { await H.unbox(); await wait('L1.1', 0.2); await openQuick('package.json'); await H.boxLine('"tailwindcss"');
      await wait('L1.1', 0.5); await H.unbox(); await page.keyboard.press('Control+KeyW'); await sleep(600); });
    await c.do('L1.2', async () => { await H.click(H.tab('page.tsx')); await H.box(tok('<main', /p-8/), 1, 3); });
    await c.do('L2.0', async () => { await H.unbox(); await S('layout', 'editor'); await sleep(900); await wait('L2.0', 0.4); await H.click(H.treeItem('globals.css')); });
    await c.do('L2.1', async () => { await sleep(500); await H.boxLine('@import'); });
    await c.do('L2.2', async () => { await H.unbox(); await H.click(H.treeItem('layout.tsx')); await sleep(700); await H.boxLine('./globals.css'); });
    await c.do('L3.0', async () => { await H.unbox(); await S('layout', 'split'); await H.click(H.tab('event-card.tsx')); await wait('L3.0', 0.45);
      await caretBefore('<article>', 1); await tx(' className="border"', 'L3.0', 0.25); await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('L3.1', async () => { await H.unbox(); await wait('L3.1', 0.25); await caretBefore('<article className', '">'.length); await tx(' p-4', 'L3.1', 0.15);
      await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('L3.2', async () => { await H.unbox(); await wait('L3.2', 0.25); await caretBefore('<article className', 'border p-4">'.length); await tx('rounded-xl ', 'L3.2', 0.2);
      await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('L3.3', async () => { await H.unbox(); await wait('L3.3', 0.15); await caretBefore('<h2>', '>{event.title}</h2>'.length); await tx(' className="font-semibold"', 'L3.3', 0.3);
      await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('L4.0', async () => { await H.unbox(); await wait('L4.0', 0.45); await caretBefore('<article className', 'r p-4">'.length); await page.keyboard.press('Backspace');
      await sleep(400); await H.save(); });
    await c.do('L4.1', async () => { await sleep(900); await H.box(list()); });
    await c.do('L4.2', async () => { await H.unbox(); await wait('L4.2', 0.35); await caretBefore('<article className', 'r p-4">'.length); await page.keyboard.type('e');
      await sleep(400); await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('L5.0', async () => { await H.unbox(); await H.click(H.tab('page.tsx')); await wait('L5.0', 0.45); await S('layout', 'editor');
      await page.keyboard.press('Control+KeyB'); await sleep(700); });
    await c.do('L5.1', async () => { await caretBefore('<ul className="mt-4"', 2); await wait('L5.1', 0.3); await tx(' grid gap-4', 'L5.1', 0.25); });
    await c.do('L5.2', async () => { await wait('L5.2', 0.25); await tx(' sm:grid-cols-2 lg:grid-cols-3', 'L5.2', 0.35);
      await H.boxLine('sm:grid-cols-2'); });
    await c.do('L5D.0', async () => { await H.unbox(); await S('diagram', 'v01nc_breakpoints', 'Breakpoints: screen widths'); await S('step', 0); });
    await c.do('L5D.1', async () => S('step', 1));
    await c.do('L5D.2', async () => { await S('step', 2); await wait('L5D.2', 0.5); await S('step', 3); });
    await c.do('L5D.3', async () => { await S('step', 4); await wait('L5D.3', 0.8); await S('hideDiagram'); });
    await c.do('L6.0', async () => { await H.save(); await page.keyboard.press('Control+KeyB'); await sleep(500); await S('layout', 'browser'); await sleep(1500);
      await S('label', 'Browser width: 1280 px'); });
    await c.do('L6.1', async () => H.box(list()));
    await pause('L6.2');
    await c.do('L6B.0', async () => { await H.unbox(); const b = c.budget('L6B.0');
      await S('appWidth', 800); await S('label', 'Browser width: 800 px'); await sleep(b * 380);
      await S('appWidth', 390); await S('label', 'Browser width: 390 px'); await sleep(b * 380);
      await S('appWidth', 0); await S('label', LBL.style); });
    await c.do('L6B.1', async () => { await S('label', 'Responsive layout'); await sleep(500); await H.box(list()); });

    // ---------------- Z1: recap
    await c.do('Z1.0', async () => { await H.unbox(); await S('layout', 'split'); await S('label', 'Recap'); });
    await c.do('Z1.1', async () => { await H.click(H.tab('events.ts')); await H.pointTo(H.tab('events.ts')); });
    await c.do('Z1.2', async () => H.pointTo(card1()));
    await c.do('Z1.3', async () => H.pointTo(list(), { dx: 0.5, dy: 0.5 }));
    await c.do('Z1.4', async () => { await S('label', ''); await H.pointAt(900, 520);
      const pts = ['Add <b>price</b> to the EventItem type', 'Give each event a price', 'Show the price on the card, in bold'];
      await S('card', 'Your turn', 'A small challenge', pts); const b = c.budget('Z1.4');
      for (let k = 0; k < 3; k++) { await sleep(b * 220); await S('cardPoint', k); } });
    await c.do('Z1.5', async () => {});
  },
};
