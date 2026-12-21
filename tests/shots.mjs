// Viewport-by-viewport screenshots joined into contact sheets, scrolled with the real wheel.
// node tests/shots.mjs <url> <out-prefix> [width] [height] [step]
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const [, , url, out, w = '1440', h = '900', stepArg] = process.argv;
const W = +w, H = +h, step = +(stepArg ?? H * 0.9);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: W, height: H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
// the press says when its first run is over (pages without one pass at once)
await p.waitForFunction(() => { const c = document.querySelector('[data-press]'); return !c || c.dataset.done; }, null, { timeout: 8000 }).catch(() => console.log('press never finished'));
const settled = () => p.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running')
  && [...document.images].every((i) => i.complete || !i.getBoundingClientRect().width || i.getBoundingClientRect().top > innerHeight || i.getBoundingClientRect().bottom < 0), null, { timeout: 5000 }).catch(() => console.log('not settled'));
const frames = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
console.log('overflow-x', await p.evaluate(() => document.body.scrollWidth - document.documentElement.clientWidth), 'height', max + H);
const shots = [];
await p.mouse.move(W / 2, H / 2);
for (let y = 0; ; y += step) {
  if (y) await p.mouse.wheel(0, step);
  await p.waitForFunction(([t]) => Math.abs(scrollY - t) < 2, [Math.min(y, max)], { timeout: 4000 }).catch(() => {});
  await frames(); await settled();
  shots.push(await p.screenshot());
  if (y >= max) break;
}
await b.close();
const cols = W > 700 ? 3 : 6, tw = W > 700 ? 700 : 300, th = Math.round((H / W) * tw), per = cols * 3;
for (let i = 0; i < shots.length; i += per) {
  const part = shots.slice(i, i + per);
  const comp = await Promise.all(part.map(async (s, k) => ({ input: await sharp(s).resize(tw).toBuffer(), left: (k % cols) * (tw + 8), top: Math.floor(k / cols) * (th + 8) })));
  await sharp({ create: { width: cols * (tw + 8), height: Math.ceil(part.length / cols) * (th + 8), channels: 3, background: '#c0f' } }).composite(comp).jpeg({ quality: 84 }).toFile(`${out}-${i / per}.jpg`);
}
console.log(shots.length, 'screens');
