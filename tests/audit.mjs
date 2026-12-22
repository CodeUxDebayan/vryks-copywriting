// Contrast, reduced motion and no-JS. node tests/audit.mjs [base] [menu-shot-prefix]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4321', out = process.argv[3];
const routes = ['/', '/what-we-write', '/scripts', '/how-we-write', '/work', '/work-with-us', '/faq', '/start', '/nope', '/supplement'];
const b = await chromium.launch({ channel: 'chrome' });
// Solid-background estimate: text over photos or grain images still needs eyes.
const contrast = () => {
  const px = (c) => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return f[0] * 0.2126 + f[1] * 0.7152 + f[2] * 0.0722; };
  const bad = new Map(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) || !e.checkVisibility()) continue;
    const s = getComputedStyle(e); let bg = [255, 255, 255, 1]; for (let p = e; p; p = p.parentElement) { const c = px(getComputedStyle(p).backgroundColor); if (c[3] > 0.95) { bg = c; break; } }
    const f = px(s.color); let o = f[3]; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    const mix = f.map((v, i) => v * o + bg[i] * (1 - o)), a = lum(mix), z = lum(bg), r = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
    const size = parseFloat(s.fontSize), need = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
    if (r < need) bad.set(e.className + '|' + n.data.trim().slice(0, 40), r.toFixed(2)); }
  return [...bad];
};
await Promise.all(routes.map(async (r) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + r, { waitUntil: 'networkidle' }); const c = await p.evaluate(contrast);
  const m = await p.evaluate(() => ({ running: document.getAnimations().filter((a) => a.playState === 'running').length, playing: [...document.querySelectorAll('video')].filter((v) => !v.paused).length }));
  const q = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } }); const n = await q.newPage(); await n.goto(base + r);
  const hidden = await n.locator('main h1, main h2, main p').evaluateAll((l) => l.filter((e) => e.checkVisibility() && !e.checkVisibility({ opacityProperty: true })).length).catch((e) => 'n/a ' + e.message.slice(0, 80));
  console.log(r, JSON.stringify({ lowContrast: c, reduced: m, hiddenWithoutJs: hidden, errs })); await p.close(); await q.close();
}));
if (out) for (const [n, w, h] of [['d', 1440, 900], ['p', 390, 844]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(base + '/work'); await p.click('[data-menu]'); await p.waitForLoadState('networkidle'); await p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))); await p.screenshot({ path: `${out}-${n}.png` }); }
await b.close();
