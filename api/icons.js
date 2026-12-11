// GET /api/icons  ->  {icons:{lowercased item name: icon URL}}
// One catalogue of item art for every page, so an item shows its icon even before it has a price this league.
// Built from the current league plus a finished one; cached a day so newly listed items pick up their art.
import { NINJA, fetchJson, loadIcons } from '../lib/ninja.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'set the CONTACT env var on Vercel'})`;
const LEAGUES = ['Forbidden Rites', 'Early Access'];
// Plus the running challenge league, so items new in it get their art once they are listed.
const current = async () => { try { return (await fetchJson(`${NINJA}/leagues`, UA)).map((l) => l.name).filter((n) => !LEAGUES.includes(n) && !/^(Standard|Hardcore)$/i.test(n) && !/hardcore|ssf|^hc /i.test(n)).slice(0, 1); } catch { return []; } };

export default async function handler(req, res) {
  try {
    const data = await loadIcons([...LEAGUES, ...(await current())], UA);
    if (!data.count) throw new Error('no icons returned: ' + data.errors.join('; '));
    res.setHeader('Cache-Control', data.errorCount ? 's-maxage=3600' : 's-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
