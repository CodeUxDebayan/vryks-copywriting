import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://127.0.0.1:4331';
const b = await chromium.launch({ channel: 'chrome' });
const run = async (name, fn) => { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  try { await fn(p); assert.deepEqual(errs, []); console.log('ok  ', name); } catch (e) { console.log('FAIL', name, '\n', e.message.slice(0, 500)); process.exitCode = 1; } await p.close(); };
await Promise.all([
  run('checker finds words, variants and phrases', async (p) => {
    await p.goto(base); await p.fill('#proof', 'We leverage seamless, cutting edge solutions. Unlocking value. <b>Revolutionize</b> it and take your brand to the next level. A plain realm.');
    await p.click('.check button'); assert.equal(await p.textContent('.verdict'), '8 found. Each one is a sentence your reader has read somewhere else first.');
    assert.deepEqual(await p.locator('.proofed del').allTextContents(), ['leverage', 'seamless', 'cutting edge', 'solutions', 'Unlocking', 'Revolutionize', 'take your brand to the next level', 'realm']);
    await p.fill('#proof', 'We fix roofs in Howrah.'); await p.click('.check button'); assert.match(await p.textContent('.verdict'), /^None\./); assert(await p.isHidden('.proofed'));
  }),
  run('menu opens, arrows move, Esc closes and returns focus', async (p) => {
    await p.goto(base + '/work'); await p.click('[data-menu]'); assert.equal(await p.textContent('.m-list a.on span'), 'Work');
    await p.keyboard.press('ArrowDown'); assert.equal(await p.textContent('.m-list a.on span'), 'Work with us');
    await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.querySelector('#menu').open), false);
    assert(await p.evaluate(() => document.activeElement.matches('[data-menu]')));
    await p.click('[data-menu]'); await p.keyboard.press('ArrowUp'); await Promise.all([p.waitForURL('**/how-we-write**'), p.keyboard.press('Enter')]);
  }),
  run('form: missing email, broken link, honest failure with no endpoint', async (p) => {
    await p.goto(base + '/start'); await p.click('text=Request my session'); assert(await p.isVisible('#ee'));
    await p.fill('#e', 'a@b.co'); await p.fill('#l', 'notalink'); await p.click('text=Request my session'); assert(await p.isHidden('#ee')); assert(await p.isVisible('#le'));
    await p.fill('#l', 'example.com/page'); await p.click('text=Request my session'); await p.waitForFunction(() => document.querySelector('.done').textContent); assert.match(await p.textContent('.done'), /send/);
    await p.click('[data-audit]'); assert(await p.isChecked('[name=audit]'));
  }),
  run('checker catches harnessing and harnessed', async (p) => { await p.goto(base); await p.fill('#proof', 'We are harnessing and harnessed ideas, solutions and a solution.'); await p.click('.check button'); assert.equal(await p.locator('.proofed del').count(), 4); }),
  run('audit link turns the form into an audit request', async (p) => { await p.goto(base + '/start#audit'); assert.equal(await p.textContent('[data-send]'), 'Get the free Brand Audit');
    await p.route('**/fake', (r) => r.fulfill({ status: 200, body: '{}' })); await p.evaluate(() => document.querySelector('#form').setAttribute('action', '/fake')); await p.fill('#e', 'a@b.co'); await p.click('[data-send]');
    await p.waitForFunction(() => document.querySelector('.done').textContent.startsWith('Got it')); assert.doesNotMatch(await p.textContent('.done'), /session/); assert.equal(await p.textContent('[data-send]'), 'Request my session'); }),
  run('form: success message when the endpoint accepts', async (p) => {
    await p.goto(base + '/start'); await p.route('**/fake', (r) => r.fulfill({ status: 200, body: '{}' })); await p.evaluate(() => document.querySelector('#form').setAttribute('action', '/fake'));
    await p.fill('#e', 'a@b.co'); await p.click('text=Request my session'); await p.waitForFunction(() => document.querySelector('.done').textContent.startsWith('Got it'));
  }),
  run('puzzle: drag, tap-tap and solve', async (p) => {
    await p.goto(base + '/how-we-write'); await p.locator('.board').scrollIntoViewIfNeeded();
    const w = JSON.parse(await p.getAttribute('.board', 'data-words')); const c = async (i) => { const q = await p.locator(`.board [data-i="${i}"]`).boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
    await p.mouse.move(...await c(w[0].cells[0])); await p.mouse.down(); await p.mouse.move(...await c(w[0].cells.at(-1)), { steps: 12 }); await p.mouse.up(); assert.equal(await p.locator('.puzzle li.got').count(), 1);
    await p.mouse.click(...await c(w[1].cells[0])); await p.mouse.click(...await c(w[1].cells.at(-1))); assert.equal(await p.locator('.puzzle li.got').count(), 2);
    await p.click('[data-solve]'); assert.equal(await p.locator('.puzzle li.got').count(), w.length);
  }),
  run('newsstand filter', async (p) => { await p.goto(base + '/work'); await p.selectOption('#fmt', 'Reel script'); assert.equal(await p.locator('.sp:visible').count(), 1); }),
  run('sheets pile up on What We Write', async (p) => { await p.goto(base + '/what-we-write'); const y = await p.evaluate(() => { const e = document.querySelectorAll('.fp')[1]; return e.getBoundingClientRect().top + scrollY; });
    await p.evaluate((v) => scrollTo(0, v + 300), y); await p.evaluate(() => new Promise(requestAnimationFrame)); const t = await p.evaluate(() => document.querySelectorAll('.fp')[1].getBoundingClientRect().top); assert(t > -200 && t <= 53, `second sheet at ${t}`); }),
  run('peel: dragging the corner lifts the label and shows the reason', async (p) => {
    await p.goto(base + '/work'); const row = p.locator('.peel li').first(); await row.scrollIntoViewIfNeeded();
    const box = await row.locator('.stk').boundingBox();
    await p.mouse.move(box.x + box.width - 4, box.y + box.height - 4); await p.mouse.down();
    await p.mouse.move(box.x + box.width * .2, box.y + 2, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(500);
    assert(await row.evaluate((r) => r.classList.contains('done'))); assert.equal(await row.locator('.why').evaluate((e) => getComputedStyle(e).opacity), '1');
    const second = p.locator('.peel li').nth(1); await second.locator('.go').click(); await p.waitForTimeout(500);
    assert(await second.evaluate((r) => r.classList.contains('done'))); assert(await p.evaluate(() => document.activeElement.matches('.draft')));
  }),
  run('five seconds: show, hide, ask, answer', async (p) => {
    await p.goto(base + '/what-we-write'); await p.click('.five .go'); assert(await p.isVisible('.five .one .hl'));
    await p.waitForTimeout(5300); assert(await p.isHidden('.five .one .hl')); await p.click('.five .opts button:has-text("A ferry")');
    assert(await p.isVisible('.five .ans')); assert(await p.isVisible('.five .two'));
  }),
  run('beige-o-matic: three pulls, three headlines, then the offer', async (p) => {
    await p.goto(base + '/supplement'); for (let i = 0; i < 3; i++) { await p.click('.lever'); await p.waitForFunction(() => !document.querySelector('.lever').disabled); }
    assert.match(await p.textContent('[data-out]'), /^\w+ [\w-]+ \w+\.$/); assert(await p.isVisible('.enough'));
  }),
  run('telegram: counts words and refuses banned ones', async (p) => {
    await p.goto(base + '/supplement'); await p.fill('#tg', 'Fresh bread at six, gone by nine');
    assert.equal(await p.textContent('.verdict'), '7 words. Room to spare.'); assert.equal(await p.textContent('.wire .strip'), 'FRESH BREAD AT SIX, GONE BY NINE STOP');
    await p.fill('#tg', 'Seamless bread'); assert.match(await p.textContent('.verdict'), /"seamless"/);
  }),
  run('almanac marks one clipping as today and names the next date', async (p) => {
    await p.goto(base); assert.equal(await p.locator('.alm .c.now').count(), 1); assert.match(await p.textContent('.alm [data-next] b'), /^\d+ \w+$/);
  }),
]);
await b.close();
