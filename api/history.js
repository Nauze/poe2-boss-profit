// GET /api/history?league=<league>&type=<category>&part=<n>  ->  daily divine prices for one slice (PART_SIZE items) of a category.
//   The answer says how many parts the category has; the page asks for part 0 first, then the rest.
// GET /api/history                                   ->  {types, past}: the categories and the finished leagues to compare.
// Used by the investments module to line up past leagues' price curves against the running one.
// A finished league never changes, so the CDN keeps it for a month; the running league is refreshed every 12 hours.
import { loadHistory, HISTORY_TYPES } from '../lib/ninja.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'set the CONTACT env var on Vercel'})`;
// Finished leagues to compare, newest first. When a league ends, add it at the front (the page compares the first two).
export const PAST = ['Forbidden Rites', 'Runes of Aldur'];
// Items per request. A long league (Runes of Aldur ran 190+ days) took over Vercel's 60 s for a whole category.
const PART_SIZE = 12;

export default async function handler(req, res) {
  const sp = new URL(req.url, 'http://x').searchParams;
  const type = sp.get('type');
  if (!type) { res.setHeader('Cache-Control', 'max-age=3600, s-maxage=86400'); return res.status(200).json({ types: HISTORY_TYPES, past: PAST }); }
  const league = sp.get('league') || PAST[0];
  // Any other league is treated as a running one (the page sends the league picked in the top bar).
  if (league.length > 80 || /^(standard|hardcore)$/i.test(league)) return res.status(400).json({ error: 'pick a challenge league', past: PAST });
  if (!HISTORY_TYPES.includes(type)) return res.status(400).json({ error: 'unknown type', types: HISTORY_TYPES });
  const finished = PAST.includes(league);
  const part = Math.max(0, Math.floor(+sp.get('part') || 0));
  try {
    const data = await loadHistory(league, UA, { types: [type], concurrency: 3, minDays: finished ? 7 : 1, offset: part * PART_SIZE, limit: PART_SIZE });
    if (!data.items.length && data.errorCount && finished) throw new Error('no history returned: ' + (data.errors || []).join('; '));
    data.part = part;
    data.parts = Math.max(1, Math.ceil((data.total || 0) / PART_SIZE));
    data.finished = finished;
    data.fetchedAt = new Date().toISOString();
    // A complete finished league: a month on the CDN and a day in the browser. A partial one (poe.ninja throttled us): an hour.
    // The running league: 12 hours on the CDN (served stale for a day if poe.ninja is down), an hour in the browser.
    const partial = data.errorCount > 0;
    // Nothing yet (a new league poe.ninja doesn't list yet): ask again in half an hour.
    res.setHeader('Cache-Control', !data.items.length ? 's-maxage=1800' : partial ? 's-maxage=3600'
      : finished ? 'max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000'
      : 'max-age=3600, s-maxage=43200, stale-while-revalidate=86400');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
