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

import { collectIcons } from '../lib/ninja.js';
test('collectIcons maps names to CDN icons, first source wins', () => {
  const m = {};
  collectIcons(m, { lines: [{ id: 'a' }], items: [{ id: 'a', name: 'Omen of Light', image: '/gen/image/x.png' }, { id: 'b', name: 'Unlisted Orb', image: '/gen/image/y.png' }] });
  collectIcons(m, { lines: [{ name: 'Morior Invictus', icon: 'https://web.poecdn.com/m.png' }, { name: 'Omen of Light', icon: 'https://other/z.png' }] });
  assert.equal(m['omen of light'], 'https://web.poecdn.com/gen/image/x.png');
  assert.equal(m['unlisted orb'], 'https://web.poecdn.com/gen/image/y.png');
  assert.equal(m['morior invictus'], 'https://web.poecdn.com/m.png');
});

import { collectUniques } from '../lib/ninja.js';
test('collectUniques keeps tooltip text, first league wins, marks optional mods', () => {
  const m = {};
  collectUniques(m, { lines: [{ name: 'Morior Invictus', baseType: 'Grand Regalia', category: 'Body Armour', flavourText: 'a\r\nb',
    propertyModifiers: [{ text: '[Armour]: 5' }], requirementModifiers: [{ text: 'Level: 65' }],
    explicitModifiers: [{ text: '+5 to [Spirit]', optional: false }, { text: '+1 per Socket', optional: true }] }] }, 'New');
  collectUniques(m, { lines: [{ name: 'Morior Invictus', baseType: 'Old' }] }, 'Old');
  assert.equal(m['morior invictus'].b, 'Grand Regalia');
  assert.equal(m['morior invictus'].L, 'New');
  assert.deepEqual(m['morior invictus'].m, ['+5 to [Spirit]', '~+1 per Socket']);
  assert.equal(m['morior invictus'].f, 'a\nb');
});

import { unitInfo } from '../lib/ninja.js';
test('1.0 leagues price in exalted: convert to divine', () => {
  const core = { primary: 'exalted', rates: { divine: 0.004, chaos: 0.04 } };
  assert.deepEqual(unitInfo(core), { f: 0.004, rates: { exalted: 250, chaos: 10 } });
  const p = parseExchange({ core, lines: [{ id: 'a', primaryValue: 500 }], items: [{ id: 'a', name: 'Omen', image: 'https://assets.poe.ninja/x.webp' }] }, 'Ritual');
  assert.equal(p.items[0].div, 2);
  assert.equal(p.items[0].img, 'https://assets.poe.ninja/x.webp');
  assert.deepEqual(p.rates, { exalted: 250, chaos: 10 });
  assert.equal(parseExchange({ core: { primary: 'exalted', rates: {} }, lines: [{ id: 'a', primaryValue: 1 }] }, 'X').items.length, 0);
  const s = parseStash({ core, lines: [{ name: 'U', primaryValue: 1000 }] }, 'UniqueArmours');
  assert.equal(s[0].div, 4);
});

test('history reads the divine pair, or converts another pair with core.rates', async () => {
  const { parseHistory } = await import('../lib/ninja.js');
  const div = parseHistory({ pairs: [{ id: 'divine', history: [{ timestamp: '2026-12-12T00:00:00Z', rate: 0.06, volumePrimaryValue: 10 }, { timestamp: '2026-12-11T00:00:00Z', rate: 0.05 }] }] });
  assert.deepEqual(div.map((h) => h.div), [0.05, 0.06]);
  const ex = parseHistory({ core: { primary: 'divine', rates: { exalted: 50 } }, pairs: [{ id: 'exalted', history: [{ timestamp: '2026-12-11T00:00:00Z', rate: 5 }] }] });
  assert.equal(ex[0].div, 0.1);
});
