// Ep3 "Data and Components" (lesson V01NC): the whole video, recorded for real. Scene ids = the script's.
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
    H.s1pid = H.bg('npx next dev -p 3000 > /tmp/s1-dev.log 2>&1', process.env.S1DIR);
    await H.waitHttp(H.APP);
    await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
    await page.keyboard.press('Control+KeyP'); await sleep(800);
    await page.keyboard.type('app/events/page.tsx', { delay: 40 }); await sleep(900);
    await page.keyboard.press('Enter'); await sleep(1500);
    await page.keyboard.press('Control+Backquote'); await sleep(3000);
    const pb = await ed.locator('.part.panel').boundingBox(); await H.drag(pb.x + pb.width / 2, pb.y - 1, pb.x + pb.width / 2, pb.y - 160);
    await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(800);
    const sb = await ed.locator('.part.sidebar').boundingBox(); await H.drag(sb.x + sb.width + 1, sb.y + sb.height / 2, sb.x + sb.width - 30, sb.y + sb.height / 2);
    await H.park(); await S('go', H.APP + '/events'); await sleep(7000); await H.sync();
    await S('card', 'Data and Components', "In this video you'll learn:", T0_POINTS);
    await H.pointAt(900, 420, 10);
  },
  async run(H, c) {
    const { S, sleep, page, ed, app } = H;
    const term = () => ed.locator('.terminal-wrapper .xterm-rows > div');
    const termLine = t => term().filter({ hasText: t }).first();
    const tx = async (text, key, frac = 0.85) => H.type(text, Math.max(1, c.budget(key) * frac));
    const pause = k => c.do(k, async () => { await S('label', '⏸  Pause and think'); });
    const header = () => app().locator('header >> visible=true').first();
    const card1 = () => app().locator('article >> visible=true').first();
    const list = () => app().locator('ul >> visible=true').first();
    const squiggle = () => ed.locator('.squiggly-error >> visible=true').first();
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
    // caret at the end of a line, then `n` characters to the left
    const caretBefore = async (lineText, n) => { await H.clickLine(lineText); await H.keys('ArrowLeft', n, 40); };

    // ---------------- T0: title card
    await c.do('T0.0', async () => {});
    for (let i = 1; i <= 3; i++) await c.do(`T0.${i}`, async () => S('cardPoint', i - 1));
    // ---------------- S1: the starter app (preview server, events page)
    await c.do('S1.0', async () => { await S('hideCard'); await sleep(700); await S('label', '👍 Like  ·  🔔 Subscribe'); });
    await c.do('S1.1', async () => S('label', LBL.start));
    await c.do('S1.2', async () => { await H.pointTo(header(), { dx: 0.15, dy: 0.5 }); await sleep(c.budget('S1.2') * 450); await H.pointTo(list(), { dx: 0.2, dy: 0.5 }); });
    await c.do('S1.3', async () => S('label', 'Starter code: link in the description'));
    // ---------------- S2: npm install, npm run dev in VS Code's terminal
    await c.do('S2.0', async () => {
      await S('layout', 'editor'); await S('label', 'Ctrl + `'); H.kill(H.s1pid);
      await sleep(900); await page.keyboard.press('Control+Backquote'); await sleep(1800);
      await sleep(c.budget('S2.0') * 350);
      await H.type('npm install', 1.4); await page.keyboard.press('Enter');
    });
    await c.do('S2.1', async () => {
      await S('label', LBL.start);
      for (let i = 0; i < 40 && !(await H.treeItem('node_modules').count()); i++) await sleep(500);
      await H.box(H.treeItem('node_modules'));
    });
    await c.do('S2.2', async () => {
      await H.unbox(); await H.waitHttp(H.APP, false, 10);
      for (let i = 0; i < 60 && !(await termLine('found').count()); i++) await sleep(500);
      await H.type('npm run dev', 1.4); await page.keyboard.press('Enter');
      for (let i = 0; i < 40 && !(await termLine('Ready in').count()); i++) await sleep(500);
      await sleep(1500); await H.box(termLine('> next dev'));
    });
    await c.do('S2.3', async () => { for (let i = 0; i < 40 && !(await termLine('Local:').count()); i++) await sleep(500); await H.box(termLine('Local:')); });
    // ---------------- S3: open the app, go to the events page
    await c.do('S3.0', async () => {
      await H.unbox(); await H.focusEditor(); await page.keyboard.press('Control+KeyJ'); await sleep(300);
      await S('go', 'about:blank'); await S('tab', 'New Tab'); await S('layout', 'split'); H.addrLock = true; await S('addr', '', true); await sleep(900);
      await H.pointTo(page.locator('#addr'), { dx: 0.3 });
      await H.typeAddrFull('localhost:3000', 1.6); await H.enterAddr('/');
      await sleep(3500); await H.sync();
      await H.clickApp(header().getByRole('link', { name: 'Events' }));
    });
    await c.do('S3.1', async () => { await sleep(800); await H.box(list()); });
    await c.do('S3.2', async () => H.unbox());

    // ---------------- J1-J12: event data in its own file
    await c.do('J1.0', async () => S('label', LBL.data));
    await c.do('J1.1', async () => boxLines('const events = [', '];'));
    await c.do('J1.2', async () => H.unbox());
    await c.do('J2.0', async () => { await S('layout', 'editor'); await sleep(900); await rightClickEmptyTree(); await H.click(H.menuItem(/^New Folder/)); });
    await c.do('J2.1', async () => { await sleep(300); await H.type('lib', 1.0); await sleep(400); await page.keyboard.press('Enter'); });
    await c.do('J2.2', async () => { await sleep(c.budget('J2.2') * 300); await H.box(H.treeItem('lib')); await sleep(c.budget('J2.2') * 300); await H.box(H.treeItem('app')); });
    await c.do('J3.0', async () => { await H.unbox(); await H.rightClick(H.treeItem('lib')); await sleep(700); await H.click(H.menuItem(/^New File/)); await sleep(500);
      await H.type('events.ts', 1.6); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('J3.1', async () => { await sleep(600); await H.box(H.tab('events.ts'), 1, 3); });
    await c.do('J4.0', async () => { await H.unbox(); await H.focusEditor(); });
    await c.do('J4.2', async () => { await sleep(c.budget('J4.2') * 350); await tx('export type EventItem = {', 'J4.2', 0.5); });
    await c.do('J5.1', async () => { await sleep(c.budget('J5.1') * 400); await tx('\n  slug: string;', 'J5.1', 0.5); });
    await c.do('J5.2', async () => tx('\n  title: string;\n  city: string;\n  date: string;\n  seatsLeft: number;\n};\n', 'J5.2'));
    await c.do('J6.0', async () => { await sleep(c.budget('J6.0') * 300); await tx('\nexport const events: EventItem[] = [', 'J6.0', 0.6); });
    await c.do('J6.1', async () => H.boxLine('export const events'));
    await c.do('J7.0', async () => { await H.unbox(); await tx('\n  {\n    slug: "react-meetup",\n    title: "React Meetup",', 'J7.0'); });
    await c.do('J7.1', async () => { await tx('\n    city: "Bengaluru",\n    date: "Sun 14 Feb",\n    seatsLeft: 42,\n  },', 'J7.1', 0.6); await H.boxLine('seatsLeft: 42'); });
    await c.do('J8.0', async () => { await H.unbox(); await S('label', 'Paste from the description: ⌘ V / Ctrl + V'); await sleep(c.budget('J8.0') * 400);
      await page.keyboard.insertText(EVENTS_2_3); });
    await c.do('J8.1', async () => { await S('label', LBL.data); await sleep(c.budget('J8.1') * 450); await H.type('\n];\n', 0.8); await H.save(); });
    await c.do('J9.0', async () => { await sleep(c.budget('J9.0') * 500); await caretBefore('title: "React Meetup"', ': "React Meetup",'.length);
      await H.keys('Backspace', 2, 200); await H.type('el', 0.5); });
    await c.do('J9.1', async () => H.boxLine('titel'));
    await pause('J9.2');
    await c.do('J9B.0', async () => { await H.unbox(); await S('label', LBL.data); await H.box(squiggle(), 1, 3); await sleep(c.budget('J9B.0') * 350);
      await H.unbox(); await H.pointTo(squiggle()); await page.keyboard.press('F8'); await sleep(1200); // the real error view under the line (full TypeScript message)
      await H.box(ed.locator('.marker-widget >> visible=true, .peekview-widget >> visible=true').first(), 1, 3); });
    await c.do('J9B.1', async () => { await H.unbox(); await page.keyboard.press('Escape'); await sleep(c.budget('J9B.1') * 250);
      await caretBefore('titel', ': "React Meetup",'.length); await H.keys('Backspace', 2, 200); await H.type('le', 0.5); await sleep(800); await H.save(); });
    await c.do('J10.0', async () => { await S('layout', 'split'); await H.click(H.tab('page.tsx')); });
    await c.do('J10.1', async () => { await sleep(c.budget('J10.1') * 400); await H.clickLine('const events = [', { end: false }); await page.keyboard.press('Home');
      await H.keys('Shift+ArrowDown', 6, 150); await sleep(500); await page.keyboard.press('Delete'); });
    await c.do('J10.2', async () => { await sleep(1200); await H.box(squiggle(), 1, 3); });
    await c.do('J11.0', async () => { await H.unbox(); await page.keyboard.press('Control+Home'); await tx('import { events } from "@/lib/events";\n\n', 'J11.0', 0.6); });
    await c.do('J11.1', async () => H.boxLine('@/lib/events'));
    await c.do('J12.0', async () => { await H.unbox(); await sleep(600); await H.box(squiggle(), 1, 3); });
    await c.do('J12.1', async () => { await H.unbox(); await sleep(c.budget('J12.1') * 350); await caretBefore('key={event.id}', '}>{event.title}</li>'.length);
      await H.keys('Backspace', 2, 200); await H.type('slug', 0.8); });
    await c.do('J12.2', async () => { await H.save(); await sleep(1500); await H.box(list()); });
    await c.do('J12.3', async () => H.unbox());

    // ---------------- K1-K7: a card component
    await c.do('K1.0', async () => S('label', LBL.card));
    await c.do('K1.1', async () => H.boxLine('export default function EventsPage'));
    await c.do('K1.2', async () => H.unbox());
    await c.do('K2.0', async () => { await S('layout', 'editor'); await sleep(900); await rightClickEmptyTree(); await H.click(H.menuItem(/^New Folder/)); await sleep(300);
      await H.type('components', 1.4); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('K2.1', async () => { await H.rightClick(H.treeItem('components')); await sleep(700); await H.click(H.menuItem(/^New File/)); await sleep(500);
      await H.type('event-card.tsx', 2.0); await sleep(300); await page.keyboard.press('Enter'); });
    await c.do('K3.0', async () => { await sleep(500); await H.focusEditor(); await sleep(c.budget('K3.0') * 300);
      await tx('import type { EventItem } from "@/lib/events";\n\n', 'K3.0', 0.5); });
    await c.do('K3.1', async () => H.boxLine('import type'));
    await c.do('K4.0', async () => { await H.unbox(); await sleep(c.budget('K4.0') * 450); await tx('export function EventCard(', 'K4.0', 0.4); });
    await c.do('K4.1', async () => H.box(H.line('export function').locator('span').first(), 1, 3));
    await c.do('K4.2', async () => { await H.unbox(); await sleep(c.budget('K4.2') * 500); await H.type('{ event }', 1.2); });
    await c.do('K4.3', async () => { await sleep(c.budget('K4.3') * 300); await tx(': { event: EventItem }) {', 'K4.3', 0.5); await H.boxLine('export function'); });
    await c.do('K5.0', async () => { await H.unbox(); await tx('\n  return (\n    <article>', 'K5.0', 0.5); });
    await c.do('K5.1', async () => tx('\n      <h2>{event.title}</h2>', 'K5.1', 0.6));
    await c.do('K5.2', async () => tx('\n      <p>{event.city}, {event.date}</p>\n      <p>{event.seatsLeft} seats left</p>', 'K5.2'));
    await c.do('K5.3', async () => { await H.type('\n    </article>\n  );\n}\n', 2.0); await H.save(); });
    await c.do('K6.0', async () => { await S('layout', 'split'); await H.click(H.tab('page.tsx')); });
    await c.do('K6.1', async () => { await H.clickLine('import { events }'); await sleep(c.budget('K6.1') * 300);
      await tx('\nimport { EventCard } from "@/components/event-card";', 'K6.1', 0.55); });
    await c.do('K6.2', async () => { await sleep(c.budget('K6.2') * 300); await caretBefore('<li key', '</li>'.length);
      await H.keys('Shift+ArrowLeft', '{event.title}'.length, 50); await sleep(400);
      await tx('\n            <EventCard event={event} />\n          ', 'K6.2', 0.4); });
    await c.do('K6.3', async () => H.boxLine('<EventCard event'));
    await c.do('K7.0', async () => { await H.unbox(); await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('K7.1', async () => { await H.unbox(); await H.boxLine('<li key'); });
    await c.do('K7.2', async () => H.unbox());

    // ---------------- L1-L6B: style the cards
    await c.do('L1.0', async () => S('label', LBL.style));
    await c.do('L1.2', async () => H.boxLine('className="p-8"'));
    await c.do('L2.0', async () => { await H.unbox(); await S('layout', 'editor'); await sleep(900); await H.click(H.treeItem('globals.css')); });
    await c.do('L2.1', async () => { await sleep(500); await H.boxLine('@import'); });
    await c.do('L2.2', async () => { await H.unbox(); await H.click(H.treeItem('layout.tsx')); await sleep(700); await H.boxLine('./globals.css'); });
    await c.do('L3.0', async () => { await H.unbox(); await S('layout', 'split'); await H.click(H.tab('event-card.tsx')); await sleep(c.budget('L3.0') * 350);
      await caretBefore('<article>', 1); await tx(' className="rounded-xl border p-4"', 'L3.0', 0.4); });
    await c.do('L3.1', async () => H.boxLine('<article className'));
    await c.do('L3.2', async () => { await H.unbox(); await caretBefore('<h2>', '>{event.title}</h2>'.length); await tx(' className="font-semibold"', 'L3.2', 0.6); });
    await c.do('L4.0', async () => { await H.save(); await sleep(1500); await H.box(card1()); });
    await c.do('L4.1', async () => { await H.unbox(); await H.boxLine('<article className'); });
    await c.do('L5.0', async () => { await H.unbox(); await H.click(H.tab('page.tsx')); await sleep(c.budget('L5.0') * 400); await S('layout', 'editor');
      await page.keyboard.press('Control+KeyB'); await sleep(700); });
    await c.do('L5.1', async () => { await caretBefore('<ul className="mt-4"', 2); await sleep(c.budget('L5.1') * 300); await tx(' grid gap-4', 'L5.1', 0.3); });
    await c.do('L5.2', async () => { await sleep(c.budget('L5.2') * 350); await tx(' sm:grid-cols-2 lg:grid-cols-3', 'L5.2', 0.5); });
    await c.do('L5.3', async () => H.boxLine('sm:grid-cols-2'));
    await c.do('L6.0', async () => { await H.unbox(); await H.save(); await page.keyboard.press('Control+KeyB'); await sleep(500); await S('layout', 'browser'); await sleep(1500); });
    await c.do('L6.1', async () => H.box(list()));
    await pause('L6.2');
    await c.do('L6B.0', async () => { await H.unbox(); await S('label', LBL.style); const b = c.budget('L6B.0');
      await S('appWidth', 800); await sleep(b * 330); await S('appWidth', 390); await sleep(b * 330); await S('appWidth', 0); });

    // ---------------- Z1: recap
    await c.do('Z1.0', async () => { await S('layout', 'split'); await S('label', 'Recap'); });
    await c.do('Z1.1', async () => { await H.click(H.tab('events.ts')); await H.pointTo(H.tab('events.ts')); });
    await c.do('Z1.2', async () => H.pointTo(card1()));
    await c.do('Z1.3', async () => H.pointTo(list(), { dx: 0.5, dy: 0.5 }));
    await c.do('Z1.4', async () => { await S('label', ''); await H.pointAt(900, 520); });
  },
};
