// Saves poe.ninja's daily price history as static files the investments page reads first:
//   data/history/<league-slug>/<Category>.json   (same shape as /api/history answers)
//   data/history/index.json                      ({past, running, types, updated})
// Vercel's shared servers get throttled by poe.ninja (429) when they ask for hundreds of item histories,
// so a GitHub Action runs this every 12 hours instead (.github/workflows/history.yml).
// Finished leagues never change: their files are written once (pass --force to rebuild them).
// Usage: CONTACT=<url or email> node scripts/build-history.mjs [--force]
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { NINJA, fetchJson, loadHistory, HISTORY_TYPES } from '../lib/ninja.js';
import { PAST } from '../api/history.js';

const UA = `poe2-boss-ev/1.0 (contact: ${process.env.CONTACT || 'https://github.com/Nauze/poe2-boss-profit'})`;
const force = process.argv.includes('--force');
const root = new URL('../data/history/', import.meta.url).pathname;
export const slug = (l) => l.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const leagues = (await fetchJson(`${NINJA}/leagues`, UA)).map((l) => l.name);
const running = leagues.find((n) => !PAST.includes(n) && !/^(standard|hardcore)$/i.test(n) && !/hardcore|ssf|^hc |early access/i.test(n)) || null;
let failed = 0;
for (const league of [...PAST, ...(running ? [running] : [])]) {
  const finished = PAST.includes(league);
  mkdirSync(join(root, slug(league)), { recursive: true });
  for (const type of HISTORY_TYPES) {
    const file = join(root, slug(league), type + '.json');
    if (finished && existsSync(file) && !force) continue;
    const data = await loadHistory(league, UA, { types: [type], concurrency: 2, minDays: finished ? 7 : 1, deadline: 600000 });
    console.log(`${league} ${type}: ${data.items.length} items, ${data.days} days, ${data.errorCount || 0} errors ${(data.errors || []).slice(0, 2).join(' | ')}`);
    // Keep an older complete file rather than overwrite it with a throttled, partial one.
    if (data.errorCount && existsSync(file)) { failed++; continue; }
    if (finished && data.errorCount) { failed++; continue; }
    writeFileSync(file, JSON.stringify({ ...data, finished, fetchedAt: new Date().toISOString() }));
  }
}
writeFileSync(join(root, 'index.json'), JSON.stringify({ past: PAST, running, runningSlug: running && slug(running), types: HISTORY_TYPES, slugs: Object.fromEntries([...PAST, running].filter(Boolean).map((l) => [l, slug(l)])), updated: new Date().toISOString() }, null, 1));
console.log(failed ? `${failed} categories kept their old file or were skipped (poe.ninja errors)` : 'all categories saved');
