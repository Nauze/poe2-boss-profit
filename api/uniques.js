// GET /api/uniques  ->  {uniques:{lowercased name: {n, b(base), c(category), p(properties), r(requirements), i(implicits), m(mods), f(flavour), L(league)}}}
// The text behind the in-game style hover tooltips. The running challenge league comes first, so its (1.0) wording
// wins; a finished league fills in uniques nobody has listed yet. Mods starting with "~" are optional (variant) lines.
import { NINJA, fetchJson, loadUniques } from '../lib/ninja.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'set the CONTACT env var on Vercel'})`;
const FALLBACK = ['Forbidden Rites'];
const current = async () => { try { return (await fetchJson(`${NINJA}/leagues`, UA)).map((l) => l.name).filter((n) => !/^(Standard|Hardcore)$/i.test(n) && !/hardcore|ssf|^hc |early access/i.test(n) && !FALLBACK.includes(n)).slice(0, 1); } catch { return []; } };

export default async function handler(req, res) {
  try {
    const data = await loadUniques([...(await current()), ...FALLBACK], UA);
    if (!data.count) throw new Error('no uniques returned: ' + data.errors.join('; '));
    res.setHeader('Cache-Control', data.errorCount ? 's-maxage=3600' : 's-maxage=43200, stale-while-revalidate=604800');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
