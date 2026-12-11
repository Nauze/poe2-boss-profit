// Shared top bar and price loader for every module.
// Include in <head>:  <link rel="stylesheet" href="/site.css"><script src="/site.js"></script>
// Then pages use:  Site.league, Site.prices() (promise, cached per league), Site.onLeague(fn)
(function () {
  const MODULES = [
    { href: '/bosses/', label: 'Boss profit' },
    { href: '/craft/', label: 'Craft planner' },
    { href: '/mechanics/', label: 'League mechanics' },
  ];
  const SKINS = [['lilac', 'Lilac night'], ['dusk', 'Dusk'], ['amethyst', 'Amethyst'], ['lavender', 'Lavender (light)']];
  const get = (k, d) => { try { const v = localStorage.getItem('site:' + k); return v == null ? d : v; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem('site:' + k, v); } catch {} };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Apply the theme before first paint.
  const skin = get('skin', 'dusk');
  document.documentElement.dataset.skin = skin;

  const listeners = [];
  const cache = {};
  const Site = {
    league: get('league', null),
    leagues: [],
    esc,
    onLeague(fn) { listeners.push(fn); },
    // Normalized poe.ninja prices for the current league: {rates, prices:{lowercased name: {name, div, img, vol, change}}, fetchedAt}
    prices(league = Site.league) {
      if (!cache[league]) {
        cache[league] = fetch('/api/prices?league=' + encodeURIComponent(league))
          .then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error || r.status); return j; }))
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
        <label>Theme <select id="site-skin">${SKINS.map(([v, n]) => `<option value="${v}"${v === skin ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <span class="px" id="site-px"></span>
      </div>`;
    document.body.prepend(el);
    el.querySelector('#site-skin').onchange = (e) => { document.documentElement.dataset.skin = e.target.value; put('skin', e.target.value); };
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
    Site.prices().then((p) => { px.textContent = p.rates?.exalted ? `1 div = ${Math.round(p.rates.exalted)} ex` : ''; }).catch(() => { px.textContent = ''; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
