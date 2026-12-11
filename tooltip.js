// In-game style item tooltips for every page (loaded by site.js; off on the craft planner).
// Any element with data-item="<item name>" shows the item's tooltip on hover (long-press on touch).
// Hold Alt over an item to see what its keywords mean (Bleeding, Armour...); while Alt is held you can
// point at a keyword inside those boxes to open the next one, like the game's own Alt tooltips.
// Text: uniques from poe.ninja (/api/uniques), everything else from the game-data export in /data/tooltips.json.
(function () {
  if (location.pathname.startsWith('/craft/')) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- data ----
  let loaded = false, dataP = null, GAME = { keywords: {}, items: {} }, UNIQ = {}, LEAGUE_NOTE = '';
  function load() {
    if (!dataP) {
      dataP = Promise.all([
        fetch('/data/tooltips.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) GAME = j; }).catch(() => {}),
        fetch('/api/uniques').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.uniques) UNIQ = j.uniques; }).catch(() => {}),
      ]).then(() => { loaded = true; });
    }
    return dataP;
  }
  // Warm the cache once the page has settled, so the first hover is instant.
  (window.requestIdleCallback || ((f) => setTimeout(f, 2500)))(() => load());

  // "[Id|Shown text]" or "[Id]" -> keyword span (plain text if the game has no definition for it).
  const kwHtml = (text) => esc(text).replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g, (_, id, shown) => {
    const label = shown ?? id;
    return GAME.keywords[id] ? `<span class="kw" data-kw="${esc(id)}">${label}</span>` : label;
  }).replace(/\n/g, '<br>');
  const kwIds = (texts) => {
    const out = [];
    for (const t of texts) for (const m of String(t).matchAll(/\[([^\]|]+)(?:\|[^\]]+)?\]/g)) if (GAME.keywords[m[1]] && !out.includes(m[1])) out.push(m[1]);
    return out;
  };
  const CLASS = { StackableCurrency: 'Currency', MapFragment: 'Map Fragment', PinnacleKeyStackable: 'Pinnacle Key', SoulCore: 'Socketable', Omen: 'Omen', Breachstone: 'Breachstone', DelveSocketableCurrency: 'Socketable', UncutSkillGemStackable: 'Uncut Gem', UncutSupportGemStackable: 'Uncut Gem', UncutReservationGemStackable: 'Uncut Gem', Expedition2Logbooks: 'Logbook' };

  // Builds the tooltip for one item. Returns {html, texts} (texts = every line, for the keyword list).
  function build(name) {
    const k = name.toLowerCase();
    const u = UNIQ[k], g = GAME.items[k];
    const price = window.Site?.priceOf?.(name);
    const priceLine = price != null ? `<div class="pt-price">poe.ninja: ${esc(Site.fmt(price))}</div>` : '';
    const sep = '<div class="pt-sep"></div>';
    if (u) {
      const props = u.p.map((t) => { const i = t.indexOf(': '); return i > 0 ? `<div class="pt-prop">${kwHtml(t.slice(0, i))}: <b>${kwHtml(t.slice(i + 2))}</b></div>` : `<div class="pt-prop">${kwHtml(t)}</div>`; }).join('');
      const req = u.r.length ? `<div class="pt-req">Requires: ${u.r.map((t) => kwHtml(t.replace(/^Level: /, 'Level ').replace(/: /, ' '))).join(', ')}</div>` : '';
      const fixed = u.m.filter((t) => t[0] !== '~'), opt = u.m.filter((t) => t[0] === '~').map((t) => t.slice(1));
      const mods = fixed.map((t) => `<div class="pt-mod">${kwHtml(t)}</div>`).join('') +
        (opt.length ? `<div class="pt-optnote">One of these, depending on the copy:</div>` + opt.map((t) => `<div class="pt-mod opt">${kwHtml(t)}</div>`).join('') : '');
      const old = u.L && u.L !== window.Site?.league && /forbidden rites/i.test(u.L) ? `<div class="pt-src">Text from last league (before 1.0). It updates once this league lists the item.</div>` : '';
      const html = `<div class="pt unique"><div class="pt-head"><div class="pt-name">${esc(u.n)}</div>${u.b ? `<div class="pt-base">${esc(u.b)}</div>` : ''}</div><div class="pt-body">
        ${u.c ? `<div class="pt-class">${esc(u.c)}</div>` : ''}${props}${props && (req || mods) ? sep : ''}${req}${req && (u.i.length || mods) ? sep : ''}
        ${u.i.map((t) => `<div class="pt-mod">${kwHtml(t)}</div>`).join('')}${u.i.length ? sep : ''}${mods}
        ${u.f ? sep + `<div class="pt-flavour">${esc(u.f).replace(/\n/g, '<br>')}</div>` : ''}${priceLine}${old}</div></div>`;
      return { html, texts: [...u.p, ...u.r, ...u.i, ...u.m] };
    }
    if (g) {
      const kind = /Gem/.test(g.c) ? 'gem' : 'currency';
      const aug = (g.a || []).map(([slot, t, bonded]) => `<div class="pt-aug"><span>${esc(slot)}:</span> ${kwHtml(t)}${bonded ? `<div class="pt-bond">Bonded: ${kwHtml(bonded)}</div>` : ''}</div>`).join('');
      const head = [g.s > 1 ? `<div class="pt-prop">Stack Size: <b>${g.s}</b></div>` : '', g.r ? `<div class="pt-prop">Requires Level <b>${g.r}</b></div>` : '', g.l ? `<div class="pt-prop">Limit: <b>${kwHtml(g.l)}</b></div>` : '', g.t?.length ? `<div class="pt-prop">${esc(g.t.join(', '))}</div>` : ''].join('');
      const html = `<div class="pt ${kind}"><div class="pt-head"><div class="pt-name">${esc(g.n)}</div></div><div class="pt-body">
        <div class="pt-class">${esc(CLASS[g.c] || g.c)}</div>${head}${head ? sep : ''}
        ${g.d ? `<div class="pt-desc">${kwHtml(g.d)}</div>` : ''}${aug}${g.x?.length ? sep + g.x.map((t) => `<div class="pt-mod">${kwHtml(t)}</div>`).join('') : ''}
        ${g.u ? sep + `<div class="pt-dir">${kwHtml(g.u)}</div>` : ''}${g.f ? sep + `<div class="pt-flavour">${esc(g.f)}</div>` : ''}
        ${priceLine}</div></div>`;
      return { html, texts: [g.d || '', g.u || '', g.l || '', ...(g.x || []), ...(g.a || []).flatMap((a) => [a[1], a[2]])] };
    }
    return { html: `<div class="pt plain"><div class="pt-head"><div class="pt-name">${esc(name)}</div></div><div class="pt-body"><div class="pt-dir">No game text for this item yet.</div>${priceLine}</div></div>`, texts: [] };
  }

  // ---- UI ----
  const layer = document.createElement('div');
  layer.className = 'pt-layer'; layer.setAttribute('role', 'tooltip'); layer.hidden = true;
  let anchor = null, pinned = false, alt = false, showT = 0, touchPinned = false;

  function place(box, ref, side) {
    // Next to ref (an element rect or box), on the side with room; clamped to the viewport.
    const r = ref.getBoundingClientRect ? ref.getBoundingClientRect() : ref;
    const w = box.offsetWidth, h = box.offsetHeight, vw = innerWidth, vh = innerHeight, gap = 10;
    let x = side === 'left' ? r.left - w - gap : r.right + gap;
    if (x + w > vw - 4) x = r.left - w - gap;
    if (x < 4) x = Math.min(Math.max(4, r.left), vw - w - 4);
    let y = r.top;
    if (x < r.right && x + w > r.left) y = r.bottom + gap + h > vh ? r.top - h - gap : r.bottom + gap; // stacked above/below on narrow screens
    y = Math.max(4, Math.min(y, vh - h - 4));
    box.style.left = x + 'px'; box.style.top = y + 'px';
  }
  function hintLine(n) {
    if (!n) return '';
    return `<div class="pt-hint">${matchMedia('(hover: none)').matches ? 'Tap an underlined word to see what it means.' : 'Hold <kbd>Alt</kbd> to see what the underlined words mean.'}</div>`;
  }
  let current = null; // {name, texts}
  async function show(el) {
    anchor = el;
    const name = el.dataset.item;
    if (!name) return;
    if (!loaded) layer.innerHTML = `<div class="pt-main"><div class="pt plain"><div class="pt-head"><div class="pt-name">${esc(name)}</div></div><div class="pt-body"><div class="pt-dir">Loading…</div></div></div></div>`;
    layer.hidden = false; position();
    await load();
    if (anchor !== el) return;
    const b = build(name);
    current = { name, ids: kwIds(b.texts) };
    layer.innerHTML = `<div class="pt-main">${b.html.replace(/<\/div><\/div>$/, hintLine(current.ids.length) + '</div></div>')}</div>`;
    if (touchPinned) layer.querySelector('.pt-main > .pt').insertAdjacentHTML('afterbegin', '<button class="pt-close" aria-label="Close">×</button>');
    if (alt) openKeywords();
    position();
  }
  function position() {
    const main = layer.querySelector('.pt-main > .pt');
    if (main && anchor) place(main, anchor);
    let prev = main;
    for (const box of layer.querySelectorAll('.pt-kwbox')) { place(box, prev, box.dataset.side); prev = box; }
  }
  function hide() {
    clearTimeout(showT); anchor = null; pinned = false; touchPinned = false; current = null;
    layer.hidden = true; layer.innerHTML = '';
  }
  // A column of keyword definitions beside the tooltip (Alt), or one definition for a pointed/tapped keyword.
  function kwBox(ids, title) {
    const body = ids.map((id) => { const [term, def] = GAME.keywords[id]; return `<div class="pt-kw"><div class="pt-kwterm">${esc(term)}</div><div class="pt-kwdef">${kwHtml(def)}</div></div>`; }).join('');
    const box = document.createElement('div');
    box.className = 'pt pt-kwbox'; box.innerHTML = (title ? `<div class="pt-kwtitle">${esc(title)}</div>` : '') + body;
    return box;
  }
  function openKeywords() {
    if (!current || !current.ids.length || layer.querySelector('.pt-kwbox')) return;
    pinned = true;
    layer.append(kwBox(current.ids, 'Keywords'));
    position();
  }
  function openNested(span) {
    const id = span.dataset.kw;
    const host = span.closest('.pt-main, .pt-kwbox');
    // Close boxes opened from deeper levels than this one, then open this keyword's box.
    let n = host.nextElementSibling;
    while (n) { const next = n.nextElementSibling; n.remove(); n = next; }
    if (host.dataset.kw === id) return;
    const box = kwBox([id]);
    box.dataset.kw = id;
    host.after(box);
    position();
  }

  // Desktop: hover shows, Alt pins and opens keywords, pointing at a keyword while pinned opens the next box.
  document.addEventListener('mouseover', (e) => {
    if (touchPinned) return;
    const kw = e.target.closest?.('.pt-layer .kw');
    if (kw && pinned) { openNested(kw); return; }
    if (e.target.closest?.('.pt-layer')) return;
    const el = e.target.closest?.('[data-item]');
    if (!el) { if (!pinned && anchor) hide(); return; }
    if (el === anchor) return;
    if (pinned) return;
    clearTimeout(showT);
    showT = setTimeout(() => show(el), anchor ? 0 : 120);
  });
  document.addEventListener('mouseleave', () => { if (!pinned) hide(); });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Alt') return;
    if (anchor) e.preventDefault(); // stops the browser menu from taking focus
    if (alt) return;
    alt = true;
    if (current) openKeywords();
  });
  addEventListener('keyup', (e) => {
    if (e.key !== 'Alt') return;
    if (anchor) e.preventDefault();
    alt = false;
    if (!touchPinned && pinned) { pinned = false; layer.querySelectorAll('.pt-kwbox').forEach((b) => b.remove()); const hovered = document.querySelectorAll(':hover'); const over = hovered[hovered.length - 1]?.closest?.('[data-item]'); if (over !== anchor) hide(); else position(); }
  });
  addEventListener('blur', () => { alt = false; if (!touchPinned) hide(); });
  addEventListener('scroll', () => { if (!touchPinned && !pinned) hide(); else position(); }, { passive: true });
  addEventListener('resize', () => position());

  // Touch: long-press an item to pin its tooltip; tap underlined words for their meaning; tap outside to close.
  let pressT = 0, pressEl = null, swallowClick = false;
  document.addEventListener('touchstart', (e) => {
    const kw = e.target.closest?.('.pt-layer .kw');
    if (kw) return;
    const el = e.target.closest?.('[data-item]');
    if (!el || e.target.closest('.pt-layer')) return;
    pressEl = el;
    pressT = setTimeout(() => { swallowClick = true; touchPinned = true; pinned = true; show(el); }, 450);
  }, { passive: true });
  const cancelPress = () => { clearTimeout(pressT); pressEl = null; };
  document.addEventListener('touchmove', cancelPress, { passive: true });
  document.addEventListener('touchend', cancelPress, { passive: true });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[data-item]') && matchMedia('(hover: none)').matches) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    if (swallowClick) { swallowClick = false; e.preventDefault(); e.stopPropagation(); return; }
    if (e.target.closest?.('.pt-close')) { hide(); return; }
    const kw = e.target.closest?.('.pt-layer .kw');
    if (kw) { e.preventDefault(); openNested(kw); return; }
    if (touchPinned && !e.target.closest?.('.pt-layer')) hide();
  }, true);

  function mount() { document.body.append(layer); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
