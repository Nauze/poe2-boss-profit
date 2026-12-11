// GET /api/history?league=<finished league>  ->  daily divine prices for every exchange item over that league.
// Used by the investments module to see what rose between early league and later.
// A finished league never changes, so the CDN keeps this for a month; poe.ninja sees one burst of requests per month.
import { loadHistory } from '../lib/ninja.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'set the CONTACT env var on Vercel'})`;
// Finished leagues the module may ask for. Add the newest one here when a league ends.
const ALLOWED = ['Forbidden Rites', 'Runes of Aldur'];

export default async function handler(req, res) {
  const league = new URL(req.url, 'http://x').searchParams.get('league') || ALLOWED[0];
  if (!ALLOWED.includes(league)) return res.status(400).json({ error: 'unknown league', allowed: ALLOWED });
  try {
    const data = await loadHistory(league, UA);
    if (!data.items.length) throw new Error('no history returned: ' + (data.errors || []).join('; '));
    // A complete result is cached for a month; a partial one (poe.ninja throttled us) only for an hour.
    const partial = data.errorCount > 0;
    res.setHeader('Cache-Control', partial ? 's-maxage=3600' : 's-maxage=2592000, stale-while-revalidate=2592000');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
