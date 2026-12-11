// Fetches and normalizes PoE2 prices from poe.ninja's public economy API.
// Docs: https://poe.ninja/docs/api  (economy endpoints only; send a descriptive User-Agent)

export const NINJA = 'https://poe.ninja/poe2/api/economy';

// Exchange categories: currency-like items priced on the currency exchange.
// Fragments holds every pinnacle key; Currency, Essences, Ritual (omens) and Abyss (bones) feed the craft planner;
// the rest hold boss drops (lineage gems, Starlit Ore, idols...).
export const EXCHANGE_TYPES = ['Currency', 'Fragments', 'Essences', 'LineageSupportGems', 'Verisium', 'Idols', 'Abyss', 'Breach', 'Delirium', 'Ritual', 'Expedition'];
// Stash categories: uniques priced from trade listings.
export const STASH_TYPES = ['UniqueWeapons', 'UniqueArmours', 'UniqueAccessories', 'UniqueJewels', 'UniqueFlasks', 'UniqueCharms', 'UniqueTablets', 'UniqueSanctumRelics'];

// poe.ninja returns GGG CDN paths like /gen/image/...; serve them from GGG's CDN.
const icon = (p) => (typeof p !== 'string' || !p ? null : p.startsWith('http') ? p : 'https://web.poecdn.com' + p);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// Exchange overview: {core:{rates:{exalted,chaos}, primary:'divine'}, lines:[{id, primaryValue, volumePrimaryValue, sparkline}], items:[{id,name}]}
// primaryValue is in core.primary (divine) units.
export function parseExchange(json, type) {
  const out = [];
  if (!json || !Array.isArray(json.lines)) return { rates: null, items: out };
  const names = new Map((json.items || []).map((i) => [i.id, i.name]));
  const imgs = new Map((json.items || []).map((i) => [i.id, icon(i.image)]));
  for (const l of json.lines) {
    const div = num(l.primaryValue);
    if (div == null) continue;
    out.push({
      name: names.get(l.id) || l.id,
      id: l.id,
      img: imgs.get(l.id) || null,
      div,
      vol: num(l.volumePrimaryValue),
      change: num(l.sparkline && l.sparkline.totalChange),
      src: type,
    });
  }
  const r = json.core && json.core.rates;
  return { rates: r ? { exalted: num(r.exalted), chaos: num(r.chaos) } : null, items: out };
}

// Stash item overview. The PoE2 line shape is not documented; accept the field
// names poe.ninja has used (primaryValue in divine, or divine/exalted/chaos values).
export function parseStash(json, type, rates) {
  const out = [];
  if (!json || !Array.isArray(json.lines)) return out;
  for (const l of json.lines) {
    const name = l.name || (json.items || []).find((i) => i.id === l.id)?.name || l.id;
    if (!name) continue;
    let div = num(l.primaryValue) ?? num(l.divineValue);
    if (div == null && rates?.exalted && num(l.exaltedValue) != null) div = l.exaltedValue / rates.exalted;
    if (div == null && rates?.chaos && num(l.chaosValue) != null) div = l.chaosValue / rates.chaos;
    if (div == null) continue;
    out.push({
      name,
      variant: l.variant || l.baseType || null,
      img: icon(l.icon || l.image || (json.items || []).find((i) => i.id === l.id)?.image),
      div,
      vol: num(l.volumePrimaryValue) ?? num(l.listingCount) ?? num(l.count),
      change: num(l.sparkline && l.sparkline.totalChange) ?? num(l.sparkLine && l.sparkLine.totalChange),
      src: type,
    });
  }
  return out;
}

// Several variants can share a name (Darkness Enthroned, Atziri's Splendour...).
// Keep the cheapest, which is the conservative value for an expected-value sum.
export function mergeByName(items) {
  const m = {};
  for (const it of items) {
    const k = it.name.toLowerCase();
    if (!m[k] || it.div < m[k].div) m[k] = { ...it, variants: (m[k]?.variants || 0) + 1 };
    else m[k].variants += 1;
  }
  return m;
}

export async function fetchJson(url, ua) {
  const r = await fetch(url, { headers: { 'User-Agent': ua, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

export async function loadLeague(league, ua) {
  const q = (t) => `league=${encodeURIComponent(league)}&type=${t}`;
  const errors = [];
  let rates = null;
  const all = [];
  // Small batches keep concurrency polite.
  for (const t of EXCHANGE_TYPES) {
    try {
      const p = parseExchange(await fetchJson(`${NINJA}/exchange/current/overview?${q(t)}`, ua), t);
      if (!rates && p.rates) rates = p.rates;
      all.push(...p.items);
    } catch (e) { errors.push(String(e.message || e)); }
  }
  for (const t of STASH_TYPES) {
    try {
      all.push(...parseStash(await fetchJson(`${NINJA}/stash/current/item/overview?${q(t)}`, ua), t, rates));
    } catch (e) { errors.push(String(e.message || e)); }
  }
  return { league, rates, prices: mergeByName(all), count: all.length, errors };
}
