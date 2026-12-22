// Anything wider than the screen that isn't inside a deliberate clip, at phone, tablet and desktop widths.
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4330';
const routes = ['/', '/what-we-write', '/scripts', '/how-we-write', '/work', '/work-with-us', '/faq', '/start', '/404', '/supplement'];
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
await Promise.all([360, 768, 1024, 1440, 1920].map(async (w) => {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const r of routes) {
    await p.goto(base + r, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    const out = await p.evaluate(() => {
      const W = document.documentElement.clientWidth, hits = [];
      for (const e of document.querySelectorAll('main *, footer *, header *')) {
        if (!e.childNodes.length || e.closest('.strip,.giant,.scroll,.collage,svg,.sr,thead')) continue;
        const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect();
        if (q.width && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && (q.right > W + 1 || q.left < -1)) hits.push(`${e.tagName}.${e.className} ${Math.round(q.left)}..${Math.round(q.right)} "${e.textContent.trim().slice(0, 24)}"`);
      }
      return hits.slice(0, 4);
    });
    if (out.length) { bad++; console.log(w, r, out); }
  }
}));
await b.close(); console.log(bad ? `${bad} pages with clipped text` : 'no clipped text'); process.exitCode = bad ? 1 : 0;
