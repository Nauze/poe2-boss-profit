// node --test   (Node 18+)
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExchange, parseStash, mergeByName } from '../lib/ninja.js';

// Trimmed from a real poe.ninja PoE2 exchange response (Standard, Dec 2026).
const exchange = {
  core: { rates: { exalted: 2132, chaos: 4.56 }, primary: 'divine' },
  lines: [
    { id: 'breachlord-sac', primaryValue: 119.9, volumePrimaryValue: 939, sparkline: { totalChange: 259.6 } },
    { id: 'no-price', primaryValue: null },
  ],
  items: [{ id: 'breachlord-sac', name: 'Breachlord Sac', image: '/gen/image/abc/def/Sac.png' }],
};

test('exchange lines get names, divine prices and CDN icons', () => {
  const p = parseExchange(exchange, 'Fragments');
  assert.deepEqual(p.rates, { exalted: 2132, chaos: 4.56 });
  assert.equal(p.items.length, 1);
  assert.equal(p.items[0].name, 'Breachlord Sac');
  assert.equal(p.items[0].div, 119.9);
  assert.equal(p.items[0].img, 'https://web.poecdn.com/gen/image/abc/def/Sac.png');
});

test('stash lines accept divine, exalted or chaos values', () => {
  const rates = { exalted: 200, chaos: 10 };
  const out = parseStash({ lines: [
    { name: 'A', primaryValue: 2 },
    { name: 'B', exaltedValue: 100 },
    { name: 'C', chaosValue: 5 },
    { name: 'D' },
  ] }, 'UniqueArmours', rates);
  assert.deepEqual(out.map((x) => [x.name, x.div]), [['A', 2], ['B', 0.5], ['C', 0.5]]);
});

test('variants keep the cheapest price and count', () => {
  const m = mergeByName([{ name: 'Darkness Enthroned', div: 5 }, { name: 'Darkness Enthroned', div: 2 }, { name: 'darkness enthroned', div: 9 }]);
  assert.equal(m['darkness enthroned'].div, 2);
  assert.equal(m['darkness enthroned'].variants, 3);
});

test('empty or broken responses do not throw', () => {
  assert.deepEqual(parseExchange(null, 'x').items, []);
  assert.deepEqual(parseStash({ lines: [] }, 'x', null), []);
});
