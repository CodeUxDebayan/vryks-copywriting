// node --experimental-strip-types tests/telegram.test.mjs
import assert from 'node:assert/strict';
const { verdict } = await import('../src/scripts/telegram.ts');
const ban = ['solutions', 'one-stop shop', 'leverage'];
assert.equal(verdict('', ban).text, '');
assert.match(verdict('Fresh bread at six', ban).text, /^4 words\. Room/);
assert.equal(verdict('one two three four five six seven eight nine ten', ban).text, 'Ten words. Send it.');
assert.match(verdict('a b c d e f g h i j k l', ban).text, /paying for 2/);
assert.match(verdict('We sell Solutions.', ban).text, /"solutions"/);
assert.match(verdict('your one-stop shop for tea', ban).text, /"one-stop shop"/);
assert.match(verdict('We leverage tea', ban).text, /"leverage"/);
assert.match(verdict('Solutionsmith tea', ban).text, /Room/); // whole words only
console.log('telegram ok');
