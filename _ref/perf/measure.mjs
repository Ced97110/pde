// What each main page downloads on its first load, without scrolling. Start the production build first:
//   pkill -f next-server; pnpm build && npx next start -p 3111
//   node _ref/perf/measure.mjs            (or BASE=https://… node _ref/perf/measure.mjs)
// Times read on localhost say nothing of a real network: compare the weights, not the milliseconds.
import { existsSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';
// In a cloud session the browser is not the one this version of Playwright would download.
const CLOUD_BROWSER = '/opt/pw-browsers/chromium';
const BASE = process.env.BASE || 'http://localhost:3111';
(async () => {
  const b = await chromium.launch(existsSync(CLOUD_BROWSER) ? { executablePath: CLOUD_BROWSER } : {});
  for (const [name, opts] of [['phone', { ...devices['Pixel 7'] }], ['desktop', { viewport: { width: 1440, height: 900 } }]]) {
    for (const route of ['/fr', '/fr/situation', '/fr/galerie', '/fr/gites/sapotille', '/fr/reservation', '/fr/tarifs']) {
      const ctx = await b.newContext(opts); const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
      const byId = {};
      cdp.on('Network.responseReceived', (e) => { byId[e.requestId] = { type: e.type, url: e.response.url }; });
      cdp.on('Network.loadingFinished', (e) => { const r = byId[e.requestId]; if (r) { r.bytes = e.encodedDataLength; } });
      await p.addInitScript(() => { window.__lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
      await p.goto(BASE + route, { waitUntil: 'networkidle' });
      await p.waitForTimeout(1500);
      const all = Object.values(byId).filter((r) => r.bytes);
      const sum = (t) => Math.round(all.filter((r) => !t || r.type === t).reduce((a, r) => a + r.bytes, 0) / 1024);
      const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0), lcp: Math.round(window.__lcp), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
      const top = all.sort((a, b) => b.bytes - a.bytes).slice(0, 4).map((r) => `${Math.round(r.bytes / 1024)}k ${r.url.replace(BASE, '').slice(0, 70)}`);
      console.log(`${name} ${route} | req ${all.length} | total ${sum()}k | js ${sum('Script')}k | img ${sum('Image')}k | font ${sum('Font')}k | css ${sum('Stylesheet')}k | other ${sum('Fetch') + sum('XHR') + sum('Other')}k | FCP ${nav.fcp} LCP ${nav.lcp} ms\n    ${top.join('\n    ')}`);
      await ctx.close();
    }
  }
  await b.close();
})();
