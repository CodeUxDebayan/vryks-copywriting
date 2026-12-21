// node --experimental-strip-types tests/peel.test.mjs
import assert from 'node:assert/strict';
const { cut } = await import('../src/scripts/peel.ts');
const area = (ps) => Math.abs(ps.reduce((a, [x, y], i) => { const [u, v] = ps[(i + 1) % ps.length]; return a + x * v - u * y; }, 0)) / 2;
for (const [w, h, P] of [[300, 100, 22], [300, 100, 150], [300, 100, 350], [100, 300, 250]]) {
  const c = w + h - P, a = area(cut(w, h, c, true)), b = area(cut(w, h, c, false));
  assert.ok(Math.abs(a + b - w * h) < 1e-6, `halves add up for ${w}x${h} P=${P}`);
}
assert.equal(area(cut(300, 100, 0, true)), 0); // fully peeled: nothing left
assert.equal(area(cut(300, 100, 400, false)), 0); // not peeled: nothing lifted
console.log('peel ok');
