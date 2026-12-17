// Waystone and tablet rolls that sell, with what they sell for and what they cost to make.
// There is no poe.ninja price feed for rare waystones or rare tablets, so sell ranges come
// from community guides and are marked with their source and patch. Re-check them in 1.0.
//
// sell: {lo, hi, u}  u is 'ex' or 'div'.  guess: true when no source gave a number.
// cost: currency used for one attempt, priced live from poe.ninja by name. Unpriced names count as 0 and are flagged.
// trade: base filters for the official trade site link (mods are added by hand there).
// stash: text to paste in the stash search box to highlight these rolls.

const SRC = {
  p2wTabs: { label: 'poe2way tablet mod price impact (811 listings, 1.0, Dec 17 2026)', url: 'https://www.poe2way.com/db/tablets/en' },
  oogTabs: { label: 'outof.games tablet prices from poe.ninja (1.0 league, Dec 15 2026)', url: 'https://outof.games/realms/poe2/economy/precursor-tablets/' },
  ccAbyss: { label: 'ConquestCapped 1.0 Abyss farming (Dec 12 2026)', url: 'https://conquestcapped.com/guides/path-of-exile-2/abyss-farming/' },
  ccExp: { label: 'ConquestCapped 1.0 Expedition farming (Dec 13 2026)', url: 'https://conquestcapped.com/guides/path-of-exile-2/expedition-farming-atlas' },
  rbFarm: { label: 'RankedBoost 1.0 farming values (Dec 12 2026)', url: 'https://rankedboost.com/path-of-exile-2/farming/' },
  ccTier: { label: 'ConquestCapped 1.0 farming tier list (Dec 12 2026)', url: 'https://conquestcapped.com/guides/path-of-exile-2/farming-tier-list/' },
  ccWay: { label: 'ConquestCapped 1.0 waystone crafting (Dec 12 2026)', url: 'https://conquestcapped.com/guides/path-of-exile-2/waystone-crafting/' },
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
  pitRewards: 4256531808,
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

// Official trade site stat ids, read from its stat list on Dec 11 2026 (1.0). Used only to prefill the search link you open.
const S = {
  logbooks: 1083387327,
  remnant: 3653794255, rareMon: 3793155082, monRarity: 4142653832, itemRarity: 2306002879, extraMod: 588512487,
  omenChance: 4219853180, rerollExtra: 120737942, rerollTwice: 2500154144, extraBreach: 3049505189,
  gold: 1276056105, exp: 57434274, rogue: 3550168289, waystoneQty: 2777224821,
  overrun: 2741291867, moreAbysses: 3490187949, abyssRares: 243380454, abyssMonsters: 944630113,
};

export const ROLLS = [
  // ---------- Tablets ----------
  {
    id: 'exp-full', icon: T.exp, kind: 'tablet', name: 'Expedition tablet: Remnant + Rare Monsters + Rarity',
    mods: ['Expeditions have +#% Surpassing chance to contain an additional Verisium Remnant', 'Map has #% increased number of Rare Monsters', 'Map has #% increased Monster Rarity (15%+)', '#% increased Rarity of Items found in Map (8%+)'],
    why: 'Top-end Expedition farmers pay most for this stack. Rare Monster count matters most after the Remnant mod. 1.0 guides rank Grand Expedition as a top farm (S tier), so demand should stay high.',
    sell: { lo: 200, hi: 300, u: 'div' }, src: ['timesaver'],
    trade: { category: 'map.tablet', type: 'Expedition Tablet' , and: [S.remnant, S.rareMon], any: [S.monRarity, S.itemRarity] }, stash: '"verisium remnant"',
  },
  {
    id: 'exp-remnant', icon: T.exp, kind: 'tablet', name: 'Expedition tablet: extra Verisium Remnant',
    mods: ['Expeditions have +#% Surpassing chance to contain an additional Verisium Remnant', 'Map has # additional random Modifier (1–2)'],
    why: 'The Remnant mod alone is what Expedition farmers search for. Also check Sentries, encased bosses and Logbook quantity.',
    sell: { lo: 150, hi: 200, u: 'div' }, src: ['timesaver', 'mmoso', 'ccTier'],
    trade: { category: 'map.tablet', type: 'Expedition Tablet' , and: [S.remnant] }, stash: '"verisium remnant"',
  },
  {
    id: 'exp-logbook', icon: T.exp, kind: 'tablet', name: 'Expedition tablet: Logbook quantity',
    mods: ['#% increased Quantity of Expedition Logbooks dropped by Runic Monsters', 'Expeditions have +#% Surpassing chance to Duplicate Runic Monsters'],
    why: 'A 1.0 Expedition guide lists Logbook quantity as the mod for Logbook farming, and Logbooks were about 0.5 div each on Dec 13. No guide has priced the tablet yet.',
    sell: { lo: 1, hi: 5, u: 'div' }, guess: true, src: ['ccExp'],
    trade: { category: 'map.tablet', type: 'Expedition Tablet', and: [S.logbooks] }, stash: '"logbooks"',
  },
  {
    id: 'abyss-tab', icon: CDN + 'Currency/PrecursorTablets/PrecursorTabletAbyss.webp', kind: 'tablet', name: 'Abyss tablet: extra Abysses, rares or pit rewards',
    mods: ['Area contains # additional Abysses', '# additional Rare Monsters are spawned from Abysses', 'Abyss Pits in Map are twice as likely to have Rewards'],
    why: 'Abyss is rated a top 1.0 farm. The 1.0 Abyss guide names these mods for its omen and chest farms, but warns that tablets that cost too much eat the profit. No guide has priced them yet.',
    sell: { lo: 0.2, hi: 2, u: 'div' }, guess: true, src: ['ccAbyss', 'ccTier'],
    trade: { category: 'map.tablet', type: 'Abyss Tablet', any: [S.moreAbysses, S.abyssRares, S.pitRewards] }, stash: '"abysses|twice as likely"',
  },
  {
    id: 'rit-omen', icon: T.rit, kind: 'tablet', name: 'Ritual tablet: rerolls + Omen chance',
    mods: ['Ritual Favours in Map have #% increased chance to be Omens', 'Ritual Altars in Map allow rerolling Favours an additional time', 'Can Reroll Favours at Ritual Altars in Map twice as many times'],
    why: 'Omens are the money in Ritual, so reroll plus Omen chance is the premium Ritual roll.',
    sell: { lo: 50, hi: 80, u: 'div' }, src: ['timesaver'], hiGuess: true,
    trade: { category: 'map.tablet', type: 'Ritual Tablet' , and: [S.omenChance], any: [S.rerollExtra, S.rerollTwice] }, stash: '"rerolling|reroll favours"',
  },
  {
    id: 'rit-reroll', icon: T.rit, kind: 'tablet', name: 'Ritual tablet: 1–3 extra rerolls',
    mods: ['Ritual Altars in Map allow rerolling Favours an additional time', 'Can Reroll Favours at Ritual Altars in Map twice as many times'],
    why: 'Extra rerolls let farmers fish for Omens and expensive rewards in every altar.',
    sell: { lo: 20, hi: 30, u: 'div' }, src: ['timesaver', 'iggm'],
    trade: { category: 'map.tablet', type: 'Ritual Tablet' , any: [S.rerollExtra, S.rerollTwice] }, stash: '"rerolling|reroll favours"',
  },
  {
    id: 'breach-extra', icon: T.breach, kind: 'tablet', name: 'Breach tablet: extra Breach + Quantity',
    mods: ['Map has #% chance to contain an additional Breach (8%+)', '#% increased Quantity of Items found in Map'],
    why: 'Breach farmers want more Breaches per map. No guide gave a price, so check trade.',
    sell: { lo: 1, hi: 10, u: 'div' }, guess: true, src: ['maxroll'],
    trade: { category: 'map.tablet', type: 'Breach Tablet' , and: [S.extraBreach] }, stash: '"additional breach"',
  },
  {
    id: 'tab-utility', icon: T.generic, kind: 'tablet', name: 'Any tablet: Gold, 15%+ Experience or Rogue Exile',
    mods: ['#% increased Gold found in Map (Gold Piles)', '#% increased Experience gain in Map (15%+)', 'Area is inhabited by # additional Rogue Exile'],
    why: 'Levelling and gold-farming players buy these. Rogue Exile farming is rated a top 1.0 strategy (S tier), so Rogue Exile tablets should sell best of the three.',
    sell: { lo: 0.5, hi: 1.5, u: 'div' }, src: ['iggm'],
    trade: { category: 'map.tablet' , any: [S.gold, [S.exp, 15], S.rogue] }, stash: '"gold found|experience|rogue exile"',
  },
  {
    id: 'tab-unique-rare', icon: T.generic, kind: 'tablet', name: 'Any tablet: Unique Monsters get an extra rare mod',
    mods: ['Unique Monsters have 1 additional Rare Modifier', 'Map has #% increased number of Rare Monsters (25–35%)', '#% increased Rarity of Items found in Map (8–12%)'],
    why: 'From 811 live 1.0 listings (Dec 17): this mod lifts a tablet price about 1.6x, the most of any tablet mod. Rare Monsters adds about 1.4x and item rarity about 1.2x. Waystone quantity lowers it (0.7x).',
    sell: { lo: 0.02, hi: 0.7, u: 'div' }, src: ['p2wTabs', 'oogTabs'],
    note: 'Range is the plain-tablet price (0.013–0.44 div) times 1.6. The site calls these multipliers estimates from listings, not sale prices.',
    trade: { category: 'map.tablet', and: [S.rareMon] }, stash: '"unique monsters have"',
  },
  {
    id: 'tab-extra', icon: T.generic, kind: 'tablet', name: 'Any tablet with extra random map mods',
    mods: ['Map has # additional random Modifier (1–2)'],
    why: 'This is the price floor for a tablet worth listing.',
    sell: { lo: 7, hi: 8, u: 'ex' }, src: ['timesaver'],
    trade: { category: 'map.tablet' , and: [S.extraMod] }, stash: '"additional random"',
  },
  {
    id: 'tab-base', icon: T.generic, kind: 'tablet', name: 'Plain tablet (no extra mods), sold on the currency exchange',
    mods: ['#% increased Quantity of Waystones found in Map (30–40%)', 'Monsters have 10–15% increased Effectiveness'],
    why: 'First real 1.0 prices (Dec 15, from poe.ninja): Delirium about 0.4 div, Ritual about 0.27, Abyss and Breach about 0.18, Irradiated about 0.11, Overseer and Temple about 0.03, Expedition about 0.01-0.02 div. Sell Delirium, Ritual, Abyss and Breach in bulk; run the rest.',
    sell: { lo: 0.013, hi: 0.44, u: 'div' }, src: ['oogTabs'],
    trade: { category: 'map.tablet' }, stash: '',
  },

  // ---------- Waystones ----------
  {
    id: 'ws-abyss', icon: W(16), kind: 'waystone', name: 'Abyss-desecrated waystone (B tier or better)',
    mods: ['Area is overrun by the Abyssal (S tier)', 'Area contains # additional Abysses', '# additional Rare Monsters are spawned from Abysses', 'Tier 15–16, ideally corrupted to 16'],
    why: 'One of the few rolls with steady demand early on. A good overrun roll on a juicy map is the jackpot. 1.0 guides rank Abyss as a top farm (S tier).',
    sell: { lo: 40, hi: 400, u: 'ex' }, src: ['mobaAbyss', 'poecur'],
    note: 'Guide: B tier sells for 40 ex minimum, list S tier at 100 ex and drop 20 ex a day, great rolls go for 2–4 div. The top of this range is set at 400 ex as a stand-in for 2–4 div.',
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Omen of Sinistral Necromancy', 1], ['Preserved Vertebrae', 1]],
    costNote: 'Alch, 2 exalts to 6 mods, then the omen and one Preserved Vertebrae to desecrate a prefix. Reveal it at the Well of Souls.',
    trade: { category: 'map.waystone', tier: 15 , any: [S.overrun, S.moreAbysses, S.abyssRares, S.abyssMonsters] }, stash: '"abyss"',
  },
  {
    id: 'ws-rare', icon: W(16), kind: 'waystone', name: 'T16 rare-monster juice waystone',
    mods: ['Map has #% increased number of Rare Monsters', 'Rare Monsters in Map have a #% Surpassing chance to have an additional Modifier', '#% increased Rarity of Items found in Map'],
    why: 'Rare monster count and rarity carry Breach, Ritual and Abyss farms, so these move fast at T16.',
    sell: { lo: 0.2, hi: 0.6, u: 'div' }, src: ['iggm', 'maxroll', 'ccWay'], guess: true,
    note: '1.0: the Chaotic omens used to target these mods are gone, and a 1.0 guide says crafting waystones to sell lost most of its value. Range lowered from 0.3–1 div (our guess until trade prices settle).',
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Vaal Orb', 1]],
    costNote: 'One attempt: alch a T15, exalt to 6 mods, Vaal for the 1-in-4 tier-up to 16. Most attempts miss the mods you want, so real cost per hit is several times this.',
    trade: { category: 'map.waystone', tier: 16 , and: [S.rareMon] }, stash: '"rare monsters"',
  },
  {
    id: 'ws-delirium', icon: W(15), kind: 'waystone', name: 'Waystone with Distilled Paranoia anoint',
    mods: ['Instilled: +45% increased number of Rare Monsters (Distilled Paranoia)', 'Plus good rare-monster or rarity mods'],
    why: 'Saves the buyer the emotion. Only worth it if it sells above the emotion price, which the cost column shows live.',
    sell: { lo: 0.5, hi: 2, u: 'div' }, guess: true, src: ['maxroll'],
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Distilled Paranoia', 1]],
    costNote: 'Anoint before you corrupt; corruption locks the waystone.',
    trade: { category: 'map.waystone', tier: 15 , and: [S.rareMon] }, stash: '"rare monsters"',
  },
  {
    id: 'ws-citadel', icon: W(15), kind: 'waystone', name: 'Citadel waystone (600%+ Waystone drop chance)',
    mods: ['#% increased Quantity of Waystones found in Map (stack to 600%+ with tablets and Atlas tree)'],
    why: 'In 1.0 the Waystones-found mod on tablets no longer adds Crisis Fragments, but the same mod on the waystone itself still counts. So a waystone that carries a big Waystones-found roll is what Citadel runners want now.',
    sell: { lo: 10, hi: 60, u: 'ex' }, guess: true, src: ['maxroll', 'ccTier', 'rbFarm'], fragments: 3,
    trade: { category: 'map.waystone', tier: 15 , and: [S.waystoneQty] }, stash: '"waystones found"',
  },
  {
    id: 'ws-8mod', icon: W(16), kind: 'waystone', name: 'Corrupted 8-mod T16 waystone',
    mods: ['8 modifiers after a Vaal Orb (only from a rare)', 'Good if the extra mods are rare monsters, rarity or pack size'],
    why: 'Gamble result: 1 in 4 Vaal outcomes on a rare reforges it with extra mods. Lots of buyers, lots of sellers.',
    sell: { lo: 0.5, hi: 2, u: 'div' }, guess: true, src: ['maxroll', 'poecur'],
    cost: [['Orb of Alchemy', 1], ['Exalted Orb', 2], ['Vaal Orb', 1]],
    costNote: 'Cost per attempt. Only about 1 in 4 Vaals gives the extra-mod outcome.',
    trade: { category: 'map.waystone', tier: 16 , corrupted: true }, stash: '',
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

export const DATA_NOTE = 'Checked against the 1.0 patch notes on Dec 11 2026: they list no changes to Waystone or Precursor Tablet modifiers, Vaal corruption, Expedition, Ritual or Breach rewards, so the rolls below still apply. What 1.0 does change: commanders in the Conquerors of Wraeclast league use up Waystones and tablets (more demand), the Atlas tree was rebuilt (75 points), and league pinnacle bosses give 3 Atlas points instead of 6. Dec 12 update from 1.0 guides: Expedition, Abyss and Rogue Exiles rank as top farms; Chaotic omens are gone, so crafting waystones to sell is weaker; Citadel fragment drops no longer scale with the tablet Waystones-found mod (the same mod on the waystone still counts). Dec 13: Logbooks about 0.5 div each, so Logbook-quantity Expedition tablets added. Dec 15: Abyss tablet roll added from the 1.0 Abyss guide (price is a guess). Dec 15 evening: first real 1.0 plain-tablet prices from poe.ninja (0.01–0.44 div by type). Dec 17: live listing data says Unique-monster rare mod (1.6x), Rare Monsters (1.4x) and item rarity (1.2x) raise tablet prices most; Waystone quantity lowers them. Sell ranges are still from 0.5.5-era guides until 1.0 prices settle; they refresh twice a day this week. Rows tagged "guess" had no price in any guide.';
