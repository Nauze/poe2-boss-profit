// Pure maths for the investments page (no DOM), so `npm test` can check it.
// Prices are divine orbs. A series `s` is one price per league day (index 0 = day 1), null before the item had a price.

const DAY = 86400000;

// History arrives one category per request; line them up on one day axis per league.
// Categories that start later get nulls in front; short ones repeat their last price at the end.
export function mergeParts(parts) {
  const ok = parts.filter((p) => p && p.start && p.items?.length);
  if (!ok.length) return { start: null, days: 0, items: [] };
  const t0 = Math.min(...ok.map((p) => Date.parse(p.start)));
  const off = (p) => Math.round((Date.parse(p.start) - t0) / DAY);
  const days = Math.max(...ok.map((p) => off(p) + p.days));
  const items = ok.flatMap((p) => p.items.map((it) => {
    const o = off(p), tail = Math.max(0, days - o - it.s.length);
    return { name: it.name, cat: it.cat, img: it.img,
      s: [...Array(o).fill(null), ...it.s, ...Array(tail).fill(it.s[it.s.length - 1] ?? null)],
      v: [...Array(o).fill(0), ...it.v, ...Array(tail).fill(0)] };
  }));
  return { start: new Date(t0).toISOString().slice(0, 10), days, items };
}

// Buy on day index b, sell on day index (a number) or at the highest price after b ('peak').
export function gain(s, b, sell) {
  if (!s || b >= s.length) return null;
  const buy = s[b];
  if (!(buy > 0)) return null;
  let si;
  if (sell === 'peak') { si = -1; for (let d = b + 1; d < s.length; d++) if (s[d] != null && (si < 0 || s[d] > s[si])) si = d; }
  else si = Math.min(+sell, s.length - 1);
  if (si <= b || !(s[si] > 0)) return null;
  return { buy, sell: s[si], si, ratio: s[si] / buy, roi: s[si] / buy - 1 };
}

// The middle of several price ratios: the geometric mean, so +100% and -50% average to no change.
export function geoMean(ratios) {
  const r = ratios.filter((x) => x > 0);
  if (!r.length) return null;
  return Math.exp(r.reduce((a, x) => a + Math.log(x), 0) / r.length);
}

// Average daily traded volume (divines) over the league's first two weeks.
export function earlyVol(v) {
  const e = (v || []).slice(0, 14);
  return e.length ? e.reduce((a, x) => a + x, 0) / e.length : 0;
}

// Index a series to its value on day b (1 = the buy-day price). Days without a price stay null.
export function indexTo(s, b) {
  const base = s?.[b];
  if (!(base > 0)) return null;
  return s.map((x) => (x > 0 ? x / base : null));
}

// Axis ticks. Log axes step 1-2-5 (or 1-10 when that is too many); linear ones step 1-2-5 too.
export function ticks(lo, hi, log, want = 5) {
  if (!(hi > lo)) return [lo];
  if (log) {
    const out = [];
    for (const steps of [[1, 2, 5], [1, 3], [1]]) {
      out.length = 0;
      for (let e = Math.floor(Math.log10(lo)) - 1; e <= Math.ceil(Math.log10(hi)) + 1; e++)
        for (const m of steps) { const t = +(m * 10 ** e).toPrecision(6); if (t >= lo * 0.999 && t <= hi * 1.001) out.push(t); }
      if (out.length <= want + 2) break;
    }
    return out;
  }
  const raw = (hi - lo) / want, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((x) => x >= raw);
  const out = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + step * 1e-9; t += step) out.push(+t.toPrecision(10));
  return out;
}

// A ratio as a signed percent: 2 -> "+100%", 0.5 -> "-50%", 1 -> "0%".
export function pct(ratio) {
  if (ratio == null || !Number.isFinite(ratio)) return '–';
  const x = (ratio - 1) * 100, a = Math.abs(x);
  if (a < 0.05) return '0%';
  const n = a >= 1000 ? Math.round(x).toLocaleString('en-US') : a >= 10 || a === 0 ? Math.round(x).toString() : x.toFixed(1).replace(/\.0$/, '');
  return (x > 0 ? '+' : '') + n + '%';
}
