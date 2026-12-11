// Waystone and tablet rolls that sell, with what they sell for and what they cost to make.
// There is no poe.ninja price feed for rare waystones or rare tablets, so sell ranges come
// from community guides and are marked with their source and patch. Re-check them in 1.0.
//
// sell: {lo, hi, u}  u is 'ex' or 'div'.  guess: true when no source gave a number.
// cost: currency used for one attempt, priced live from poe.ninja by name. Unpriced names count as 0 and are flagged.
// trade: base filters for the official trade site link (mods are added by hand there).
// stash: text to paste in the stash search box to highlight these rolls.

const SRC = {
  patch10: { label: 'PoE2 1.0 patch notes summary (Waypost)', url: 'https://waypost.gg/poe-2/patch-notes/1-0' },
  timesaver: { label: 'timesaver.gg tablet prices (0.5.5, Oct 2026)', url: 'https://timesaver.gg/blog/poe2-tablet-prices-which-mods-worth-divines-0-5-5' },
  mobaAbyss: { label: 'Mobalytics abyss waystone guide (Dec 9 2026)', url: 'https://mobalytics.gg/poe-2/profile/ignatius/guides/waystone-crafting-w-abyss-mod-tierlist' },
  iggm: { label: 'IGGM waystone and tablet guide', url: 'https://www.iggm.com/news/poe-2-patch-0-4-0-how-to-roll-filter-profit-waystones-tablets' },
  maxroll: { label: 'Maxroll rolling waystones and tablets', url: 'https://maxroll.gg/poe2/resources/rolling-waystones-and-precursor-tablets' },
  mmoso: { label: 'MMOSO tablet value guide (0.5.5)', url: 'https://www.mmoso.com/news/path-of-exile-2-tablet-value-guide' },
  poecur: { label: 'PoECurrency waystone guide (0.5)', url: 'https://www.poecurrency.com/news/poe-2-patch-0-5-0-waystone-value-crafting-combine-with-tablets-atlas-tree-for-profit' },
};

// Item art from poe2db's CDN (game files). poe.ninja icons are used instead when an item has a price there.
const CDN = 'https://cdn.poe2db.tw/image/Art/2DItems/';
const T = {
  exp: CDN + 'Currency/PrecursorTablets/PrecursorTabletExpedition.webp',
  rit: CDN + 'Currency/PrecursorTablets/PrecursorTabletRitual.webp',
  breach: CDN + 'Currency/PrecursorTablets/PrecursorTabletBreach.webp',
  generic: CDN + 'Currency/PrecursorTablets/PrecursorTabletGeneric.webp',
};
const W = (tier) => `${CDN}Maps/EndgameMaps/EndgameMap${tier}.webp`;
// Fallback art for craft currencies poe.ninja may not list.
export const CURRENCY_ICONS = {
  'distilled paranoia': CDN + 'Currency/DistilledEmotions/DistilledParanoia.webp',
  'preserved vertebrae': CDN + 'Currency/Abyss/PreservedSpine.webp',
};

// Unique tablet art, used when poe.ninja has no icon for a line.
const U = (f) => CDN + 'Currency/PrecursorTablets/' + f + '.webp';
export const UNIQUE_TABLET_ICONS = {
  'wraeclast besieged': U('PrecursorTabletBreachUnique1'), 'clear skies': U('PrecursorTabletDeliriumUnique1'),
  'freedom of faith': U('PrecursorTabletRitualUnique1'), 'the grand project': U('PrecursorTabletGenericUnique1'),
  'visions of paradise': U('PrecursorTabletGenericUnique3'), 'mastered domain': U('PrecursorTabletMasteredDomain'),
  'season of the hunt': U('PrecursorTabletOverseerUnique1'), 'cruel hegemony': U('PrecursorTabletOverseerUnique2'),
  'unforeseen consequences': U('PrecursorTabletAbyssUnique1'),
};

export const ROLLS = [
  // ---------- Tablets ----------
  {
    id: 'exp-full', icon: T.exp, kind: 'tablet', name: 'Expedition tablet: Remnant + Rare Monsters + Rarity',
    mods: ['Surpassing chance to have an additional Verisium Remnant', '#% increased number of Rare Monsters', '#% increased Monster Rarity (15%+)', '#% increased Rarity of Items found (8%+)'],
    why: 'Top-end Expedition farmers pay most for this stack. Rare Monster count matters most after the Remnant mod.',
    sell: { lo: 200, hi: 300, u: 'div' }, src: ['timesaver'],
    trade: { category: 'map.tablet', type: 'Expedition Tablet' }, stash: '"verisium remnant"',
  },
  {
    id: 'exp-remnant', icon: T.exp, kind: 'tablet', name: 'Expedition tablet: extra Verisium Remnant',
    mods: ['Surpassing chance to have an additional Verisium Remnant', 'Map has 1–2 additional random Modifiers'],
    why: 'The Remnant mod alone is what Expedition farmers search for. Also check Sentries, encased bosses and Logbook quantity.',
    sell: { lo: 150, hi: 200, u: 'div' }, src: ['timesaver', 'mmoso'],
    trade: { category: 'map.tablet', type: 'Expedition Tablet' }, stash: '"verisium remnant"',
  },
  {
    id: 'rit-omen', icon: T.rit, kind: 'tablet', name: 'Ritual tablet: rerolls + Omen chance',
    mods: ['# additional Ritual reroll(s)', 'increased chance for Omens from Ritual'],
    why: 'Omens are the money in Ritual, so reroll plus Omen chance is the premium Ritual roll.',
    sell: { lo: 50, hi: 80, u: 'div' }, src: ['timesaver'], hiGuess: true,
    trade: { category: 'map.tablet', type: 'Ritual Tablet' }, stash: '"reroll"',
  },
  {
    id: 'rit-reroll', icon: T.rit, kind: 'tablet', name: 'Ritual tablet: 1–3 extra rerolls',
    mods: ['# additional Ritual reroll(s) (1–3)'],
    why: 'Extra rerolls let farmers fish for Omens and expensive rewards in every altar.',
    sell: { lo: 20, hi: 30, u: 'div' }, src: ['timesaver', 'iggm'],
    trade: { category: 'map.tablet', type: 'Ritual Tablet' }, stash: '"reroll"',
  },
  {
    id: 'breach-extra', icon: T.breach, kind: 'tablet', name: 'Breach tablet: extra Breach + Quantity',
    mods: ['Your Maps which contain Breaches have #% chance to contain an additional Breach (8%+)', '#% increased Quantity of Items found in your Maps'],
    why: 'Breach farmers want more Breaches per map. No guide gave a price, so check trade.',
    sell: { lo: 1, hi: 10, u: 'div' }, guess: true, src: ['maxroll'],
    trade: { category: 'map.tablet', type: 'Breach Tablet' }, stash: '"additional breach"',
  },
  {
    id: 'tab-utility', icon: T.generic, kind: 'tablet', name: 'Any tablet: Gold, 15%+ Experience or Rogue Exile',
    mods: ['#% increased Gold found in your Maps', '#% increased Experience gain (15%+)', 'Your Maps contain an additional Rogue Exile'],
    why: 'Levelling and gold-farming players buy these. Sells steadily rather than for a lot.',
    sell: { lo: 0.5, hi: 1.5, u: 'div' }, src: ['iggm'],
    trade: { category: 'map.tablet' }, stash: '"gold found|experience|rogue exile"',
  },
  {
    id: 'tab-extra', icon: T.generic, kind: 'tablet', name: 'Any tablet with extra random map mods',
    mods: ['Map has 1–2 additional random Modifiers'],
    why: 'This is the price floor for a tablet worth listing.',
    sell: { lo: 7, hi: 8, u: 'ex' }, src: ['timesaver'],
    trade: { category: 'map.tablet' }, stash: '"additional random"',
  },
  {
    id: 'tab-base', icon: T.generic, kind: 'tablet', name: 'Plain tablet (Quantity + Effectiveness only)',
    mods: ['30–40% increased Quantity of Waystones found in Map', 'Monsters have 10–15% increased Effectiveness'],
    why: 'Not worth listing. Socket it and run it.',
    sell: { lo: 1, hi: 5, u: 'ex' }, src: ['timesaver'], skip: true,
    trade: { category: 'map.tablet' }, stash: '',
  },

  // ---------- Waystones ----------
  {
    id: 'ws-abyss', icon: W(16), kind: 'waystone', name: 'Abyss-desecrated waystone (B tier or better)',
    mods: ['A revealed Abyss prefix of B tier or better (best: "overrun")', 'Tier 15–16, ideally corrupted to 16'],
    why: 'One of the few rolls with steady demand early on. A good overrun roll on a juicy map is the jackpot.',
    sell: { lo: 40, hi: 400, u: 'ex' }, src: ['mobaAbyss', 'poecur'],
    note: 'Guide: B tier sells for 40 ex minimum, list S tier at 100 ex and drop 20 ex a day, great rolls go for 2–4 div. The top of this range is set at 400 ex as a stand-in for 2–4 div.',
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Omen of Sinistral Necromancy', 1], ['Preserved Vertebrae', 1]],
    costNote: 'Alch, 2 exalts to 6 mods, then the omen and one Preserved Vertebrae to desecrate a prefix. Reveal it at the Well of Souls.',
    trade: { category: 'map.waystone', tier: 15 }, stash: '"abyss"',
  },
  {
    id: 'ws-rare', icon: W(16), kind: 'waystone', name: 'T16 rare-monster juice waystone',
    mods: ['#% increased number of Rare Monsters', 'Rare Monsters have # additional Modifier(s)', '#% increased Rarity of Items found in this Area'],
    why: 'Rare monster count and rarity carry Breach, Ritual and Abyss farms, so these move fast at T16.',
    sell: { lo: 0.3, hi: 1, u: 'div' }, src: ['iggm', 'maxroll'], hiGuess: true,
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Vaal Orb', 1]],
    costNote: 'One attempt: alch a T15, exalt to 6 mods, Vaal for the 1-in-4 tier-up to 16. Most attempts miss the mods you want, so real cost per hit is several times this.',
    trade: { category: 'map.waystone', tier: 16 }, stash: '"rare monsters"',
  },
  {
    id: 'ws-delirium', icon: W(15), kind: 'waystone', name: 'Waystone with Distilled Paranoia anoint',
    mods: ['Instilled: +45% increased number of Rare Monsters (Distilled Paranoia)', 'Plus good rare-monster or rarity mods'],
    why: 'Saves the buyer the emotion. Only worth it if it sells above the emotion price, which the cost column shows live.',
    sell: { lo: 0.5, hi: 2, u: 'div' }, guess: true, src: ['maxroll'],
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Distilled Paranoia', 1]],
    costNote: 'Anoint before you corrupt; corruption locks the waystone.',
    trade: { category: 'map.waystone', tier: 15 }, stash: '"rare monsters"',
  },
  {
    id: 'ws-citadel', icon: W(15), kind: 'waystone', name: 'Citadel waystone (600%+ Waystone drop chance)',
    mods: ['#% increased Waystones found (stacked to 600%+ with tablets and tree)'],
    why: 'Waystone drop chance sets how many Crisis Fragments the Citadel boss drops: about 300–400% gives 2, 600–700% gives 3, about 1200% gives 4.',
    sell: null, src: ['maxroll'], fragments: 3,
    trade: { category: 'map.waystone', tier: 15 }, stash: '"waystones found"',
  },
  {
    id: 'ws-8mod', icon: W(16), kind: 'waystone', name: 'Corrupted 8-mod T16 waystone',
    mods: ['8 modifiers after a Vaal Orb (only from a rare)', 'Good if the extra mods are rare monsters, rarity or pack size'],
    why: 'Gamble result: 1 in 4 Vaal outcomes on a rare reforges it with extra mods. Lots of buyers, lots of sellers.',
    sell: { lo: 0.5, hi: 2, u: 'div' }, guess: true, src: ['maxroll', 'poecur'],
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Vaal Orb', 1]],
    costNote: 'Cost per attempt. Only about 1 in 4 Vaals gives the extra-mod outcome.',
    trade: { category: 'map.waystone', tier: 16 }, stash: '',
  },
  {
    id: 'ws-plain', icon: W(15), kind: 'waystone', name: 'Plain T15 rare waystone',
    mods: ['4–6 mods with no rare-monster, rarity or abyss mod'],
    why: 'Sells only in bulk. Run it yourself or sell 10 at a time. New in 1.0: Conquerors of Wraeclast commanders use up Waystones to clear maps, so bulk Waystones may sell better this league (our guess).',
    sell: { lo: 1, hi: 10, u: 'ex' }, guess: true, src: [], skip: true,
    trade: { category: 'map.waystone', tier: 15 }, stash: '',
  },
];

export const SOURCES = SRC;

export const DATA_NOTE = 'Checked against the 1.0 patch notes on Dec 11 2026: they list no changes to Waystone or Precursor Tablet modifiers, Vaal corruption, Expedition, Ritual or Breach rewards, so the rolls below still apply. What 1.0 does change: commanders in the Conquerors of Wraeclast league use up Waystones and tablets (more demand), the Atlas tree was rebuilt (75 points), and league pinnacle bosses give 3 Atlas points instead of 6. Sell ranges are still from 0.5.5-era guides until 1.0 prices settle; they refresh twice a day this week. Rows tagged "guess" had no price in any guide.';
