// GET /api/icons  ->  {icons:{lowercased item name: icon URL}}
// One catalogue of item art for every page, so an item shows its icon even before it has a price this league.
// Built from the current league plus a finished one; cached for a week because item art rarely changes.
import { loadIcons } from '../lib/ninja.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'set the CONTACT env var on Vercel'})`;
const LEAGUES = ['Forbidden Rites', 'Standard'];

export default async function handler(req, res) {
  try {
    const data = await loadIcons(LEAGUES, UA);
    if (!data.count) throw new Error('no icons returned: ' + data.errors.join('; '));
    res.setHeader('Cache-Control', data.errorCount ? 's-maxage=3600' : 's-maxage=604800, stale-while-revalidate=2592000');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
