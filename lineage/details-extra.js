// Full text for lineage gems added in 1.0 that the game-data export (data/lineage.json) doesn't have yet.
// Read from poe2db.tw gem pages on Dec 11 2026; numbers as listed there, wording lightly tidied.
// Same shape as data/lineage.json. Delete an entry once the export includes the gem.
window.LINEAGE_EXTRA = {
  "sevira's devotion": {
    n: "Sevira's Devotion", tags: ['Lineage', 'Attack', 'Trigger', 'Area', 'Physical', 'Duration'], attr: ['Str'], req: 65,
    text: 'Supports Attacks that Hit, triggering Blood Nova from the struck enemy.',
    support: ['Supported Skills Trigger Blood Nova on Attack Hit'],
    skills: [
      { name: 'Blood Nova', desc: 'Consumes Life to deal Physical Attack damage that is not based on your Weapon and leave a pool of Blood Ground.',
        levels: [1, 20], cooldown: '4 s', crit: '8%', damage: '(100–264)% of base Attack damage',
        sets: [
          { label: 'Nova', lines: ["Can't be Evaded", 'Nova radius is 2 metres', 'Consumes 25% of current Life to deal that much base Physical Attack damage'] },
          { label: 'Blood Ground', lines: ['Deals (0–10.1) Physical damage per second', "Can't be Evaded", 'Blood Ground radius is 1.6 metres', 'Blood Ground duration is 4 seconds'] },
        ] },
    ],
    flavour: '"Give yourself to me, fully. Your blood is my blood. The pain you feel is pittance compared to the wellspring of immortality I offer."',
  },
  "meginord's pride": {
    n: "Meginord's Pride", tags: ['Lineage', 'Attack', 'Melee'], attr: ['Str'], req: 65,
    text: 'Supports your own Melee Attacks, giving them a 30 Glory requirement and generating Glory on Hit. Supported Skills deal more Damage and apply Sundered Armour to targets with Fully Broken Armour. Cannot support Skills that already require Glory.',
    support: ['Supported Skills require 30 Glory to use', 'Supported Skills generate 50% of Monster Power as Glory on Attack Hits', 'Supported Skills deal 20% more Damage', 'Supported Skills apply Sundered Armour to targets with Fully Broken Armour that they Hit'],
    skills: [],
    flavour: 'With no warriors left to test him, Meginord challenged a mountain alone and split its face in two with one strike.',
  },
  "sevira's malice": {
    n: "Sevira's Malice", tags: ['Lineage', 'Payoff'], attr: ['Int'], req: 65,
    text: 'Supports any Skill that Hits, making it Consume Freeze on the target to inflict Corrupted Blood. Cannot support Skills that already Consume Freeze.',
    support: ['Supported Skills Consume Freeze on enemies to inflict Corrupted Blood equal to 60% of Damage dealt', 'Hit Damage from Supported Skills does not remove Corrupted Blood', 'Supported Skills cannot cause Freeze buildup'],
    skills: [],
    flavour: '"Wring blood from ice, as water from stone."',
  },
  "darktongue's reproach": {
    n: "Darktongue's Reproach", tags: ['Lineage', 'Spell', 'Trigger', 'Area', 'Physical'], attr: ['Int'], req: 65,
    text: 'Supported Skills cannot cause Pin buildup, and Trigger Bone Spire on hitting Pinned enemies.',
    support: ['Supported Skills cannot cause Pin buildup', 'Supported Skills Trigger Bone Spire on hitting Pinned enemies'],
    skills: [
      { name: 'Bone Spire', desc: null, levels: [1, 20], crit: '15%', damage: '(14–473) to (21–709) Physical damage',
        sets: [{ label: null, lines: ['Cast time: Instant', 'Cannot cause Pin buildup', 'Spire radius is 1 metre'] }] },
    ],
    flavour: 'The coven tore into her body. With wonder, they examined her viscera, pulling her apart.',
  },
  "lundara's gale": {
    n: "Lundara's Gale", tags: ['Lineage', 'Spell', 'Trigger', 'Projectile', 'Area', 'Physical', 'Duration', 'Storm'], attr: ['Int'], req: 65,
    text: 'Supports Storm skills, making them repeatedly Trigger Gale for their duration. Gale fires twisters that deal Spell damage and gain extra damage from Elemental Ground Surfaces.',
    support: ['Supported Storm Skills Trigger Gale every 2.5 seconds', 'Modifiers to Cooldown Recovery Rate of Supported Skills also apply to Gale Trigger frequency'],
    skills: [
      { name: 'Gale', desc: 'Fires several twisters over a short time that move erratically and Hit enemies for Spell damage. Twisters gain extra damage from the elements of Elemental Ground Surfaces they pass over or that boosted the storm.',
        levels: [1, 20], crit: '7%', damage: '(7–180) to (10–271) Physical damage',
        sets: [{ label: null, lines: ['Fires 5 Projectiles', 'Pierces all targets', 'Twister radius is 0.5 metres', 'Twister duration is 2 seconds', 'Elemental twisters gain 50% of damage as damage of the corresponding type', 'Twisters fired from the same Trigger can Hit the same target no more than once every 0.66 seconds', 'Fires twisters over 2.2 seconds'] }] },
    ],
    flavour: '"Lundara rode, swift as a storm, racing the night."',
  },
  "solerai's spite": {
    n: "Solerai's Spite", tags: ['Lineage', 'Spell', 'Trigger', 'Area', 'Fire', 'Duration'], attr: [], req: 65,
    text: "Supports Spells you cast yourself that Hit. Supported Skills cannot Ignite. On Hit against Ignited enemies, consumes the Ignite to create Solerai's Sun, which spreads the consumed Ignite and follows enemies. Cannot support Skills that already Consume Ignite or Skills used by Minions.",
    support: ['Supported Skills cannot Ignite', "Supported Skills Trigger Solerai's Sun on Hit against Ignited enemies"],
    skills: [
      { name: "Solerai's Sun", desc: null, cooldown: '1 s', uses: 3,
        sets: [{ label: null, lines: ['Ignite radius is 3 metres', 'Orb duration is 5 seconds'] }] },
    ],
    flavour: 'Solerai, in spite, scorches the west and curses the heavens, vowing to burn the world rather than forgive.',
  },
  "silas' hunger": {
    n: "Silas' Hunger", tags: ['Lineage', 'Attack', 'Melee', 'Strike'], attr: ['Dex'], req: 65,
    text: 'Supports your own Strikes, giving them a strong Vampiric Boost but inflicting Corrupted Blood on you. Cannot support Minion skills.',
    support: ['Supported Skills are Vampirically Boosted', 'You gain Corrupted Blood equal to 10% of your maximum Life on Hit with Supported Skills'],
    skills: [],
    flavour: '"Until the Flaw of Flesh is cured, the demand for blood will continue to rise."',
  },
  "greatwolf's bane": {
    n: "Greatwolf's Bane", tags: ['Lineage', 'Attack', 'Trigger', 'Area', 'Physical'], attr: ['Str'], req: 65,
    text: 'Supports Skills that generate Charges. Generating an Endurance Charge with a Supported Skill grants a Buff that makes your next Attack Trigger Bloodmoon Beams.',
    support: ['When a Supported Skill generates an Endurance Charge, gain a Buff that makes your next 1 Attack Trigger Bloodmoon Beams'],
    skills: [
      { name: 'Bloodmoon Beam', desc: 'Calls down a Bloodmoon Beam on a target and up to (4–5) other targets within 6 metres of you.',
        levels: [1, 20], cooldown: '2 s', damage: '(60–217)% of base Attack damage',
        sets: [{ label: null, lines: ['Inflicts Corrupted Blood on Hit equal to 100% of damage dealt', 'Impact radius is 1.6 metres'] }] },
    ],
    flavour: '"He pleaded with the moon\'s cold judgement. The Greatwolf howled, a mournful question. His impure blood boiled in answer."',
  },
  "hyrri's draw": {
    n: "Hyrri's Draw", tags: ['Lineage', 'Projectile'], attr: ['Dex'], req: 65,
    text: 'Supports Bow Attacks, making them fire extra Projectiles but lowering their Attack speed and Projectile speed.',
    support: ['Supported Skills fire 2 additional Projectiles', 'Supported Skills have 20% less Skill Speed', 'Supported Skills have 20% less Projectile Speed'],
    skills: [],
    flavour: '"They misunderstand our Way, and thus, they underestimate us. That will be their demise."',
  },
  "ngamahu's fire": {
    n: "Ngamahu's Fire", tags: ['Lineage', 'Spell', 'Fire'], attr: ['Str'], req: 65,
    text: 'Supports Fire Spells you cast yourself, making them spend an Endurance Charge when possible for a strong Ancestral Boost.',
    support: ['Supported Fire Spells spend an Endurance Charge, when available, to become Ancestrally Boosted'],
    skills: [],
    flavour: 'Ngamahu grants strength and her fire, which can be used to warm the tribe or burn enemies to ash.',
  },
  "viridi's lead": {
    n: "Viridi's Lead", tags: ['Lineage', 'Companion'], attr: ['Dex'], req: 65,
    text: 'Supports Companion Skills. The Companion gains Critical Hit Chance and Critical Damage Bonus when you Critically Hit with an Attack.',
    support: ['Companions from Supported Skills gain 10% increased Critical Hit Chance per recent Critical Hit with an Attack, up to 100%', 'Companions from Supported Skills gain 5% increased Critical Damage Bonus per recent Critical Hit with an Attack, up to 50%'],
    skills: [],
    flavour: '"Viridi chose a path of cunning."',
  },
  "innocence's ambition": {
    n: "Innocence's Ambition", tags: ['Lineage', 'Projectile', 'Fire'], attr: ['Str'], req: null,
    text: 'Supports Projectile skills. Projectiles from Supported Skills Pierce Ignited targets, but Supported Skills cannot Ignite themselves.',
    support: ['Supported Skills cannot Ignite', 'Projectiles from Supported Skills deal 20 to 30 added Fire damage if they Pierce an Ignited enemy', 'Projectiles from Supported Skills Pierce Ignited enemies an additional time'],
    skills: [],
    flavour: 'His brother burned in the flames of zealotry, and from that raging fire, they ascended.',
  },
  "sin's lament": {
    n: "Sin's Lament", tags: ['Lineage', 'Projectile', 'Cold'], attr: ['Int'], req: 65,
    text: 'Supports Projectile skills. Their Projectiles Fork when they Hit a Frozen enemy, but Supported Skills cannot build up Freeze.',
    support: ['Projectiles from Supported Skills Fork after hitting a Frozen enemy', 'Forked Projectiles from Supported Skills gain 40 to 60 added Cold damage', 'Supported Skills cannot cause Freeze buildup'],
    skills: [],
    flavour: '"His ashes blanketed the sky. The earth ran cold. Moulded was he to his brother\'s shadow."',
  },
};
