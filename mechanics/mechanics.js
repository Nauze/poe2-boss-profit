// League mechanic rewards for Path of Exile 2.
//
// WHAT drops WHERE comes from poe2wiki.net (pages linked per mechanic).
// HOW MANY per map does not: GGG publishes no drop rates and the wiki has no
// per-map quantities for these encounters. Every `perMap` below is a starting
// guess for a juiced endgame map (tier 15+, that mechanic's tablet, its atlas
// tree allocated). They are marked est: true and are editable in the page;
// the "my runs" log there replaces them with the player's own numbers.
//
// A reward is one item (name) or a basket (items: [...]): the basket's price is
// the plain average of its priced items, for "one of these, you can't choose".
// pick: true marks baskets where you choose the reward (Expedition remnants):
// those use the best price in the basket instead of the average.

export const DATA_NOTE = 'Reward sources: poe2wiki.net (Breach, Delirium, Ritual, Expedition, Abyss pages, read Dec 2026), checked against the 1.0.0 patch notes: 1.0 changed none of these reward lists or Ritual favour costs. Per-map amounts are starting guesses, not measured rates.';

const T1_OMENS = ['Omen of Sinistral Annulment', 'Omen of Dextral Annulment', 'Omen of Sinistral Erasure', 'Omen of Dextral Erasure', 'Omen of Chance', 'Omen of Sanctification'];
const T2_OMENS = ['Omen of Whittling', 'Omen of Dextral Crystallisation', 'Omen of Sinistral Crystallisation'];
const T3_OMENS = ['Omen of Amelioration', 'Omen of Dextral Exaltation', 'Omen of Sinistral Exaltation', 'Omen of the Blessed', 'Omen of Chaotic Monsters', 'Omen of Chaotic Rarity', 'Omen of Chaotic Quantity', 'Omen of Chaotic Effectiveness'];
const T5_OMENS = ['Omen of Resurgence', 'Omen of Refreshment', 'Omen of Greater Exaltation', 'Omen of the Ancients', 'Omen of Bartering', 'Omen of Gambling'];

export const MECHANICS = [
  {
    id: 'breach', name: 'Breach', tablet: 'Breach Tablet', wiki: 'Breach', boss: 'xesht',
    how: 'Open Unstable Breaches and kill Hiveborn until the bar fills; a stabilised Breach adds waves of rares and sometimes Vruun. Breachstones reveal Strongholds with Hives and Fortresses; the Hive Colony holds Tul and Esh, who drop the Breachlord Sac.',
    rewards: [
      { label: 'Breach Splinters', name: 'Breach Splinter', perMap: 80, est: true, note: 'Drop from Breach monsters and hands; scale with map tier.' },
      { label: 'Breachstone', name: 'Breachstone', perMap: 0.05, est: true, note: 'A full stack of splinters becomes a wombgift that the Genesis Tree turns into a Breachstone.' },
      { label: 'Catalyst (Genesis Tree)', items: ["Esh's Catalyst", "Tul's Catalyst", 'Flesh Catalyst', 'Adaptive Catalyst', "Chayula's Catalyst", "Xoph's Catalyst", 'Skittering Catalyst', 'Neural Catalyst', 'Carapace Catalyst', "Uul-Netol's Catalyst", 'Necrotic Catalyst', 'Reaver Catalyst', 'Sibilant Catalyst'], perMap: 1.5, est: true, note: 'Catalysts no longer drop from monsters; they come from wombgifts and Hiveblood spent at the Genesis Tree.' },
      { label: 'Refined Catalyst (Genesis Tree)', items: ["Refined Esh's Catalyst", "Refined Tul's Catalyst", 'Refined Flesh Catalyst', 'Refined Adaptive Catalyst', "Refined Chayula's Catalyst", "Refined Xoph's Catalyst", 'Refined Skittering Catalyst', 'Refined Neural Catalyst', 'Refined Carapace Catalyst', "Refined Uul-Netol's Catalyst", 'Refined Necrotic Catalyst', 'Refined Reaver Catalyst', 'Refined Sibilant Catalyst'], perMap: 0.1, est: true, note: 'Genesis Tree output; Sibilant and Reaver are worth far more than the rest, so this average swings a lot.' },
      { label: 'Breachlord Sac', name: 'Breachlord Sac', perMap: 0.01, est: true, note: 'Dropped by Tul and Esh in the Hive Colony. Key for Xesht.' },
    ],
  },
  {
    id: 'delirium', name: 'Delirium', tablet: 'Delirium Tablet', wiki: 'Delirium', boss: 'raven',
    how: 'Walk through the mirror and push into the fog; deeper fog means stronger monsters with better drops. Fog-covered maps from a Grand Mirror build up to a Simulacrum, which rewards the Raven\'s Reflection. Since 1.0 the Grand Mirror\'s fog maps drop fewer Delirium Tablets, so plan to buy or keep tablets.',
    rewards: [
      { label: 'Liquid emotion (low tier)', items: ['Diluted Liquid Ire', 'Diluted Liquid Guilt', 'Diluted Liquid Greed', 'Liquid Paranoia', 'Liquid Envy', 'Liquid Disgust', 'Liquid Despair'], perMap: 5, est: true, note: 'Delirium-only currency for jewel crafts and amulet instilling.' },
      { label: 'Liquid emotion (high tier)', items: ['Concentrated Liquid Fear', 'Concentrated Liquid Suffering', 'Concentrated Liquid Isolation', 'Potent Liquid Melancholy', 'Potent Liquid Contempt', 'Potent Liquid Ferocity'], perMap: 0.3, est: true, note: 'Three of a tier combine into the next tier at the Forgemaster\'s Workbench (called the Reforging Bench before 1.0).' },
      { label: 'Ancient liquid emotion', items: ['Ancient Diluted Liquid Guilt', 'Ancient Diluted Liquid Greed', 'Ancient Liquid Despair', 'Ancient Concentrated Liquid Fear', 'Ancient Concentrated Liquid Suffering', 'Ancient Concentrated Liquid Isolation', 'Ancient Potent Liquid Melancholy', 'Ancient Potent Liquid Ferocity', 'Ancient Potent Liquid Contempt'], perMap: 0.3, est: true, note: 'Only drop after allocating "I know your childhood fears..." on the atlas tree.' },
      { label: 'Simulacrum Splinters', name: 'Simulacrum Splinter', perMap: 3, est: true },
      { label: 'Simulacrum', name: 'Simulacrum', perMap: 0.02, est: true, note: 'Turns a 100% delirious fog map into a Simulacrum; completing it gives the Raven\'s Reflection.' },
    ],
  },
  {
    id: 'ritual', name: 'Ritual', tablet: 'Ritual Tablet', wiki: 'Ritual', boss: 'bodach', tribute: true,
    how: 'Clear around each altar, activate it, and kill the revived monsters for tribute. Spend tribute on the favours offered (omens, uniques) or defer them. Leftover tribute builds toward An Audience with the King.',
    rewards: [
      { label: 'Tier 5 omen (90–270 tribute)', items: T5_OMENS, perMap: 0.6, est: true, note: 'Cheapest favour tier.' },
      { label: 'Tier 3 omen (700–1,920 tribute)', items: T3_OMENS, perMap: 0.25, est: true },
      { label: 'Tier 2 omen (3,500–6,450 tribute)', items: T2_OMENS, perMap: 0.05, est: true, note: 'Whittling and Crystallisation.' },
      { label: 'Tier 1 omen (9,875–18,375 tribute)', items: T1_OMENS, perMap: 0.02, est: true, note: 'Annulment, Erasure, Chance, Sanctification. Usually needs several maps of tribute and deferring.' },
      { label: 'An Audience with the King', name: 'An Audience with the King', perMap: 0.03, est: true, note: 'From tribute offered to the King instead of spent.' },
    ],
  },
  {
    id: 'expedition', name: 'Expedition', tablet: 'Expedition Tablet', wiki: 'Expedition', boss: 'aberration',
    how: 'Chain explosives from the detonator over chests, monster markers and Verisium Remnants. You pick each remnant\'s runeshape, which picks its reward. Logbooks open Grand Expeditions with 15 explosives. In 1.0 the item rarity bonus from runic modifiers was cut to 1/3 on normal and 1/2 on magic monsters, which lowers general loot here but not the rewards listed below.',
    rewards: [
      { label: 'Expedition Logbook', name: 'Expedition Logbook', perMap: 0.15, est: true },
      { label: 'Alloy from a remnant (your pick)', items: ['Celestial Alloy', "The Runebinder's Alloy", 'Transcendent Alloy', 'Sovereign Alloy', 'Mystic Alloy', 'Expansive Alloy', 'Prismatic Alloy', 'Cyclonic Alloy', 'Swift Alloy'], pick: true, perMap: 0.05, est: true, note: 'You choose the runeshape, so this uses the best-priced alloy. Lower it if you can\'t unlock that shape yet.' },
      { label: 'Flux from a remnant', items: ['Chilling Flux', 'Void Flux', 'Blazing Flux', 'Crackling Flux'], perMap: 0.2, est: true },
      { label: 'Crest (Runeforging)', items: ["Olroth's Crest of the Sun", "Vorana's Crest of the Scythe", "Medved's Crest of the Circle", "Uhtred's Crest of the Chalice"], perMap: 0.1, est: true, note: 'Remnants occasionally drop Crests.' },
      { label: 'Liquid Verisium', name: 'Liquid Verisium', perMap: 0.3, est: true },
      { label: 'Shattered Triskelion', name: 'Shattered Triskelion', perMap: 0.02, est: true, note: 'Pieces toward The Triskelion Reforged, the Aberration key.' },
    ],
  },
  {
    id: 'abyss', name: 'Abyss', tablet: 'Abyss Tablet', wiki: 'Abyss', boss: 'kulemak',
    how: 'Kill monsters near fissures to open pits; sealing a pit spawns an Abyssal Trove with preserved bones, or an entrance to the Abyssal Depths. The Depths\' Large Trove can hold Abyssal eyes and Abyss-only lineage gems. In area level 79+ the Depths can hold a boss that drops Kulemak\'s Invitation. Since 1.0, omens in Amanamu\'s Void are a chance instead of guaranteed.',
    rewards: [
      { label: 'Gnawed bone', items: ['Gnawed Jawbone', 'Gnawed Rib', 'Gnawed Collarbone'], perMap: 1.5, est: true, note: 'From Abyssal Troves.' },
      { label: 'Preserved bone', items: ['Preserved Jawbone', 'Preserved Rib', 'Preserved Collarbone', 'Preserved Vertebrae', 'Preserved Cranium'], perMap: 1, est: true },
      { label: 'Abyssal eye (Large Trove)', items: ["Amanamu's Gaze", "Kurgal's Gaze", "Tecrod's Gaze", "Ulaman's Gaze"], perMap: 0.03, est: true, note: 'Large Abyssal Trove at the end of the Depths.' },
      { label: 'Abyss lineage gem (Large Trove)', items: ["Kurgal's Leash", "Tecrod's Revenge", "Kulemak's Dominion"], perMap: 0.01, est: true },
      { label: 'Omen of Light', name: 'Omen of Light', perMap: 0.005, est: true, note: 'Rares in the Depths can drop it.' },
      { label: "Kulemak's Invitation", name: "Kulemak's Invitation", perMap: 0.02, est: true, note: 'From Tasgul or Vandroth in Lightless Void / Dark Domain (area level 79+).' },
    ],
  },
  {
    id: 'conquerors', name: 'Conquerors of Wraeclast', league: true, wiki: 'Conquerors_of_Wraeclast',
    how: 'The 1.0 league mechanic: recruit troops, defend villages and storm castles. Castle treasuries give gold, items and a new crafting material that adds Forgemarks to rares, reforged at the Forgemaster\'s Workbench into locked fractured mods; endgame Sanguar castles give Bloodvials for Bloodmarks. Commanders can run maps for you while offline.',
    rewards: [],
    pending: 'poe.ninja has no category for the league\'s new currency yet, so this one can\'t be priced. It will be added once poe.ninja lists Forgemark and Bloodvial items.',
  },
];

// Ritual favour costs by tier, from the poe2wiki.net Ritual page (exact costs where the wiki gives one).
export const TRIBUTE = [
  ...T1_OMENS.map((n) => ({ name: n, tier: '1', cost: [9875, 18375] })),
  { name: 'Omen of Catalysing Exaltation', tier: '2.5', cost: [2500, 2500] },
  { name: 'Omen of Whittling', tier: '2', cost: [3500, 6450] },
  { name: 'Omen of Dextral Crystallisation', tier: '2', cost: [3500, 6450] },
  { name: 'Omen of Sinistral Crystallisation', tier: '2', cost: [3500, 6450] },
  { name: 'Omen of the Blessed', tier: '2', cost: [5000, 5000] },
  { name: 'Idol of the Sycophant', tier: '2', cost: [4500, 4500] },
  { name: 'Idol of the Martyr', tier: '2', cost: [3500, 6450] },
  { name: 'Omen of Amelioration', tier: '3', cost: [920, 920] },
  { name: 'Omen of Chaotic Monsters', tier: '3', cost: [1060, 1060] },
  ...['Omen of Dextral Exaltation', 'Omen of Sinistral Exaltation', 'Omen of Chaotic Rarity', 'Omen of Chaotic Quantity', 'Omen of Chaotic Effectiveness'].map((n) => ({ name: n, tier: '3', cost: [700, 1920] })),
  { name: 'Omen of Greater Exaltation', tier: '5', cost: [202, 202] },
  { name: 'Omen of the Ancients', tier: '5', cost: [208, 208] },
  { name: 'Omen of Bartering', tier: '5', cost: [194, 194] },
  { name: 'Omen of Gambling', tier: '5', cost: [182, 182] },
  { name: 'Omen of Resurgence', tier: '5', cost: [90, 270] },
  { name: 'Omen of Refreshment', tier: '5', cost: [252, 256] },
];
