// Shared top bar and price loader for every module.
// Include in <head>:  <link rel="stylesheet" href="/site.css"><script src="/site.js"></script>
// Then pages use:  Site.league, Site.prices() (promise, cached per league), Site.onLeague(fn)
(function () {
  // Every module: add one entry here (order = order in the top bar and on the home page).
  // emblem: a small inline SVG drawn with theme colours (var(--gold), var(--magic), var(--rare)...).
  const MODULES = [
    { href: '/bosses/', label: 'Boss profit',
      desc: 'Rank pinnacle bosses by expected profit per kill: key cost in, unique drops out, with a simulator for your next runs.',
      emblem: '<path d="M24 4c-9 0-16 7-16 16 0 6 3 10 6 12v8h4v-5h4v5h4v-5h4v5h4v-8c3-2 6-6 6-12 0-9-7-16-16-16Z" fill="var(--gold)"/><circle cx="17" cy="21" r="4" fill="var(--panel2)"/><circle cx="31" cy="21" r="4" fill="var(--panel2)"/>' },
    { href: '/craft/', label: 'Craft planner',
      desc: 'Meta rare gear with step-by-step craft flowcharts, expected cost from live currency prices, and a sell-price check.',
      emblem: '<path d="M8 38 30 16l4 4-22 22Z" fill="var(--gold)"/><path d="M28 8l12 12-6 6-12-12Z" fill="var(--magic)"/><circle cx="38" cy="38" r="5" fill="var(--rare)"/>' },
    { href: '/invest/', label: 'Investments',
      desc: "Buy early, sell later: what gained most between early and late last league, and what's cheaper now.",
      emblem: '<path d="M6 38 18 26l8 8 16-18" fill="none" stroke="var(--good)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 14h9v9" fill="none" stroke="var(--good)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
    { href: '/mechanics/', label: 'League mechanics',
      desc: 'Breach, Delirium, Ritual, Expedition and Abyss ranked by what their rewards are worth per map, with a log to check it against your own maps.',
      emblem: '<rect x="6" y="26" width="8" height="16" rx="2" fill="var(--magic)"/><rect x="20" y="16" width="8" height="26" rx="2" fill="var(--rare)"/><rect x="34" y="6" width="8" height="36" rx="2" fill="var(--gold)"/>' },
    { href: '/lineage/', label: 'Lineage gems',
      desc: 'Every lineage support gem ranked by price, with the boss or map that drops it and what raises your odds.',
      emblem: '<path d="M24 4 40 16 34 42H14L8 16Z" fill="var(--magic)"/><path d="M24 12 32 18 29 34H19L16 18Z" fill="var(--rare)"/>' },
    { href: '/rolls/', label: 'Map & tablet rolls',
      desc: 'Which waystone and tablet mods sell for a lot, guide price ranges, live craft cost, and prefilled trade searches.',
      emblem: '<path d="M24 6 40 24 24 42 8 24Z" fill="var(--magic)"/><path d="M24 14 32 24 24 34 16 24Z" fill="var(--rare)"/>' },
  ];
  const SKINS = [['lilac', 'Lilac night'], ['dusk', 'Dusk'], ['amethyst', 'Amethyst'], ['lavender', 'Lavender (light)']];
  const get = (k, d) => { try { const v = localStorage.getItem('site:' + k); return v == null ? d : v; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem('site:' + k, v); } catch {} };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Apply the theme before first paint.
  const skin = get('skin', 'dusk');
  document.documentElement.dataset.skin = skin;

  const UNITS = [['chaos', 'Chaos'], ['ex', 'Exalted'], ['div', 'Divine']];
  const listeners = [];
  const unitListeners = [];
  const cache = {};
  const FALLBACK_LEAGUE = 'Forbidden Rites'; // last finished league; its final prices stand in until poe.ninja prices a new league
  // Item art: the current league's prices carry icons; /api/icons fills in everything else poe.ninja has seen.
  let iconMap = {}, iconsP = null, livePrices = {};
  // Plain glyphs for base items with no single art (a "Gold Amulet" base, "a quarterstaff"...).
  const g = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const SLOTS = {
    amulet: g('M5 3c1 6 4 9 7 9s6-3 7-9M12 12v2m0 0-3 3 3 4 3-4Z'),
    ring: g('M12 7a6 6 0 1 0 .01 0ZM9 4h6l-3 3Z'),
    boots: g('M8 3h5v9l6 3v4H5v-4l3-2Z'),
    gloves: g('M7 21v-8L5 9l2-1 2 3V4h2v6-7h2v7-6h2v7l2-2 1 1-3 6v6Z'),
    helmet: g('M4 15a8 8 0 0 1 16 0v3h-5v-4H9v4H4Z'),
    'body armour': g('M8 3 4 6l2 5 2-1v11h8V10l2 1 2-5-4-3-2 2h-4Z'),
    belt: g('M3 10h18v4H3Zm8-1h3v6h-3Z'),
    bow: g('M7 3c7 3 7 15 0 18M7 3v18M4 12h16m-3-2 3 2-3 2'),
    staff: g('M6 21 18 3m-2 0h4v4'),
    sceptre: g('M6 21l9-9m0 0 2-5 3 3-5 2Zm-4 2 2 2'),
    wand: g('M5 21 16 10m1-6 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z'),
    weapon: g('M5 19 17 7l2-4-4 2L3 17Zm1-3 2 2'),
    key: g('M8 15a4 4 0 1 1 3-3l9-9m-4 4 2 2m-5 1 2 2'),
    fragment: g('M12 3 19 8l-2 10-5 3-5-3L5 8Z'),
    jewel: g('M12 3 20 12 12 21 4 12Z'),
    item: g('M12 3 20 12 12 21 4 12Z'),
  };
  const mono = (name) => (String(name || '?').replace(/^(the|of|an?)\s+/i, '').match(/\b[A-Za-z0-9]/g) || ['?']).slice(0, 2).join('').toUpperCase();
  // A broken icon becomes the item's monogram instead of an empty gap.
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t.tagName === 'IMG' && t.classList.contains('site-ic')) {
      const sp = document.createElement('span');
      sp.className = t.className + ' mono'; sp.textContent = t.dataset.mono || '?'; sp.setAttribute('aria-hidden', 'true');
      t.replaceWith(sp);
    }
  }, true);
  const Site = {
    modules: MODULES,
    league: get('league', null),
    unit: get('unit', 'chaos'),     // display unit for every price: chaos (default), ex or div
    rates: null,                    // {exalted, chaos} per divine, from the last price load
    onUnit(fn) { unitListeners.push(fn); },
    // Convert a divine value to the display unit and back. Falls back to divine until rates load.
    toUnit(div, u = Site.unit) { const k = u === 'ex' ? Site.rates?.exalted : u === 'chaos' ? Site.rates?.chaos : 1; return k ? div * k : div; },
    fromUnit(v, u = Site.unit) { const k = u === 'ex' ? Site.rates?.exalted : u === 'chaos' ? Site.rates?.chaos : 1; return k ? v / k : v; },
    unitLabel(u = Site.unit) { return (u === 'ex' && Site.rates?.exalted) ? 'ex' : (u === 'chaos' && Site.rates?.chaos) ? 'c' : 'div'; },
    fmt(div, sign) {
      if (div == null || !Number.isFinite(div)) return '–';
      if (div === 0) return '0';
      const v = Site.toUnit(div), a = Math.abs(v);
      const n = a >= 1000 ? Math.round(v).toLocaleString() : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 1 ? v.toFixed(2) : v.toPrecision(2);
      return (sign && v > 0 ? '+' : '') + n + ' ' + Site.unitLabel();
    },
    leagues: [],
    esc,
    onLeague(fn) { listeners.push(fn); },
    // Normalized poe.ninja prices for the current league: {rates, prices:{lowercased name: {name, div, img, vol, change}}, fetchedAt}
    prices(league = Site.league) {
      if (!cache[league]) {
        const get = (lg) => fetch('/api/prices?league=' + encodeURIComponent(lg)).then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error || r.status); return j; }));
        cache[league] = get(league)
          // A league poe.ninja hasn't priced yet (first hours of a new league): use last league's final prices, marked.
          .then((j) => (j.count || league === FALLBACK_LEAGUE ? j : get(FALLBACK_LEAGUE).then((f) => (f.count ? { ...f, fallbackFor: league } : j)).catch(() => j)))
          .then((j) => { if (j.rates) Site.rates = j.rates; if (j.prices) Object.assign(livePrices, j.prices); return j; })
          .catch((e) => { delete cache[league]; throw e; });
      }
      return cache[league];
    },
    // Item icons. Site.icons() loads the catalogue once (pages re-render when it resolves);
    // Site.iconUrl(name) answers from what has loaded; Site.ico(name, {cls, slot}) returns the <img> HTML,
    // or a slot glyph (slot: 'amulet', 'boots', 'bow'...) or monogram when no art is known.
    icons() {
      if (!iconsP) iconsP = fetch('/api/icons').then((r) => (r.ok ? r.json() : {})).then((j) => (iconMap = j.icons || {})).catch(() => iconMap);
      return iconsP;
    },
    // Live poe.ninja price (divine) for an item, if the current league's prices have loaded.
    priceOf(name) { return livePrices[String(name || '').toLowerCase()]?.div ?? null; },
    iconUrl(name) { const k = String(name || '').toLowerCase(); return livePrices[k]?.img || iconMap[k] || null; },
    ico(name, { cls = '', slot, url } = {}) {
      const src = url || Site.iconUrl(name);
      if (src) return `<img class="site-ic ${cls}" src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-mono="${esc(mono(name))}"${name ? ` data-item="${esc(name)}"` : ''}>`;
      const svg = slot && (SLOTS[String(slot).toLowerCase()] || SLOTS.item);
      const di = name ? ` data-item="${esc(name)}"` : '';
      return svg ? `<span class="site-ic slot ${cls}" aria-hidden="true"${di}>${svg}</span>` : `<span class="site-ic mono ${cls}" aria-hidden="true"${di}>${esc(mono(name))}</span>`;
    },
    refresh() { delete cache[Site.league]; listeners.forEach((fn) => fn(Site.league)); },
  };
  window.Site = Site;

  async function loadLeagues() {
    let leagues = [];
    try { const r = await fetch('/api/prices?leagues=1'); if (r.ok) leagues = await r.json(); } catch {}
    if (!Array.isArray(leagues) || !leagues.length) leagues = [{ name: 'Standard' }];
    Site.leagues = leagues.map((l) => l.name);
    // Default to the newest challenge league (anything that isn't Standard, Hardcore or SSF).
    const challenge = Site.leagues.find((n) => !/^(Standard|Hardcore)$/i.test(n) && !/hardcore|ssf|^hc |early access/i.test(n));
    if (!Site.leagues.includes(Site.league)) Site.league = challenge || Site.leagues[0];
    return Site.league;
  }
  Site.ready = loadLeagues();
  // In-game style hover tooltips for items (any element with data-item="Name").
  const tt = document.createElement('script'); tt.src = '/tooltip.js'; tt.defer = true; document.head.append(tt);
  Site.icons();

  function bar() {
    const here = location.pathname.replace(/index\.html$/, '');
    const el = document.createElement('header');
    el.className = 'topbar';
    el.innerHTML = `<a class="brand" href="/">PoE2 Profit Tools</a>
      <nav aria-label="Modules">${MODULES.map((m) => `<a href="${m.href}"${here.startsWith(m.href) ? ' aria-current="page"' : ''}>${esc(m.label)}</a>`).join('')}</nav>
      <div class="tools">
        <label>League <select id="site-league"><option>${esc(Site.league || 'Loading…')}</option></select></label>
        <label>Prices in <select id="site-unit">${UNITS.map(([v, n]) => `<option value="${v}"${v === Site.unit ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Theme <select id="site-skin">${SKINS.map(([v, n]) => `<option value="${v}"${v === skin ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <span class="px" id="site-px"></span>
      </div>`;
    document.body.prepend(el);
    el.querySelector('#site-skin').onchange = (e) => { document.documentElement.dataset.skin = e.target.value; put('skin', e.target.value); };
    el.querySelector('#site-unit').onchange = (e) => { Site.unit = e.target.value; put('unit', Site.unit); unitListeners.forEach((fn) => fn(Site.unit)); };
    const ls = el.querySelector('#site-league');
    ls.onchange = (e) => { Site.league = e.target.value; put('league', Site.league); listeners.forEach((fn) => fn(Site.league)); showRate(); };
    Site.ready.then(() => {
      ls.innerHTML = Site.leagues.map((n) => `<option${n === Site.league ? ' selected' : ''}>${esc(n)}</option>`).join('');
      showRate();
    });
  }
  function showRate() {
    const px = document.getElementById('site-px');
    if (!px) return;
    Site.prices().then((p) => {
      px.textContent = p.rates?.chaos ? `1 div = ${+p.rates.chaos.toFixed(2)} c = ${Math.round(p.rates.exalted)} ex` : '';
      let note = document.getElementById('site-fallback');
      if (p.fallbackFor) {
        if (!note) { note = document.createElement('div'); note.id = 'site-fallback'; note.className = 'site-note'; document.querySelector('header.topbar')?.after(note); }
        note.textContent = `poe.ninja has no prices for ${p.fallbackFor} yet (a new league takes a few hours to fill in). Showing the final prices from ${p.league}, the last league, until then.`;
      } else note?.remove();
    }).catch(() => { px.textContent = ''; });
  }
  // Shrink text that still overflows its box after wrapping (big numbers, nowrap labels, long names).
  const FIT = '.fit,[data-fit],.kpi b,.stat b,.pick b,.roi,.card h3,.tag,h1,h2,h3,button,.topbar .brand';
  function fitText(root = document) {
    for (const el of root.querySelectorAll(FIT)) {
      if (el.dataset.fitBase) el.style.fontSize = '';
      const cs = getComputedStyle(el);
      if (cs.display === 'inline' || !el.clientWidth) continue;
      if (el.scrollWidth <= el.clientWidth + 1) continue;
      const base = parseFloat(cs.fontSize);
      el.dataset.fitBase = base;
      let size = base;
      while (el.scrollWidth > el.clientWidth + 1 && size > base * 0.6) { size -= Math.max(0.5, base * 0.05); el.style.fontSize = size + 'px'; }
    }
  }
  Site.fit = fitText;
  let fitQueued = false;
  const queueFit = () => { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitText(); }); };
  function startFit() {
    queueFit();
    new ResizeObserver(queueFit).observe(document.body);
    new MutationObserver(queueFit).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.fonts?.ready.then(queueFit);
  }
  function boot() { bar(); startFit(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
