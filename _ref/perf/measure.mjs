// What each main page downloads on its first load, without scrolling. Start the production build first:
//   pkill -f next-server; pnpm build && npx next start -p 3111
//   node _ref/perf/measure.mjs            (or BASE=https://… node _ref/perf/measure.mjs)
// Times read on localhost say nothing of a real network: compare the weights, not the milliseconds.
//   NET=4g node _ref/perf/measure.mjs     a slow 4G phone (1.6 Mbit/s, 150 ms, processor four times slower): times count.
//   ROUTES=/fr,/fr/tarifs  LIST=40        only these pages; that many files listed for each.
// Run it once for nothing after a build: the first visit also pays for the making of the AVIF pictures.
import { existsSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';
// In a cloud session the browser is not the one this version of Playwright would download.
const CLOUD_BROWSER = '/opt/pw-browsers/chromium';
const BASE = process.env.BASE || 'http://localhost:3111';
const SLOW = process.env.NET === '4g';
const ROUTES = process.env.ROUTES?.split(',') ?? ['/fr', '/fr/situation', '/fr/galerie', '/fr/gites/sapotille', '/fr/reservation', '/fr/tarifs'];
const LIST = Number(process.env.LIST ?? 4);
(async () => {
  const b = await chromium.launch(existsSync(CLOUD_BROWSER) ? { executablePath: CLOUD_BROWSER } : {});
  for (const [name, opts] of [['phone', { ...devices['Pixel 7'] }], ['desktop', { viewport: { width: 1440, height: 900 } }]]) {
    if (SLOW && name === 'desktop') continue;
    for (const route of ROUTES) {
      const ctx = await b.newContext(opts); const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
      if (SLOW) {
        await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      }
      const byId = {};
      cdp.on('Network.responseReceived', (e) => { byId[e.requestId] = { type: e.type, url: e.response.url }; });
      cdp.on('Network.loadingFinished', (e) => { const r = byId[e.requestId]; if (r) { r.bytes = e.encodedDataLength; } });
      await p.addInitScript(() => { window.__lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__lcp = e.startTime; window.__what = e.url || e.element?.className || e.element?.tagName; } }).observe({ type: 'largest-contentful-paint', buffered: true }); });
      await p.goto(BASE + route, { waitUntil: 'networkidle', timeout: 120000 });
      await p.waitForTimeout(1500);
      const all = Object.values(byId).filter((r) => r.bytes);
      const sum = (t) => Math.round(all.filter((r) => !t || r.type === t).reduce((a, r) => a + r.bytes, 0) / 1024);
      const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const shown = [...document.images].filter((i) => { const b = i.getBoundingClientRect(); return b.width * b.height > 20000 && b.top < innerHeight && b.bottom > 0 && i.checkVisibility(); })[0]; const first = shown && performance.getEntriesByName(shown.currentSrc)[0]; return { photo: first ? `${Math.round(first.responseEnd)} ms` : 'none', fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0), lcp: Math.round(window.__lcp), what: String(window.__what).replace(location.origin, '').slice(0, 80), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
      const top = all.sort((a, b) => b.bytes - a.bytes).slice(0, LIST).map((r) => `${Math.round(r.bytes / 1024)}k ${r.url.replace(BASE, '').slice(0, 70)}`);
      console.log(`${name} ${route} | req ${all.length} | total ${sum()}k | js ${sum('Script')}k | img ${sum('Image')}k | font ${sum('Font')}k | css ${sum('Stylesheet')}k | other ${sum('Fetch') + sum('XHR') + sum('Other')}k | FCP ${nav.fcp} LCP ${nav.lcp} load ${nav.load} ms | first photo on screen ${nav.photo} | LCP is ${nav.what}\n    ${top.join('\n    ')}`);
      await ctx.close();
    }
  }
  await b.close();
})();
