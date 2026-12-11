// Builds data/tooltips.json (item descriptions + keyword glossary) from RePoE's PoE2 game-data export.
// Usage:
//   git clone --depth 1 https://github.com/repoe-fork/poe2 /tmp/repoe-poe2
//   node scripts/build-tooltips.mjs /tmp/repoe-poe2/data
// Re-run after each game patch (the export repo updates a few days after GGG patches).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/build-tooltips.mjs <repoe poe2 data dir>'); process.exit(1); }
const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const clean = (s) => (s || '').replace(/\r/g, '').trim();

// Keyword glossary: the text PoE2 shows when you hold Alt over an item. id -> [term, definition].
const keywords = {};
for (const [id, k] of Object.entries(read('keywords.json'))) {
  if (k.term && clean(k.definition)) keywords[id] = [k.term, clean(k.definition)];
}

// Items with their own text: currency, omens, fragments, keys, splinters, tablets, waystones...
const SKIP = /^(QuestItem|HideoutDoodad|Microtransaction|Hidden|Unarmed|Relic)$/;
const items = {};
for (const b of Object.values(read('base_items.json'))) {
  if (!b.name || b.release_state !== 'released' || SKIP.test(b.item_class)) continue;
  const p = b.properties || {};
  const d = clean(p.description), u = clean(p.directions);
  if (!d && !u) continue;
  const k = b.name.toLowerCase();
  if (items[k]) continue;
  items[k] = { n: b.name, c: b.item_class, ...(d && { d }), ...(u && { u }), ...(p.stack_size > 1 && { s: p.stack_size }) };
}
// Runes, soul cores, idols and other socketables: their effect per equipment slot.
const bases = read('base_items.json');
for (const [path, a] of Object.entries(read('augments.json'))) {
  const name = bases[path]?.name;
  if (!name) continue;
  const lines = Object.entries(a.categories || {}).map(([slot, c]) => [slot, (c.stat_text || []).join('\n'), (c.bonded_stat_text || []).join('\n')]);
  if (!lines.length) continue;
  const k = name.toLowerCase();
  items[k] = { ...(items[k] || { n: name, c: 'Socketable' }), a: lines, ...(a.required_level && { r: a.required_level }), ...(a.limit && { l: a.limit }) };
}
// Gems: support text (lineage supports included).
for (const g of Object.values(read('skill_gems.json'))) {
  const name = g.base_item?.display_name;
  if (!name || g.base_item.release_state !== 'released') continue;
  const t = clean(g.support_text);
  if (!t) continue;
  items[name.toLowerCase()] = { n: name, c: g.is_lineage ? 'Lineage Support Gem' : 'Support Gem', d: t, ...(g.tags?.length && { t: g.tags.filter((x) => x !== 'support') }) };
}

// Lineage gems: the lineage module's fuller text (data/lineage.json from this export, plus
// lineage/details-extra.js for gems new in a patch the export doesn't have yet). Gems removed from the game are skipped.
const root = new URL('..', import.meta.url);
const lineage = (() => { try { return JSON.parse(readFileSync(new URL('data/lineage.json', root), 'utf8')).gems; } catch { return {}; } })();
const extra = (() => { try { const ctx = { window: {} }; vm.runInNewContext(readFileSync(new URL('lineage/details-extra.js', root), 'utf8'), ctx); return ctx.window.LINEAGE_EXTRA || {}; } catch { return {}; } })();
const live = (() => { try { const ctx = { window: {} }; vm.runInNewContext(readFileSync(new URL('lineage/gems.js', root), 'utf8'), ctx); return new Set((ctx.window.LINEAGE || []).map((g) => (Array.isArray(g) ? g[0] : g.name).toLowerCase())); } catch { return null; } })();
for (const [k, g] of Object.entries({ ...lineage, ...extra })) {
  if (live?.size && !live.has(k)) { delete items[k]; continue; }
  items[k] = { n: g.n, c: 'Lineage Support Gem', ...(g.text && { d: g.text }), ...(g.support?.length && { x: g.support }), ...(g.tags?.length && { t: g.tags }), ...(g.flavour && { f: g.flavour }) };
}

if (live?.size) for (const [k, v] of Object.entries(items)) if (v.c === 'Lineage Support Gem' && !live.has(k)) delete items[k];

const version = (() => { try { return readFileSync(join(dir, '..', 'version.txt'), 'utf8').trim(); } catch { return process.env.REPOE_VERSION || 'unknown'; } })();
writeFileSync(new URL('../data/tooltips.json', import.meta.url), JSON.stringify({ version, keywords, items }));
console.log(`version ${version}: ${Object.keys(keywords).length} keywords, ${Object.keys(items).length} items`);
