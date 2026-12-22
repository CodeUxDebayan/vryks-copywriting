// Finds letters whose ink leaves a box that clips it, or the screen. node tests/ink.mjs [base]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const b = await chromium.launch({ channel: 'chrome' });
for (const w of [360, 390, 768, 1024, 1440, 1920]) for (const r of ['/', '/what-we-write', '/scripts', '/how-we-write', '/work', '/work-with-us', '/faq', '/start', '/nope', '/supplement']) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }); await p.goto(base + r, { waitUntil: 'networkidle' });
  const bad = await p.evaluate(async () => { await document.fonts.ready; const x = document.createElement('canvas').getContext('2d'), out = new Set(), t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (t.nextNode()) { const n = t.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('.strip,svg,thead') || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(e.tagName) || !e.checkVisibility()) continue;
      const s = getComputedStyle(e), fs = parseFloat(s.fontSize); if (fs < 24) continue; x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; x.letterSpacing = s.letterSpacing; 
      const clips = []; for (let q = e; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.clipPath !== 'none' || (q === e && c.backgroundClip === 'text')) clips.push([q, q.getBoundingClientRect()]); }
      for (let i = 0; i < n.data.length; i++) { if (!n.data[i].trim()) continue; const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const c = g.getBoundingClientRect(); if (!c.width) continue;
        const ch = s.textTransform === 'uppercase' ? n.data[i].toUpperCase() : n.data[i], m = x.measureText(ch), h = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, base = c.top + (c.height - h) / 2 + m.fontBoundingBoxAscent;
        const k = { l: c.left - m.actualBoundingBoxLeft, r: c.left + m.actualBoundingBoxRight, t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent };
        if (!clips.length && (k.l < -1 || k.r > document.documentElement.clientWidth + 1)) out.add(`SCREEN "${n.data.trim().slice(0, 30)}" letter ${ch}`);
        for (const [q, z] of clips) { const d = Math.max(z.left - k.l, k.r - z.right, z.top - k.t, k.b - z.bottom); if (d > 1.5) { out.add(`${q.tagName}.${q.className} clips "${n.data.trim().slice(0, 30)}" letter ${ch} by ${d.toFixed(0)}px`); break; } } } }
    return [...out]; });
  if (bad.length) console.log(w, r, bad.slice(0, 8)); await p.close(); }
await b.close(); console.log('done');
