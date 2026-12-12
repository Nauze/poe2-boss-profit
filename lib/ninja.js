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

// poe.ninja prices every item in core.primary (divine in 0.x leagues, exalted or chaos since 1.0);
// core.rates gives the other currencies per 1 primary. Everything here is converted to divine.
// Returns {f: divines per 1 primary, rates: {exalted, chaos} per divine} or null when unknown.
export function unitInfo(core) {
  const p = core?.primary, r = core?.rates || {};
  if (!p) return null;
  const per = (x) => (x === p ? 1 : num(r[x]));
  const f = per('divine');
  if (!f) return null;
  return { f, rates: { exalted: per('exalted') != null ? per('exalted') / f : null, chaos: per('chaos') != null ? per('chaos') / f : null } };
}

// Exchange overview: {core:{rates, primary}, lines:[{id, primaryValue, volumePrimaryValue, sparkline}], items:[{id,name,image}]}
export function parseExchange(json, type) {
  const out = [];
  if (!json || !Array.isArray(json.lines)) return { rates: null, items: out };
  const u = unitInfo(json.core);
  if (!u) return { rates: null, items: out };
  const names = new Map((json.items || []).map((i) => [i.id, i.name]));
  const imgs = new Map((json.items || []).map((i) => [i.id, icon(i.image)]));
  for (const l of json.lines) {
    const pv = num(l.primaryValue);
    if (pv == null) continue;
    const div = pv * u.f;
    out.push({
      name: names.get(l.id) || l.id,
      id: l.id,
      img: imgs.get(l.id) || null,
      div,
      vol: num(l.volumePrimaryValue) != null ? l.volumePrimaryValue * u.f : null,
      change: num(l.sparkline && l.sparkline.totalChange),
      src: type,
    });
  }
  return { rates: u.rates, items: out };
}

// Stash item overview. The PoE2 line shape is not documented; accept the field
// names poe.ninja has used (primaryValue in divine, or divine/exalted/chaos values).
export function parseStash(json, type, rates) {
  const out = [];
  if (!json || !Array.isArray(json.lines)) return out;
  for (const l of json.lines) {
    const name = l.name || (json.items || []).find((i) => i.id === l.id)?.name || l.id;
    if (!name) continue;
    const u = unitInfo(json.core);
    const prim = json.core?.primary;
    let div = num(l.primaryValue) == null ? null : u ? l.primaryValue * u.f : !prim || prim === 'divine' ? l.primaryValue : null;
    div ??= num(l.divineValue);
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Retries politely when poe.ninja says slow down (429) or hiccups (5xx), honouring Retry-After.
// A request that hangs is dropped after `timeout` ms and retried, so one stuck call can't eat Vercel's 60 s.
export async function fetchJson(url, ua, tries = 3, timeout = 10000) {
  for (let i = 0; ; i++) {
    let r;
    try { r = await fetch(url, { headers: { 'User-Agent': ua, Accept: 'application/json' }, signal: AbortSignal.timeout(timeout) }); }
    catch (e) { if (i + 1 >= tries) throw new Error(`timeout ${url}`); continue; }
    if (r.ok) return r.json();
    if (i + 1 >= tries || !(r.status === 429 || r.status >= 500)) throw new Error(`${r.status} ${url}`);
    const wait = Math.min(8000, (+r.headers.get('retry-after') || 0) * 1000 || 800 * 2 ** i);
    await sleep(wait);
  }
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

// ---- League history (for the investments module) ----
// Exchange item details carry a daily price history for the whole league:
// {pairs:[{id:'divine', history:[{timestamp, rate, volumePrimaryValue}]}]}; rate is divines per item.
export const RATE_IDS = ['chaos', 'exalted'];
export const HISTORY_TYPES = ['Currency', 'Fragments', 'Essences', 'Ritual', 'Abyss', 'Breach', 'Delirium', 'Expedition', 'LineageSupportGems', 'Verisium', 'Idols', 'Runes', 'SoulCores'];

// Any other pair (exalted...) is converted with core.rates when the divine pair is missing.
export function parseHistory(details) {
  let pair = details?.pairs?.find((p) => p.id === 'divine'), k = 1;
  if (!pair) {
    const r = details?.core?.rates || {}, prim = details?.core?.primary;
    pair = details?.pairs?.find((p) => p.id !== prim && num(r[p.id]) && (prim === 'divine' || num(r.divine)));
    // rates are per 1 primary; units of pair.id per divine = r[id] / r.divine (r.divine = 1 when divine is primary)
    if (pair) k = 1 / (r[pair.id] / (prim === 'divine' ? 1 : r.divine));
  }
  if (!pair || !Array.isArray(pair.history)) return [];
  return pair.history
    .filter((h) => num(h.rate) != null && h.timestamp)
    .map((h) => ({ t: Date.parse(h.timestamp), div: h.rate * k, vol: (num(h.volumePrimaryValue) ?? 0) }))
    .sort((a, b) => a.t - b.t);
}

// Turn per-item histories into day-indexed series from the league's first day.
// Missing days repeat the last known price (null before the first one).
export function toSeries(items) {
  const DAY = 86400000;
  const start = Math.min(...items.flatMap((i) => i.hist.map((h) => h.t)));
  const days = Math.round((Math.max(...items.flatMap((i) => i.hist.map((h) => h.t))) - start) / DAY) + 1;
  const out = items.map((i) => {
    const s = new Array(days).fill(null), v = new Array(days).fill(0);
    for (const h of i.hist) { const d = Math.round((h.t - start) / DAY); s[d] = +h.div.toPrecision(4); v[d] = Math.round(h.vol); }
    for (let d = 1; d < days; d++) if (s[d] == null && s[d - 1] != null) s[d] = s[d - 1];
    return { name: i.name, cat: i.cat, img: i.img, s, v };
  });
  return { start: new Date(start).toISOString().slice(0, 10), days, items: out };
}

async function pool(tasks, n, errors) {
  const res = new Array(tasks.length);
  let next = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (next < tasks.length) { const i = next++; try { res[i] = await tasks[i](); } catch (e) { res[i] = null; errors?.push(String(e.message || e)); } }
  }));
  return res;
}

// Every slice of a category starts from the same overview: a warm function keeps it 10 minutes instead of asking again.
const overviews = new Map();
async function overviewOnce(url, ua) {
  const hit = overviews.get(url);
  if (hit && Date.now() - hit.t < 600000) return hit.j;
  const j = await fetchJson(url, ua);
  overviews.set(url, { t: Date.now(), j });
  return j;
}

// One call per category (or per slice of one: offset/limit, items sorted by id) keeps each serverless run
// well under Vercel's time limit. minDays: a finished league keeps items with a week of history; a running league starts with one day.
export async function loadHistory(league, ua, { minDiv = 0.01, concurrency = 4, types = HISTORY_TYPES, minDays = 7, offset = 0, limit = Infinity, deadline = 30000 } = {}) {
  const q = (t) => `league=${encodeURIComponent(league)}&type=${t}`;
  const until = Date.now() + deadline;
  let items = [];
  const errors = [];
  for (const t of types) {
    try {
      const j = await overviewOnce(`${NINJA}/exchange/current/overview?${q(t)}`, ua);
      const meta = new Map((j.items || []).map((i) => [i.id, i]));
      for (const l of j.lines || []) {
        // Chaos and exalted orbs always come along: the page reads each league's daily exchange rates from them.
        if (l.id === 'divine' || ((num(l.primaryValue) ?? 0) * (unitInfo(j.core)?.f ?? 1) < minDiv && !RATE_IDS.includes(l.id))) continue;
        const m = meta.get(l.id) || {};
        // Since Dec 2026 the details endpoint takes the item's detailsId ('chaos-orb'), not its id ('chaos').
        items.push({ id: l.id, details: m.detailsId || l.id, type: t, name: m.name || l.id, cat: t, img: icon(m.image) });
      }
    } catch (e) { errors.push(String(e.message || e)); }
    await sleep(150);
  }
  const total = items.length;
  items = items.sort((a, b) => (a.type + a.id).localeCompare(b.type + b.id)).slice(offset, offset + limit);
  // Stop asking at the deadline and answer with what arrived (the answer is then marked partial and cached briefly).
  let missing = 0;
  const hists = await pool(items.map((it) => () => {
    if (Date.now() > until) throw new Error('deadline');
    return fetchJson(`${NINJA}/exchange/current/details?${q(it.type)}&id=${encodeURIComponent(it.details)}`, ua, 2, 8000)
      .catch((e) => { if (/^404 /.test(e.message)) { missing++; return null; } throw e; }); // no history for that item: not a failure
  }), concurrency, errors);
  // Every item missing means the endpoint changed (it did once): report it, so the answer isn't cached as complete.
  if (items.length && missing === items.length) errors.push(`all ${missing} details 404`);
  const withHist = items.map((it, i) => ({ ...it, hist: parseHistory(hists[i]) })).filter((it) => it.hist.length >= minDays);
  if (!withHist.length) return { league, start: null, days: 0, items: [], total, errors: errors.slice(0, 10), errorCount: errors.length };
  return { league, ...toSeries(withHist), requested: items.length, total, errors: errors.slice(0, 10), errorCount: errors.length };
}

// ---- Icon catalogue ----
// Every exchange item and unique poe.ninja has seen, as {lowercased name: GGG CDN icon URL}.
// A fresh league has few unique listings, so a finished league fills the gaps: icons don't change between leagues.
export function collectIcons(map, json) {
  if (!json) return map;
  const imgs = new Map((json.items || []).map((i) => [i.id, i]));
  for (const l of json.lines || []) {
    const meta = imgs.get(l.id) || {};
    const name = l.name || meta.name;
    const img = icon(l.icon || l.image || meta.image);
    if (name && img && !map[name.toLowerCase()]) map[name.toLowerCase()] = img;
  }
  // Exchange overviews list items without a line too (nothing traded yet).
  for (const i of json.items || []) if (i.name && i.image && !map[i.name.toLowerCase()]) map[i.name.toLowerCase()] = icon(i.image);
  return map;
}

export async function loadIcons(leagues, ua) {
  const map = {};
  const errors = [];
  for (const league of leagues) {
    const q = (t) => `league=${encodeURIComponent(league)}&type=${t}`;
    const urls = [
      ...[...new Set([...EXCHANGE_TYPES, ...HISTORY_TYPES])].map((t) => `${NINJA}/exchange/current/overview?${q(t)}`),
      ...STASH_TYPES.map((t) => `${NINJA}/stash/current/item/overview?${q(t)}`),
    ];
    for (const u of urls) {
      try { collectIcons(map, await fetchJson(u, ua)); } catch (e) { errors.push(String(e.message || e)); }
      await sleep(120);
    }
  }
  return { icons: map, count: Object.keys(map).length, errors: errors.slice(0, 10), errorCount: errors.length };
}

// ---- Unique item text (for hover tooltips) ----
// Stash overview lines carry the item's in-game text with PoE2 keyword markup ("[Armour|Armour]").
const texts = (a) => (Array.isArray(a) ? a.map((m) => (m.optional ? '~' : '') + m.text).filter((t) => t && t !== '~') : []);
export function collectUniques(map, json, league) {
  for (const l of json?.lines || []) {
    const k = (l.name || '').toLowerCase();
    if (!k || map[k]) continue;
    map[k] = {
      n: l.name, b: l.baseType || null, c: l.category || null, L: league,
      p: texts(l.propertyModifiers), r: texts(l.requirementModifiers),
      i: texts(l.implicitModifiers), m: texts(l.explicitModifiers),
      ...(l.flavourText && { f: l.flavourText.replace(/\r/g, '') }),
    };
  }
  return map;
}

export async function loadUniques(leagues, ua) {
  const map = {};
  const errors = [];
  for (const league of leagues) {
    for (const t of STASH_TYPES) {
      try { collectUniques(map, await fetchJson(`${NINJA}/stash/current/item/overview?league=${encodeURIComponent(league)}&type=${t}`, ua), league); }
      catch (e) { errors.push(String(e.message || e)); }
      await sleep(150);
    }
  }
  return { uniques: map, count: Object.keys(map).length, errors: errors.slice(0, 10), errorCount: errors.length };
}
