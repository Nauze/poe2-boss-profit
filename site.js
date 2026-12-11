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
        cache[league] = fetch('/api/prices?league=' + encodeURIComponent(league))
          .then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error || r.status); if (j.rates) Site.rates = j.rates; return j; }))
          .catch((e) => { delete cache[league]; throw e; });
      }
      return cache[league];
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
    const challenge = Site.leagues.find((n) => !/^(Standard|Hardcore)$/i.test(n) && !/hardcore|ssf/i.test(n));
    if (!Site.leagues.includes(Site.league)) Site.league = challenge || Site.leagues[0];
    return Site.league;
  }
  Site.ready = loadLeagues();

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
    Site.prices().then((p) => { px.textContent = p.rates?.chaos ? `1 div = ${+p.rates.chaos.toFixed(2)} c = ${Math.round(p.rates.exalted)} ex` : ''; }).catch(() => { px.textContent = ''; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
