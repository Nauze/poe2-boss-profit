# PoE2 Profit Tools

Path of Exile 2 money-making modules, priced live from poe.ninja:

- `/` home: module list and market movers (biggest 7-day price changes).
- `/bosses/` pinnacle boss profit: key cost in, unique drops out, editable chances and prices, run simulator.
- `/mechanics/` league mechanics: Breach, Delirium, Ritual, Expedition, Abyss ranked by reward value per map; reward lists from poe2wiki.net, per-map amounts are editable guesses (`mechanics/mechanics.js`, `est: true`), with a run log that replaces them and a Ritual tribute value table.
- `/rolls/` map and tablet rolls: waystone and tablet mods that sell, guide price ranges (sourced, marked guesses), live craft cost and unique tablet prices, prefilled trade searches.
- `/craft/` craft planner: meta rare gear, craft flowcharts, expected cost from live currency prices, sell-price check via the official trade site (opened by you; nothing calls the trade API).

- `/invest/` league investments (history saved in `data/history/` by `scripts/build-history.mjs`, run every 12 h by `.github/workflows/history.yml`): the last two leagues' daily price history (via `api/history.js`) lined up by league day against the running league, with a "rose in both?" scatter, per-item curves for all three leagues, buy-day vs sell-day gains and what's cheaper now. Maths in `invest/compare.js`. When a league ends, add it to the front of `PAST` in `api/history.js`.

Every page loads `/site.css` (theme colour tokens, four themes) and `/site.js` (top bar, shared league picker, cached price loader `Site.prices()`). 
## Adding a module

1. Make a folder, e.g. `gems/`, with an `index.html` whose `<head>` has `<link rel="stylesheet" href="/site.css">` and `<script src="/site.js"></script>`. The top bar appears on its own.
2. Add one entry to `MODULES` in `site.js` (`href`, `label`, `desc`, `emblem` SVG). It then shows in the top bar and as a card on the home page.
3. Use the theme variables (`--bg --panel --panel2 --line --ink --mute --gold --rare --magic --good --bad --well`) instead of fixed colours, so all four themes work.
4. Prices: `await Site.ready; const p = await Site.prices();` gives `{rates, prices}` keyed by lower-case item name, in divine. Show money with `Site.fmt(div)` (follows the chaos/exalted/divine switch) and re-render on `Site.onUnit(fn)` and `Site.onLeague(fn)`.
5. Icons: every item shows its art. Use `Site.ico(name, {cls, slot, url})` for the `<img>` HTML (art from live prices or `/api/icons`, else a slot glyph such as `'ring'`/`'bow'`, else a monogram), and re-render once on `Site.icons().then(render)`.
6. Tooltips: give any element that names an item `data-item="Item Name"` (Site.ico does it for icons) and it gets the in-game style hover tooltip from `tooltip.js` (hold Alt for keyword meanings; long-press on phones). Uniques come from `/api/uniques`; everything else from `data/tooltips.json`, rebuilt with `node scripts/build-tooltips.mjs <RePoE poe2 data dir>` after each game patch.
7. Lineage gem full stats: `data/lineage.json`, rebuilt with `node scripts/build-lineage.mjs <RePoE poe2 data dir>` after each patch. The gem list and drop sources are in `lineage/gems.js`; a gem only shows if it is listed there (the export also holds unreleased and removed gems).
7. Text must fit its box: `site.css` wraps long words and `site.js` shrinks headline numbers that still overflow. Add class `fit` to any other element that must stay on one line.
8. Static data (drop rates, recipes) goes in a `.js` or `.json` file inside the module's folder. Server-side work goes in `api/` and is shared code in `lib/`.

## Deploy on Vercel

1. Import this repo at https://vercel.com/new (framework preset: **Other**, no build command).
2. Add an environment variable `CONTACT` with a way for poe.ninja to reach you (an email or this repo's URL). It goes in the User-Agent, which poe.ninja's API terms require.
3. Deploy. Prices come from `api/prices.js`. Every push to `main` redeploys.

## Run locally

```
npm run dev   # http://localhost:3000, needs Node 18+
npm test      # parser tests
```

## How it works

- `api/prices.js` calls poe.ninja's public PoE2 economy endpoints (exchange overview for keys, fragments, lineage gems, Starlit Ore, idols; stash overview for uniques), converts everything to divine orbs, and returns one JSON map. Vercel's CDN caches it for 15 minutes (poe.ninja itself updates about hourly), so poe.ninja sees a handful of requests an hour no matter how many people use the site.
- `bosses/bosses.js` holds each boss's entry key and drop table. Chances are community samples from poe2wiki.net (patches 0.4 to 0.5.5); GGG publishes no drop rates. Drops in the same `group` are "one of these"; `extra` drops roll independently. `est: true` marks placeholder guesses.
- When a unique has several variants on poe.ninja, the cheapest is used.

## Data sources and rules

- poe.ninja: only the economy endpoints are allowed for third-party use; send a descriptive User-Agent, respect caching. https://poe.ninja/docs/api
- The official trade site API is an undocumented internal endpoint and is not used (GGG's developer terms forbid it).
- GGG's OAuth API is not used (new app registrations were closed as of Dec 2026).

Fan-made tool, not affiliated with or endorsed by Grinding Gear Games.
