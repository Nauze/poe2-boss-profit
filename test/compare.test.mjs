// node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeParts, gain, geoMean, earlyVol, indexTo, ticks, pct } from '../invest/compare.js';

test('categories that start later line up on the league day axis', () => {
  const m = mergeParts([
    { start: '2026-09-05', days: 3, items: [{ name: 'A', cat: 'Currency', s: [1, 2, 3], v: [5, 5, 5] }] },
    { start: '2026-09-06', days: 3, items: [{ name: 'B', cat: 'Breach', s: [4, 5, 6], v: [1, 1, 1] }] },
    { start: null, days: 0, items: [] },
  ]);
  assert.equal(m.start, '2026-09-05');
  assert.equal(m.days, 4);
  assert.deepEqual(m.items[0].s, [1, 2, 3, 3]);
  assert.deepEqual(m.items[1].s, [null, 4, 5, 6]);
  assert.deepEqual(m.items[1].v, [0, 1, 1, 1]);
});

test('gain from a buy day to a sell day or the peak', () => {
  const s = [1, 2, 4, 3, null, 8, 6];
  assert.deepEqual(gain(s, 1, 3), { buy: 2, sell: 3, si: 3, ratio: 1.5, roi: 0.5 });
  assert.equal(gain(s, 1, 'peak').si, 5);
  assert.equal(gain(s, 1, 'peak').ratio, 4);
  assert.equal(gain(s, 1, 99).sell, 6, 'a sell day past the end uses the last day');
  assert.equal(gain([null, 1], 0, 1), null, 'no buy price, no gain');
  assert.equal(gain([1, 2], 1, 'peak'), null, 'nothing after the buy day');
  assert.equal(gain([1], 3, 5), null);
});

test('geometric mean treats +100% and -50% as no change', () => {
  assert.equal(geoMean([2, 0.5]), 1);
  assert.equal(geoMean([]), null);
  assert.ok(Math.abs(geoMean([4]) - 4) < 1e-12);
});

test('early volume, indexing and percent labels', () => {
  assert.equal(earlyVol([10, 20, 30]), 20);
  assert.equal(earlyVol([]), 0);
  assert.deepEqual(indexTo([2, 4, null, 1], 0), [1, 2, null, 0.5]);
  assert.equal(indexTo([null, 2], 0), null);
  assert.equal(pct(2), '+100%');
  assert.equal(pct(0.5), '-50%');
  assert.equal(pct(1), '0%');
  assert.equal(pct(1.0001), '0%');
  assert.equal(pct(1.034), '+3.4%');
  assert.equal(pct(31), '+3,000%');
  assert.equal(pct(null), '–');
});

test('axis ticks', () => {
  assert.deepEqual(ticks(0.4, 6, true), [0.5, 1, 2, 5]);
  assert.deepEqual(ticks(0, 10, false), [0, 2, 4, 6, 8, 10]);
  assert.ok(ticks(0.01, 1000, true).length <= 7);
});
