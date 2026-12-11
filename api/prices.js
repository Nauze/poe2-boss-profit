// GET /api/prices?league=<name>  ->  normalized poe.ninja prices (divine units)
// GET /api/prices?leagues=1        ->  list of PoE2 economy leagues
// Responses are cached on Vercel's CDN, so poe.ninja sees at most a few requests per hour.
import { NINJA, fetchJson, loadLeague } from '../lib/ninja.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'set the CONTACT env var on Vercel'})`;

export default async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.searchParams.get('leagues')) {
      const leagues = await fetchJson(`${NINJA}/leagues`, UA);
      res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
      return res.status(200).json(leagues);
    }
    const league = url.searchParams.get('league') || 'Standard';
    if (league.length > 80) return res.status(400).json({ error: 'bad league' });
    const data = await loadLeague(league, UA);
    data.fetchedAt = new Date().toISOString();
    // poe.ninja refreshes PoE2 data about hourly; 15 min CDN cache, serve stale up to a day if it is down.
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=86400');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
