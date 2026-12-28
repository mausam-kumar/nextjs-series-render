// What happens on screen at each voice beat. One plan per recording (scene ids = the script's scene ids).
import { V01NB } from './plan_v01nb.mjs';
import { V01NC } from './plan_v01nc.mjs';
import { V01ND } from './plan_v01nd.mjs';
import { V01NE } from './plan_v01ne.mjs';
export const PLANS = {
  V01NB,
  V01NC,
  V01ND,
  V01NE,
  // Ep2 pilot: "A second page" (E0-E6): routing diagrams, the real 404, a folder + page.tsx made in real VS Code, the page appears.
  V01NBP: {
    async setup(H) {
      const { page, ed, sleep } = H;
      await ed.locator('.monaco-workbench').click({ position: { x: 600, y: 300 } });
      // the dev server runs in VS Code's own terminal (real), then the panel is hidden
      await page.keyboard.press('Control+Backquote');
      await ed.locator('.terminal-wrapper').first().waitFor({ timeout: 30000 });
      await sleep(2500);
      await page.keyboard.type('npm run dev\n', { delay: 30 });
      for (let i = 0; i < 90; i++) { try { const r = await fetch(H.APP); if (r.ok) break; } catch {} await sleep(1000); }
      await sleep(1500);
      await page.keyboard.press('Control+KeyJ'); // hide the panel
      // open app/page.tsx (the home page), so the explorer shows app expanded
      await page.keyboard.press('Control+KeyP'); await sleep(800);
      await page.keyboard.type('app/page.tsx', { delay: 40 }); await sleep(900);
      await page.keyboard.press('Enter'); await sleep(1500);
      await H.S('go', H.APP); await H.S('addr', 'localhost:3000', false);
      await sleep(6000); // first compile of the home page
      await H.pointAt(580, 420, 10);
    },
    async run(H, c) {
      const { S, sleep, treeItem, menuItem, page } = H;
      // ---- E0 / E0B: routing, as Mermaid diagrams
      await c.at('E0.0'); await S('label', 'A second page'); await S('diagram', 'paths', 'Pages and paths'); await S('step', 0);
      await c.at('E0.1'); await S('step', 1);
      await c.at('E0.2'); await S('diagram', 'request', 'Routing'); await S('step', 0);
      await sleep(c.budget('E0.2') * 250); await S('step', 1);
      await sleep(c.budget('E0.2') * 300); await S('step', 2);
      await c.at('E0.3'); await S('diagram', 'folders', 'Routes in code, or routes from folders'); await S('step', 0);
      await c.at('E0B.0'); await S('step', 1);
      await c.at('E0B.1'); await S('step', 2);
      await c.at('E0B.2'); await S('step', 3);
      await sleep(c.budget('E0B.2') * 700); await S('hideDiagram');
      // ---- E1 / E1B: open /events before it exists: the real 404
      await c.at('E1.1'); await H.pointTo(page.locator('#addrText'), { dx: 0.9 });
      await c.at('E1.2'); await H.typeAddr('/events', Math.min(2.5, c.budget('E1.2') * 0.8));
      await c.at('E1.4'); await S('label', '⏸  Pause and think');
      await c.at('E1B.0'); await S('label', 'A second page'); await S('click'); await page.keyboard.press('Escape');
      await S('addr', 'localhost:3000/events', false); await S('go', H.APP + '/events');
      // ---- E2: a folder called events, made in the real VS Code explorer
      await c.at('E2.0'); await S('layout', 'editor'); await H.pointAt(115, 250);
      await c.at('E2.1'); await H.rightClick(treeItem('app')); await sleep(700);
      await H.click(menuItem(/^New Folder/));
      await c.at('E2.2'); await sleep(300); await H.type('events', 1.6); await sleep(400); await page.keyboard.press('Enter');
      // ---- E3: page.tsx inside it
      await c.at('E3.0'); await H.pointTo(treeItem('events'), { dx: 0.3 });
      await c.at('E3.1'); await H.rightClick(treeItem('events')); await sleep(700);
      await H.click(menuItem(/^New File/)); await sleep(500);
      await H.type('page.tsx', 1.8); await sleep(300); await page.keyboard.press('Enter');
      // ---- E4 / E5: the page function, typed for real
      await c.at('E4.0'); await H.focusEditor();
      await c.at('E4.1'); await sleep(200);
      await H.type('export default function EventsPage() {', c.budget('E4.1') * 0.85);
      await c.at('E5.0');
      const body = '\n  return (\n    <main className="p-8">\n      <h1 className="text-3xl font-bold">Events</h1>\n    </main>\n  );\n}';
      await H.type(body, (c.tOf('E5.2') - c.now()) * 0.9);
      await c.at('E5.2'); await page.keyboard.press('Control+KeyS');
      // ---- E6: back to the browser, reload once, the Events page appears
      await c.at('E6.0'); await S('layout', 'split');
      await c.at('E6.1'); await H.pointTo(page.frameLocator('#app').locator('h1'), { dx: 0.5 });
      await c.at('E6.2'); await H.pointTo(page.frameLocator('#app').locator('h1'), { dx: 0.9, dy: 0.8 });
    },
  },
};
