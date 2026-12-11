// Builds data/lineage.json: the full in-game text of every lineage support gem
// (tags, attribute, support effect, and each skill it grants with its stats from level 1 to 20).
// Usage (same export as build-tooltips.mjs):
//   git clone --depth 1 https://github.com/repoe-fork/poe2 /tmp/repoe-poe2
//   node scripts/build-lineage.mjs /tmp/repoe-poe2/data
// Gems the export doesn't have yet (new in a patch) come from lineage/details-extra.js instead.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/build-lineage.mjs <repoe poe2 data dir>'); process.exit(1); }
const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const gems = read('skill_gems.json');
const skills = read('skills.json');

// Uncorrupted gems go to level 20, so ranges stop there, like the in-game tooltip.
const MAX_LEVEL = 20;
const num = (n) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
// Same sentence at level 1 and level 20 -> "(5–14)%" style ranges, like the game's own tooltip.
export function mergeRange(lo, hi) {
  if (!hi || lo === hi) return lo;
  const re = /-?\d+(?:\.\d+)?/g;
  const a = lo.match(re) || [], b = hi.match(re) || [];
  if (a.length !== b.length || lo.replace(re, '#') !== hi.replace(re, '#')) return lo;
  let i = 0;
  return lo.replace(re, (m) => { const x = a[i], y = b[i++]; return x === y ? x : `(${x}–${y})`; });
}

// The game wraps some long stat lines mid-sentence; rejoin those, keep real line breaks.
const DANGLING = /\b(by|of|the|to|and|or|from|with|for|a|an|in|on|Supported|your|their|its)$/i;
function splitLines(text) {
  const out = [];
  for (const line of String(text).split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (out.length && (DANGLING.test(out[out.length - 1]) || /^[a-z]/.test(line))) out[out.length - 1] += ' ' + line;
    else out.push(line);
  }
  return out;
}

// Lines of one stat set: static text, then per-level text merged across levels, in the game's order.
function setLines(ss) {
  const levels = Object.keys(ss.per_level || {}).map(Number).filter((l) => l <= MAX_LEVEL).sort((x, y) => x - y);
  const first = ss.per_level?.[levels[0]]?.stat_text || {};
  const last = ss.per_level?.[levels[levels.length - 1]]?.stat_text || {};
  const stat = { ...(ss.static?.stat_text || {}) };
  for (const k of Object.keys(first)) stat[k] = mergeRange(first[k], last[k]);
  const order = [...(ss.static?.tooltip_order || []), ...Object.keys(stat)];
  const seen = new Set(), out = [];
  for (const k of order) if (stat[k] && !seen.has(k)) { seen.add(k); out.push(...splitLines(stat[k])); }
  return out;
}

function skill(id) {
  const s = skills[id];
  if (!s) return null;
  const levels = Object.keys(s.per_level || {}).map(Number).filter((l) => l <= MAX_LEVEL).sort((x, y) => x - y);
  const cd = (l) => s.per_level?.[l]?.cooldown ?? s.static?.cooldown;
  const cdLo = cd(levels[0]), cdHi = cd(levels[levels.length - 1]);
  const sets = (s.stat_sets || []).map((ss) => ({ label: Array.isArray(ss.label) ? ss.label[1] : null, lines: setLines(ss), crit: ss.static?.crit_chance ?? null }));
  const crit = sets.find((x) => x.crit != null)?.crit;
  return {
    name: s.active_skill?.display_name || sets.find((x) => x.label)?.label || null,
    desc: s.active_skill?.description || null,
    levels: levels.length > 1 ? [levels[0], levels[levels.length - 1]] : null,
    cooldown: cdLo != null ? (cdHi != null && cdHi !== cdLo ? `(${num(cdLo / 1000)}–${num(cdHi / 1000)}) s` : `${num(cdLo / 1000)} s`) : null,
    uses: s.static?.stored_uses ?? null,
    crit: crit != null ? `${num(crit / 100)}%` : null,
    sets: sets.map(({ label, lines }) => ({ label, lines })).filter((x) => x.lines.length),
  };
}

const ATTR = { strength: 'Str', dexterity: 'Dex', intelligence: 'Int' };
const out = {};
for (const g of Object.values(gems)) {
  if (!g.is_lineage) continue;
  const name = g.base_item?.display_name;
  if (!name || /^\[DNT\]/.test(name) || g.base_item.release_state !== 'released') continue;
  const [supId, ...granted] = g.grants_skills || [];
  const sup = skill(supId);
  const attr = Object.entries(g.requirement_weights || {}).filter(([, w]) => w > 0).map(([a]) => ATTR[a]);
  out[name.toLowerCase()] = {
    n: name,
    tags: (g.tags || []).filter((t) => t !== 'support').map((t) => t.replace(/(^|_)(\w)/g, (_, s, c) => (s ? ' ' : '') + c.toUpperCase())),
    attr,
    text: (g.support_text || '').trim(),
    support: sup ? sup.sets.flatMap((x) => x.lines) : [],
    ...(sup?.cooldown && { cooldown: sup.cooldown }),
    skills: granted.map(skill).filter(Boolean),
  };
}
const version = (() => { try { return readFileSync(join(dir, '..', 'version.txt'), 'utf8').trim(); } catch { return 'unknown'; } })();
writeFileSync(new URL('../data/lineage.json', import.meta.url), JSON.stringify({ version, gems: out }));
console.log(`version ${version}: ${Object.keys(out).length} lineage gems`);
