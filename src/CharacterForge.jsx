import React, { useState, useEffect, useMemo } from "react";

/* ============ SRD 5.2 (2024) DATA — CC-BY-4.0 Wizards of the Coast ============ */

const ABILITIES = ["str", "dex", "con", "int", "wis", "cha"];
const ABIL_NAMES = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };
const SKILLS = [
  ["Acrobatics","dex"],["Animal Handling","wis"],["Arcana","int"],["Athletics","str"],["Deception","cha"],
  ["History","int"],["Insight","wis"],["Intimidation","cha"],["Investigation","int"],["Medicine","wis"],
  ["Nature","int"],["Perception","wis"],["Performance","cha"],["Persuasion","cha"],["Religion","int"],
  ["Sleight of Hand","dex"],["Stealth","dex"],["Survival","wis"],
];
const STANDARD_ARRAY = [15,14,13,12,10,8];
const PB_COST = { 8:0, 9:1, 10:2, 11:3, 12:4, 13:5, 14:7, 15:9 };

let SPECIES = [
  { name:"Dragonborn", speed:30, size:"Medium", traits:["Draconic Ancestry (choose a dragon type)","Breath Weapon (1d10, scales with level; PB/long rest)","Damage Resistance (ancestry type)","Darkvision 60 ft."] },
  { name:"Dwarf", speed:30, size:"Medium", traits:["Darkvision 120 ft.","Dwarven Resilience (adv. vs. poison; resist poison dmg)","Dwarven Toughness (+1 HP per level)","Stonecunning (Tremorsense 60 ft. on stone, PB/long rest)"] },
  { name:"Elf", speed:30, size:"Medium", traits:["Darkvision 60 ft.","Elven Lineage (Drow, High, or Wood)","Fey Ancestry (adv. vs. Charmed)","Keen Senses (Insight, Perception, or Survival prof.)","Trance (4-hour long rest)"] },
  { name:"Gnome", speed:30, size:"Small", traits:["Darkvision 60 ft.","Gnomish Cunning (adv. on Int/Wis/Cha saves)","Gnomish Lineage (Forest or Rock)"] },
  { name:"Goliath", speed:35, size:"Medium", traits:["Giant Ancestry (choose one boon, PB/long rest)","Large Form (at level 5)","Powerful Build (adv. vs. Grappled; count as one size larger for carrying)"] },
  { name:"Halfling", speed:30, size:"Small", traits:["Brave (adv. vs. Frightened)","Halfling Nimbleness (move through larger creatures' spaces)","Luck (reroll 1s on d20 Tests)","Naturally Stealthy (Hide when obscured by a larger creature)"] },
  { name:"Human", speed:30, size:"Medium or Small", traits:["Resourceful (Heroic Inspiration on long rest)","Skillful (one skill proficiency of choice)","Versatile (one extra Origin feat)"] },
  { name:"Orc", speed:30, size:"Medium", traits:["Adrenaline Rush (Dash as bonus action + temp HP, PB/rest)","Darkvision 120 ft.","Relentless Endurance (drop to 1 HP instead of 0, 1/long rest)"] },
  { name:"Tiefling", speed:30, size:"Medium or Small", traits:["Darkvision 60 ft.","Fiendish Legacy (Abyssal, Chthonic, or Infernal)","Otherworldly Presence (Thaumaturgy cantrip)"] },
];

let BACKGROUNDS = [
  { name:"Acolyte", abil:["int","wis","cha"], feat:"Magic Initiate (Cleric)", skills:["Insight","Religion"], tools:"Calligrapher's Supplies", gear:"Calligrapher's supplies, book (prayers), holy symbol, parchment (10), robe, 8 GP" },
  { name:"Criminal", abil:["dex","con","int"], feat:"Alert", skills:["Sleight of Hand","Stealth"], tools:"Thieves' Tools", gear:"2 daggers, thieves' tools, crowbar, 2 pouches, traveler's clothes, 16 GP" },
  { name:"Sage", abil:["con","int","wis"], feat:"Magic Initiate (Wizard)", skills:["Arcana","History"], tools:"Calligrapher's Supplies", gear:"Quarterstaff, calligrapher's supplies, book (history), parchment (8), robe, 8 GP" },
  { name:"Soldier", abil:["str","dex","con"], feat:"Savage Attacker", skills:["Athletics","Intimidation"], tools:"Gaming Set", gear:"Spear, shortbow, 20 arrows, gaming set, healer's kit, quiver, traveler's clothes, 14 GP" },
];

let FEATS = [
  { name:"Alert", type:"Origin", d:"Add PB to initiative; swap initiative with a willing ally." },
  { name:"Crafter", type:"Origin", d:"Three tool proficiencies; 20% discount on nonmagical gear; fast crafting on long rest." },
  { name:"Healer", type:"Origin", d:"Use a Healer's Kit to restore hit die + PB HP; reroll 1s on healing dice." },
  { name:"Lucky", type:"Origin", d:"PB Luck Points; spend to gain advantage or impose disadvantage." },
  { name:"Magic Initiate (Cleric)", type:"Origin", d:"Two Cleric cantrips + one level-1 Cleric spell (1 free cast/long rest)." },
  { name:"Magic Initiate (Druid)", type:"Origin", d:"Two Druid cantrips + one level-1 Druid spell (1 free cast/long rest)." },
  { name:"Magic Initiate (Wizard)", type:"Origin", d:"Two Wizard cantrips + one level-1 Wizard spell (1 free cast/long rest)." },
  { name:"Musician", type:"Origin", d:"Three instrument proficiencies; grant Heroic Inspiration to PB allies after a rest." },
  { name:"Savage Attacker", type:"Origin", d:"Once per turn, roll weapon damage dice twice and use either result." },
  { name:"Skilled", type:"Origin", d:"Gain proficiency in any three skills or tools. Repeatable." },
  { name:"Tavern Brawler", type:"Origin", d:"Unarmed strikes deal 1d4; reroll 1s; push 5 ft once per turn; furniture counts as weapons." },
  { name:"Tough", type:"Origin", d:"+2 HP per character level." },
  { name:"Ability Score Improvement", type:"General", d:"+2 to one ability or +1 to two (max 20). Repeatable." },
  { name:"Grappler", type:"General", d:"+1 Str or Dex. Punch & grab combo; advantage attacking your grappled targets." },
  { name:"Archery", type:"Fighting Style", d:"You gain a +2 bonus to attack rolls you make with Ranged weapons." },
  { name:"Boon of Combat Prowess", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Boon of Dimensional Travel", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Boon of Fate", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Boon of Irresistible Offense", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Boon of Spell Recall", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Boon of Truesight", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Boon of the Night Spirit", type:"Epic Boon", d:"You gain the following benefits." },
  { name:"Defense", type:"Fighting Style", d:"While you're wearing Light, Medium, or Heavy armor, you gain a +1 bonus to Armor Class." },
  { name:"Great Weapon Fighting", type:"Fighting Style", d:"When you roll damage for an attack you make with a Melee weapon that you are holding with two hands, you can treat any 1 or 2 on a damage\u2026" },
  { name:"Two-Weapon Fighting", type:"Fighting Style", d:"When you make an extra attack as a result of using a weapon that has the L property, you can add your ability modifier to the damage of\u2026" }
];


let MAGIC_ITEMS=[
["+1 Wand of the War Mage", "Uncommon", "Wand", 1, "While holding this wand, you gain a +1 bonus to spell attack rolls. In addition, you ignore Cover when making a spell attack roll."],
["+2 Wand of the War Mage", "Rare", "Wand", 1, "While holding this wand, you gain a +2 bonus to spell attack rolls. In addition, you ignore Cover when making a spell attack roll."],
["+3 Wand of the War Mage", "Very Rare", "Wand", 1, "While holding this wand, you gain a +3 bonus to spell attack rolls. In addition, you ignore Cover when making a spell attack roll."],
["Amulet of Health", "Rare", "Wondrous", 1, "Your Constitution score is 19 while you wear this amulet. It has no effect on you if your Constitution is already 19 or higher without it."],
["Amulet of Proof against Detection and Location", "Uncommon", "Wondrous", 1, "While wearing this amulet, you can't be targeted by Divination spells or perceived through magical scrying sensors unless you allow it."],
["Amulet of the Planes", "Very Rare", "Wondrous", 1, "While wearing this amulet, you can take a Magic action to name a location that you are familiar with on another plane of existence. Then make a 15 Intelligence…"],
["Animated Shield", "Very Rare", "Shield", 1, "While holding this Shield, you can take a Bonus Action to cause it to animate. The Shield leaps into the air and hovers in your space to protect you as if you…"],
["Apparatus of Kwalish", "Legendary", "Wondrous", 0, "This item first appears to be a sealed iron barrel weighing 500 pounds. The barrel has a hidden catch, which can be found with a successful 20 Intelligence…"],
["Armor of Invulnerability", "Legendary", "Armor", 1, "You have Resistance to Bludgeoning, Piercing, and Slashing damage while you wear this armor."],
["Arrow-Catching Shield", "Rare", "Shield", 1, "You gain a +2 bonus to Armor Class against ranged attack rolls while you wield this Shield. This bonus is in addition to the Shield's normal bonus to AC."],
["Bag of Beans", "Rare", "Wondrous", 0, "This heavy cloth bag contains 3d4 dry beans when found. The bag weighs half a pound regardless of how many beans it contains and becomes a nonmagical item when…"],
["Bag of Devouring", "Very Rare", "Wondrous", 0, "This bag resembles a Bag of Holding but is a feeding orifice for a gigantic extradimensional creature. Turning the bag inside out closes the orifice."],
["Bag of Holding", "Uncommon", "Wondrous", 0, "This bag has an interior space considerably larger than its outside dimensions—roughly 2 feet square and 4 feet deep on the inside. The bag can hold up to 500…"],
["Bag of Tricks, Gray", "Uncommon", "Wondrous", 0, "This bag made from gray cloth appears empty. Reaching inside the bag, however, reveals the presence of a small, fuzzy object."],
["Bag of Tricks, Rust", "Uncommon", "Wondrous", 0, "This bag made from rust cloth appears empty. Reaching inside the bag, however, reveals the presence of a small, fuzzy object."],
["Bag of Tricks, Tan", "Uncommon", "Wondrous", 0, "This bag made from tan cloth appears empty. Reaching inside the bag, however, reveals the presence of a small, fuzzy object."],
["Bead of Force", "Rare", "Wondrous", 0, "This small black sphere measures 3/4 of an inch in diameter and weighs an ounce. Typically, 1d4 + 4 Beads of Force are found together."],
["Bead of Nourishment", "Common", "Wondrous", 0, "This flavorless, gelatinous bead dissolves on your tongue and provides as much nourishment as 1 day of Rations."],
["Belt of Cloud Giant Strength", "Legendary", "Wondrous", 1, "While wearing this belt, your Strength score changes to 27. The item has no effect on you if your Strength without the belt is equal to or greater than the…"],
["Belt of Dwarvenkind", "Rare", "Wondrous", 1, "While wearing this belt, you gain the following benefits:"],
["Belt of Fire Giant Strength", "Very Rare", "Wondrous", 1, "While wearing this belt, your Strength score changes to 25. The item has no effect on you if your Strength without the belt is equal to or greater than the…"],
["Belt of Frost Giant Strength", "Very Rare", "Wondrous", 1, "While wearing this belt, your Strength score changes to 23. The item has no effect on you if your Strength without the belt is equal to or greater than the…"],
["Belt of Hill Giant Strength", "Rare", "Wondrous", 1, "While wearing this belt, your Strength score changes to 21. The item has no effect on you if your Strength without the belt is equal to or greater than the…"],
["Belt of Stone Giant Strength", "Very Rare", "Wondrous", 1, "While wearing this belt, your Strength score changes to 23. The item has no effect on you if your Strength without the belt is equal to or greater than the…"],
["Belt of Storm Giant Strength", "Legendary", "Wondrous", 1, "While wearing this belt, your Strength score changes to 29. The item has no effect on you if your Strength without the belt is equal to or greater than the…"],
["Black Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Blue Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Boots of Elvenkind", "Uncommon", "Wondrous", 0, "While you wear these boots, your steps make no sound, regardless of the surface you are moving across. You also have Advantage on Dexterity (Stealth) checks."],
["Boots of Levitation", "Rare", "Wondrous", 1, "While you wear these boots, you can cast Levitate on yourself."],
["Boots of Speed", "Rare", "Wondrous", 1, "While you wear these boots, you can take a Bonus Action to click the boots' heels together. If you do, the boots double your Speed, and any creature that makes…"],
["Boots of Striding and Springing", "Uncommon", "Wondrous", 1, "While you wear these boots, your Speed becomes 30 feet unless your Speed is higher, and your Speed isn't reduced by you carrying weight in excess of your…"],
["Boots of the Winterlands", "Uncommon", "Wondrous", 1, "These furred boots are snug and feel warm. While wearing them, you gain the following benefits."],
["Bowl of Commanding Water Elementals", "Rare", "Wondrous", 0, "While this bowl is filled with water and you are within 5 feet of it, you can take a Magic action to summon a Water Elemental. The elemental appears in an…"],
["Bracers of Archery", "Uncommon", "Wondrous", 1, "While wearing these bracers, you have proficiency with the Longbow and Shortbow, and you gain a +2 bonus to damage rolls made with such weapons."],
["Bracers of Defense", "Rare", "Wondrous", 1, "While wearing these bracers, you gain a +2 bonus to Armor Class if you are wearing no armor and using no Shield."],
["Brass Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Brazier of Commanding Fire Elementals", "Rare", "Wondrous", 0, "While you are within 5 feet of this brazier, you can take a Magic action to summon a Fire Elemental. The elemental appears in an unoccupied space as close to…"],
["Bronze Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Brooch of Shielding", "Uncommon", "Wondrous", 1, "While wearing this brooch, you have Resistance to Force damage, and you have Immunity to damage from the Magic Missile spell."],
["Broom of Flying", "Uncommon", "Wondrous", 1, "This wooden broom functions like a mundane broom until you stand astride it and take a Magic action to make it hover beneath you, at which time it can be…"],
["Candle of Invocation", "Very Rare", "Wondrous", 1, "This candle's magic is activated when the candle is lit, which requires a Magic action. After burning for 4 hours, the candle is destroyed. You can snuff it…"],
["Cape of the Mountebank", "Rare", "Wondrous", 0, "This cape smells faintly of brimstone. While wearing it, you can use it to cast Dimension Door as a Magic action. This property can't be used again until the…"],
["Carpet of Flying, 3 ft. × 5 ft.", "Very Rare", "Wondrous", 0, "You can make this carpet hover and fly by taking a Magic action and using the carpet's command word. It moves according to your directions if you are within 30…"],
["Carpet of Flying, 4 ft. × 6 ft.", "Very Rare", "Wondrous", 0, "You can make this carpet hover and fly by taking a Magic action and using the carpet's command word. It moves according to your directions if you are within 30…"],
["Carpet of Flying, 5 ft. × 7 ft.", "Very Rare", "Wondrous", 0, "You can make this carpet hover and fly by taking a Magic action and using the carpet's command word. It moves according to your directions if you are within 30…"],
["Carpet of Flying, 6 ft. × 9 ft.", "Very Rare", "Wondrous", 0, "You can make this carpet hover and fly by taking a Magic action and using the carpet's command word. It moves according to your directions if you are within 30…"],
["Censer of Controlling Air Elementals", "Rare", "Wondrous", 0, "While gently swinging this censer, you can take a Magic action to summon an Air Elemental. The elemental appears in an unoccupied space as close to the censer…"],
["Chime of Opening", "Rare", "Wondrous", 0, "This hollow metal tube measures about 1 foot long and weighs 1 pound. As a Magic action, you can strike the chime to cast Knock. The spell's customary knocking…"],
["Circlet of Blasting", "Uncommon", "Wondrous", 0, "While wearing this circlet, you can cast Scorching Ray with it (5 to hit). The circlet can't cast this spell again until the next dawn."],
["Cloak of Arachnida", "Very Rare", "Wondrous", 1, "This fine garment is made of black silk interwoven with faint, silvery threads. While wearing it, you gain the following benefits."],
["Cloak of Displacement", "Rare", "Wondrous", 1, "While you wear this cloak, it magically projects an illusion that makes you appear to be standing in a place near your actual location, causing any creature to…"],
["Cloak of Elvenkind", "Uncommon", "Wondrous", 1, "While you wear this cloak, Wisdom (Perception) checks made to perceive you have Disadvantage, and you have Advantage on Dexterity (Stealth) checks."],
["Cloak of Invisibility", "Legendary", "Wondrous", 1, "This cloak has 3 charges and regains 1d3 expended charges daily at dawn. While wearing the cloak, you can take a Magic action to pull its hood over your head…"],
["Cloak of Protection", "Uncommon", "Wondrous", 1, "You gain a +1 bonus to Armor Class and saving throws while you wear this cloak."],
["Cloak of the Bat", "Rare", "Wondrous", 1, "While wearing this cloak, you have Advantage on Dexterity (Stealth) checks. In an area of Dim Light or Darkness, you can grip the edges of the cloak and use it…"],
["Cloak of the Manta Ray", "Uncommon", "Wondrous", 1, "While wearing this cloak, you can breathe underwater, and you have a Swim Speed of 60 feet."],
["Copper Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Crystal Ball", "Very Rare", "Wondrous", 1, "The typical crystal ball, a very rare item, is about 6 inches in diameter. While touching it, you can cast the Scrying spell (save 17) with it."],
["Crystal Ball of Mind Reading", "Legendary", "Wondrous", 1, "While touching this crystal orb, you can cast Scrying (save 17) with it. In addition, you can cast Detect Thoughts (save 17) targeting creatures you can see…"],
["Crystal Ball of Telepathy", "Legendary", "Wondrous", 1, "While touching this crystal orb, you can cast Scrying (save 17) with it. In addition, you can communicate telepathically with creatures you can see within 30…"],
["Crystal Ball of True Seeing", "Legendary", "Wondrous", 1, "While touching this crystal orb, you can cast Scrying (save 17) with it. In addition, you have Truesight with a range of 120 feet centered on the spell's…"],
["Cube of Force", "Rare", "Wondrous", 1, "This cube is about an inch across. Each face has a distinct marking on it. You can press one of those faces, expend the number of charges required for it, and…"],
["Cubic Gate", "Legendary", "Wondrous", 0, "This cube is 3 inches across and radiates palpable magical energy. The six sides of the cube are each keyed to a different plane of existence, one of which is…"],
["Daern's Instant Fortress", "Rare", "Wondrous", 1, "As a Magic action, you can place this 1-inch adamantine statuette on the ground and, using a command word, cause it to grow rapidly into a square adamantine…"],
["Dagger of Venom", "Rare", "Weapon", 0, "You gain a +1 bonus to attack rolls and damage rolls made with this magic weapon."],
["Decanter of Endless Water", "Uncommon", "Wondrous", 0, "This stoppered flask sloshes when shaken, as if it contains water. The decanter weighs 2 pounds."],
["Deck of Illusions", "Uncommon", "Wondrous", 0, "This box contains a set of cards. A full deck has 34 cards: 32 depicting specific creatures and two with a mirrored surface. A deck found as treasure is…"],
["Deck of Many Things", "Legendary", "Wondrous", 0, "Usually found in a box or pouch, this deck contains a number of cards made of ivory or vellum. Most (75 percent) of these decks have thirteen cards, but some…"],
["Dimensional Shackles", "Rare", "Wondrous", 0, "You can take a Utilize action to place these shackles on a creature that has the Incapacitated condition. The shackles adjust to fit a creature of Small to…"],
["Dust of Disappearance", "Uncommon", "Wondrous", 0, "This powder resembles fine sand. There is enough of it for one use. When you take a Utilize action to throw the dust into the air, you and each creature and…"],
["Dust of Dryness", "Uncommon", "Wondrous", 0, "This small packet contains 1d6 + 4 pinches of dust. As a Utilize action, you can sprinkle a pinch of the dust over water, turning up to a 15-foot Cube [Area of…"],
["Dust of Sneezing and Choking", "Uncommon", "Wondrous", 0, "Found in a small container, this powder resembles Dust of Disappearance, and Identify reveals it to be such. There is enough of it for one use."],
["Dwarven Thrower", "Very Rare", "Weapon", 1, "You gain a +3 bonus to attack rolls and damage rolls made with this magic weapon. It has T with a normal range of 20 feet and a long range of 60 feet. When you…"],
["Efreeti Bottle", "Very Rare", "Wondrous", 0, "When you take a Magic action to remove the stopper of this painted brass bottle, a cloud of thick smoke flows out of it. At the end of your turn, the smoke…"],
["Elemental Gem, Blue Sapphire", "Uncommon", "Wondrous", 0, "This gem contains a mote of elemental energy. When you take a Utilize action to break the gem, an Air Elemental is summoned, and the gem ceases to be magical.…"],
["Elemental Gem, Emerald", "Uncommon", "Wondrous", 0, "This gem contains a mote of elemental energy. When you take a Utilize action to break the gem, a Water Elemental is summoned, and the gem ceases to be magical.…"],
["Elemental Gem, Red Corundum", "Uncommon", "Wondrous", 0, "This gem contains a mote of elemental energy. When you take a Utilize action to break the gem, a Fire Elemental is summoned, and the gem ceases to be magical.…"],
["Elemental Gem, Yellow Diamond", "Uncommon", "Wondrous", 0, "This gem contains a mote of elemental energy. When you take a Utilize action to break the gem, an Earth Elemental is summoned, and the gem ceases to be…"],
["Elixir of Health", "Rare", "Potion", 0, "When you drink this potion, you are cured of all magical contagions. In addition, the following conditions end on you: Blinded, Deafened, Paralyzed, and…"],
["Eversmoking Bottle", "Uncommon", "Wondrous", 0, "As a Magic action, you can open or close this bottle."],
["Eyes of Charming", "Uncommon", "Wondrous", 1, "These crystal lenses fit over the eyes. They have 3 charges. While wearing them, you can expend 1 or more charges to cast Charm Person (save 13). For 1 charge,…"],
["Eyes of Minute Seeing", "Uncommon", "Wondrous", 0, "These crystal lenses fit over the eyes. While wearing them, your vision improves significantly out to a range of 1 foot, granting you Darkvision within that…"],
["Eyes of the Eagle", "Uncommon", "Wondrous", 0, "These crystal lenses fit over the eyes. While wearing them, you have Advantage on Wisdom (Perception) checks that rely on sight. In conditions of clear…"],
["Figurine of Wondrous Power, Bronze Griffon", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Ebony Fly", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Golden Lions", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Ivory Goats", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Marble Elephant", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Obsidian Steed", "Very Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Onyx Dog", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Serpentine Owl", "Rare", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Figurine of Wondrous Power, Silver Raven", "Uncommon", "Wondrous", 0, "A Figurine of Wondrous Power is a statuette small enough to fit in a pocket. If you take a Magic action to throw the figurine to a point on the ground within…"],
["Folding Boat", "Rare", "Wondrous", 0, "This object appears as a wooden box that measures 12 inches long, 6 inches wide, and 6 inches deep. It weighs 4 pounds and floats. It can be opened to store…"],
["Gauntlets of Ogre Power", "Uncommon", "Wondrous", 1, "Your Strength score is 19 while you wear these gauntlets. They have no effect on you if your Strength is 19 or higher without them."],
["Gem of Brightness", "Uncommon", "Wondrous", 0, "This prism has 50 charges. While you are holding it, you can take a Magic action and use one of three command words to cause one of the following effects:"],
["Gem of Seeing", "Rare", "Wondrous", 1, "This gem has 3 charges. As a Magic action, you can expend 1 charge. For the next 10 minutes, you have Truesight out to 120 feet when you peer through the gem."],
["Glamoured Studded Leather", "Rare", "Armor", 0, "While wearing this armor, you gain a +1 bonus to Armor Class. You can also take a Bonus Action to cause the armor to assume the appearance of a normal set of…"],
["Gloves of Missile Snaring", "Uncommon", "Wondrous", 1, "If you're hit by an attack roll made with a Ranged or Thrown weapon while wearing these gloves, you can take a Reaction to reduce the damage by 1d10 plus your…"],
["Gloves of Swimming and Climbing", "Uncommon", "Wondrous", 1, "While wearing these gloves, climbing and swimming don't cost you extra movement, and you gain a +5 bonus to Strength (Athletics) checks made to climb or swim."],
["Gloves of Thievery", "Uncommon", "Wondrous", 0, "These gloves are imperceptible while worn. While wearing them, you gain a +5 bonus to Dexterity (Sleight of Hand) checks."],
["Goggles of Night", "Uncommon", "Wondrous", 0, "While wearing these dark lenses, you have Darkvision out to 60 feet. If you already have Darkvision, wearing the goggles increases its range by 60 feet."],
["Gold Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Green Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Hat of Disguise", "Uncommon", "Wondrous", 1, "While wearing this hat, you can cast the Disguise Self spell. The spell ends if the hat is removed."],
["Hat of Many Spells", "Very Rare", "Wondrous", 1, "This pointed hat has the following properties."],
["Headband of Intellect", "Uncommon", "Wondrous", 1, "Your Intelligence score is 19 while you wear this headband. It has no effect on you if your Intelligence is 19 or higher without it."],
["Helm of Brilliance", "Very Rare", "Wondrous", 1, "This helm is set with 1d10 diamonds, 2d10 rubies, 3d10 fire opals, and 4d10 opals. Any gem pried from the helm crumbles to dust. When all the gems are removed…"],
["Helm of Comprehending Languages", "Uncommon", "Wondrous", 0, "While wearing this helm, you can cast Comprehend Languages from it."],
["Helm of Telepathy", "Uncommon", "Wondrous", 1, "While wearing this helm, you have telepathy with a range of 30 feet, and you can cast Detect Thoughts or Suggestion (save 13) from the helm. Once either spell…"],
["Helm of Teleportation", "Rare", "Wondrous", 1, "This helm has 3 charges. While wearing it, you can expend 1 charge to cast Teleport from it. The helm regains 1d3 expended charges daily at dawn."],
["Heward's Handy Haversack", "Rare", "Wondrous", 0, "This backpack has a central pouch and two side pouches, each of which is an extradimensional space. Each side pouch can hold up to 200 pounds of material, not…"],
["Horn of Blasting", "Rare", "Wondrous", 0, "You can take a Magic action to blow the horn, which emits a thunderous blast in a 30-foot Cone [Area of Effect] that is audible out to 600 feet. Each creature…"],
["Horn of Valhalla, Brass", "Rare", "Wondrous", 0, "You can take a Magic action to blow this horn. In response, warrior spirits from the plane of Ysgard appear in unoccupied spaces within 60 feet of you. Each…"],
["Horn of Valhalla, Bronze", "Very Rare", "Wondrous", 0, "You can take a Magic action to blow this horn. In response, warrior spirits from the plane of Ysgard appear in unoccupied spaces within 60 feet of you. Each…"],
["Horn of Valhalla, Iron", "Legendary", "Wondrous", 0, "You can take a Magic action to blow this horn. In response, warrior spirits from the plane of Ysgard appear in unoccupied spaces within 60 feet of you. Each…"],
["Horn of Valhalla, Silver", "Rare", "Wondrous", 0, "You can take a Magic action to blow this horn. In response, warrior spirits from the plane of Ysgard appear in unoccupied spaces within 60 feet of you. Each…"],
["Horseshoes of Speed", "Rare", "Wondrous", 0, "These horseshoes come in a set of four. As a Magic action, you can touch one of the horseshoes to the hoof of a horse or similar creature, whereupon the…"],
["Horseshoes of a Zephyr", "Very Rare", "Wondrous", 0, "These horseshoes come in a set of four. As a Magic action, you can touch one of the horseshoes to the hoof of a horse or similar creature, whereupon the…"],
["Immovable Rod", "Uncommon", "Rod", 0, "This iron rod has a button on one end. You can take a Utilize action to press the button, which causes the rod to become magically fixed in place. Until you or…"],
["Ioun Stone, Absorption", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Agility", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Awareness", "Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Fortitude", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Greater Absorption", "Legendary", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Insight", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Intellect", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Leadership", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Mastery", "Legendary", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Protection", "Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Regeneration", "Legendary", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Reserve", "Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Strength", "Very Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Ioun Stone, Sustenance", "Rare", "Wondrous", 1, "{#itemEntry Ioun Stone|XDMG}"],
["Iron Bands of Bilarro", "Rare", "Wondrous", 0, "This rusty iron sphere measures 3 inches in diameter and weighs 1 pound. You can take a Magic action to throw the sphere at a Huge or smaller creature you can…"],
["Iron Flask", "Legendary", "Wondrous", 0, "While holding this brass-stoppered iron flask, you can take a Magic action to target a creature that you can see within 60 feet of yourself. If the flask is…"],
["Javelin of Lightning", "Uncommon", "Weapon", 0, "Each time you make an attack roll with this magic weapon and hit, you can have it deal Lightning damage instead of Piercing damage."],
["Keoghtom's Ointment", "Uncommon", "Wondrous", 0, "This glass jar, 3 inches in diameter, contains 1d4 + 1 doses of a thick mixture that smells faintly of aloe. The jar and its contents weigh 1/2 pound."],
["Lantern of Revealing", "Uncommon", "Wondrous", 0, "While lit, this hooded lantern burns for 6 hours on 1 pint of oil, shedding Bright Light in a 30-foot radius and Dim Light for an additional 30 feet. Invisible…"],
["Mace of Disruption", "Rare", "Weapon", 1, "When you hit a Fiend or an Undead with this magic weapon, that creature takes an extra 2d6 Radiant damage. If the target has 25 Hit Points or fewer after…"],
["Mace of Smiting", "Rare", "Weapon", 0, "You gain a +1 bonus to attack rolls and damage rolls made with this magic weapon. The bonus increases to +3 when you use the weapon to attack a Construct."],
["Mace of Terror", "Rare", "Weapon", 1, "This magic weapon has 3 charges and regains 1d3 expended charges daily at dawn. While holding the weapon, you can take a Magic action and expend 1 charge to…"],
["Mantle of Spell Resistance", "Rare", "Wondrous", 1, "You have Advantage on saving throws against spells while you wear this cloak."],
["Manual of Bodily Health", "Very Rare", "Wondrous", 0, "This book contains health and diet tips, and its words are charged with magic. If you spend 48 hours over a period of 6 days or fewer studying the book's…"],
["Manual of Clay Golems", "Very Rare", "Wondrous", 0, "This tome contains information and incantations necessary to make a clay golem. To decipher and use the manual, you must be a spellcaster with at least two…"],
["Manual of Flesh Golems", "Very Rare", "Wondrous", 0, "This tome contains information and incantations necessary to make a flesh golem. To decipher and use the manual, you must be a spellcaster with at least two…"],
["Manual of Gainful Exercise", "Very Rare", "Wondrous", 0, "This book describes fitness exercises, and its words are charged with magic. If you spend 48 hours over a period of 6 days or fewer studying the book's…"],
["Manual of Iron Golems", "Very Rare", "Wondrous", 0, "This tome contains information and incantations necessary to make a iron golem. To decipher and use the manual, you must be a spellcaster with at least two…"],
["Manual of Quickness of Action", "Very Rare", "Wondrous", 0, "This book contains coordination and balance exercises, and its words are charged with magic. If you spend 48 hours over a period of 6 days or fewer studying…"],
["Manual of Stone Golems", "Very Rare", "Wondrous", 0, "This tome contains information and incantations necessary to make a stone golem. To decipher and use the manual, you must be a spellcaster with at least two…"],
["Medallion of Thoughts", "Uncommon", "Wondrous", 1, "The medallion has 5 charges. While wearing it, you can expend 1 charge to cast Detect Thoughts (save 13) from it. The medallion regains 1d4 expended charges…"],
["Mirror of Life Trapping", "Very Rare", "Wondrous", 0, "When this 4-foot-tall, 2-foot-wide mirror is viewed indirectly, its surface shows faint images of creatures. The mirror weighs 50 pounds, and it has AC 11, HP…"],
["Necklace of Adaptation", "Uncommon", "Wondrous", 1, "While wearing this necklace, you can breathe normally in any environment, and you have Advantage on saving throws made to avoid or end the Poisoned condition."],
["Necklace of Fireballs", "Rare", "Wondrous", 0, "This necklace has 1d6 + 3 beads hanging from it. You can take a Magic action to detach a bead and throw it up to 60 feet away. When it reaches the end of its…"],
["Necklace of Prayer Beads", "Rare", "Wondrous", 1, "This necklace has 1d4 + 2 magic beads made from aquamarine, black pearl, or topaz. It also has many nonmagical beads made from stones such as amber,…"],
["Nolzur's Marvelous Pigments", "Very Rare", "Wondrous", 0, "This fine wooden box contains 1d4 pots of pigment and a brush (weighing 1 pound in total). Using the brush and expending 1 pot of pigment, you can paint any…"],
["Oil of Etherealness", "Rare", "Potion", 0, "One vial of this oil can cover one Medium or smaller creature, along with the equipment it's wearing and carrying (one additional vial is required for each…"],
["Oil of Sharpness", "Very Rare", "Potion", 0, "One vial of this oil can coat one Melee weapon or twenty pieces of ammunition, but only ammunition and Melee weapons that are nonmagical and deal Slashing or…"],
["Oil of Slipperiness", "Uncommon", "Potion", 0, "One vial of this oil can cover one Medium or smaller creature, along with the equipment it's wearing and carrying (one additional vial is required for each…"],
["Orb of Dragonkind", "Artifact", "Wondrous", 1, "Long ago, in the Dragonlance setting, elves and humans waged a terrible war against chromatic dragons. When the world seemed doomed, the wizards of the Towers…"],
["Pearl of Power", "Uncommon", "Wondrous", 1, "While this pearl is on your person, you can take a Magic action to regain one expended spell slot of level 3 or lower. Once you use the pearl, it can't be used…"],
["Periapt of Health", "Uncommon", "Wondrous", 1, "While wearing this pendant, you can take a Magic action to regain 2d4 + 2 Hit Points. Once used, this property can't be used again until the next dawn."],
["Periapt of Proof against Poison", "Rare", "Wondrous", 1, "This delicate silver chain has a brilliant-cut black gem pendant. While you wear it, you have Immunity to the Poisoned condition and Poison damage."],
["Periapt of Wound Closure", "Uncommon", "Wondrous", 1, "While wearing this pendant, you gain the following benefits."],
["Philter of Love", "Uncommon", "Potion", 0, "The next time you see a creature within 10 minutes after drinking this philter, you are charmed by that creature and have the Charmed condition for 1 hour."],
["Pipes of Haunting", "Uncommon", "Wondrous", 0, "These pipes have 3 charges and regain 1d3 expended charges daily at dawn. You can take a Magic action to play them and expend 1 charge to create an eerie,…"],
["Pipes of the Sewers", "Uncommon", "Wondrous", 1, "While these pipes are on your person, ordinary rat and giant rat are Indifferent [Attitude] toward you and won't attack you unless you threaten or harm them."],
["Portable Hole", "Rare", "Wondrous", 0, "This fine black cloth, soft as silk, is folded up to the dimensions of a handkerchief. It unfolds into a circular sheet 6 feet in diameter."],
["Potion of Acid Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Animal Friendship", "Uncommon", "Potion", 0, "When you drink this potion, you can cast the level 3 version of the Animal Friendship spell (save 13)."],
["Potion of Clairvoyance", "Rare", "Potion", 0, "When you drink this potion, you gain the effect of the Clairvoyance spell (no Concentration required)."],
["Potion of Climbing", "Common", "Potion", 0, "When you drink this potion, you gain a Climb Speed equal to your Speed for 1 hour. During this time, you have Advantage on Strength (Athletics) checks to climb."],
["Potion of Cloud Giant Strength", "Very Rare", "Potion", 0, "When you drink this potion, your Strength score changes to 27 for 1 hour. The potion has no effect on you if your Strength is equal to or greater than that…"],
["Potion of Cold Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Diminution", "Rare", "Potion", 0, "When you drink this potion, you gain the \"reduce\" effect of the Enlarge/Reduce spell for 1d4 hours (no Concentration required)."],
["Potion of Fire Giant Strength", "Rare", "Potion", 0, "When you drink this potion, your Strength score changes to 25 for 1 hour. The potion has no effect on you if your Strength is equal to or greater than that…"],
["Potion of Fire Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Flying", "Very Rare", "Potion", 0, "When you drink this potion, you gain a Fly Speed equal to your Speed for 1 hour and can hover. If you're in the air when the potion wears off, you fall unless…"],
["Potion of Force Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Frost Giant Strength", "Rare", "Potion", 0, "When you drink this potion, your Strength score changes to 23 for 1 hour. The potion has no effect on you if your Strength is equal to or greater than that…"],
["Potion of Gaseous Form", "Rare", "Potion", 0, "When you drink this potion, you gain the effect of the Gaseous Form spell for 1 hour (no Concentration required) or until you end the effect as a Bonus Action."],
["Potion of Greater Healing", "Uncommon", "Potion", 0, "You regain 4d4 + 4 Hit Points when you drink this potion. The potion's red liquid glimmers when agitated."],
["Potion of Growth", "Uncommon", "Potion", 0, "When you drink this potion, you gain the \"enlarge\" effect of the Enlarge/Reduce spell for 10 minutes (no Concentration required)."],
["Potion of Healing", "Common", "Potion", 0, "This potion is a magic item. As a Bonus Action, you can drink it or administer it to another creature within 5 feet of yourself. The creature that drinks the…"],
["Potion of Heroism", "Rare", "Potion", 0, "When you drink this potion, you gain 10 Temporary Hit Points that last for 1 hour. For the same duration, you are under the effect of the Bless spell (no…"],
["Potion of Hill Giant Strength", "Uncommon", "Potion", 0, "When you drink this potion, your Strength score changes to 21 for 1 hour. The potion has no effect on you if your Strength is equal to or greater than that…"],
["Potion of Invisibility", "Rare", "Potion", 0, "This potion's container looks empty but feels as though it holds liquid. When you drink the potion, you have the Invisible condition for 1 hour. The effect…"],
["Potion of Invulnerability", "Rare", "Potion", 0, "For 1 minute after you drink this potion, you have Resistance to all damage."],
["Potion of Lightning Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Longevity", "Very Rare", "Potion", 0, "When you drink this potion, your physical age is reduced by 1d6 + 6 years, to a minimum of 13 years. Each time you subsequently drink a Potion of Longevity,…"],
["Potion of Mind Reading", "Rare", "Potion", 0, "When you drink this potion, you gain the effect of the Detect Thoughts spell (save 13) for 10 minutes (no Concentration required)."],
["Potion of Necrotic Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Poison", "Uncommon", "Potion", 0, "This concoction looks, smells, and tastes like a Potion of Healing or another beneficial potion. However, it is actually poison masked by illusion magic.…"],
["Potion of Poison Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Psychic Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Radiant Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Speed", "Very Rare", "Potion", 0, "When you drink this potion, you gain the effect of the Haste spell for 1 minute (no Concentration required) without suffering the wave of lethargy that…"],
["Potion of Stone Giant Strength", "Rare", "Potion", 0, "When you drink this potion, your Strength score changes to 23 for 1 hour. The potion has no effect on you if your Strength is equal to or greater than that…"],
["Potion of Storm Giant Strength", "Legendary", "Potion", 0, "When you drink this potion, your Strength score changes to 29 for 1 hour. The potion has no effect on you if your Strength is equal to or greater than that…"],
["Potion of Superior Healing", "Rare", "Potion", 0, "You regain 8d4 + 8 Hit Points when you drink this potion. The potion's red liquid glimmers when agitated."],
["Potion of Supreme Healing", "Very Rare", "Potion", 0, "You regain 10d4 + 20 Hit Points when you drink this potion. The potion's red liquid glimmers when agitated."],
["Potion of Thunder Resistance", "Uncommon", "Potion", 0, "{#itemEntry Potion of Resistance|XDMG}"],
["Potion of Vitality", "Very Rare", "Potion", 0, "When you drink this potion, it removes any Exhaustion levels you have and ends the Poisoned condition on you. For the next 24 hours, you regain the maximum…"],
["Potion of Water Breathing", "Uncommon", "Potion", 0, "You can breathe underwater for 24 hours after drinking this potion."],
["Quaal's Feather Token, Anchor", "Uncommon", "Wondrous", 0, "This object looks like a feather."],
["Quaal's Feather Token, Bird", "Rare", "Wondrous", 0, "This object looks like a feather."],
["Quaal's Feather Token, Fan", "Uncommon", "Wondrous", 0, "This object looks like a feather."],
["Quaal's Feather Token, Swan Boat", "Rare", "Wondrous", 0, "This object looks like a feather."],
["Quaal's Feather Token, Tree", "Uncommon", "Wondrous", 0, "This object looks like a feather."],
["Quaal's Feather Token, Whip", "Rare", "Wondrous", 0, "This object looks like a feather."],
["Quarterstaff of the Acrobat", "Very Rare", "Weapon", 1, "You have a +2 bonus to attack rolls and damage rolls made with this magic weapon."],
["Quiver of Ehlonna", "Uncommon", "Wondrous", 0, "Each of the quiver's three compartments connects to an extradimensional space that allows the quiver to hold numerous items while never weighing more than 2…"],
["Red Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Ring of Acid Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Animal Influence", "Rare", "Ring", 0, "This ring has 3 charges, and it regains 1d3 expended charges daily at dawn. While wearing the ring, you can expend 1 charge to cast one of the following spells…"],
["Ring of Cold Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Djinni Summoning", "Legendary", "Ring", 1, "While wearing this ring, you can take a Magic action to summon a particular Djinni from the Elemental Plane of Air. The djinni appears in an unoccupied space…"],
["Ring of Elemental Command (Air)", "Legendary", "Ring", 1, "The Ring of Elemental Command (air) is linked to the Elemental Plane of Air. Every Ring of Elemental Command has the following two properties:"],
["Ring of Elemental Command (Earth)", "Legendary", "Ring", 1, "The Ring of Elemental Command (earth) is linked to the Elemental Plane of Earth. Every Ring of Elemental Command has the following two properties:"],
["Ring of Elemental Command (Fire)", "Legendary", "Ring", 1, "The Ring of Elemental Command (fire) is linked to the Elemental Plane of Fire. Every Ring of Elemental Command has the following two properties:"],
["Ring of Elemental Command (Water)", "Legendary", "Ring", 1, "The Ring of Elemental Command (water) is linked to the Elemental Plane of Water. Every Ring of Elemental Command has the following two properties:"],
["Ring of Evasion", "Rare", "Ring", 1, "This ring has 3 charges, and it regains 1d3 expended charges daily at dawn. When you fail a Dexterity saving throw while wearing the ring, you can take a…"],
["Ring of Feather Falling", "Rare", "Ring", 1, "When you fall while wearing this ring, you descend 60 feet per round and take no damage from falling."],
["Ring of Fire Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Force Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Free Action", "Rare", "Ring", 1, "While you wear this ring, Difficult Terrain doesn't cost you extra movement. In addition, magic can neither reduce any of your Speeds nor cause you to have the…"],
["Ring of Invisibility", "Legendary", "Ring", 1, "While wearing this ring, you can take a Magic action to give yourself the Invisible condition. You remain Invisible until the ring is removed or until you take…"],
["Ring of Jumping", "Uncommon", "Ring", 1, "While wearing this ring, you can cast Jump from it, but can target only yourself when you do so."],
["Ring of Lightning Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Mind Shielding", "Uncommon", "Ring", 1, "While wearing this ring, you are immune to magic that allows other creatures to read your thoughts, determine whether you are lying, know your alignment, or…"],
["Ring of Necrotic Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Poison Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Protection", "Rare", "Ring", 1, "You gain a +1 bonus to Armor Class and saving throws while wearing this ring."],
["Ring of Psychic Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Radiant Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Regeneration", "Very Rare", "Ring", 1, "While wearing this ring, you regain 1d6 Hit Points every 10 minutes if you have at least 1 Hit Points. If you lose a body part, the ring causes the missing…"],
["Ring of Shooting Stars", "Very Rare", "Ring", 1, "You can cast Dancing Lights or Light from the ring."],
["Ring of Spell Storing", "Rare", "Ring", 1, "This ring stores spells cast into it, holding them until the attuned wearer uses them. The ring can store up to 5 levels worth of spells at a time. When found,…"],
["Ring of Spell Turning", "Legendary", "Ring", 1, "While wearing this ring, you have Advantage on saving throws against spells. If you succeed on the save for a spell of level 7 or lower, the spell has no…"],
["Ring of Swimming", "Uncommon", "Ring", 0, "You have a Swim Speed of 40 feet while wearing this ring."],
["Ring of Telekinesis", "Very Rare", "Ring", 1, "While wearing this ring, you can cast Telekinesis from it."],
["Ring of Three Wishes", "Legendary", "Ring", 0, "While wearing this ring, you can expend 1 of its 3 charges to cast Wish from it. The ring becomes nonmagical when you use the last charge."],
["Ring of Thunder Resistance", "Rare", "Ring", 0, "{#itemEntry Ring of Resistance|XDMG}"],
["Ring of Warmth", "Uncommon", "Ring", 1, "If you take Cold damage while wearing this ring, the ring reduces the damage you take by 2d8."],
["Ring of Water Walking", "Uncommon", "Ring", 0, "While wearing this ring, you cast Water Walk from it, targeting only yourself."],
["Ring of X-ray Vision", "Rare", "Ring", 1, "While wearing this ring, you can take a Magic action to gain X-ray vision with a range of 30 feet for 1 minute. To you, solid objects within that radius appear…"],
["Ring of the Ram", "Rare", "Ring", 1, "This ring has 3 charges and regains 1d3 expended charges daily at dawn. While wearing the ring, you can take a Magic action to expend 1 to 3 charges to make a…"],
["Robe of Eyes", "Rare", "Wondrous", 1, "This robe is adorned with eyelike patterns. While you wear the robe, you gain the following benefits:"],
["Robe of Scintillating Colors", "Very Rare", "Wondrous", 1, "This robe has 3 charges, and it regains 1d3 expended charges daily at dawn. While you wear it, you can take a Magic action and expend 1 charge to cause the…"],
["Robe of Stars", "Very Rare", "Wondrous", 1, "This black or dark-blue robe is embroidered with small white or silver stars. You gain a +1 bonus to saving throws while you wear it."],
["Robe of Useful Items", "Uncommon", "Wondrous", 0, "This robe has cloth patches of various shapes and colors covering it. While wearing the robe, you can take a Magic action to detach one of the patches, causing…"],
["Robe of the Archmagi", "Legendary", "Wondrous", 1, "This elegant garment is made from exquisite cloth and adorned with runes."],
["Rod of Absorption", "Very Rare", "Rod", 1, "While holding this rod, you can take a Reaction to absorb a spell that is targeting only you and doesn't create an area of effect. The absorbed spell's effect…"],
["Rod of Alertness", "Very Rare", "Rod", 1, "This rod has the following properties."],
["Rod of Lordly Might", "Legendary", "Rod", 1, "This rod has a flanged head, and it functions as a magic Mace that grants a +3 bonus to attack rolls and damage rolls made with it. The rod has properties…"],
["Rod of Resurrection", "Legendary", "Rod", 1, "The rod has 5 charges. While you hold it, you can cast one of the following spells from it: Heal (expends 1 charge) or Resurrection (expends 5 charges)."],
["Rod of Rulership", "Rare", "Rod", 1, "You can take a Magic action to present the rod and command obedience from each creature of your choice that you can see within 120 feet of yourself. Each…"],
["Rod of Security", "Very Rare", "Rod", 0, "While holding this rod, you can take a Magic action to activate it. The rod then instantly transports you and up to 199 other willing creatures you can see to…"],
["Rope of Climbing", "Uncommon", "Wondrous", 0, "This 60-foot length of rope can hold up to 3,000 pounds. While holding one end of the rope, you can take a Magic action to command the other end of the rope to…"],
["Rope of Entanglement", "Rare", "Wondrous", 0, "This rope is 30 feet long. While holding one end of the rope, you can take a Magic action to command the other end to dart forward and entangle one creature…"],
["Scarab of Protection", "Legendary", "Wondrous", 1, "This beetle-shaped medallion provides three benefits while it is on your person."],
["Scimitar of Speed", "Very Rare", "Weapon", 1, "You gain a +2 bonus to attack rolls and damage rolls made with this magic weapon. In addition, you can make one attack with it as a Bonus Action on each of…"],
["Sending Stones", "Uncommon", "Wondrous", 0, "Sending Stones come in pairs, with each stone carved to match the other so the pairing is easily recognized. While you touch one stone, you can cast Sending…"],
["Sentinel Shield", "Uncommon", "Shield", 0, "While holding this Shield, you have Advantage on Initiative rolls and Wisdom (Perception) checks. The Shield is emblazoned with a symbol of an eye."],
["Shield of Missile Attraction", "Rare", "Shield", 1, "While holding this Shield, you have Resistance to damage from attacks made with Ranged weapons."],
["Shield of the Cavalier", "Very Rare", "Shield", 1, "While holding this Shield, you have a +2 bonus to Armor Class. This bonus is in addition to the Shield's normal bonus to AC."],
["Silver Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Slippers of Spider Climbing", "Uncommon", "Wondrous", 1, "While you wear these light shoes, you can move up, down, and across vertical surfaces and along ceilings, while leaving your hands free. You have a Climb Speed…"],
["Sovereign Glue", "Legendary", "Wondrous", 0, "This viscous, milky-white substance can form a permanent adhesive bond between any two objects. It must be stored in a jar or flask that has been coated inside…"],
["Spell Scroll (Cantrip)", "Common", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 1)", "Common", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 2)", "Uncommon", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 3)", "Uncommon", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 4)", "Rare", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 5)", "Rare", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 6)", "Very Rare", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 7)", "Very Rare", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 8)", "Very Rare", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spell Scroll (Level 9)", "Legendary", "Scroll", 0, "A Spell Scroll bears the words of a single spell, written in a mystical cipher. If the spell is on your spell list, you can read the scroll and cast its spell…"],
["Spellguard Shield", "Very Rare", "Shield", 1, "While holding this Shield, you have Advantage on saving throws against spells and other magical effects, and spell attack rolls have Disadvantage against you."],
["Sphere of Annihilation", "Legendary", "Wondrous", 0, "This 2-foot-diameter black sphere is a hole in the multiverse, hovering in space and stabilized by a magical field surrounding it."],
["Staff of Charming", "Rare", "Weapon", 1, "This staff has 10 charges. While holding the staff, you can use any of its properties:"],
["Staff of Fire", "Very Rare", "Weapon", 1, "You have Resistance to Fire damage while you hold this staff."],
["Staff of Frost", "Very Rare", "Weapon", 1, "You have Resistance to Cold damage while you hold this staff."],
["Staff of Healing", "Rare", "Weapon", 1, "This staff has 10 charges. While holding the staff, you can cast one of the spells on the following table from it, using your spellcasting ability modifier.…"],
["Staff of Power", "Very Rare", "Weapon", 1, "This staff has 20 charges and can be wielded as a magic Quarterstaff that grants a +2 bonus to attack rolls and damage rolls made with it. While holding it,…"],
["Staff of Striking", "Very Rare", "Weapon", 1, "This staff can be wielded as a magic Quarterstaff that grants a +3 bonus to attack rolls and damage rolls made with it."],
["Staff of Swarming Insects", "Rare", "Weapon", 1, "This staff has 10 charges."],
["Staff of Thunder and Lightning", "Very Rare", "Weapon", 1, "This staff can be wielded as a magic Quarterstaff that grants a +2 bonus to attack rolls and damage rolls made with it. It also has the following additional…"],
["Staff of Withering", "Rare", "Weapon", 1, "This staff has 3 charges and regains 1d3 expended charges daily at dawn."],
["Staff of the Magi", "Legendary", "Weapon", 1, "This staff has 50 charges and can be wielded as a magic Quarterstaff that grants a +2 bonus to attack rolls and damage rolls made with it. While you hold it,…"],
["Staff of the Python", "Uncommon", "Weapon", 1, "As a Magic action, you can throw this staff so that it lands in an unoccupied space within 10 feet of you, causing the staff to become a Giant Constrictor…"],
["Staff of the Woodlands", "Rare", "Weapon", 1, "This staff has 6 charges and can be wielded as a magic Quarterstaff that grants a +2 bonus to attack rolls and damage rolls made with it. While holding it, you…"],
["Stone of Controlling Earth Elementals", "Rare", "Wondrous", 0, "While touching this 5-pound stone to the ground, you can take a Magic action to summon an Earth Elemental. The elemental appears in an unoccupied space you…"],
["Stone of Good Luck", "Uncommon", "Wondrous", 1, "While this polished agate is on your person, you gain a +1 bonus to ability checks and saving throws."],
["Sun Blade", "Rare", "Weapon", 1, "This item appears to be a sword hilt."],
["Talisman of Pure Good", "Legendary", "Wondrous", 1, "This talisman is a mighty symbol of goodness. A Fiend or an Undead that touches the talisman takes 8d6 Radiant damage and takes the damage again each time it…"],
["Talisman of Ultimate Evil", "Legendary", "Wondrous", 1, "This item symbolizes unrepentant evil. A creature that isn't a Fiend or an Undead that touches the talisman takes 8d6 Necrotic damage and takes the damage…"],
["Talisman of the Sphere", "Legendary", "Wondrous", 1, "While holding or wearing this talisman, you have Advantage on any Intelligence (Arcana) check you make to control a Sphere of Annihilation. In addition, when…"],
["Thunderous Greatclub", "Very Rare", "Weapon", 1, "While you are attuned to this magic weapon, your Strength is 20 unless your Strength is already equal to or greater than that score. The weapon deals an extra…"],
["Tome of Clear Thought", "Very Rare", "Wondrous", 0, "This book contains memory and logic exercises, and its words are charged with magic. If you spend 48 hours over a period of 6 days or fewer studying the book's…"],
["Tome of Leadership and Influence", "Very Rare", "Wondrous", 0, "This book contains guidelines for influencing and charming others, and its words are charged with magic. If you spend 48 hours over a period of 6 days or fewer…"],
["Tome of Understanding", "Very Rare", "Wondrous", 0, "This book contains intuition and insight exercises, and its words are charged with magic. If you spend 48 hours over a period of 6 days or fewer studying the…"],
["Trident of Fish Command", "Uncommon", "Weapon", 1, "This magic weapon has 3 charges, and it regains 1d3 expended charges daily at dawn. While you carry it, you can expend 1 charge to cast Dominate Beast (save…"],
["Universal Solvent", "Legendary", "Wondrous", 0, "This tube holds milky liquid with a strong alcohol smell. When found, a tube contains 1d6 + 1 ounces."],
["Wand of Binding", "Rare", "Wand", 1, "This wand has 7 charges."],
["Wand of Enemy Detection", "Rare", "Wand", 1, "This wand has 7 charges. While holding it, you can take a Magic action to expend 1 charge. For 1 minute, you know the direction of the nearest creature Hostile…"],
["Wand of Fear", "Rare", "Wand", 1, "This wand has 7 charges."],
["Wand of Fireballs", "Rare", "Wand", 1, "This wand has 7 charges. While holding it, you can expend no more than 3 charges to cast Fireball (save 15) from it. For 1 charge, you cast the level 3 version…"],
["Wand of Lightning Bolts", "Rare", "Wand", 1, "This wand has 7 charges. While holding it, you can expend no more than 3 charges to cast Lightning Bolt (save 15) from it. For 1 charge, you cast the level 3…"],
["Wand of Magic Detection", "Uncommon", "Wand", 0, "This wand has 3 charges. While holding it, you can expend 1 charge to cast Detect Magic from it. The wand regains 1d3 expended charges daily at dawn."],
["Wand of Magic Missiles", "Uncommon", "Wand", 0, "This wand has 7 charges. While holding it, you can expend no more than 3 charges to cast Magic Missile from it. For 1 charge, you cast the level 1 version of…"],
["Wand of Paralysis", "Rare", "Wand", 1, "This wand has 7 charges. While holding it, you can take a Magic action to expend 1 charge to cause a thin blue ray to streak from the tip toward a creature you…"],
["Wand of Polymorph", "Very Rare", "Wand", 1, "This wand has 7 charges. While holding it, you can expend 1 charge to cast Polymorph (save 15) from it."],
["Wand of Secrets", "Uncommon", "Wand", 0, "This wand has 3 charges and regains 1d3 expended charges daily at dawn. While holding it, you can take a Magic action to expend 1 charge, and if a secret door…"],
["Wand of Web", "Uncommon", "Wand", 1, "This wand has 7 charges. While holding it, you can expend 1 charge to cast Web (save 13) from it."],
["Wand of Wonder", "Rare", "Wand", 1, "This wand has 7 charges. While holding it, you can take a Magic action to expend 1 charge while choosing a point within 120 feet of yourself. That location…"],
["Well of Many Worlds", "Legendary", "Wondrous", 0, "This fine black cloth, soft as silk, is folded up to the dimensions of a handkerchief. It unfolds into a circular sheet 6 feet in diameter."],
["White Dragon Scale Mail", "Very Rare", "Armor", 1, "{#itemEntry Dragon Scale Mail|XDMG}"],
["Wind Fan", "Uncommon", "Wondrous", 0, "While holding this fan, you can cast Gust of Wind (save 13) from it. Each subsequent time the fan is used before the next dawn, it has a cumulative 20 chance…"],
["Winged Boots", "Uncommon", "Wondrous", 1, "These boots have 4 charges and regain 1d4 expended charges daily at dawn. While wearing the boots, you can take a Magic action to expend 1 charge, gaining a…"],
["Wings of Flying", "Rare", "Wondrous", 1, "While wearing this cloak, you can take a Magic action to turn the cloak into a pair of wings on your back. The wings lasts for 1 hour or until you end the…"]
];

const WEAPONS = [
  ["Club","1d4 bludgeoning","Light; Mastery: Slow"],["Dagger","1d4 piercing","Finesse, Light, Thrown (20/60); Nick"],
  ["Greatclub","1d8 bludgeoning","Two-Handed; Push"],["Handaxe","1d6 slashing","Light, Thrown (20/60); Vex"],
  ["Javelin","1d6 piercing","Thrown (30/120); Slow"],["Light Hammer","1d4 bludgeoning","Light, Thrown (20/60); Nick"],
  ["Mace","1d6 bludgeoning","Mastery: Sap"],["Quarterstaff","1d6 bludgeoning","Versatile (1d8); Topple"],
  ["Sickle","1d4 slashing","Light; Nick"],["Spear","1d6 piercing","Thrown (20/60), Versatile (1d8); Sap"],
  ["Dart","1d4 piercing","Finesse, Thrown (20/60); Vex"],["Shortbow","1d6 piercing","Ammunition (80/320), Two-Handed; Vex"],
  ["Sling","1d4 bludgeoning","Ammunition (30/120); Slow"],["Light Crossbow","1d8 piercing","Ammunition (80/320), Loading, Two-Handed; Slow"],
  ["Battleaxe","1d8 slashing","Versatile (1d10); Topple"],["Flail","1d8 bludgeoning","Sap"],
  ["Glaive","1d10 slashing","Heavy, Reach, Two-Handed; Graze"],["Greataxe","1d12 slashing","Heavy, Two-Handed; Cleave"],
  ["Greatsword","2d6 slashing","Heavy, Two-Handed; Graze"],["Halberd","1d10 slashing","Heavy, Reach, Two-Handed; Cleave"],
  ["Lance","1d10 piercing","Heavy, Reach, Two-Handed (unless mounted); Topple"],["Longsword","1d8 slashing","Versatile (1d10); Sap"],
  ["Maul","2d6 bludgeoning","Heavy, Two-Handed; Topple"],["Morningstar","1d8 piercing","Sap"],
  ["Pike","1d10 piercing","Heavy, Reach, Two-Handed; Push"],["Rapier","1d8 piercing","Finesse; Vex"],
  ["Scimitar","1d6 slashing","Finesse, Light; Nick"],["Shortsword","1d6 piercing","Finesse, Light; Vex"],
  ["Trident","1d8 piercing","Thrown (20/60), Versatile (1d10); Topple"],["Warhammer","1d8 bludgeoning","Versatile (1d10); Push"],
  ["War Pick","1d8 piercing","Versatile (1d10); Sap"],["Whip","1d4 slashing","Finesse, Reach; Slow"],
  ["Blowgun","1 piercing","Ammunition (25/100), Loading; Vex"],["Hand Crossbow","1d6 piercing","Ammunition (30/120), Light, Loading; Vex"],
  ["Heavy Crossbow","1d10 piercing","Ammunition (100/400), Heavy, Loading, Two-Handed; Push"],["Longbow","1d8 piercing","Ammunition (150/600), Heavy, Two-Handed; Slow"],
  ["Musket","1d12 piercing","Ammunition (40/120), Loading, Two-Handed; Slow"],["Pistol","1d10 piercing","Ammunition (30/90), Loading; Slow"],
];

const ARMORS = [
  { name:"Padded", type:"Light", ac:11, dex:true, cap:null, stealthDis:true },
  { name:"Leather", type:"Light", ac:11, dex:true, cap:null },
  { name:"Studded Leather", type:"Light", ac:12, dex:true, cap:null },
  { name:"Hide", type:"Medium", ac:12, dex:true, cap:2 },
  { name:"Chain Shirt", type:"Medium", ac:13, dex:true, cap:2 },
  { name:"Scale Mail", type:"Medium", ac:14, dex:true, cap:2, stealthDis:true },
  { name:"Breastplate", type:"Medium", ac:14, dex:true, cap:2 },
  { name:"Half Plate", type:"Medium", ac:15, dex:true, cap:2, stealthDis:true },
  { name:"Ring Mail", type:"Heavy", ac:14, dex:false, stealthDis:true },
  { name:"Chain Mail", type:"Heavy", ac:16, dex:false, stealthDis:true, str:13 },
  { name:"Splint", type:"Heavy", ac:17, dex:false, stealthDis:true, str:15 },
  { name:"Plate", type:"Heavy", ac:18, dex:false, stealthDis:true, str:15 },
];

/* Slot tables */
const FULL_SLOTS = {1:[2],2:[3],3:[4,2],4:[4,3],5:[4,3,2],6:[4,3,3],7:[4,3,3,1],8:[4,3,3,2],9:[4,3,3,3,1],10:[4,3,3,3,2],11:[4,3,3,3,2,1],12:[4,3,3,3,2,1],13:[4,3,3,3,2,1,1],14:[4,3,3,3,2,1,1],15:[4,3,3,3,2,1,1,1],16:[4,3,3,3,2,1,1,1],17:[4,3,3,3,2,1,1,1,1],18:[4,3,3,3,3,1,1,1,1],19:[4,3,3,3,3,2,1,1,1],20:[4,3,3,3,3,2,2,1,1]};
const HALF_SLOTS = {1:[2],2:[2],3:[3],4:[3],5:[4,2],6:[4,2],7:[4,3],8:[4,3],9:[4,3,2],10:[4,3,2],11:[4,3,3],12:[4,3,3],13:[4,3,3,1],14:[4,3,3,1],15:[4,3,3,2],16:[4,3,3,2],17:[4,3,3,3,1],18:[4,3,3,3,1],19:[4,3,3,3,2],20:[4,3,3,3,2]};
const PACT = {1:[1,1],2:[2,1],3:[2,2],4:[2,2],5:[2,3],6:[2,3],7:[2,4],8:[2,4],9:[2,5],10:[2,5],11:[3,5],12:[3,5],13:[3,5],14:[3,5],15:[3,5],16:[3,5],17:[4,5],18:[4,5],19:[4,5],20:[4,5]};

/* 2024 prepared-spell & cantrip limits */
const PREP_FULL=[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
const PREP_SORC=[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
const PREP_HALF=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
const PREP_LOCK=[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15];
const CANT_BASE={B:2,C:3,D:2,S:4,K:2,W:3};
function spellLimits(cls,lvl){
  if(!cls||cls.caster==="none") return {cant:0,prep:0};
  const cant=(CANT_BASE[cls.key]||0)+(lvl>=4?1:0)+(lvl>=10?1:0);
  let prep;
  if(cls.caster==="half") prep=PREP_HALF[lvl-1];
  else if(cls.caster==="pact") prep=PREP_LOCK[lvl-1];
  else if(cls.key==="S") prep=PREP_SORC[lvl-1];
  else prep=PREP_FULL[lvl-1];
  return {cant: cls.key==="P"||cls.key==="R"?0:cant, prep};
}

/* Name randomiser */
const NAMES={
 Dwarf:[["Bal","Dur","Thor","Gim","Kild","Bron","Mor","Grud","Har","Vond"],["in","ric","grim","li","rak","gar","din","mund","bek","drum"],["Ironvale","Stonefist","Coppervein","Deepdelve","Anvilmar","Battlehammer","Frostbeard","Goldhand"]],
 Elf:[["Ael","Syl","Thal","Eri","Lia","Fen","Cael","Ara","Myth","Vael"],["wyn","anor","ion","driel","thas","wen","ara","ndil","ris","mir"],["Moonwhisper","Silverleaf","Dawnstrider","Nightbreeze","Starweaver","Wildwood","Gildedbough"]],
 Halfling:[["Mer","Pip","Ros","Cor","Wil","Dav","Tan","Bel","Fin","Sad"],["ric","pin","ie","rin","lo","ber","na","da","nan","dle"],["Goodbarrel","Tealeaf","Underbough","Thorngage","Brushgather","Hilltopple","Greenbottle"]],
 Human:[["Ed","Mar","Al","Ser","Jon","Kat","Bren","Isa","Rod","El"],["mund","cus","ric","a","as","rin","nor","bel","erick","ena"],["Vale","Carter","Ashford","Blackwood","Mercer","Holt","Strand","Faulkner"]],
 Dragonborn:[["Bala","Kriv","Rho","Tor","Sha","Med","Arj","Nala","Ghesh","Don"],["sar","vyn","gar","inn","mash","rash","han","xa","na","aar"],["Clethtinthiallor","Daardendrian","Kerrhylon","Myastan","Norixius","Yarjerit"]],
 Gnome:[["Bod","Zil","Fon","Nim","Wren","Alv","Dim","Ell","Oru","Pall"],["dynok","na","kin","ble","ny","yn","ble","ywick","la","abar"],["Timbers","Folkor","Nackle","Murnig","Raulnor","Scheppen","Beren"]],
 Goliath:[["Aug","Kav","Mau","Egh","Ila","Vau","Tha","Geth","Kuo","Ori"],["ana","aki","rak","ina","nia","nea","lai","ki","ra","lo"],["Skyrender","Stonepeak","Thundermaw","Cloudcarver","Frostcrag","Hornraiser"]],
 Orc:[["Gro","Tha","Mug","Ur","Shar","Karg","Dre","Ovak","Bru","Hok"],["mash","rok","ren","zoth","gha","ash","nch","uk","tha","run"],["Bonechewer","Skullcleaver","Ironhide","Bloodfang","Stormtusk","Ashwalker"]],
 Tiefling:[["Aka","Dam","Lev","Mor","Zeph","Kal","Ria","Sere","Vex","Aza"],["menos","akos","istus","thos","rine","ista","ta","ne","is","zel"],["of the Nine","Brimshadow","Duskthorn","Hellwalker","Emberfall","Nightqueller"]],
};
function genName(species){
  const set=NAMES[species]||NAMES.Human;
  const p=a=>a[Math.floor(Math.random()*a.length)];
  return p(set[0])+p(set[1])+" "+p(set[2]);
}
const CONDITIONS=["Blinded","Charmed","Deafened","Frightened","Grappled","Incapacitated","Invisible","Paralyzed","Petrified","Poisoned","Prone","Restrained","Stunned","Unconscious","Exhaustion"];


/* Spell classes: B bard, C cleric, D druid, P paladin, R ranger, S sorcerer, K warlock, W wizard */
let SPELLS = [
["Acid Splash", 0, "Evocation", "SW", "Action", "60 ft", "You create an acidic bubble at a point within range, where it explodes in a 5-foot-radius Sphere [Area of Effect]. Each creature in that Sphere [Area…"],
["Chill Touch", 0, "Necromancy", "SKW", "Action", "Touch", "Channeling the chill of the grave, make a melee spell attack against a target within reach. On a hit, the target takes 1d10 Necrotic damage, and it…"],
["Dancing Lights", 0, "Illusion", "BSW", "Action", "120 ft", "You create up to four torch-size lights within range, making them appear as torches, lanterns, or glowing orbs that hover for the duration.…"],
["Druidcraft", 0, "Transmutation", "D", "Action", "30 ft", "Whispering to the spirits of nature, you create one of the following effects within range."],
["Eldritch Blast", 0, "Evocation", "K", "Action", "120 ft", "You hurl a beam of crackling energy. Make a ranged spell attack against one creature or object in range. On a hit, the target takes 1d10 Force damage."],
["Elementalism", 0, "Transmutation", "DSW", "Action", "30 ft", "You exert control over the elements, creating one of the following effects within range."],
["Fire Bolt", 0, "Evocation", "SW", "Action", "120 ft", "You hurl a mote of fire at a creature or an object within range. Make a ranged spell attack against the target. On a hit, the target takes 1d10 Fire…"],
["Guidance", 0, "Divination", "CD", "Action", "Touch", "You touch a willing creature and choose a skill. Until the spell ends, the creature adds 1d4 to any ability check using the chosen skill."],
["Light", 0, "Evocation", "BCSW", "Action", "Touch", "You touch one Large or smaller object that isn't being worn or carried by someone else. Until the spell ends, the object sheds Bright Light in a…"],
["Mage Hand", 0, "Conjuration", "BSKW", "Action", "30 ft", "A spectral, floating hand appears at a point you choose within range. The hand lasts for the duration. The hand vanishes if it is ever more than 30…"],
["Mending", 0, "Transmutation", "BCDSW", "1 min", "Touch", "This spell repairs a single break or tear in an object you touch, such as a broken chain link, two halves of a broken key, a torn cloak, or a leaking…"],
["Message", 0, "Transmutation", "BDSW", "Action", "120 ft", "You point toward a creature within range and whisper a message. The target (and only the target) hears the message and can reply in a whisper that…"],
["Minor Illusion", 0, "Illusion", "BSKW", "Action", "30 ft", "You create a sound or an image of an object within range that lasts for the duration. See the descriptions below for the effects of each. The…"],
["Poison Spray", 0, "Necromancy", "DSKW", "Action", "30 ft", "You spray toxic mist at a creature within range. Make a ranged spell attack against the target. On a hit, the target takes 1d12 Poison damage."],
["Prestidigitation", 0, "Transmutation", "BSKW", "Action", "10 ft", "You create a magical effect within range. Choose the effect from the options below. If you cast this spell multiple times, you can have up to three…"],
["Produce Flame", 0, "Conjuration", "D", "Bonus", "Self", "A flickering flame appears in your hand and remains there for the duration. While there, the flame emits no heat and ignites nothing, and it sheds…"],
["Ray of Frost", 0, "Evocation", "SW", "Action", "60 ft", "A frigid beam of blue-white light streaks toward a creature within range. Make a ranged spell attack against the target. On a hit, it takes 1d8 Cold…"],
["Resistance", 0, "Abjuration", "CD", "Action", "Touch", "You touch a willing creature and choose a damage type: Acid, Bludgeoning, Cold, Fire, Lightning, Necrotic, Piercing, Poison, Radiant, Slashing, or…"],
["Sacred Flame", 0, "Evocation", "C", "Action", "60 ft", "Flame-like radiance descends on a creature that you can see within range. The target must succeed on a Dexterity saving throw or take 1d8 Radiant…"],
["Shillelagh", 0, "Transmutation", "D", "Bonus", "Self", "A Club or Quarterstaff you are holding is imbued with nature's power. For the duration, you can use your spellcasting ability instead of Strength for…"],
["Shocking Grasp", 0, "Evocation", "SW", "Action", "Touch", "Lightning springs from you to a creature that you try to touch. Make a melee spell attack against the target. On a hit, the target takes 1d8…"],
["Sorcerous Burst", 0, "Evocation", "S", "Action", "120 ft", "You cast sorcerous energy at one creature or object within range. Make a ranged attack roll against the target. On a hit, the target takes 1d8 damage…"],
["Spare the Dying", 0, "Necromancy", "CD", "Action", "15 ft", "Choose a creature within range that has 0 Hit Points and isn't dead. The creature becomes Stable."],
["Starry Wisp", 0, "Evocation", "BD", "Action", "60 ft", "You launch a mote of light at one creature or object within range. Make a ranged spell attack against the target. On a hit, the target takes 1d8…"],
["Thaumaturgy", 0, "Transmutation", "C", "Action", "30 ft", "You manifest a minor wonder within range. You create one of the effects below within range. If you cast this spell multiple times, you can have up to…"],
["True Strike", 0, "Divination", "BSKW", "Action", "Self", "Guided by a flash of magical insight, you make one attack with the weapon used in the spell's casting. The attack uses your spellcasting ability for…"],
["Vicious Mockery", 0, "Enchantment", "B", "Action", "60 ft", "You unleash a string of insults laced with subtle enchantments at one creature you can see or hear within range. The target must succeed on a Wisdom…"],
["Alarm", 1, "Abjuration", "RW", "1 min (R)", "30 ft", "You set an alarm against intrusion. Choose a door, a window, or an area within range that is no larger than a 20-foot Cube [Area of Effect]. Until…"],
["Animal Friendship", 1, "Enchantment", "BDR", "Action", "30 ft", "Target a Beast that you can see within range. The target must succeed on a Wisdom saving throw or have the Charmed condition for the duration. If you…"],
["Bane", 1, "Enchantment", "BCK", "Action", "30 ft", "Up to three creatures of your choice that you can see within range must each make a Charisma saving throw. Whenever a target that fails this save…"],
["Bless", 1, "Enchantment", "CP", "Action", "30 ft", "You bless up to three creatures within range. Whenever a target makes an attack roll or a saving throw before the spell ends, the target adds 1d4 to…"],
["Burning Hands", 1, "Evocation", "SW", "Action", "Self (15-ft cone)", "A thin sheet of flames shoots forth from you. Each creature in a 15-foot Cone [Area of Effect] makes a Dexterity saving throw, taking 3d6 Fire damage…"],
["Charm Person", 1, "Enchantment", "BDSKW", "Action", "30 ft", "One Humanoid you can see within range makes a Wisdom saving throw. It does so with Advantage if you or your allies are fighting it. On a failed save,…"],
["Chromatic Orb", 1, "Evocation", "SW", "Action", "90 ft", "You hurl an orb of energy at a target within range. Choose Acid, Cold, Fire, Lightning, Poison, or Thunder for the type of orb you create, and then…"],
["Color Spray", 1, "Illusion", "BSW", "Action", "Self (15-ft cone)", "You launch a dazzling array of flashing, colorful light. Each creature in a 15-foot Cone [Area of Effect] originating from you must succeed on a…"],
["Command", 1, "Enchantment", "BCP", "Action", "60 ft", "You speak a one-word command to a creature you can see within range. The target must succeed on a Wisdom saving throw or follow the command on its…"],
["Comprehend Languages", 1, "Divination", "BSKW", "Action (R)", "Self", "For the duration, you understand the literal meaning of any language that you hear or see signed. You also understand any written language that you…"],
["Create or Destroy Water", 1, "Transmutation", "CD", "Action", "30 ft", "You do one of the following:"],
["Cure Wounds", 1, "Abjuration", "BCDPR", "Action", "Touch", "A creature you touch regains a number of Hit Points equal to 2d8 plus your spellcasting ability modifier."],
["Detect Evil and Good", 1, "Divination", "CP", "Action", "Self (30-ft sphere)", "For the duration, you sense the location of any Aberration, Celestial, Elemental, Fey, Fiend, or Undead within 30 feet of yourself. You also sense…"],
["Detect Magic", 1, "Divination", "BCDPRSKW", "Action (R)", "Self (30-ft sphere)", "For the duration, you sense the presence of magical effects within 30 feet of yourself. If you sense such effects, you can take the Magic action to…"],
["Detect Poison and Disease", 1, "Divination", "CDPR", "Action (R)", "Self (30-ft sphere)", "For the duration, you sense the location of poisons, poisonous or venomous creatures, and magical contagions within 30 feet of yourself. You sense…"],
["Disguise Self", 1, "Illusion", "BSW", "Action", "Self", "You make yourself—including your clothing, armor, weapons, and other belongings on your person—look different until the spell ends. You can seem 1…"],
["Dissonant Whispers", 1, "Enchantment", "B", "Action", "60 ft", "One creature of your choice that you can see within range hears a discordant melody in its mind. The target makes a Wisdom saving throw. On a failed…"],
["Divine Favor", 1, "Transmutation", "P", "Bonus", "Self", "Until the spell ends, your attacks with weapons deal an extra 1d4 Radiant damage on a hit."],
["Divine Smite", 1, "Evocation", "P", "Bonus", "Self", "The target takes an extra 2d8 Radiant damage from the attack. The damage increases by 1d8 if the target is a Fiend or an Undead."],
["Ensnaring Strike", 1, "Conjuration", "R", "Bonus", "Self", "As you hit the target, grasping vines appear on it, and it makes a Strength saving throw. A Large or larger creature has Advantage on this save. On a…"],
["Entangle", 1, "Conjuration", "DR", "Action", "90 ft", "Grasping plants sprout from the ground in a 20-foot square within range. For the duration, these plants turn the ground in the area into Difficult…"],
["Expeditious Retreat", 1, "Transmutation", "SKW", "Bonus", "Self", "You take the Dash action, and until the spell ends, you can take that action again as a Bonus Action."],
["Faerie Fire", 1, "Evocation", "BD", "Action", "60 ft", "Objects in a 20-foot Cube [Area of Effect] within range are outlined in blue, green, or violet light (your choice). Each creature in the Cube [Area…"],
["False Life", 1, "Necromancy", "SW", "Action", "Self", "You gain 2d4 + 4 Temporary Hit Points."],
["Feather Fall", 1, "Transmutation", "BSW", "Reaction", "60 ft", "Choose up to five falling creatures within range. A falling creature's rate of descent slows to 60 feet per round until the spell ends. If a creature…"],
["Find Familiar", 1, "Conjuration", "W", "1 hour (R)", "10 ft", "You gain the service of a familiar, a spirit that takes an animal form you choose: Bat, Cat, Frog, Hawk, Lizard, Octopus, Owl, Rat, Raven, Spider,…"],
["Fog Cloud", 1, "Conjuration", "DRSW", "Action", "120 ft", "You create a 20-foot-radius Sphere [Area of Effect] of fog centered on a point within range. The Sphere [Area of Effect] is Heavily Obscured. It…"],
["Goodberry", 1, "Conjuration", "DR", "Action", "Touch", "Ten berries appear in your hand and are infused with magic for the duration. A creature can take a Bonus Action to eat one berry. Eating a berry…"],
["Grease", 1, "Conjuration", "SW", "Action", "60 ft", "Nonflammable grease covers the ground in a 10-foot square centered on a point within range and turns it into Difficult Terrain for the duration."],
["Guiding Bolt", 1, "Evocation", "C", "Action", "120 ft", "You hurl a bolt of light toward a creature within range. Make a ranged spell attack against the target. On a hit, it takes 4d6 Radiant damage, and…"],
["Healing Word", 1, "Abjuration", "BCD", "Bonus", "60 ft", "A creature of your choice that you can see within range regains Hit Points equal to 2d4 plus your spellcasting ability modifier."],
["Hellish Rebuke", 1, "Evocation", "K", "Reaction", "60 ft", "The creature that damaged you is momentarily surrounded by green flames. It makes a Dexterity saving throw, taking 2d10 Fire damage on a failed save…"],
["Heroism", 1, "Enchantment", "BP", "Action", "Touch", "A willing creature you touch is imbued with bravery. Until the spell ends, the creature is immune to the Frightened condition and gains Temporary Hit…"],
["Hex", 1, "Enchantment", "K", "Bonus", "90 ft", "You place a curse on a creature that you can see within range. Until the spell ends, you deal an extra 1d6 Necrotic damage to the target whenever you…"],
["Hunter's Mark", 1, "Divination", "R", "Bonus", "90 ft", "You magically mark one creature you can see within range as your quarry. Until the spell ends, you deal an extra 1d6 Force damage to the target…"],
["Ice Knife", 1, "Conjuration", "DSW", "Action", "60 ft", "You create a shard of ice and fling it at one creature within range. Make a ranged spell attack against the target. On a hit, the target takes 1d10…"],
["Identify", 1, "Divination", "BW", "1 min (R)", "Touch", "You touch an object throughout the spell's casting. If the object is a magic item or some other magical object, you learn its properties and how to…"],
["Illusory Script", 1, "Illusion", "BKW", "1 min (R)", "Touch", "You write on parchment, paper, or another suitable material and imbue it with an illusion that lasts for the duration. To you and any creatures you…"],
["Inflict Wounds", 1, "Necromancy", "C", "Action", "Touch", "A creature you touch makes a Constitution saving throw, taking 2d10 Necrotic damage on a failed save or half as much damage on a successful one."],
["Jump", 1, "Transmutation", "DRSW", "Bonus", "Touch", "You touch a willing creature. Once on each of its turns until the spell ends, that creature can jump up to 30 feet by spending 10 feet of movement."],
["Longstrider", 1, "Transmutation", "BDRW", "Action", "Touch", "You touch a creature. The target's Speed increases by 10 feet until the spell ends."],
["Mage Armor", 1, "Abjuration", "SW", "Action", "Touch", "You touch a willing creature who isn't wearing armor. Until the spell ends, the target's base AC becomes 13 plus its Dexterity modifier. The spell…"],
["Magic Missile", 1, "Evocation", "SW", "Action", "120 ft", "You create three glowing darts of magical force. Each dart strikes a creature of your choice that you can see within range. A dart deals 1d4 + 1…"],
["Protection from Evil and Good", 1, "Abjuration", "CDPKW", "Action", "Touch", "Until the spell ends, one willing creature you touch is protected against creatures that are Aberrations, Celestials, Elementals, Fey, Fiends, or…"],
["Purify Food and Drink", 1, "Transmutation", "CDP", "Action (R)", "10 ft", "You remove poison and rot from nonmagical food and drink in a 5-foot-radius Sphere [Area of Effect] centered on a point within range."],
["Ray of Sickness", 1, "Necromancy", "SW", "Action", "60 ft", "You shoot a greenish ray at a creature within range. Make a ranged spell attack against the target. On a hit, the target takes 2d8 Poison damage and…"],
["Sanctuary", 1, "Abjuration", "C", "Bonus", "30 ft", "You ward a creature within range. Until the spell ends, any creature who targets the warded creature with an attack roll or a damaging spell must…"],
["Searing Smite", 1, "Evocation", "P", "Bonus", "Self", "As you hit the target, it takes an extra 1d6 Fire damage from the attack. At the start of each of its turns until the spell ends, the target takes…"],
["Shield", 1, "Abjuration", "SW", "Reaction", "Self", "An imperceptible barrier of magical force protects you. Until the start of your next turn, you have a +5 bonus to AC, including against the…"],
["Shield of Faith", 1, "Abjuration", "CP", "Bonus", "60 ft", "A shimmering field surrounds a creature of your choice within range, granting it a +2 bonus to AC for the duration."],
["Silent Image", 1, "Illusion", "BSW", "Action", "60 ft", "You create the image of an object, a creature, or some other visible phenomenon that is no larger than a 15-foot Cube [Area of Effect]. The image…"],
["Sleep", 1, "Enchantment", "BSW", "Action", "60 ft", "Each creature of your choice in a 5-foot-radius Sphere [Area of Effect] centered on a point within range must succeed on a Wisdom saving throw or…"],
["Speak with Animals", 1, "Divination", "BDRK", "Action (R)", "Self", "For the duration, you can comprehend and verbally communicate with Beasts, and you can use any of the Influence action's skill options with them."],
["Tasha's Hideous Laughter", 1, "Enchantment", "BKW", "Action", "30 ft", "One creature of your choice that you can see within range makes a Wisdom saving throw. On a failed save, it has the Prone and Incapacitated…"],
["Tenser's Floating Disk", 1, "Conjuration", "W", "Action (R)", "30 ft", "This spell creates a circular, horizontal plane of force, 3 feet in diameter and 1 inch thick, that floats 3 feet above the ground in an unoccupied…"],
["Thunderwave", 1, "Evocation", "BDSW", "Action", "Self (15-ft cube)", "You unleash a wave of thunderous energy. Each creature in a 15-foot Cube [Area of Effect] originating from you makes a Constitution saving throw. On…"],
["Unseen Servant", 1, "Conjuration", "BKW", "Action (R)", "60 ft", "This spell creates an Invisible, mindless, shapeless, Medium force that performs simple tasks at your command until the spell ends. The servant…"],
["Aid", 2, "Abjuration", "BCDPR", "Action", "30 ft", "Choose up to three creatures within range. Each target's Hit Points maximum and current Hit Points increase by 5 for the duration."],
["Alter Self", 2, "Transmutation", "SW", "Action", "Self", "You alter your physical form. Choose one of the following options. Its effects last for the duration, during which you can take a Magic action to…"],
["Animal Messenger", 2, "Enchantment", "BDR", "Action (R)", "30 ft", "A Tiny Beast of your choice that you can see within range must succeed on a Charisma saving throw, or it attempts to deliver a message for you (if…"],
["Arcane Lock", 2, "Abjuration", "W", "Action", "Touch", "You touch a closed door, window, gate, container, or hatch and magically lock it for the duration. This lock can't be unlocked by any nonmagical…"],
["Augury", 2, "Divination", "CDW", "1 min (R)", "Self", "You receive an omen from an otherworldly entity about the results of a course of action that you plan to take within the next 30 minutes. The DM…"],
["Barkskin", 2, "Transmutation", "DR", "Bonus", "Touch", "You touch a willing creature. Until the spell ends, the target's skin assumes a bark-like appearance, and the target has an Armor Class of 17 if its…"],
["Blindness/Deafness", 2, "Transmutation", "BCSW", "Action", "120 ft", "One creature that you can see within range must succeed on a Constitution saving throw, or it has the Blinded or Deafened condition (your choice) for…"],
["Blur", 2, "Illusion", "SW", "Action", "Self", "Your body becomes blurred. For the duration, any creature has Disadvantage on attack rolls against you. An attacker is immune to this effect if it…"],
["Calm Emotions", 2, "Enchantment", "BC", "Action", "60 ft", "Each Humanoid in a 20-foot-radius Sphere [Area of Effect] centered on a point you choose within range must succeed on a Charisma saving throw or be…"],
["Continual Flame", 2, "Evocation", "CDW", "Action", "Touch", "A flame springs from an object that you touch. The effect casts Bright Light in a 20-foot radius and Dim Light for an additional 20 feet. It looks…"],
["Darkness", 2, "Evocation", "SKW", "Action", "60 ft", "For the duration, magical Darkness spreads from a point within range and fills a 15-foot-radius Sphere [Area of Effect]. Darkvision can't see through…"],
["Darkvision", 2, "Transmutation", "DRSW", "Action", "Touch", "For the duration, a willing creature you touch has Darkvision with a range of 150 feet."],
["Detect Thoughts", 2, "Divination", "BSW", "Action", "Self", "You activate one of the effects below. Until the spell ends, you can activate either effect as a Magic action on your later turns."],
["Dragon's Breath", 2, "Transmutation", "SW", "Bonus", "Touch", "You touch one willing creature, and choose Acid, Cold, Fire, Lightning, or Poison. Until the spell ends, the target can take a Magic action to exhale…"],
["Enhance Ability", 2, "Transmutation", "BCDRSW", "Action", "Touch", "You touch a creature and choose Strength, Dexterity, Intelligence, Wisdom, or Charisma. For the duration, the target has Advantage on ability checks…"],
["Enlarge/Reduce", 2, "Transmutation", "BDSW", "Action", "30 ft", "For the duration, the spell enlarges or reduces a creature or an object you can see within range (see the chosen effect below). A targeted object…"],
["Enthrall", 2, "Enchantment", "BK", "Action", "60 ft", "You weave a distracting string of words, causing creatures of your choice that you can see within range to make a Wisdom saving throw. Any creature…"],
["Find Steed", 2, "Conjuration", "P", "Action", "30 ft", "You summon an otherworldly being that appears as a loyal steed in an unoccupied space of your choice within range. This creature uses the…"],
["Find Traps", 2, "Divination", "CDR", "Action", "120 ft", "You sense any trap within range that is within line of sight. A trap, for the purpose of this spell, includes any object or mechanism that was…"],
["Flame Blade", 2, "Evocation", "DS", "Bonus", "Self", "You evoke a fiery blade in your free hand. The blade is similar in size and shape to a scimitar, and it lasts for the duration. If you let go of the…"],
["Flaming Sphere", 2, "Conjuration", "DSW", "Action", "60 ft", "You create a 5-foot-diameter sphere of fire in an unoccupied space on the ground within range. It lasts for the duration. Any creature that ends its…"],
["Gentle Repose", 2, "Necromancy", "CPW", "Action (R)", "Touch", "You touch a corpse or other remains. For the duration, the target is protected from decay and can't become Undead."],
["Gust of Wind", 2, "Evocation", "DRSW", "Action", "Self", "A Line [Area of Effect] of strong wind 60 feet long and 10 feet wide blasts from you in a direction you choose for the duration. Each creature in the…"],
["Heat Metal", 2, "Transmutation", "BD", "Action", "60 ft", "Choose a manufactured metal object, such as a metal weapon or a suit of Heavy or Medium metal armor, that you can see within range. You cause the…"],
["Hold Person", 2, "Enchantment", "BCDSKW", "Action", "60 ft", "Choose a Humanoid that you can see within range. The target must succeed on a Wisdom saving throw or have the Paralyzed condition for the duration.…"],
["Invisibility", 2, "Illusion", "BSKW", "Action", "Touch", "A creature you touch has the Invisible condition until the spell ends. The spell ends early immediately after the target makes an attack roll, deals…"],
["Knock", 2, "Transmutation", "BSW", "Action", "60 ft", "Choose an object that you can see within range. The object can be a door, a box, a chest, a set of manacles, a padlock, or another object that…"],
["Lesser Restoration", 2, "Abjuration", "BCDPR", "Bonus", "Touch", "You touch a creature and end one condition on it: Blinded, Deafened, Paralyzed, or Poisoned."],
["Levitate", 2, "Transmutation", "SW", "Action", "60 ft", "One creature or loose object of your choice that you can see within range rises vertically up to 20 feet and remains suspended there for the…"],
["Locate Animals or Plants", 2, "Divination", "BDR", "Action (R)", "Self", "Describe or name a specific kind of Beast, Plant creature, or nonmagical plant. You learn the direction and distance to the closest creature or plant…"],
["Locate Object", 2, "Divination", "BCDPRW", "Action", "Self", "Describe or name an object that is familiar to you. You sense the direction to the object's location if that object is within 1,000 feet of you. If…"],
["Magic Mouth", 2, "Illusion", "BW", "1 min (R)", "30 ft", "You implant a message within an object in range—a message that is uttered when a trigger condition is met. Choose an object that you can see and that…"],
["Magic Weapon", 2, "Transmutation", "PRSW", "Bonus", "Touch", "You touch a nonmagical weapon. Until the spell ends, that weapon becomes a magic weapon with a +1 bonus to attack rolls and damage rolls. The spell…"],
["Melf's Acid Arrow", 2, "Evocation", "W", "Action", "90 ft", "A shimmering green arrow streaks toward a target within range and bursts in a spray of acid. Make a ranged spell attack against the target. On a hit,…"],
["Mind Spike", 2, "Divination", "SKW", "Action", "120 ft", "You drive a spike of psionic energy into the mind of one creature you can see within range. The target makes a Wisdom saving throw, taking 3d8…"],
["Mirror Image", 2, "Illusion", "BSKW", "Action", "Self", "Three illusory duplicates of yourself appear in your space. Until the spell ends, the duplicates move with you and mimic your actions, shifting…"],
["Misty Step", 2, "Conjuration", "SKW", "Bonus", "Self", "Briefly surrounded by silvery mist, you teleport up to 30 feet to an unoccupied space you can see."],
["Moonbeam", 2, "Evocation", "D", "Action", "120 ft", "A silvery beam of pale light shines down in a 5-foot-radius, 40-foot-high Cylinder [Area of Effect] centered on a point within range. Until the spell…"],
["Nystul's Magic Aura", 2, "Illusion", "W", "Action", "Touch", "With a touch, you place an illusion on a willing creature or an object that isn't being worn or carried. A creature gains the Mask effect below, and…"],
["Pass without Trace", 2, "Abjuration", "DR", "Action", "Self (30-ft emanation)", "You radiate a concealing aura in a 30-foot Emanation [Area of Effect] for the duration. While in the aura, you and each creature you choose have a…"],
["Phantasmal Force", 2, "Illusion", "BSW", "Action", "60 ft", "You attempt to craft an illusion in the mind of a creature you can see within range. The target makes an Intelligence saving throw. On a failed save,…"],
["Prayer of Healing", 2, "Abjuration", "CP", "10 min", "30 ft", "Up to five creatures of your choice who remain within range for the spell's entire casting gain the benefits of a Short Rest and also regain 2d8 Hit…"],
["Protection from Poison", 2, "Abjuration", "CDPR", "Action", "Touch", "You touch a creature and end the Poisoned condition on it. For the duration, the target has Advantage on saving throws to avoid or end the Poisoned…"],
["Ray of Enfeeblement", 2, "Necromancy", "KW", "Action", "60 ft", "A beam of enervating energy shoots from you toward a creature within range. The target must make a Constitution saving throw. On a successful save,…"],
["Rope Trick", 2, "Transmutation", "W", "Action", "Touch", "You touch a rope. One end of it hovers upward until the rope hangs perpendicular to the ground or the rope reaches a ceiling. At the rope's upper…"],
["Scorching Ray", 2, "Evocation", "SW", "Action", "120 ft", "You hurl three fiery rays. You can hurl them at one target within range or at several. Make a ranged spell attack for each ray. On a hit, the target…"],
["See Invisibility", 2, "Divination", "BSW", "Action", "Self", "For the duration, you see creatures and objects that have the Invisible condition as if they were visible, and you can see into the Ethereal Plane.…"],
["Shatter", 2, "Evocation", "BSW", "Action", "60 ft", "A loud noise erupts from a point of your choice within range. Each creature in a 10-foot-radius Sphere [Area of Effect] centered there makes a…"],
["Shining Smite", 2, "Transmutation", "P", "Bonus", "Self", "The target hit by the strike takes an extra 2d6 Radiant damage from the attack. Until the spell ends, the target sheds Bright Light in a 5-foot…"],
["Silence", 2, "Illusion", "BCR", "Action (R)", "120 ft", "For the duration, no sound can be created within or pass through a 20-foot-radius Sphere [Area of Effect] centered on a point you choose within…"],
["Spider Climb", 2, "Transmutation", "SKW", "Action", "Touch", "Until the spell ends, one willing creature you touch gains the ability to move up, down, and across vertical surfaces and along ceilings, while…"],
["Spike Growth", 2, "Transmutation", "DR", "Action", "150 ft", "The ground in a 20-foot-radius Sphere [Area of Effect] centered on a point within range sprouts hard spikes and thorns. The area becomes Difficult…"],
["Spiritual Weapon", 2, "Evocation", "C", "Bonus", "60 ft", "You create a floating, spectral force that resembles a weapon of your choice and lasts for the duration. The force appears within range in a space of…"],
["Suggestion", 2, "Enchantment", "BSKW", "Action", "30 ft", "You suggest a course of activity—described in no more than 25 words—to one creature you can see within range that can hear and understand you. The…"],
["Warding Bond", 2, "Abjuration", "CP", "Action", "Touch", "You touch another creature that is willing and create a mystic connection between you and the target until the spell ends. While the target is within…"],
["Web", 2, "Conjuration", "SW", "Action", "60 ft", "You conjure a mass of sticky webbing at a point within range. The webs fill a 20-foot Cube [Area of Effect] there for the duration. The webs are…"],
["Zone of Truth", 2, "Enchantment", "BCP", "Action", "60 ft", "You create a magical zone that guards against deception in a 15-foot-radius Sphere [Area of Effect] centered on a point within range. Until the spell…"],
["Animate Dead", 3, "Necromancy", "CW", "1 min", "10 ft", "Choose a pile of bones or a corpse of a Medium or Small Humanoid within range. The target becomes an Undead creature: a Skeleton if you chose bones…"],
["Beacon of Hope", 3, "Abjuration", "C", "Action", "30 ft", "Choose any number of creatures within range. For the duration, each target has Advantage on Wisdom saving throws and Death Saving Throw and regains…"],
["Bestow Curse", 3, "Necromancy", "BCW", "Action", "Touch", "You touch a creature, which must succeed on a Wisdom saving throw or become cursed for the duration. Until the curse ends, the target suffers one of…"],
["Blink", 3, "Transmutation", "SW", "Action", "Self", "Roll 1d6 at the end of each of your turns for the duration. On a roll of 4-6, you vanish from your current plane of existence and appear in the…"],
["Call Lightning", 3, "Conjuration", "D", "Action", "120 ft", "A storm cloud appears at a point within range that you can see above yourself. It takes the shape of a Cylinder [Area of Effect] that is 10 feet tall…"],
["Clairvoyance", 3, "Divination", "BCSW", "10 min", "1 mile", "You create an Invisible sensor within range in a location familiar to you (a place you have visited or seen before) or in an obvious location that is…"],
["Conjure Animals", 3, "Conjuration", "DR", "Action", "60 ft", "You conjure nature spirits that appear as a Large pack of spectral, intangible animals in an unoccupied space you can see within range. The pack…"],
["Counterspell", 3, "Abjuration", "SKW", "Reaction", "60 ft", "You attempt to interrupt a creature in the process of casting a spell. The creature makes a Constitution saving throw. On a failed save, the spell…"],
["Create Food and Water", 3, "Conjuration", "CP", "Action", "30 ft", "You create 45 pounds of food and 30 gallons of fresh water on the ground or in containers within range—both useful in fending off the hazards of…"],
["Daylight", 3, "Evocation", "CDPRS", "Action", "60 ft", "For the duration, sunlight spreads from a point within range and fills a 60-foot-radius Sphere [Area of Effect]. The sunlight's area is Bright Light…"],
["Dispel Magic", 3, "Abjuration", "BCDPRSKW", "Action", "120 ft", "Choose one creature, object, or magical effect within range. Any ongoing spell of level 3 or lower on the target ends. For each ongoing spell of…"],
["Fear", 3, "Illusion", "BSKW", "Action", "Self (30-ft cone)", "Each creature in a 30-foot Cone [Area of Effect] must succeed on a Wisdom saving throw or drop whatever it is holding and have the Frightened…"],
["Fireball", 3, "Evocation", "SW", "Action", "150 ft", "A bright streak flashes from you to a point you choose within range and then blossoms with a low roar into a fiery explosion. Each creature in a…"],
["Fly", 3, "Transmutation", "SKW", "Action", "Touch", "You touch a willing creature. For the duration, the target gains a Fly Speed of 60 feet and can hover. When the spell ends, the target falls if it is…"],
["Gaseous Form", 3, "Transmutation", "SKW", "Action", "Touch", "A willing creature you touch shape-shifts, along with everything it's wearing and carrying, into a misty cloud for the duration. The spell ends on…"],
["Glyph of Warding", 3, "Abjuration", "BCW", "1 hour", "Touch", "You inscribe a glyph that later unleashes a magical effect. You inscribe it either on a surface (such as a table or a section of floor) or within an…"],
["Haste", 3, "Transmutation", "SW", "Action", "30 ft", "Choose a willing creature that you can see within range. Until the spell ends, the target's Speed is doubled, it gains a +2 bonus to Armor Class, it…"],
["Hypnotic Pattern", 3, "Illusion", "BSKW", "Action", "120 ft", "You create a twisting pattern of colors in a 30-foot Cube [Area of Effect] within range. The pattern appears for a moment and vanishes. Each creature…"],
["Leomund's Tiny Hut", 3, "Evocation", "BW", "1 min (R)", "Self (10-ft emanation)", "A 10-foot Emanation [Area of Effect] springs into existence around you and remains stationary for the duration. The spell fails when you cast it if…"],
["Lightning Bolt", 3, "Evocation", "SW", "Action", "Self (100-ft line)", "A stroke of lightning forming a 100-foot-long, 5-foot-wide Line [Area of Effect] blasts out from you in a direction you choose. Each creature in the…"],
["Magic Circle", 3, "Abjuration", "CPKW", "1 min", "10 ft", "You create a 10-foot-radius, 20-foot-tall Cylinder [Area of Effect] of magical energy centered on a point on the ground that you can see within…"],
["Major Image", 3, "Illusion", "BSKW", "Action", "120 ft", "You create the image of an object, a creature, or some other visible phenomenon that is no larger than a 20-foot Cube [Area of Effect]. The image…"],
["Mass Healing Word", 3, "Abjuration", "BC", "Bonus", "60 ft", "Up to six creatures of your choice that you can see within range regain Hit Points equal to 2d4 plus your spellcasting ability modifier."],
["Meld into Stone", 3, "Transmutation", "CDR", "Action (R)", "Touch", "You step into a stone object or surface large enough to fully contain your body, merging yourself and your equipment with the stone for the duration.…"],
["Nondetection", 3, "Abjuration", "BRW", "Action", "Touch", "For the duration, you hide a target that you touch from Divination spells. The target can be a willing creature, or it can be a place or an object no…"],
["Phantom Steed", 3, "Illusion", "W", "1 min (R)", "30 ft", "A Large, quasi-real, horselike creature appears on the ground in an unoccupied space of your choice within range. You decide the creature's…"],
["Plant Growth", 3, "Transmutation", "BDR", "Action", "150 ft", "This spell channels vitality into plants. The casting time you use determines whether the spell has the Overgrowth or the Enrichment effect below."],
["Protection from Energy", 3, "Abjuration", "CDRSW", "Action", "Touch", "For the duration, the willing creature you touch has Resistance to one damage type of your choice: Acid, Cold, Fire, Lightning, or Thunder."],
["Remove Curse", 3, "Abjuration", "CPKW", "Action", "Touch", "At your touch, all curses affecting one creature or object end. If the object is a cursed magic item, its curse remains, but the spell breaks its…"],
["Revivify", 3, "Necromancy", "CDPR", "Action", "Touch", "You touch a creature that has died within the last minute. That creature revives with 1 Hit Points. This spell can't revive a creature that has died…"],
["Sending", 3, "Divination", "BCW", "Action", "Unlimited", "You send a short message of 25 words or fewer to a creature you have met or a creature described to you by someone who has met it. The target hears…"],
["Sleet Storm", 3, "Conjuration", "DSW", "Action", "150 ft", "Until the spell ends, sleet falls in a 40-foot-tall, 20-foot-radius Cylinder [Area of Effect] centered on a point you choose within range. The area…"],
["Slow", 3, "Transmutation", "BSW", "Action", "120 ft", "You alter time around up to six creatures of your choice in a 40-foot Cube [Area of Effect] within range. Each target must succeed on a Wisdom saving…"],
["Speak with Dead", 3, "Necromancy", "BCW", "Action", "10 ft", "You grant the semblance of life to a corpse of your choice within range, allowing it to answer questions you pose. The corpse must have a mouth, and…"],
["Speak with Plants", 3, "Transmutation", "BDR", "Action", "Self (30-ft emanation)", "You imbue plants in an immobile 30-foot Emanation [Area of Effect] with limited sentience and animation, giving them the ability to communicate with…"],
["Spirit Guardians", 3, "Conjuration", "C", "Action", "Self (15-ft emanation)", "Protective spirits flit around you in a 15-foot Emanation [Area of Effect] for the duration. If you are good or neutral, their spectral form appears…"],
["Stinking Cloud", 3, "Conjuration", "BSW", "Action", "90 ft", "You create a 20-foot-radius Sphere [Area of Effect] of yellow, nauseating gas centered on a point within range. The cloud is Heavily Obscured. The…"],
["Tongues", 3, "Divination", "BCSKW", "Action", "Touch", "This spell grants the creature you touch the ability to understand any spoken or signed language that it hears or sees. Moreover, when the target…"],
["Vampiric Touch", 3, "Necromancy", "SKW", "Action", "Self", "The touch of your shadow-wreathed hand can siphon life force from others to heal your wounds. Make a melee spell attack against one creature within…"],
["Water Breathing", 3, "Transmutation", "DRSW", "Action (R)", "30 ft", "This spell grants up to ten willing creatures of your choice within range the ability to breathe underwater until the spell ends. Affected creatures…"],
["Water Walk", 3, "Transmutation", "CDRS", "Action (R)", "30 ft", "This spell grants the ability to move across any liquid surface—such as water, acid, mud, snow, quicksand, or lava—as if it were harmless solid…"],
["Wind Wall", 3, "Evocation", "DR", "Action", "120 ft", "A wall of strong wind rises from the ground at a point you choose within range. You can make the wall up to 50 feet long, 15 feet high, and 1 foot…"],
["Arcane Eye", 4, "Divination", "W", "Action", "30 ft", "You create an Invisible, invulnerable eye within range that hovers for the duration. You mentally receive visual information from the eye, which can…"],
["Aura of Life", 4, "Abjuration", "CP", "Action", "Self (30-ft emanation)", "An aura radiates from you in a 30-foot Emanation [Area of Effect] for the duration. While in the aura, you and your allies have Resistance to…"],
["Banishment", 4, "Abjuration", "CPSKW", "Action", "30 ft", "One creature that you can see within range must succeed on a Charisma saving throw or be transported to a harmless demiplane for the duration. While…"],
["Blight", 4, "Necromancy", "DSKW", "Action", "30 ft", "A creature that you can see within range makes a Constitution saving throw, taking 8d8 Necrotic damage on a failed save or half as much damage on a…"],
["Charm Monster", 4, "Enchantment", "BDSKW", "Action", "30 ft", "One creature you can see within range makes a Wisdom saving throw. It does so with Advantage if you or your allies are fighting it. On a failed save,…"],
["Compulsion", 4, "Enchantment", "B", "Action", "30 ft", "Each creature of your choice that you can see within range must succeed on a Wisdom saving throw or have the Charmed condition until the spell ends."],
["Confusion", 4, "Enchantment", "BDSW", "Action", "90 ft", "Each creature in a 10-foot-radius Sphere [Area of Effect] centered on a point you choose within range must succeed on a Wisdom saving throw, or that…"],
["Conjure Minor Elementals", 4, "Conjuration", "DW", "Action", "Self (15-ft emanation)", "You conjure spirits from the Elemental Planes that flit around you in a 15-foot Emanation [Area of Effect] for the duration. Until the spell ends,…"],
["Conjure Woodland Beings", 4, "Conjuration", "DR", "Action", "Self (10-ft emanation)", "You conjure nature spirits that flit around you in a 10-foot Emanation [Area of Effect] for the duration. Whenever the Emanation [Area of Effect]…"],
["Control Water", 4, "Transmutation", "CDW", "Action", "300 ft", "Until the spell ends, you control any water inside an area you choose that is a Cube [Area of Effect] up to 100 feet on a side, using one of the…"],
["Death Ward", 4, "Abjuration", "CP", "Action", "Touch", "You touch a creature and grant it a measure of protection from death. The first time the target would drop to 0 Hit Points before the spell ends, the…"],
["Dimension Door", 4, "Conjuration", "BSKW", "Action", "500 ft", "You teleport to a location within range. You arrive at exactly the spot desired. It can be a place you can see, one you can visualize, or one you can…"],
["Divination", 4, "Divination", "CDW", "Action (R)", "Self", "This spell puts you in contact with a god or a god's servants. You ask one question about a specific goal, event, or activity to occur within 7 days.…"],
["Dominate Beast", 4, "Enchantment", "DRS", "Action", "60 ft", "One Beast you can see within range must succeed on a Wisdom saving throw or have the Charmed condition for the duration. The target has Advantage on…"],
["Evard's Black Tentacles", 4, "Conjuration", "W", "Action", "90 ft", "Squirming, ebony tentacles fill a 20-foot square on ground that you can see within range. For the duration, these tentacles turn the ground in that…"],
["Fabricate", 4, "Transmutation", "W", "10 min", "120 ft", "You convert raw materials into products of the same material. For example, you can fabricate a wooden bridge from a clump of trees, a rope from a…"],
["Fire Shield", 4, "Evocation", "DSW", "Action", "Self", "Wispy flames wreathe your body for the duration, shedding Bright Light in a 10-foot radius and Dim Light for an additional 10 feet."],
["Freedom of Movement", 4, "Abjuration", "BCDR", "Action", "Touch", "You touch a willing creature. For the duration, the target's movement is unaffected by Difficult Terrain, and spells and other magical effects can…"],
["Giant Insect", 4, "Conjuration", "D", "Action", "60 ft", "You summon a giant centipede, spider, or wasp (chosen when you cast the spell). It manifests in an unoccupied space you can see within range and uses…"],
["Greater Invisibility", 4, "Illusion", "BSW", "Action", "Touch", "A creature you touch has the Invisible condition until the spell ends."],
["Guardian of Faith", 4, "Conjuration", "C", "Action", "30 ft", "A Large spectral guardian appears and hovers for the duration in an unoccupied space that you can see within range. The guardian occupies that space…"],
["Hallucinatory Terrain", 4, "Illusion", "BDKW", "10 min", "300 ft", "You make natural terrain in a 150-foot Cube [Area of Effect] in range look, sound, and smell like another sort of natural terrain. Thus, open fields…"],
["Ice Storm", 4, "Evocation", "DSW", "Action", "300 ft", "Hail falls in a 20-foot-radius, 40-foot-high Cylinder [Area of Effect] centered on a point within range. Each creature in the Cylinder [Area of…"],
["Leomund's Secret Chest", 4, "Conjuration", "W", "Action", "Touch", "You hide a chest and all its contents on the Ethereal Plane. You must touch the chest and the miniature replica that serve as Material components for…"],
["Locate Creature", 4, "Divination", "BCDPRW", "Action", "Self", "Describe or name a creature that is familiar to you. You sense the direction to the creature's location if that creature is within 1,000 feet of you.…"],
["Mordenkainen's Faithful Hound", 4, "Conjuration", "W", "Action", "30 ft", "You conjure a phantom watchdog in an unoccupied space that you can see within range. The hound remains for the duration or until the two of you are…"],
["Mordenkainen's Private Sanctum", 4, "Abjuration", "W", "10 min", "120 ft", "You make an area within range magically secure. The area is a Cube [Area of Effect] that can be as small as 5 feet to as large as 100 feet on each…"],
["Otiluke's Resilient Sphere", 4, "Abjuration", "W", "Action", "30 ft", "A shimmering sphere encloses a Large or smaller creature or object within range. An unwilling creature must succeed on a Dexterity saving throw or be…"],
["Phantasmal Killer", 4, "Illusion", "BW", "Action", "120 ft", "You tap into the nightmares of a creature you can see within range and create an illusion of its deepest fears, visible only to that creature. The…"],
["Polymorph", 4, "Transmutation", "BDSW", "Action", "60 ft", "You attempt to transform a creature that you can see within range into a Beast. The target must succeed on a Wisdom saving throw or shape-shift into…"],
["Stone Shape", 4, "Transmutation", "CDW", "Action", "Touch", "You touch a stone object of Medium size or smaller or a section of stone no more than 5 feet in any dimension and form it into any shape you like.…"],
["Stoneskin", 4, "Transmutation", "DRSW", "Action", "Touch", "Until the spell ends, one willing creature you touch has Resistance to Bludgeoning, Piercing, and Slashing damage."],
["Vitriolic Sphere", 4, "Evocation", "SW", "Action", "150 ft", "You point at a location within range, and a glowing, 1-foot-diameter ball of acid streaks there and explodes in a 20-foot-radius Sphere [Area of…"],
["Wall of Fire", 4, "Evocation", "DSW", "Action", "120 ft", "You create a wall of fire on a solid surface within range. You can make the wall up to 60 feet long, 20 feet high, and 1 foot thick, or a ringed wall…"],
["Animate Objects", 5, "Transmutation", "BSW", "Action", "120 ft", "Objects animate at your command. Choose a number of nonmagical objects within range that aren't being worn or carried, aren't fixed to a surface, and…"],
["Antilife Shell", 5, "Abjuration", "D", "Action", "Self (10-ft emanation)", "An aura extends from you in a 10-foot Emanation [Area of Effect] for the duration. The aura prevents creatures other than Constructs and Undead from…"],
["Awaken", 5, "Transmutation", "BD", "8 hours", "Touch", "You spend the casting time tracing magical pathways within a precious gemstone, and then touch the target. The target must be either a Beast or Plant…"],
["Bigby's Hand", 5, "Evocation", "SW", "Action", "120 ft", "You create a Large hand of shimmering magical energy in an unoccupied space that you can see within range. The hand lasts for the duration, and it…"],
["Cloudkill", 5, "Conjuration", "SW", "Action", "120 ft", "You create a 20-foot-radius Sphere [Area of Effect] of yellow-green fog centered on a point within range. The fog lasts for the duration or until…"],
["Commune", 5, "Divination", "C", "1 min (R)", "Self", "You contact a deity or a divine proxy and ask up to three questions that can be answered with yes or no. You must ask your questions before the spell…"],
["Commune with Nature", 5, "Divination", "DR", "1 min (R)", "Self", "You commune with nature spirits and gain knowledge of the surrounding area. In the outdoors, the spell gives you knowledge of the area within 3 miles…"],
["Cone of Cold", 5, "Evocation", "DSW", "Action", "Self (60-ft cone)", "You unleash a blast of cold air. Each creature in a 60-foot Cone [Area of Effect] originating from you makes a Constitution saving throw, taking 8d8…"],
["Conjure Elemental", 5, "Conjuration", "DW", "Action", "60 ft", "You conjure a Large, intangible spirit from the Elemental Planes that appears in an unoccupied space within range. Choose the spirit's element, which…"],
["Contact Other Plane", 5, "Divination", "KW", "1 min (R)", "Self", "You mentally contact a demigod, the spirit of a long-dead sage, or some other knowledgeable entity from another plane. Contacting this otherworldly…"],
["Contagion", 5, "Necromancy", "CD", "Action", "Touch", "Your touch inflicts a magical contagion. The target must succeed on a Constitution saving throw or take 11d8 Necrotic damage and have the Poisoned…"],
["Creation", 5, "Illusion", "SW", "1 min", "30 ft", "You pull wisps of shadow material from the Shadowfell to create an object within range. It is either an object of vegetable matter (soft goods, rope,…"],
["Dispel Evil and Good", 5, "Abjuration", "CP", "Action", "Self", "For the duration, Celestials, Elementals, Fey, Fiends, and Undead have Disadvantage on attack rolls against you. You can end the spell early by using…"],
["Dominate Person", 5, "Enchantment", "BSW", "Action", "60 ft", "One Humanoid you can see within range must succeed on a Wisdom saving throw or have the Charmed condition for the duration. The target has Advantage…"],
["Dream", 5, "Illusion", "BKW", "1 min", "Self", "You target a creature you know on the same plane of existence. You or a willing creature you touch enters a trance state to act as a dream messenger.…"],
["Flame Strike", 5, "Evocation", "C", "Action", "60 ft", "A vertical column of brilliant fire roars down from above. Each creature in a 10-foot-radius, 40-foot-high Cylinder [Area of Effect] centered on a…"],
["Geas", 5, "Enchantment", "BCDPW", "1 min", "60 ft", "You give a verbal command to a creature that you can see within range, ordering it to carry out some service or refrain from an action or a course of…"],
["Greater Restoration", 5, "Abjuration", "BCDPR", "Action", "Touch", "You touch a creature and magically remove one of the following effects from it:"],
["Hallow", 5, "Abjuration", "C", "24 hours", "Touch", "You touch a point and infuse an area around it with holy or unholy power. The area can have a radius up to 60 feet, and the spell fails if the radius…"],
["Hold Monster", 5, "Enchantment", "BSKW", "Action", "90 ft", "Choose a creature that you can see within range. The target must succeed on a Wisdom saving throw or have the Paralyzed condition for the duration.…"],
["Insect Plague", 5, "Conjuration", "CDS", "Action", "300 ft", "Swarming locusts fill a 20-foot-radius Sphere [Area of Effect] centered on a point you choose within range. The Sphere [Area of Effect] remains for…"],
["Legend Lore", 5, "Divination", "BCW", "10 min", "Self", "Name or describe a famous person, place, or object. The spell brings to your mind a brief summary of the significant lore about that famous thing, as…"],
["Mass Cure Wounds", 5, "Abjuration", "BCD", "Action", "60 ft", "A wave of healing energy washes out from a point you can see within range. Choose up to six creatures in a 30-foot-radius Sphere [Area of Effect]…"],
["Mislead", 5, "Illusion", "BKW", "Action", "Self", "You gain the Invisible condition at the same time that an illusory double of you appears where you are standing. The double lasts for the duration,…"],
["Modify Memory", 5, "Enchantment", "BW", "Action", "30 ft", "You attempt to reshape another creature's memories. One creature that you can see within range makes a Wisdom saving throw. If you are fighting the…"],
["Passwall", 5, "Transmutation", "W", "Action", "30 ft", "A passage appears at a point that you can see on a wooden, plaster, or stone surface (such as a wall, ceiling, or floor) within range and lasts for…"],
["Planar Binding", 5, "Abjuration", "BCDKW", "1 hour", "60 ft", "You attempt to bind a Celestial, an Elemental, a Fey, or a Fiend to your service. The creature must be within range for the entire casting of the…"],
["Raise Dead", 5, "Necromancy", "BCP", "1 hour", "Touch", "With a touch, you revive a dead creature if it has been dead no longer than 10 days and it wasn't Undead when it died."],
["Rary's Telepathic Bond", 5, "Divination", "BW", "Action (R)", "30 ft", "You forge a telepathic link among up to eight willing creatures of your choice within range, psychically linking each creature to all the others for…"],
["Reincarnate", 5, "Necromancy", "D", "1 hour", "Touch", "You touch a dead Humanoid or a piece of one. If the creature has been dead no longer than 10 days, the spell forms a new body for it and calls the…"],
["Scrying", 5, "Divination", "BCDKW", "10 min", "Self", "You can see and hear a creature you choose that is on the same plane of existence as you. The target makes a Wisdom saving throw, which is modified…"],
["Seeming", 5, "Illusion", "BSW", "Action", "30 ft", "You give an illusory appearance to each creature of your choice that you can see within range. An unwilling target can make a Charisma saving throw,…"],
["Summon Dragon", 5, "Conjuration", "W", "Action", "60 ft", "You call forth a Dragon spirit. It manifests in an unoccupied space that you can see within range and uses the Draconic Spirit stat block. The…"],
["Telekinesis", 5, "Transmutation", "SW", "Action", "60 ft", "You gain the ability to move or manipulate creatures or objects by thought. When you cast the spell and as a Magic action on your later turns before…"],
["Teleportation Circle", 5, "Conjuration", "BSKW", "1 min", "10 ft", "As you cast the spell, you draw a 5-foot-radius circle on the ground inscribed with sigils that link your location to a permanent teleportation…"],
["Tree Stride", 5, "Conjuration", "DR", "Action", "Self", "You gain the ability to enter a tree and move from inside it to inside another tree of the same kind within 500 feet. Both trees must be living and…"],
["Wall of Force", 5, "Evocation", "W", "Action", "120 ft", "An Invisible wall of force springs into existence at a point you choose within range. The wall appears in any orientation you choose, as a horizontal…"],
["Wall of Stone", 5, "Evocation", "DSW", "Action", "120 ft", "A nonmagical wall of solid stone springs into existence at a point you choose within range. The wall is 6 inches thick and is composed of ten…"],
["Blade Barrier", 6, "Evocation", "C", "Action", "90 ft", "You create a wall of whirling blades made of magical energy. The wall appears within range and lasts for the duration. You make a straight wall up to…"],
["Chain Lightning", 6, "Evocation", "SW", "Action", "150 ft", "You launch a lightning bolt toward a target you can see within range. Three bolts then leap from that target to as many as three other targets of…"],
["Circle of Death", 6, "Necromancy", "SKW", "Action", "150 ft", "Negative energy ripples out in a 60-foot-radius Sphere [Area of Effect] from a point you choose within range. Each creature in that area makes a…"],
["Conjure Fey", 6, "Conjuration", "D", "Action", "60 ft", "You conjure a Medium spirit from the Feywild in an unoccupied space you can see within range. The spirit lasts for the duration, and it looks like a…"],
["Contingency", 6, "Abjuration", "W", "10 min", "Self", "Choose a spell of level 5 or lower that you can cast, that has a casting time of an action, and that can target you. You cast that spell—called the…"],
["Create Undead", 6, "Necromancy", "CKW", "1 min", "10 ft", "You can cast this spell only at night. Choose up to three corpses of Medium or Small Humanoids within range. Each one becomes a Ghoul under your…"],
["Disintegrate", 6, "Transmutation", "SW", "Action", "60 ft", "You launch a green ray at a target you can see within range. The target can be a creature, a nonmagical object, or a creation of magical force, such…"],
["Drawmij's Instant Summons", 6, "Conjuration", "W", "1 min (R)", "Touch", "You touch the sapphire used in the casting and an object weighing 10 pounds or less whose longest dimension is 6 feet or less. The spell leaves an…"],
["Eyebite", 6, "Necromancy", "BSKW", "Action", "Self", "For the duration, your eyes become an inky void. One creature of your choice within 60 feet of you that you can see must succeed on a Wisdom saving…"],
["Find the Path", 6, "Divination", "BCD", "1 min", "Self", "You magically sense the most direct physical route to a location you name. You must be familiar with the location, and the spell fails if you name a…"],
["Flesh to Stone", 6, "Transmutation", "DSW", "Action", "60 ft", "You attempt to turn one creature that you can see within range into stone. The target makes a Constitution saving throw. On a failed save, it has the…"],
["Forbiddance", 6, "Abjuration", "C", "10 min (R)", "Touch", "You create a ward against magical travel that protects up to 40,000 square feet of floor space to a height of 30 feet above the floor. For the…"],
["Globe of Invulnerability", 6, "Abjuration", "SW", "Action", "Self (10-ft emanation)", "An immobile, shimmering barrier appears in a 10-foot Emanation [Area of Effect] around you and remains for the duration."],
["Guards and Wards", 6, "Abjuration", "BW", "1 hour", "Touch", "You create a ward that protects up to 2,500 square feet of floor space. The warded area can be up to 20 feet tall, and you shape it as one 50-foot…"],
["Harm", 6, "Necromancy", "C", "Action", "60 ft", "You unleash virulent magic on a creature you can see within range. The target makes a Constitution saving throw. On a failed save, it takes 14d6…"],
["Heal", 6, "Abjuration", "CD", "Action", "60 ft", "Choose a creature that you can see within range. Positive energy washes through the target, restoring 70 Hit Points. This spell also ends the…"],
["Heroes' Feast", 6, "Conjuration", "BCD", "10 min", "Self (10-ft cube)", "You conjure a feast that appears on a surface in an unoccupied 10-foot Cube [Area of Effect] next to you. The feast takes 1 hour to consume and…"],
["Magic Jar", 6, "Necromancy", "W", "1 min", "Self", "Your body falls into a catatonic state as your soul leaves it and enters the container you used for the spell's Material component. While your soul…"],
["Mass Suggestion", 6, "Enchantment", "BSW", "Action", "60 ft", "You suggest a course of activity—described in no more than 25 words—to twelve or fewer creatures you can see within range that can hear and…"],
["Move Earth", 6, "Transmutation", "DSW", "Action", "120 ft", "Choose an area of terrain no larger than 40 feet on a side within range. You can reshape dirt, sand, or clay in the area in any manner you choose for…"],
["Otiluke's Freezing Sphere", 6, "Evocation", "SW", "Action", "300 ft", "A frigid globe streaks from you to a point of your choice within range, where it explodes in a 60-foot-radius Sphere [Area of Effect]. Each creature…"],
["Otto's Irresistible Dance", 6, "Enchantment", "BW", "Action", "30 ft", "One creature that you can see within range must make a Wisdom saving throw. On a successful save, the target dances comically until the end of its…"],
["Planar Ally", 6, "Conjuration", "C", "10 min", "60 ft", "You beseech an otherworldly entity for aid. The being must be known to you: a god, a demon prince, or some other being of cosmic power. That entity…"],
["Programmed Illusion", 6, "Illusion", "BW", "Action", "120 ft", "You create an illusion of an object, a creature, or some other visible phenomenon within range that activates when a specific trigger occurs. The…"],
["Sunbeam", 6, "Evocation", "CDSW", "Action", "Self (60-ft line)", "You launch a sunbeam in a 5-foot-wide, 60-foot-long Line [Area of Effect]. Each creature in the Line [Area of Effect] makes a Constitution saving…"],
["Transport via Plants", 6, "Conjuration", "D", "Action", "10 ft", "This spell creates a magical link between a Large or larger inanimate plant within range and another plant, at any distance, on the same plane of…"],
["True Seeing", 6, "Divination", "BCSKW", "Action", "Touch", "For the duration, the willing creature you touch has Truesight with a range of 120 feet."],
["Wall of Ice", 6, "Evocation", "W", "Action", "120 ft", "You create a wall of ice on a solid surface within range. You can form it into a hemispherical dome or a globe with a radius of up to 10 feet, or you…"],
["Wall of Thorns", 6, "Conjuration", "D", "Action", "120 ft", "You create a wall of tangled brush bristling with needle-sharp thorns. The wall appears within range on a solid surface and lasts for the duration.…"],
["Wind Walk", 6, "Transmutation", "D", "1 min", "30 ft", "You and up to ten willing creatures of your choice within range assume gaseous forms for the duration, appearing as wisps of cloud. While in this…"],
["Word of Recall", 6, "Conjuration", "C", "Action", "5 ft", "You and up to five willing creatures within 5 feet of you instantly teleport to a previously designated sanctuary. You and any creatures that…"],
["Conjure Celestial", 7, "Conjuration", "C", "Action", "90 ft", "You conjure a spirit from the Upper Planes, which manifests as a pillar of light in a 10-foot-radius, 40-foot-high Cylinder [Area of Effect] centered…"],
["Delayed Blast Fireball", 7, "Evocation", "SW", "Action", "150 ft", "A beam of yellow light flashes from you, then condenses at a chosen point within range as a glowing bead for the duration. When the spell ends, the…"],
["Divine Word", 7, "Evocation", "C", "Bonus", "30 ft", "You utter a word imbued with power from the Upper Planes. Each creature of your choice in range makes a Charisma saving throw. On a failed save, a…"],
["Etherealness", 7, "Conjuration", "BCSKW", "Action", "Self", "You step into the border regions of the Ethereal Plane, where it overlaps with your current plane. You remain in the Border Ethereal for the…"],
["Finger of Death", 7, "Necromancy", "SKW", "Action", "60 ft", "You unleash negative energy toward a creature you can see within range. The target makes a Constitution saving throw, taking 7d8 + 30 Necrotic damage…"],
["Fire Storm", 7, "Evocation", "CDS", "Action", "150 ft", "A storm of fire appears within range. The area of the storm consists of up to ten 10-foot Cubes, which you arrange as you like. Each Cube [Area of…"],
["Forcecage", 7, "Evocation", "BKW", "Action", "100 ft", "An immobile, Invisible, Cube [Area of Effect]-shaped prison composed of magical force springs into existence around an area you choose within range.…"],
["Mirage Arcane", 7, "Illusion", "BDW", "10 min", "Sight", "You make terrain in an area up to 1 mile square look, sound, smell, and even feel like some other sort of terrain. Open fields or a road could be…"],
["Mordenkainen's Magnificent Mansion", 7, "Conjuration", "BW", "1 min", "300 ft", "You conjure a shimmering door in range that lasts for the duration. The door leads to an extradimensional dwelling and is 5 feet wide and 10 feet…"],
["Mordenkainen's Sword", 7, "Evocation", "BW", "Action", "90 ft", "You create a spectral sword that hovers within range. It lasts for the duration."],
["Plane Shift", 7, "Conjuration", "CDSKW", "Action", "Touch", "You and up to eight willing creatures who link hands in a circle are transported to a different plane of existence. You can specify a target…"],
["Prismatic Spray", 7, "Evocation", "BSW", "Action", "Self (60-ft cone)", "Eight rays of light flash from you in a 60-foot Cone [Area of Effect]. Each creature in the Cone [Area of Effect] makes a Dexterity saving throw. For…"],
["Project Image", 7, "Illusion", "BW", "Action", "500 miles", "You create an illusory copy of yourself that lasts for the duration. The copy can appear at any location within range that you have seen before,…"],
["Regenerate", 7, "Transmutation", "BCD", "1 min", "Touch", "A creature you touch regains 4d8 + 15 Hit Points. For the duration, the target regains 1 Hit Points at the start of each of its turns, and any…"],
["Resurrection", 7, "Necromancy", "BC", "1 hour", "Touch", "With a touch, you revive a dead creature that has been dead for no more than a century, didn't die of old age, and wasn't Undead when it died."],
["Reverse Gravity", 7, "Transmutation", "DSW", "Action", "100 ft", "This spell reverses gravity in a 50-foot-radius, 100-foot high Cylinder [Area of Effect] centered on a point within range. All creatures and objects…"],
["Sequester", 7, "Transmutation", "W", "Action", "Touch", "With a touch, you magically sequester an object or a willing creature. For the duration, the target has the Invisible condition and can't be targeted…"],
["Simulacrum", 7, "Illusion", "W", "12 hours", "Touch", "You create a simulacrum of one Beast or Humanoid that is within 10 feet of you for the entire casting of the spell. You finish the casting by…"],
["Symbol", 7, "Abjuration", "BCDW", "1 min", "Touch", "You inscribe a harmful glyph either on a surface (such as a section of floor or wall) or within an object that can be closed (such as a book or…"],
["Teleport", 7, "Conjuration", "BSW", "Action", "10 ft", "This spell instantly transports you and up to eight willing creatures that you can see within range, or a single object that you can see within…"],
["Animal Shapes", 8, "Transmutation", "D", "Action", "30 ft", "Choose any number of willing creatures that you can see within range. Each target shape-shifts into a Large or smaller Beast of your choice that has…"],
["Antimagic Field", 8, "Abjuration", "CW", "Action", "Self (10-ft emanation)", "An aura of antimagic surrounds you in a 10-foot Emanation [Area of Effect]. No one can cast spells, take Magic actions, or create other magical…"],
["Antipathy/Sympathy", 8, "Enchantment", "BDW", "1 hour", "60 ft", "As you cast the spell, choose whether it creates antipathy or sympathy, and target one creature or object that is Huge or smaller. Then specify a…"],
["Befuddlement", 8, "Enchantment", "BDKW", "Action", "150 ft", "You blast the mind of a creature that you can see within range. The target makes an Intelligence saving throw."],
["Clone", 8, "Necromancy", "W", "1 hour", "Touch", "You touch a creature or at least 1 cubic inch of its flesh. An inert duplicate of that creature forms inside the vessel used in the spell's casting…"],
["Control Weather", 8, "Transmutation", "CDW", "10 min", "Self (5-ft sphere)", "You take control of the weather within 5 miles of you for the duration. You must be outdoors to cast this spell, and it ends early if you go indoors."],
["Demiplane", 8, "Conjuration", "SKW", "Action", "60 ft", "You create a shadowy Medium door on a flat solid surface that you can see within range. This door can be opened and closed, and it leads to a…"],
["Dominate Monster", 8, "Enchantment", "BSKW", "Action", "60 ft", "One creature you can see within range must succeed on a Wisdom saving throw or have the Charmed condition for the duration. The target has Advantage…"],
["Earthquake", 8, "Transmutation", "CDS", "Action", "500 ft", "Choose a point on the ground that you can see within range. For the duration, an intense tremor rips through the ground in a 100-foot-radius circle…"],
["Glibness", 8, "Enchantment", "BK", "Action", "Self", "Until the spell ends, when you make a Charisma check, you can replace the number you roll with a 15. Additionally, no matter what you say, magic that…"],
["Holy Aura", 8, "Abjuration", "C", "Action", "Self (30-ft emanation)", "For the duration, you emit an aura in a 30-foot Emanation [Area of Effect]. While in the aura, creatures of your choice have Advantage on all saving…"],
["Incendiary Cloud", 8, "Conjuration", "DSW", "Action", "150 ft", "A swirling cloud of embers and smoke fills a 20-foot-radius Sphere [Area of Effect] centered on a point within range. The cloud's area is Heavily…"],
["Maze", 8, "Conjuration", "W", "Action", "60 ft", "You banish a creature that you can see within range into a labyrinthine demiplane. The target remains there for the duration or until it escapes the…"],
["Mind Blank", 8, "Abjuration", "BW", "Action", "Touch", "Until the spell ends, one willing creature you touch has Immunity to Psychic damage and the Charmed condition. The target is also unaffected by…"],
["Power Word Stun", 8, "Enchantment", "BSKW", "Action", "60 ft", "You overwhelm the mind of one creature you can see within range. If the target has 150 Hit Points or fewer, it has the Stunned condition. Otherwise,…"],
["Sunburst", 8, "Evocation", "CDSW", "Action", "150 ft", "Brilliant sunlight flashes in a 60-foot-radius Sphere [Area of Effect] centered on a point you choose within range. Each creature in the Sphere [Area…"],
["Tsunami", 8, "Conjuration", "D", "1 min", "1 mile", "A wall of water springs into existence at a point you choose within range. You can make the wall up to 300 feet long, 300 feet high, and 50 feet…"],
["Astral Projection", 9, "Necromancy", "CKW", "1 hour", "10 ft", "You and up to eight willing creatures within range project your astral bodies into the Astral Plane (the spell ends instantly if you are already on…"],
["Foresight", 9, "Divination", "BDKW", "1 min", "Touch", "You touch a willing creature and bestow a limited ability to see into the immediate future. For the duration, the target has Advantage on D20 Test,…"],
["Gate", 9, "Conjuration", "CSKW", "Action", "60 ft", "You conjure a portal linking an unoccupied space you can see within range to a precise location on a different plane of existence. The portal is a…"],
["Imprisonment", 9, "Abjuration", "KW", "1 min", "30 ft", "You create a magical restraint to hold a creature that you can see within range. The target must make a Wisdom saving throw. On a successful save,…"],
["Mass Heal", 9, "Abjuration", "C", "Action", "60 ft", "A flood of healing energy flows from you into creatures around you. You restore up to 700 Hit Points, divided as you choose among any number of…"],
["Meteor Swarm", 9, "Evocation", "SW", "Action", "1 mile", "Blazing orbs of fire plummet to the ground at four different points you can see within range. Each creature in a 40-foot-radius Sphere [Area of…"],
["Power Word Heal", 9, "Enchantment", "BC", "Action", "60 ft", "A wave of healing energy washes over one creature you can see within range. The target regains all its Hit Points. If the creature has the Charmed,…"],
["Power Word Kill", 9, "Enchantment", "BSKW", "Action", "60 ft", "You compel one creature you can see within range to die. If the target has 100 Hit Points or fewer, it dies. Otherwise, it takes 12d12 Psychic damage."],
["Prismatic Wall", 9, "Abjuration", "BW", "Action", "60 ft", "A shimmering, multicolored plane of light forms a vertical opaque wall—up to 90 feet long, 30 feet high, and 1 inch thick—centered on a point within…"],
["Shapechange", 9, "Transmutation", "DW", "Action", "Self", "You shape-shift into another creature for the duration or until you take a Magic action to shape-shift into a different eligible form. The new form…"],
["Storm of Vengeance", 9, "Conjuration", "D", "Action", "1 mile", "A churning storm cloud forms for the duration, centered on a point within range and spreading to a radius of 300 feet. Each creature under the cloud…"],
["Time Stop", 9, "Transmutation", "SW", "Action", "Self", "You briefly stop the flow of time for everyone but yourself. No time passes for other creatures, while you take 1d4 + 1 turns in a row, during which…"],
["True Polymorph", 9, "Transmutation", "BKW", "Action", "30 ft", "Choose one creature or nonmagical object that you can see within range. The creature shape-shifts into a different creature or a nonmagical object,…"],
["True Resurrection", 9, "Necromancy", "CD", "1 hour", "Touch", "You touch a creature that has been dead for no longer than 200 years and that died for any reason except old age. The creature is revived with all…"],
["Weird", 9, "Illusion", "KW", "Action", "120 ft", "You try to create illusory terrors in others' minds. Each creature of your choice in a 30-foot-radius Sphere [Area of Effect] centered on a point…"],
["Wish", 9, "Conjuration", "SW", "Action", "Self", "Wish is the mightiest spell a mortal can cast. By simply speaking aloud, you can alter reality itself."]
];

/* Classes — SRD 5.2 (2024). caster: full | half | pact | none. key = spell list letter */
let CLASSES = [
{ name:"Barbarian", die:12, saves:["str","con"], caster:"none", armor:"Light & Medium armor, Shields", weapons:"Simple & Martial weapons",
  skills:{n:2, list:["Animal Handling","Athletics","Intimidation","Nature","Perception","Survival"]},
  gear:"Greataxe, 4 handaxes, explorer's pack, 15 GP — or 75 GP",
  sub:{name:"Path of the Berserker", lvl:3, d:"Frenzy: extra damage dice while Raging and Reckless."},
  feats:[[1,"Rage (2/long rest, +2 dmg, resist B/P/S)"],[1,"Unarmored Defense (AC 10 + Dex + Con)"],[1,"Weapon Mastery (2 weapons)"],[2,"Danger Sense"],[2,"Reckless Attack"],[3,"Subclass"],[3,"Primal Knowledge"],[4,"ASI or Feat"],[5,"Extra Attack"],[5,"Fast Movement (+10 ft)"],[7,"Feral Instinct"],[7,"Instinctive Pounce"],[8,"ASI or Feat"],[9,"Brutal Strike"],[11,"Relentless Rage"],[12,"ASI or Feat"],[13,"Improved Brutal Strike"],[15,"Persistent Rage"],[16,"ASI or Feat"],[17,"Improved Brutal Strike (2 dice)"],[18,"Indomitable Might"],[19,"Epic Boon"],[20,"Primal Champion (+4 Str & Con, max 25)"]] },
{ name:"Bard", die:8, saves:["dex","cha"], caster:"full", key:"B", castAbil:"cha", prepared:true,
  armor:"Light armor", weapons:"Simple weapons", skills:{n:3, list:SKILLS.map(s=>s[0])},
  gear:"Leather armor, 2 daggers, musical instrument, entertainer's pack, 19 GP — or 90 GP",
  sub:{name:"College of Lore", lvl:3, d:"Cutting Words, bonus proficiencies, Magical Discoveries."},
  feats:[[1,"Bardic Inspiration (d6)"],[1,"Spellcasting (Charisma)"],[2,"Expertise (2 skills)"],[2,"Jack of All Trades"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Font of Inspiration"],[7,"Countercharm"],[8,"ASI or Feat"],[9,"Expertise (2 more)"],[10,"Magical Secrets"],[12,"ASI or Feat"],[16,"ASI or Feat"],[18,"Superior Inspiration"],[19,"Epic Boon"],[20,"Words of Creation"]] },
{ name:"Cleric", die:8, saves:["wis","cha"], caster:"full", key:"C", castAbil:"wis", prepared:true,
  armor:"Light & Medium armor, Shields", weapons:"Simple weapons", skills:{n:2, list:["History","Insight","Medicine","Persuasion","Religion"]},
  gear:"Chain shirt, shield, mace, holy symbol, priest's pack, 7 GP — or 110 GP",
  sub:{name:"Life Domain", lvl:3, d:"Disciple of Life: bonus healing; Preserve Life Channel Divinity."},
  feats:[[1,"Spellcasting (Wisdom)"],[1,"Divine Order (Protector or Thaumaturge)"],[2,"Channel Divinity (Divine Spark / Turn Undead)"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Sear Undead"],[7,"Blessed Strikes"],[8,"ASI or Feat"],[10,"Divine Intervention"],[12,"ASI or Feat"],[14,"Improved Blessed Strikes"],[16,"ASI or Feat"],[19,"Epic Boon"],[20,"Greater Divine Intervention"]] },
{ name:"Druid", die:8, saves:["int","wis"], caster:"full", key:"D", castAbil:"wis", prepared:true,
  armor:"Light armor, Shields", weapons:"Simple weapons", skills:{n:2, list:["Arcana","Animal Handling","Insight","Medicine","Nature","Perception","Religion","Survival"]},
  gear:"Leather armor, shield, sickle, druidic focus, explorer's pack, herbalism kit, 9 GP — or 50 GP",
  sub:{name:"Circle of the Land", lvl:3, d:"Land's Aid; circle spells by chosen terrain."},
  feats:[[1,"Spellcasting (Wisdom)"],[1,"Druidic"],[1,"Primal Order"],[2,"Wild Shape"],[2,"Wild Companion"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Wild Resurgence"],[7,"Elemental Fury"],[8,"ASI or Feat"],[12,"ASI or Feat"],[15,"Improved Elemental Fury"],[16,"ASI or Feat"],[18,"Beast Spells"],[19,"Epic Boon"],[20,"Archdruid"]] },
{ name:"Fighter", die:10, saves:["str","con"], caster:"none",
  armor:"All armor, Shields", weapons:"Simple & Martial weapons", skills:{n:2, list:["Acrobatics","Animal Handling","Athletics","History","Insight","Intimidation","Persuasion","Perception","Survival"]},
  gear:"Chain mail, greatsword, flail, 8 javelins, dungeoneer's pack, 4 GP — or 155 GP",
  sub:{name:"Champion", lvl:3, d:"Improved Critical (crit on 19–20), Remarkable Athlete."},
  feats:[[1,"Fighting Style"],[1,"Second Wind (1d10+level)"],[1,"Weapon Mastery (3 weapons)"],[2,"Action Surge"],[2,"Tactical Mind"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Extra Attack"],[5,"Tactical Shift"],[6,"ASI or Feat"],[8,"ASI or Feat"],[9,"Indomitable"],[9,"Tactical Master"],[11,"Two Extra Attacks"],[12,"ASI or Feat"],[13,"Indomitable (2 uses)"],[13,"Studied Attacks"],[14,"ASI or Feat"],[16,"ASI or Feat"],[17,"Action Surge (2 uses)"],[19,"Epic Boon"],[20,"Three Extra Attacks"]] },
{ name:"Monk", die:8, saves:["str","dex"], caster:"none",
  armor:"None", weapons:"Simple weapons, Martial weapons with Light property", skills:{n:2, list:["Acrobatics","Athletics","History","Insight","Religion","Stealth"]},
  gear:"Spear, 5 daggers, artisan's tools or instrument, explorer's pack, 11 GP — or 50 GP",
  sub:{name:"Warrior of the Open Hand", lvl:3, d:"Open Hand Technique: addle, push, or topple with Flurry."},
  feats:[[1,"Martial Arts (1d6)"],[1,"Unarmored Defense (AC 10 + Dex + Wis)"],[2,"Monk's Focus (Flurry, Patient Defense, Step of the Wind)"],[2,"Unarmored Movement (+10 ft)"],[2,"Uncanny Metabolism"],[3,"Subclass"],[3,"Deflect Attacks"],[4,"ASI or Feat"],[4,"Slow Fall"],[5,"Extra Attack"],[5,"Stunning Strike"],[6,"Empowered Strikes"],[7,"Evasion"],[8,"ASI or Feat"],[9,"Acrobatic Movement"],[10,"Heightened Focus"],[10,"Self-Restoration"],[12,"ASI or Feat"],[13,"Deflect Energy"],[14,"Disciplined Survivor"],[15,"Perfect Focus"],[16,"ASI or Feat"],[18,"Superior Defense"],[19,"Epic Boon"],[20,"Body and Mind (+4 Dex & Wis)"]] },
{ name:"Paladin", die:10, saves:["wis","cha"], caster:"half", key:"P", castAbil:"cha", prepared:true,
  armor:"All armor, Shields", weapons:"Simple & Martial weapons", skills:{n:2, list:["Athletics","Insight","Intimidation","Medicine","Persuasion","Religion"]},
  gear:"Chain mail, shield, longsword, 6 javelins, holy symbol, priest's pack, 9 GP — or 150 GP",
  sub:{name:"Oath of Devotion", lvl:3, d:"Sacred Weapon; protection from corruption and tyranny."},
  feats:[[1,"Lay On Hands (5 × level HP pool)"],[1,"Spellcasting (Charisma)"],[1,"Weapon Mastery (2 weapons)"],[2,"Fighting Style"],[2,"Paladin's Smite (Divine Smite)"],[3,"Subclass"],[3,"Channel Divinity"],[4,"ASI or Feat"],[5,"Extra Attack"],[5,"Faithful Steed"],[6,"Aura of Protection"],[8,"ASI or Feat"],[9,"Abjure Foes"],[10,"Aura of Courage"],[11,"Radiant Strikes"],[12,"ASI or Feat"],[14,"Restoring Touch"],[16,"ASI or Feat"],[18,"Aura Expansion (30 ft)"],[19,"Epic Boon"],[20,"Subclass capstone"]] },
{ name:"Ranger", die:10, saves:["str","dex"], caster:"half", key:"R", castAbil:"wis", prepared:true,
  armor:"Light & Medium armor, Shields", weapons:"Simple & Martial weapons", skills:{n:3, list:["Animal Handling","Athletics","Insight","Investigation","Nature","Perception","Stealth","Survival"]},
  gear:"Studded leather, scimitar, shortsword, longbow, 20 arrows, quiver, druidic focus, explorer's pack, 7 GP — or 150 GP",
  sub:{name:"Hunter", lvl:3, d:"Hunter's Lore + Hunter's Prey (Colossus Slayer or Horde Breaker)."},
  feats:[[1,"Spellcasting (Wisdom)"],[1,"Favored Enemy (Hunter's Mark)"],[1,"Weapon Mastery (2 weapons)"],[2,"Deft Explorer"],[2,"Fighting Style"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Extra Attack"],[6,"Roving (+10 ft, Climb & Swim Speed)"],[8,"ASI or Feat"],[9,"Expertise (2 skills)"],[10,"Tireless"],[12,"ASI or Feat"],[13,"Relentless Hunter"],[14,"Nature's Veil"],[16,"ASI or Feat"],[17,"Precise Hunter"],[18,"Feral Senses"],[19,"Epic Boon"],[20,"Foe Slayer"]] },
{ name:"Rogue", die:8, saves:["dex","int"], caster:"none",
  armor:"Light armor", weapons:"Simple weapons, Martial weapons with Finesse or Light", skills:{n:4, list:["Acrobatics","Athletics","Deception","Insight","Intimidation","Investigation","Perception","Persuasion","Sleight of Hand","Stealth"]},
  gear:"Leather armor, 2 daggers, shortsword, shortbow, 20 arrows, thieves' tools, burglar's pack, 8 GP — or 100 GP",
  sub:{name:"Thief", lvl:3, d:"Fast Hands (bonus-action Sleight of Hand/tools) and Second-Story Work."},
  feats:[[1,"Sneak Attack (1d6, scales every odd level)"],[1,"Expertise (2 skills)"],[1,"Thieves' Cant"],[1,"Weapon Mastery (2 weapons)"],[2,"Cunning Action"],[3,"Subclass"],[3,"Steady Aim"],[4,"ASI or Feat"],[5,"Cunning Strike"],[5,"Uncanny Dodge"],[6,"Expertise (2 more)"],[7,"Evasion"],[7,"Reliable Talent"],[8,"ASI or Feat"],[10,"ASI or Feat"],[11,"Improved Cunning Strike"],[12,"ASI or Feat"],[14,"Devious Strikes"],[15,"Slippery Mind"],[16,"ASI or Feat"],[18,"Elusive"],[19,"Epic Boon"],[20,"Stroke of Luck"]] },
{ name:"Sorcerer", die:6, saves:["con","cha"], caster:"full", key:"S", castAbil:"cha", prepared:true,
  armor:"None", weapons:"Simple weapons", skills:{n:2, list:["Arcana","Deception","Insight","Intimidation","Persuasion","Religion"]},
  gear:"Spear, 2 daggers, arcane focus, dungeoneer's pack, 28 GP — or 50 GP",
  sub:{name:"Draconic Sorcery", lvl:3, d:"Draconic Resilience (AC 10+Dex+Cha, +HP); elemental affinity."},
  feats:[[1,"Spellcasting (Charisma)"],[1,"Innate Sorcery"],[2,"Font of Magic (Sorcery Points)"],[2,"Metamagic (2 options)"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Sorcerous Restoration"],[7,"Sorcery Incarnate"],[8,"ASI or Feat"],[10,"Metamagic (3rd option)"],[12,"ASI or Feat"],[16,"ASI or Feat"],[17,"Metamagic (4th option)"],[19,"Epic Boon"],[20,"Arcane Apotheosis"]] },
{ name:"Warlock", die:8, saves:["wis","cha"], caster:"pact", key:"K", castAbil:"cha", prepared:true,
  armor:"Light armor", weapons:"Simple weapons", skills:{n:2, list:["Arcana","Deception","History","Intimidation","Investigation","Nature","Religion"]},
  gear:"Leather armor, sickle, 2 daggers, arcane focus, book of occult lore, scholar's pack, 15 GP — or 100 GP",
  sub:{name:"Fiend Patron", lvl:3, d:"Dark One's Blessing: temp HP when you drop a foe."},
  feats:[[1,"Pact Magic (Charisma)"],[1,"Eldritch Invocations (1)"],[2,"Magical Cunning"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Invocations (more known)"],[8,"ASI or Feat"],[9,"Contact Patron"],[11,"Mystic Arcanum (level 6)"],[12,"ASI or Feat"],[13,"Mystic Arcanum (level 7)"],[15,"Mystic Arcanum (level 8)"],[16,"ASI or Feat"],[17,"Mystic Arcanum (level 9)"],[19,"Epic Boon"],[20,"Eldritch Master"]] },
{ name:"Wizard", die:6, saves:["int","wis"], caster:"full", key:"W", castAbil:"int", prepared:true,
  armor:"None", weapons:"Simple weapons", skills:{n:2, list:["Arcana","History","Insight","Investigation","Medicine","Nature","Religion"]},
  gear:"2 daggers, arcane focus (quarterstaff), robe, spellbook, scholar's pack, 5 GP — or 55 GP",
  sub:{name:"Evoker", lvl:3, d:"Sculpt Spells: shield allies from your evocations."},
  feats:[[1,"Spellcasting (Intelligence)"],[1,"Ritual Adept"],[1,"Arcane Recovery"],[2,"Scholar"],[3,"Subclass"],[4,"ASI or Feat"],[5,"Memorize Spell"],[8,"ASI or Feat"],[12,"ASI or Feat"],[16,"ASI or Feat"],[18,"Spell Mastery"],[19,"Epic Boon"],[20,"Signature Spells"]] },
];

/* ============ HELPERS ============ */
const mod = (s) => Math.floor((s - 10) / 2);
const fmtMod = (m) => (m >= 0 ? "+" + m : "" + m);
const profBonus = (lvl) => 2 + Math.floor((lvl - 1) / 4);
const roll = (d) => Math.floor(Math.random() * d) + 1;
const ASI_LEVELS = [4, 8, 12, 16, 19];

function maxSpellLevel(cls, lvl) {
  if (cls.caster === "full") return FULL_SLOTS[lvl].length;
  if (cls.caster === "half") return HALF_SLOTS[lvl].length;
  if (cls.caster === "pact") return PACT[lvl][1];
  return 0;
}
function slotsFor(cls, lvl) {
  if (cls.caster === "full") return FULL_SLOTS[lvl];
  if (cls.caster === "half") return HALF_SLOTS[lvl];
  return [];
}
function calcMaxHP(c) {
  const die = c.hitDie || 8;
  const conM = mod(Math.min(20, c.abilities.con + (c.asiBonus?.con || 0) + (c.bgBonus?.con || 0)));
  let hp = die + conM + (c.hpRolls || []).reduce((a, r) => a + r + conM, 0);
  if (c.species === "Dwarf") hp += c.level;
  if ((c.feats || []).includes("Tough")) hp += 2 * c.level;
  return Math.max(1, hp);
}
function finalAbility(c, a) {
  let v = c.abilities[a] + (c.asiBonus?.[a] || 0) + (c.bgBonus?.[a] || 0);
  return Math.min(20, v);
}
function calcAC(c) {
  const dexM = mod(finalAbility(c, "dex"));
  const armor = ARMORS.find((x) => x.name === c.armor);
  let ac;
  if (!armor) {
    if (c.className === "Barbarian") ac = 10 + dexM + mod(finalAbility(c, "con"));
    else if (c.className === "Monk") ac = 10 + dexM + mod(finalAbility(c, "wis"));
    else ac = 10 + dexM;
  } else {
    ac = armor.ac + (armor.dex ? (armor.cap != null ? Math.min(dexM, armor.cap) : dexM) : 0);
  }
  return ac + (c.shield ? 2 : 0);
}

/* ============ THEME ============ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap');
:root{--bg:#15121a;--panel:#1f1a26;--panel2:#282132;--line:#3a3147;--gold:#d4a843;--goldim:#8a6f2f;--crimson:#c14b63;--arcane:#9b8ff2;--text:#ece5d8;--muted:#a299b3;}
*{box-sizing:border-box;margin:0}
.forge{min-height:100vh;background:var(--bg);color:var(--text);font-family:'Source Sans 3',system-ui,sans-serif;font-size:15px}
.forge h1,.forge h2,.forge h3,.dsp{font-family:'Cinzel',serif;letter-spacing:.03em}
.shell{max-width:1060px;margin:0 auto;padding:20px 16px 80px}
.topbar{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--line);margin-bottom:20px;flex-wrap:wrap}
.brand{font-family:'Cinzel',serif;font-weight:900;font-size:20px;color:var(--gold)}
.brand small{display:block;font-family:'Source Sans 3';font-weight:400;font-size:11px;color:var(--muted);letter-spacing:.18em;text-transform:uppercase}
.btn{background:var(--panel2);border:1px solid var(--line);color:var(--text);padding:8px 14px;border-radius:8px;cursor:pointer;font:600 13px 'Source Sans 3';transition:border-color .15s}
.btn:hover{border-color:var(--gold)}
.btn.gold{background:linear-gradient(180deg,#e2bb55,#b8902f);color:#241c08;border-color:#e2bb55}
.btn.crim{border-color:var(--crimson);color:var(--crimson)}
.btn.arc{border-color:var(--arcane);color:var(--arcane)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn.sm{padding:4px 10px;font-size:12px;border-radius:6px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px}
.steps{display:flex;gap:6px;margin:0 0 20px;flex-wrap:wrap}
.step{flex:1;min-width:90px;text-align:center;padding:9px 6px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--muted);font-size:12px;font-weight:600;cursor:pointer}
.step.on{border-color:var(--gold);color:var(--gold);background:#2a2310}
.step.done{color:var(--text);border-color:var(--goldim)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.card{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:12px;cursor:pointer;transition:all .15s}
.card:hover{border-color:var(--gold)}
.card.sel{border-color:var(--gold);background:#2a2310;box-shadow:0 0 0 1px var(--gold)}
.card h3{font-size:15px;color:var(--gold);margin-bottom:4px}
.card .mut{font-size:12px;color:var(--muted);line-height:1.45}
.gem{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 6px;text-align:center;position:relative;clip-path:polygon(12% 0,88% 0,100% 14%,100% 86%,88% 100%,12% 100%,0 86%,0 14%)}
.gem b{display:block;font-family:'Cinzel',serif;font-size:26px;color:var(--gold)}
.gem span{font-size:11px;letter-spacing:.14em;color:var(--muted);text-transform:uppercase}
.gem i{display:block;font-style:normal;font-size:13px;color:var(--text)}
.grid6{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
@media(max-width:640px){.grid6{grid-template-columns:repeat(3,1fr)}}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.lbl{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:6px;display:block}
.inp,select.inp,textarea.inp{background:var(--panel2);border:1px solid var(--line);color:var(--text);border-radius:8px;padding:8px 10px;font:14px 'Source Sans 3';width:100%}
.inp:focus{outline:2px solid var(--goldim)}
.pill{display:inline-block;background:var(--panel2);border:1px solid var(--line);border-radius:99px;padding:3px 10px;font-size:12px;color:var(--muted);margin:2px}
.pill.on{border-color:var(--arcane);color:var(--arcane)}
.hr{border:0;border-top:1px solid var(--line);margin:16px 0}
.sheetgrid{display:grid;grid-template-columns:2fr 1fr;gap:14px}
@media(max-width:760px){.sheetgrid{grid-template-columns:1fr}}
.stat{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center}
.stat b{font-family:'Cinzel',serif;font-size:22px;color:var(--text)}
.stat span{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);display:block}
.hpbar{height:10px;background:#34141d;border-radius:99px;overflow:hidden;border:1px solid var(--line)}
.hpfill{height:100%;background:linear-gradient(90deg,#8c2f44,var(--crimson));transition:width .3s}
.skl{display:flex;justify-content:space-between;padding:3px 8px;border-radius:6px;font-size:13px}
.skl.pf{background:#241f31;color:var(--arcane)}
.slot{width:18px;height:18px;border:1.5px solid var(--arcane);border-radius:4px;display:inline-block;margin:2px;cursor:pointer;transform:rotate(45deg)}
.slot.used{background:var(--arcane);opacity:.45}
.modal{position:fixed;inset:0;background:rgba(10,8,14,.78);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px}
.modal>div{background:var(--panel);border:1px solid var(--gold);border-radius:14px;padding:22px;max-width:560px;width:100%;max-height:88vh;overflow:auto}
.feat{padding:8px 10px;border-left:2px solid var(--goldim);margin-bottom:6px;background:var(--panel2);border-radius:0 8px 8px 0;font-size:13px}
.feat b{color:var(--gold)}
.spl{padding:7px 10px;border:1px solid var(--line);border-radius:8px;margin-bottom:6px;font-size:13px;background:var(--panel2)}
.spl b{color:var(--arcane)}
.spl .mut{color:var(--muted);font-size:12px}
table.tbl{width:100%;border-collapse:collapse;font-size:13px}
table.tbl td,table.tbl th{padding:5px 8px;border-bottom:1px solid var(--line);text-align:left}
table.tbl th{color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.1em}
@media print{
  .forge{background:#fff;color:#111}.noprint{display:none!important}
  .panel,.card,.stat,.gem,.spl,.feat{background:#fff;border-color:#bbb;color:#111}
  .gem b,.card h3,.brand,.stat b{color:#7a5a10}.skl.pf{background:#eee;color:#333}
  :root{--text:#111;--muted:#555}
}
`;

/* ============ STORAGE ============ */
const NS="characterforge:";
async function sGet(k){ try{ const r = localStorage.getItem(NS+k); return r ? JSON.parse(r) : null; }catch{ return null; } }
async function sSet(k,v){ try{ localStorage.setItem(NS+k, JSON.stringify(v)); }catch(e){ console.error(e); } }

function newCharacter(){
  return { id: Date.now().toString(36), name:"", level:1, className:null, species:null, background:null,
    abilities:{str:10,dex:10,con:10,int:10,wis:10,cha:10}, asiBonus:{}, bgBonus:{}, method:"array",
    skillsChosen:[], armor:null, shield:false, weaponsChosen:[], spells:[], feats:[], notes:"",
    hp:0, hpRolls:[], hitDiceUsed:0, slotsUsed:{}, pactUsed:0, alignment:"", subclass:null, homebrewTraits:[],
    tempHP:0, conditions:[], deathS:0, deathF:0, concentration:false, magicItems:[] };
}

/* ============ SMALL PARTS ============ */
function Field({label, children}){ return <div style={{flex:1,minWidth:140}}><span className="lbl">{label}</span>{children}</div>; }

function AbilityGems({c}){
  return <div className="grid6">
    {ABILITIES.map(a=>{ const v=finalAbility(c,a); return (
      <div className="gem" key={a}><span>{a.toUpperCase()}</span><b>{fmtMod(mod(v))}</b><i>{v}</i></div>);})}
  </div>;
}

/* ============ WIZARD STEPS ============ */
function StepClass({c,set}){
  return <div>
    <h2 style={{marginBottom:12}}>Choose a Class</h2>
    <div className="cards">
      {CLASSES.map(cl=>(
        <div key={cl.name} className={"card"+(c.className===cl.name?" sel":"")}
          onClick={()=>set({...c, className:cl.name, hitDie:cl.die, skillsChosen:[], spells:[], subclass:null})}>
          <h3>{cl.name}</h3>
          <div className="mut">d{cl.die} hit die · {cl.caster==="none"?"Martial":cl.caster==="pact"?"Pact Magic":cl.caster+" caster"}</div>
          <div className="mut">Saves: {cl.saves.map(s=>s.toUpperCase()).join(", ")}</div>
        </div>))}
    </div>
    {c.className && (()=>{ const cl=CLASSES.find(x=>x.name===c.className); return (
      <div className="panel" style={{marginTop:14}}>
        <h3 style={{color:"var(--gold)"}}>{cl.name}</h3>
        <p className="mut" style={{fontSize:13,color:"var(--muted)",margin:"6px 0"}}>Armor: {cl.armor} · Weapons: {cl.weapons}</p>
        <span className="lbl">Choose {cl.skills.n} skills</span>
        <div>{cl.skills.list.map(s=>(
          <span key={s} className={"pill"+(c.skillsChosen.includes(s)?" on":"")} style={{cursor:"pointer"}}
            onClick={()=>{ const has=c.skillsChosen.includes(s);
              if(has) set({...c, skillsChosen:c.skillsChosen.filter(x=>x!==s)});
              else if(c.skillsChosen.length<cl.skills.n) set({...c, skillsChosen:[...c.skillsChosen,s]}); }}>{s}</span>))}
        </div>
        <div style={{marginTop:10,fontSize:13,color:"var(--muted)"}}>Level 1 features: {cl.feats.filter(f=>f[0]===1).map(f=>f[1]).join(" · ")}</div>
      </div>);})()}
  </div>;
}

function StepOrigin({c,set,homebrew}){
  const allSpecies=[...SPECIES, ...(homebrew.species||[])];
  const allBg=[...BACKGROUNDS, ...(homebrew.backgrounds||[])];
  const bg=allBg.find(b=>b.name===c.background);
  const assigned=Object.values(c.bgBonus).reduce((a,b)=>a+b,0);
  return <div>
    <h2 style={{marginBottom:12}}>Origin — Species & Background</h2>
    <span className="lbl">Species</span>
    <div className="cards" style={{marginBottom:18}}>
      {allSpecies.map(s=>(
        <div key={s.name} className={"card"+(c.species===s.name?" sel":"")} onClick={()=>set({...c, species:s.name})}>
          <h3>{s.name}</h3><div className="mut">{s.size} · {s.speed} ft</div>
          <div className="mut">{s.traits.slice(0,2).join(" · ")}…</div>
        </div>))}
    </div>
    <span className="lbl">Background (grants ability bonuses + an Origin feat)</span>
    <div className="cards">
      {allBg.map(b=>(
        <div key={b.name} className={"card"+(c.background===b.name?" sel":"")}
          onClick={()=>set({...c, background:b.name, bgBonus:{}, feats:[b.feat]})}>
          <h3>{b.name}</h3>
          <div className="mut">{b.abil.map(a=>a.toUpperCase()).join(" / ")}</div>
          <div className="mut">Feat: {b.feat} · {b.skills.join(", ")}</div>
        </div>))}
    </div>
    {bg && <div className="panel" style={{marginTop:14}}>
      <span className="lbl">Assign +2 / +1 (or +1 to each) across {bg.abil.map(a=>a.toUpperCase()).join(", ")} — {3-assigned} point{3-assigned!==1?"s":""} left</span>
      <div className="row">
        {bg.abil.map(a=>(
          <div key={a} className="stat" style={{flex:1}}>
            <span>{a.toUpperCase()}</span><b>+{c.bgBonus[a]||0}</b>
            <div className="row" style={{justifyContent:"center",gap:4,marginTop:4}}>
              <button className="btn sm" onClick={()=>{const v=c.bgBonus[a]||0; if(v>0) set({...c,bgBonus:{...c.bgBonus,[a]:v-1}});}}>−</button>
              <button className="btn sm" onClick={()=>{const v=c.bgBonus[a]||0; if(assigned<3 && v<2) set({...c,bgBonus:{...c.bgBonus,[a]:v+1}});}}>+</button>
            </div>
          </div>))}
      </div>
      <p style={{fontSize:12,color:"var(--muted)",marginTop:8}}>Gear: {bg.gear}</p>
    </div>}
  </div>;
}

function StepAbilities({c,set}){
  const total=ABILITIES.reduce((a,k)=>a+(PB_COST[c.abilities[k]]??99),0);
  const setA=(k,v)=>set({...c, abilities:{...c.abilities,[k]:v}});
  return <div>
    <h2 style={{marginBottom:12}}>Ability Scores</h2>
    <div className="row" style={{marginBottom:14}}>
      {["array","point","manual"].map(m=>(
        <button key={m} className={"btn"+(c.method===m?" gold":"")}
          onClick={()=>{ const base=m==="array"?{str:15,dex:14,con:13,int:12,wis:10,cha:8}:{str:8,dex:8,con:8,int:8,wis:8,cha:8};
            set({...c, method:m, abilities: m==="manual"?c.abilities:base}); }}>
          {m==="array"?"Standard Array":m==="point"?"Point Buy (27)":"Manual / Rolled"}</button>))}
    </div>
    {c.method==="point" && <p style={{marginBottom:10,color: total>27?"var(--crimson)":"var(--muted)"}}>Points spent: {total} / 27</p>}
    <div className="grid6">
      {ABILITIES.map(a=>(
        <div key={a} className="gem">
          <span>{a.toUpperCase()}</span>
          {c.method==="array" ?
            <select className="inp" style={{marginTop:6}} value={c.abilities[a]} onChange={e=>setA(a,+e.target.value)}>
              {[15,14,13,12,10,8].map(v=><option key={v} value={v}>{v}</option>)}
            </select> :
            <div className="row" style={{justifyContent:"center",gap:4,marginTop:4}}>
              <button className="btn sm" onClick={()=>setA(a,Math.max(c.method==="point"?8:3,c.abilities[a]-1))}>−</button>
              <b style={{fontSize:20}}>{c.abilities[a]}</b>
              <button className="btn sm" onClick={()=>setA(a,Math.min(c.method==="point"?15:18,c.abilities[a]+1))}>+</button>
            </div>}
          <i>{fmtMod(mod(c.abilities[a]+(c.bgBonus[a]||0)))} with background</i>
        </div>))}
    </div>
    {c.method==="array" && <p style={{fontSize:12,color:"var(--muted)",marginTop:10}}>Assign 15, 14, 13, 12, 10, 8 — duplicates highlighted by your DM's frown. Each value should be used once.</p>}
  </div>;
}

function StepEquipment({c,set}){
  const cls=CLASSES.find(x=>x.name===c.className);
  return <div>
    <h2 style={{marginBottom:12}}>Equipment</h2>
    {cls && <div className="feat"><b>Class starting gear:</b> {cls.gear}</div>}
    <div className="row" style={{marginTop:12}}>
      <Field label="Armor worn">
        <select className="inp" value={c.armor||""} onChange={e=>set({...c, armor:e.target.value||null})}>
          <option value="">None / Unarmored</option>
          {ARMORS.map(a=><option key={a.name} value={a.name}>{a.name} ({a.type}, AC {a.ac}{a.dex?(a.cap?` + Dex max ${a.cap}`:" + Dex"):""})</option>)}
        </select>
      </Field>
      <Field label="Shield">
        <button className={"btn"+(c.shield?" gold":"")} onClick={()=>set({...c, shield:!c.shield})}>{c.shield?"Equipped (+2 AC)":"No shield"}</button>
      </Field>
    </div>
    <span className="lbl" style={{marginTop:14}}>Weapons carried</span>
    <div>{WEAPONS.map(w=>(
      <span key={w[0]} className={"pill"+(c.weaponsChosen.includes(w[0])?" on":"")} style={{cursor:"pointer"}}
        onClick={()=>set({...c, weaponsChosen: c.weaponsChosen.includes(w[0]) ? c.weaponsChosen.filter(x=>x!==w[0]) : [...c.weaponsChosen,w[0]]})}>{w[0]}</span>))}
    </div>
    <div style={{marginTop:10,fontSize:13,color:"var(--text)"}}>Current AC preview: <b style={{color:"var(--gold)"}}>{calcAC({...c})}</b></div>
  </div>;
}

function SpellPicker({c,set,homebrew,max}){
  const cls=CLASSES.find(x=>x.name===c.className);
  const [flt,setFlt]=useState(""); const [lv,setLv]=useState("all");
  if(!cls||cls.caster==="none") return <p style={{color:"var(--muted)"}}>This class doesn't cast spells. Carry on, you beautiful brute.</p>;
  const cap=max??maxSpellLevel(cls,c.level);
  const all=[...SPELLS, ...(homebrew.spells||[])];
  const lim=spellLimits(cls,c.level);
  const cantCount=c.spells.filter(n=>{const sp=all.find(x=>x[0]===n); return sp&&sp[1]===0;}).length;
  const prepCount=c.spells.length-cantCount;
  const list=all.filter(s=>(s[3]||"").includes(cls.key)&&s[1]<=cap)
    .filter(s=>lv==="all"||s[1]===+lv)
    .filter(s=>s[0].toLowerCase().includes(flt.toLowerCase()));
  const toggle=(sp)=>{
    const has=c.spells.includes(sp[0]);
    if(has){ set({...c, spells:c.spells.filter(x=>x!==sp[0])}); return; }
    if(sp[1]===0 ? cantCount>=lim.cant : prepCount>=lim.prep) return;
    set({...c, spells:[...c.spells, sp[0]]});
  };
  return <div>
    <div className="row" style={{marginBottom:10}}>
      <input className="inp" style={{flex:2}} placeholder="Search spells…" value={flt} onChange={e=>setFlt(e.target.value)}/>
      <select className="inp" style={{flex:1}} value={lv} onChange={e=>setLv(e.target.value)}>
        <option value="all">All levels</option><option value="0">Cantrips</option>
        {Array.from({length:cap},(_,i)=><option key={i+1} value={i+1}>Level {i+1}</option>)}
      </select>
    </div>
    <p style={{fontSize:12,marginBottom:8}}>
      <span style={{color:cantCount>=lim.cant?"var(--gold)":"var(--muted)"}}>Cantrips {cantCount}/{lim.cant}</span>
      <span style={{color:"var(--muted)"}}> · </span>
      <span style={{color:prepCount>=lim.prep?"var(--gold)":"var(--muted)"}}>Prepared spells {prepCount}/{lim.prep}</span>
      <span style={{color:"var(--muted)"}}> · up to spell level {cap}. Tap to toggle.</span></p>
    <div style={{maxHeight:340,overflow:"auto"}}>
      {list.map(s=>(
        <div key={s[0]} className="spl" style={{cursor:"pointer",
            opacity: !c.spells.includes(s[0]) && (s[1]===0?cantCount>=lim.cant:prepCount>=lim.prep) ? .4 : 1,
            borderColor:c.spells.includes(s[0])?"var(--arcane)":"var(--line)"}}
          onClick={()=>toggle(s)}>
          <b>{s[0]}</b> <span className="mut">· {s[1]===0?"Cantrip":"Lv "+s[1]} {s[2]} · {s[4]} · {s[5]}</span>
          <div className="mut">{s[6]}</div>
        </div>))}
      {!list.length && <p style={{color:"var(--muted)"}}>No spells match. Try the homebrew importer for anything beyond the SRD.</p>}
    </div>
  </div>;
}

function StepDetails({c,set}){
  return <div>
    <h2 style={{marginBottom:12}}>Details</h2>
    <div className="row">
      <Field label="Character name">
        <div className="row" style={{flexWrap:"nowrap"}}>
          <input className="inp" value={c.name} onChange={e=>set({...c,name:e.target.value})} placeholder="e.g. Brennor Ironvale"/>
          <button className="btn" title="Random name" onClick={()=>set({...c,name:genName(c.species)})}>🎲</button>
        </div>
      </Field>
      <Field label="Alignment">
        <select className="inp" value={c.alignment} onChange={e=>set({...c,alignment:e.target.value})}>
          <option value="">—</option>
          {["Lawful Good","Neutral Good","Chaotic Good","Lawful Neutral","True Neutral","Chaotic Neutral","Lawful Evil","Neutral Evil","Chaotic Evil"].map(a=><option key={a}>{a}</option>)}
        </select>
      </Field>
    </div>
    <span className="lbl" style={{marginTop:12}}>Notes / backstory</span>
    <textarea className="inp" rows={5} value={c.notes} onChange={e=>set({...c,notes:e.target.value})}/>
  </div>;
}

/* ============ SHEET ============ */
function Sheet({c,set,homebrew,openModal,goCombat}){
  const cls=CLASSES.find(x=>x.name===c.className)||{};
  const sp=[...SPECIES,...(homebrew.species||[])].find(s=>s.name===c.species)||{traits:[],speed:30};
  const bg=[...BACKGROUNDS,...(homebrew.backgrounds||[])].find(b=>b.name===c.background)||{skills:[]};
  const pb=profBonus(c.level);
  const maxHP=calcMaxHP({...c, hitDie:cls.die});
  const ac=calcAC(c);
  const fin=a=>finalAbility(c,a);
  const profSkills=[...c.skillsChosen, ...bg.skills];
  const allFeats=[...FEATS, ...(homebrew.feats||[])];
  const slots=slotsFor(cls,c.level);
  const allSpells=[...SPELLS,...(homebrew.spells||[])];
  const castM = cls.castAbil ? mod(fin(cls.castAbil)) : 0;
  const features=(cls.feats||[]).filter(f=>f[0]<=c.level);
  const setHP=(v)=>set({...c, hp:Math.max(0,Math.min(maxHP,v))});

  return <div>
    <div className="panel" style={{marginBottom:14}}>
      <div className="row" style={{justifyContent:"space-between"}}>
        <div>
          <h1 style={{fontSize:26,color:"var(--gold)"}}>{c.name||"Unnamed Hero"}</h1>
          <p style={{color:"var(--muted)",fontSize:13}}>Level {c.level} {c.species} {c.className}{c.subclass?` (${c.subclass})`:""} · {c.background}{c.alignment?` · ${c.alignment}`:""}</p>
        </div>
        <div className="row noprint">
          <button className="btn crim" onClick={goCombat}>⚔ Combat Mode</button>
          <button className="btn gold" onClick={()=>openModal("levelup")}>Level Up ▲</button>
          <button className="btn arc" onClick={()=>openModal("shortrest")}>Short Rest</button>
          <button className="btn arc" onClick={()=>openModal("longrest")}>Long Rest</button>
        </div>
      </div>
      <hr className="hr"/>
      <AbilityGems c={c}/>
      <div className="row" style={{marginTop:12}}>
        {[["AC",ac],["Initiative",fmtMod(mod(fin("dex"))+((c.feats||[]).some(f=>f.startsWith("Alert"))?pb:0))],["Speed",sp.speed+" ft"],["Prof. Bonus","+"+pb],["Hit Dice",`${c.level-c.hitDiceUsed}/${c.level} d${cls.die}`]].map(([l,v])=>(
          <div className="stat" key={l} style={{flex:1,minWidth:90}}><span>{l}</span><b>{v}</b></div>))}
      </div>
      <div style={{marginTop:12}}>
        <div className="row" style={{justifyContent:"space-between",marginBottom:4}}>
          <span className="lbl" style={{margin:0}}>Hit Points — {c.hp} / {maxHP}</span>
          <div className="row noprint">
            <button className="btn sm crim" onClick={()=>setHP(c.hp-1)}>−1</button>
            <button className="btn sm crim" onClick={()=>setHP(c.hp-5)}>−5</button>
            <button className="btn sm" onClick={()=>setHP(c.hp+1)}>+1</button>
            <button className="btn sm" onClick={()=>setHP(c.hp+5)}>+5</button>
            <button className="btn sm gold" onClick={()=>setHP(maxHP)}>Full</button>
          </div>
        </div>
        <div className="hpbar"><div className="hpfill" style={{width:(maxHP?100*c.hp/maxHP:0)+"%"}}/></div>
      </div>
    </div>

    <div className="sheetgrid">
      <div>
        {cls.caster && cls.caster!=="none" && <div className="panel" style={{marginBottom:14}}>
          <h3 style={{color:"var(--arcane)"}}>Spellcasting — {ABIL_NAMES[cls.castAbil]}</h3>
          <p style={{fontSize:13,color:"var(--muted)",margin:"6px 0"}}>Spell save DC <b style={{color:"var(--text)"}}>{8+pb+castM}</b> · Attack <b style={{color:"var(--text)"}}>{fmtMod(pb+castM)}</b></p>
          {cls.caster==="pact" ?
            <div><span className="lbl">Pact slots (level {PACT[c.level][1]})</span>
              {Array.from({length:PACT[c.level][0]},(_,i)=>(
                <span key={i} className={"slot"+(i<c.pactUsed?" used":"")} onClick={()=>set({...c, pactUsed:i<c.pactUsed?i:i+1})}/>))}
            </div> :
            slots.map((n,li)=>(
              <div key={li} style={{marginBottom:4}}><span className="lbl" style={{display:"inline-block",width:70,margin:0}}>Level {li+1}</span>
                {Array.from({length:n},(_,i)=>(
                  <span key={i} className={"slot"+(i<(c.slotsUsed[li+1]||0)?" used":"")}
                    onClick={()=>{const u=c.slotsUsed[li+1]||0; set({...c, slotsUsed:{...c.slotsUsed,[li+1]: i<u?i:i+1}});}}/>))}
              </div>))}
          <hr className="hr"/>
          <span className="lbl">Prepared / known spells</span>
          {c.spells.length===0 && <p style={{color:"var(--muted)",fontSize:13}}>None yet — add some below.</p>}
          {c.spells.map(n=>{const s=allSpells.find(x=>x[0]===n); return s? (
            <div key={n} className="spl"><b>{s[0]}</b> <span className="mut">· {s[1]===0?"Cantrip":"Lv "+s[1]} · {s[4]} · {s[5]}</span><div className="mut">{s[6]}</div></div>):null;})}
          <details className="noprint" style={{marginTop:8}}>
            <summary style={{cursor:"pointer",color:"var(--arcane)",fontWeight:600}}>Add / remove spells</summary>
            <div style={{marginTop:8}}><SpellPicker c={c} set={set} homebrew={homebrew}/></div>
          </details>
        </div>}

        <div className="panel" style={{marginBottom:14}}>
          <h3 style={{color:"var(--gold)"}}>Features & Traits</h3>
          <div style={{marginTop:8}}>
            {features.map((f,i)=><div className="feat" key={i}><b>Lv {f[0]}</b> — {f[1]}{f[1]==="Subclass"&&c.subclass?`: ${c.subclass}`:""}</div>)}
            {sp.traits.map((t,i)=><div className="feat" key={"t"+i} style={{borderColor:"var(--arcane)"}}><b>{c.species}</b> — {t}</div>)}
            {(c.feats||[]).map((f,i)=>{const fd=allFeats.find(x=>x.name===f); return <div className="feat" key={"f"+i} style={{borderColor:"var(--crimson)"}}><b>Feat: {f}</b>{fd?` — ${fd.d}`:""}</div>;})}
            {(c.homebrewTraits||[]).map((t,i)=><div className="feat" key={"h"+i}><b>Homebrew</b> — {t}</div>)}
          </div>
        </div>

        <div className="panel">
          <h3 style={{color:"var(--gold)"}}>Equipment & Attacks</h3>
          <p style={{fontSize:13,color:"var(--muted)",margin:"6px 0"}}>{c.armor||"Unarmored"}{c.shield?" + Shield":""} · {(CLASSES.find(x=>x.name===c.className)||{}).gear||""}</p>
          {(c.magicItems||[]).length>0 && <div style={{marginBottom:8}}>
            {(c.magicItems||[]).map(n=>{const it=MAGIC_ITEMS.find(x=>x[0]===n); return (
              <div key={n} className="spl"><div className="row" style={{justifyContent:"space-between"}}>
                <span><b style={{color:"var(--gold)"}}>{n}</b>{it&&<span className="mut"> · {it[1]} {it[2]}{it[3]?" · attunement":""}</span>}</span>
                <button className="btn sm crim noprint" onClick={()=>set({...c, magicItems:c.magicItems.filter(x=>x!==n)})}>✕</button>
              </div>{it&&<div className="mut">{it[4]}</div>}</div>);})}
          </div>}
          {c.weaponsChosen.length>0 && <table className="tbl"><thead><tr><th>Weapon</th><th>Atk</th><th>Damage</th><th>Properties</th></tr></thead><tbody>
            {c.weaponsChosen.map(n=>{const w=WEAPONS.find(x=>x[0]===n); if(!w) return null;
              const fin_=w[2].includes("Finesse"), ranged=w[2].includes("Ammunition");
              const m=(fin_||ranged)?Math.max(mod(fin("dex")),fin_?mod(fin("str")):-99):mod(fin("str"));
              return <tr key={n}><td>{w[0]}</td><td>{fmtMod(m+pb)}</td><td>{w[1].split(" ")[0]}{fmtMod(m)} {w[1].split(" ")[1]}</td><td style={{color:"var(--muted)"}}>{w[2]}</td></tr>;})}
          </tbody></table>}
        </div>
      </div>

      <div>
        <div className="panel" style={{marginBottom:14}}>
          <h3 style={{color:"var(--gold)"}}>Saving Throws</h3>
          {ABILITIES.map(a=>{const p=(cls.saves||[]).includes(a); return (
            <div key={a} className={"skl"+(p?" pf":"")}><span>{ABIL_NAMES[a]}</span><b>{fmtMod(mod(fin(a))+(p?pb:0))}</b></div>);})}
        </div>
        <div className="panel" style={{marginBottom:14}}>
          <h3 style={{color:"var(--gold)"}}>Skills</h3>
          {SKILLS.map(([s,a])=>{const p=profSkills.includes(s); return (
            <div key={s} className={"skl"+(p?" pf":"")}><span>{s} <small style={{color:"var(--muted)"}}>({a.toUpperCase()})</small></span><b>{fmtMod(mod(fin(a))+(p?pb:0))}</b></div>);})}
        </div>
        <div className="panel">
          <h3 style={{color:"var(--gold)"}}>Notes</h3>
          <p style={{fontSize:13,whiteSpace:"pre-wrap",color:"var(--muted)"}}>{c.notes||"—"}</p>
        </div>
      </div>
    </div>
  </div>;
}

/* ============ MODALS ============ */
function LevelUpModal({c,set,close,homebrew}){
  const cls=CLASSES.find(x=>x.name===c.className);
  const next=c.level+1;
  const [hpMode,setHpMode]=useState("avg");
  const [rolled,setRolled]=useState(null);
  const [asi,setAsi]=useState("ASI"); const [b1,setB1]=useState("str"); const [b2,setB2]=useState("dex"); const [feat,setFeat]=useState("Tough");
  if(next>20) return <div className="modal"><div><h2>Level 20 reached</h2><p style={{margin:"10px 0",color:"var(--muted)"}}>Beyond here lies only Epic Boons and DM tears.</p><button className="btn gold" onClick={close}>Close</button></div></div>;
  const isASI=ASI_LEVELS.includes(next);
  const subOptions=[ {...cls.sub, native:true}, ...((homebrew.subclasses||[]).filter(x=>x.class===cls.name)) ].filter(x=>x&&x.name);
  const minSubLvl=Math.min(...subOptions.map(x=>x.lvl||3));
  const isSub=next===minSubLvl && !c.subclass;
  const [subPick,setSubPick]=useState(subOptions[0]?.name);
  const allFeats=[...FEATS,...(homebrew.feats||[])].filter(f=>f.type==="General"||f.type==="Origin"||(next>=19&&f.type==="Epic Boon"));
  const newFeatures=(cls.feats||[]).filter(f=>f[0]===next).map(f=>f[1]);
  const apply=()=>{
    const gain = hpMode==="avg" ? Math.floor(cls.die/2)+1 : (rolled ?? Math.floor(cls.die/2)+1);
    let nc={...c, level:next, hpRolls:[...c.hpRolls, gain]};
    if(isSub) nc.subclass=subPick||cls.sub.name;
    if(isASI){
      if(asi==="ASI"){ const ab={...nc.asiBonus}; if(b1===b2) ab[b1]=(ab[b1]||0)+2; else {ab[b1]=(ab[b1]||0)+1; ab[b2]=(ab[b2]||0)+1;} nc.asiBonus=ab; }
      else nc.feats=[...nc.feats, feat];
    }
    const newMax=calcMaxHP({...nc, hitDie:cls.die});
    nc.hp=Math.min(newMax, nc.hp + gain + mod(finalAbility(nc,"con")));
    set(nc); close();
  };
  return <div className="modal"><div>
    <h2 style={{color:"var(--gold)"}}>Level Up — {c.level} → {next}</h2>
    {newFeatures.length>0 && <div style={{margin:"10px 0"}}>{newFeatures.map((f,i)=><div className="feat" key={i}><b>New:</b> {f}</div>)}</div>}
    <span className="lbl">Hit points</span>
    <div className="row">
      <button className={"btn"+(hpMode==="avg"?" gold":"")} onClick={()=>setHpMode("avg")}>Average ({Math.floor(cls.die/2)+1})</button>
      <button className={"btn"+(hpMode==="roll"?" gold":"")} onClick={()=>{setHpMode("roll"); setRolled(roll(cls.die));}}>Roll d{cls.die}{hpMode==="roll"&&rolled?` → ${rolled}`:""}</button>
      {hpMode==="roll" && <button className="btn sm" onClick={()=>setRolled(roll(cls.die))}>Reroll (house rule!)</button>}
    </div>
    {isSub && <div style={{marginTop:12}}><span className="lbl">Subclass</span>
      {subOptions.map(o=>(
        <div key={o.name} className="feat" style={{cursor:"pointer",borderColor:subPick===o.name?"var(--gold)":"var(--goldim)"}} onClick={()=>setSubPick(o.name)}>
          <b>{subPick===o.name?"✦ ":""}{o.name}</b>{o.native?"":" (homebrew)"} — {o.d}
        </div>))}
    </div>}
    {isASI && <div style={{marginTop:12}}>
      <span className="lbl">Ability Score Improvement or Feat</span>
      <div className="row">
        <button className={"btn"+(asi==="ASI"?" gold":"")} onClick={()=>setAsi("ASI")}>ASI</button>
        <button className={"btn"+(asi==="feat"?" gold":"")} onClick={()=>setAsi("feat")}>Feat</button>
      </div>
      {asi==="ASI" ? <div className="row" style={{marginTop:8}}>
        <select className="inp" style={{flex:1}} value={b1} onChange={e=>setB1(e.target.value)}>{ABILITIES.map(a=><option key={a} value={a}>{ABIL_NAMES[a]} +1</option>)}</select>
        <select className="inp" style={{flex:1}} value={b2} onChange={e=>setB2(e.target.value)}>{ABILITIES.map(a=><option key={a} value={a}>{ABIL_NAMES[a]} +1</option>)}</select>
        <p style={{fontSize:12,color:"var(--muted)",width:"100%"}}>Pick the same ability twice for +2.</p>
      </div> :
      <select className="inp" style={{marginTop:8}} value={feat} onChange={e=>setFeat(e.target.value)}>
        {allFeats.map(f=><option key={f.name} value={f.name}>{f.name}</option>)}
      </select>}
    </div>}
    {cls.caster!=="none" && <p style={{fontSize:12,color:"var(--arcane)",marginTop:10}}>Spell slots update automatically. Open "Add / remove spells" on the sheet to learn new ones (max level {maxSpellLevel(cls,next)}).</p>}
    <div className="row" style={{marginTop:16,justifyContent:"flex-end"}}>
      <button className="btn" onClick={close}>Cancel</button>
      <button className="btn gold" onClick={apply}>Confirm Level {next}</button>
    </div>
  </div></div>;
}

function RestModal({c,set,close,type}){
  const cls=CLASSES.find(x=>x.name===c.className)||{die:8};
  const maxHP=calcMaxHP({...c,hitDie:cls.die});
  const [log,setLog]=useState([]);
  const spend=()=>{
    if(c.hitDiceUsed>=c.level) return;
    const r=roll(cls.die)+mod(finalAbility(c,"con"));
    const heal=Math.max(1,r);
    set({...c, hitDiceUsed:c.hitDiceUsed+1, hp:Math.min(maxHP,c.hp+heal)});
    setLog(l=>[...l,`d${cls.die}: healed ${heal} HP`]);
  };
  const longRest=()=>{
    set({...c, hp:maxHP, slotsUsed:{}, pactUsed:0, hitDiceUsed:Math.max(0,c.hitDiceUsed-Math.max(1,Math.floor(c.level/2)))});
    close();
  };
  return <div className="modal"><div>
    <h2 style={{color:"var(--arcane)"}}>{type==="short"?"Short Rest":"Long Rest"}</h2>
    {type==="short" ? <div>
      <p style={{margin:"10px 0",color:"var(--muted)"}}>Spend Hit Dice to heal. Remaining: {c.level-c.hitDiceUsed} d{cls.die}. {cls.caster==="pact"&&"Pact slots restore on a Short Rest."}</p>
      <div className="row">
        <button className="btn gold" disabled={c.hitDiceUsed>=c.level} onClick={spend}>Spend a Hit Die</button>
        {cls.caster==="pact" && <button className="btn arc" onClick={()=>set({...c, pactUsed:0})}>Restore Pact Slots</button>}
      </div>
      {log.map((l,i)=><p key={i} style={{fontSize:13,color:"var(--gold)",marginTop:6}}>{l}</p>)}
      <p style={{fontSize:13,marginTop:8}}>HP: {c.hp} / {maxHP}</p>
    </div> : <div>
      <p style={{margin:"10px 0",color:"var(--muted)"}}>Restores all HP and spell slots, and regains {Math.max(1,Math.floor(c.level/2))} Hit Dice.</p>
      <button className="btn gold" onClick={longRest}>Take a Long Rest</button>
    </div>}
    <div className="row" style={{marginTop:14,justifyContent:"flex-end"}}><button className="btn" onClick={close}>Done</button></div>
  </div></div>;
}


/* Aurora Builder XML → homebrew JSON (in-browser) */
const AUR_SAVE={STRENGTH:"str",DEXTERITY:"dex",CONSTITUTION:"con",INTELLIGENCE:"int",WISDOM:"wis",CHARISMA:"cha"};
const AUR_STD_TRAITS=new Set(["Ability Score Increase","Age","Alignment","Size","Speed","Languages","Description","Dragonborn","Dwarf","Elf","Gnome","Goliath","Halfling","Human","Orc","Tiefling","Half-Elf","Half-Orc"]);
function aurDesc(el,lim=200){
  const d=el?.querySelector?.("description");
  if(!d) return "";
  const t=(d.textContent||"").replace(/\s+/g," ").trim();
  const two=t.split(". ").slice(0,2).join(". ");
  return (two?two+(two.endsWith(".")?"":"."):"").slice(0,lim);
}
function titleFromId(id){ return (id||"").replace(/^ID_(CLASS|RACE)_/,"").split("_").map(w=>w[0]+w.slice(1).toLowerCase()).join(" "); }
function parseAurora(xmlText){
  const doc=new DOMParser().parseFromString(xmlText,"text/xml");
  if(doc.querySelector("parsererror")) throw new Error("not valid XML");
  const els=[...doc.querySelectorAll("element")];
  const out={classes:[],species:[],subclasses:[],feats:[],spells:[]};
  const byId={}; els.forEach(e=>{ if(e.getAttribute("id")) byId[e.getAttribute("id")]=e; });
  const classNames=new Set(els.filter(e=>e.getAttribute("type")==="Class").map(e=>e.getAttribute("name")));

  for(const e of els){
    const type=e.getAttribute("type"), name=e.getAttribute("name");
    if(type==="Class"){
      const x=e.outerHTML||new XMLSerializer().serializeToString(e);
      const hd=x.match(/<set name="hd">d?(\d+)<\/set>/);
      const saves=[...new Set([...x.matchAll(/ID_PROFICIENCY_SAVINGTHROW_(\w+)/g)].map(m=>AUR_SAVE[m[1]]).filter(Boolean))].slice(0,2);
      const skillSel=x.match(/<select type="Proficiency" name="Skill Proficiency[^"]*"[^>]*supports="([^"]+)"/);
      const skillNum=x.match(/<select type="Proficiency" name="Skill Proficiency[^"]*"[^>]*number="(\d+)"/);
      const skills=skillSel?skillSel[1].split("|").map(i=>i.replace("ID_PROFICIENCY_SKILL_","")).map(i=>SKILLS.map(s=>s[0]).find(s=>s.toUpperCase().replace(/[^A-Z]/g,"")===i)).filter(Boolean):[];
      const prog=[...x.matchAll(/<grant type="Class Feature" id="(ID_[A-Z0-9_]+)"[^>]*level="(\d+)"/g)]
        .map(m=>{const t=byId[m[1]]; return t?[+m[2], t.getAttribute("name")==="Ability Score Improvement"?"ASI or Feat":t.getAttribute("name")]:null;})
        .filter(Boolean).sort((a,b)=>a[0]-b[0]);
      const arch=els.find(a=>a.getAttribute("type")==="Archetype");
      const archLvl=x.match(/<select type="Archetype"[^>]*level="(\d+)"/);
      let nm=name; if(CLASSES.some(c=>c.name===nm)) nm=name+" (Homebrew)";
      out.classes.push({name:nm,die:hd?+hd[1]:8,saves:saves.length?saves:["str","con"],caster:"none",
        armor:/LIGHT_ARMOR/.test(x)?"Light armor"+(/MEDIUM_ARMOR/.test(x)?" & Medium armor":""):"None",
        weapons:[/SIMPLE_WEAPONS/.test(x)&&"Simple weapons",/MARTIAL_WEAPONS/.test(x)&&"Martial weapons"].filter(Boolean).join(" & ")||"Simple weapons",
        skills:{n:skillNum?+skillNum[1]:2,list:skills.length?skills:["Athletics","Arcana"]},
        gear:"See source XML for starting equipment",
        sub:{name:arch?arch.getAttribute("name"):"See source",lvl:archLvl?+archLvl[1]:3,d:arch?aurDesc(arch):""},
        feats:prog});
    }
    if(type==="Race"){
      const x=e.outerHTML||new XMLSerializer().serializeToString(e);
      const sp=x.match(/<set name="speed">(\d+)<\/set>/);
      out.species.push({name,speed:sp?+sp[1]:30,size:"Medium",traits:[],__el:e});
    }
  }
  // assign racial traits to nearest preceding Race (Aurora files list them after their race)
  let cur=null;
  for(const e of els){
    const type=e.getAttribute("type"), name=e.getAttribute("name");
    if(type==="Race") cur=out.species.find(s=>s.__el===e);
    else if(type==="Racial Trait"&&cur&&!AUR_STD_TRAITS.has(name)&&cur.traits.length<6)
      cur.traits.push((name+" — "+aurDesc(e,110)).replace(/ — $/,""));
  }
  out.species.forEach(s=>delete s.__el);
  // standalone archetypes (subclass files)
  if(out.classes.length===0){
    for(const e of els){
      if(e.getAttribute("type")!=="Archetype") continue;
      const sup=e.getAttribute("supports")||"";
      const pid=(sup.match(/ID_CLASS_([A-Z_]+)/)||[])[1];
      out.subclasses.push({class:pid?titleFromId("ID_CLASS_"+pid):"Fighter",name:e.getAttribute("name"),lvl:3,d:aurDesc(e)});
    }
  }
  Object.keys(out).forEach(k=>{ if(!out[k].length) delete out[k]; });
  return out;
}

function HomebrewModal({close,homebrew,setHomebrew}){
  const fileRef=React.useRef(null);
  const [txt,setTxt]=useState(""); const [msg,setMsg]=useState("");
  const sample=`{
  "species":[{"name":"Aasimar","speed":30,"size":"Medium","traits":["Celestial Resistance","Healing Hands","Light Bearer"]}],
  "feats":[{"name":"Sentinel","type":"General","d":"Stop enemies in their tracks with opportunity attacks."}],
  "spells":[["Booming Blade",0,"Evocation","SKW","Action","Self","Weapon attack; target takes thunder damage if it moves."]],
  "backgrounds":[{"name":"Guard","abil":["str","int","wis"],"feat":"Alert","skills":["Athletics","Perception"],"tools":"Gaming Set","gear":"Spear, light crossbow..."}]
}`;
  const doImport=()=>{
    try{
      const j=txt.trim().startsWith("<")?parseAurora(txt):JSON.parse(txt);
      const hb={...homebrew};
      ["species","backgrounds","feats","spells","classes","subclasses"].forEach(k=>{ if(Array.isArray(j[k])) hb[k]=[...(hb[k]||[]),...j[k]]; });
      setHomebrew(hb); sSet("homebrew",hb);
      setMsg("Imported! Content now appears in species, background, feat, and spell lists.");
    }catch(e){ setMsg("Invalid JSON: "+e.message); }
  };
  return <div className="modal"><div>
    <h2 style={{color:"var(--gold)"}}>Homebrew Import</h2>
    <p style={{fontSize:13,color:"var(--muted)",margin:"8px 0"}}>Upload files, or paste the contents of a JSON or Aurora XML file below — both are detected automatically. Saved permanently across sessions.</p>
    <div className="row" style={{marginBottom:8}}>
      <button className="btn gold" onClick={()=>{ if(fileRef.current){ fileRef.current.click(); setTimeout(()=>setMsg(m=>m||"If no file picker opened, your device blocks it — paste file contents below instead (JSON or Aurora XML both work)."),1200);} }}>📁 Bulk upload (.json / .xml)</button>
      <input ref={fileRef} type="file" multiple accept=".json,.xml,application/json,text/xml" style={{display:"none"}} onChange={async ev=>{
          const files=[...ev.target.files]; if(!files.length) return;
          let hb={...homebrew}; const report=[];
          for(const f of files){
            try{
              const text=await f.text();
              const j=text.trim().startsWith("<")?parseAurora(text):JSON.parse(text);
              const added=[];
              ["species","backgrounds","feats","spells","classes","subclasses"].forEach(k=>{
                if(Array.isArray(j[k])&&j[k].length){
                  const fresh=j[k].filter(n=>!(hb[k]||[]).some(x=>(x.name||x[0])===(n.name||n[0])));
                  hb[k]=[...(hb[k]||[]),...fresh];
                  if(fresh.length) added.push(fresh.length+" "+k);
                }});
              report.push(`${f.name}: ${added.join(", ")||"nothing new"}`);
            }catch(err){ report.push(`${f.name}: ✗ ${err.message}`); }
          }
          setHomebrew(hb); await sSet("homebrew",hb);
          setMsg(report.join(" · "));
          ev.target.value="";
        }}/>
    </div>
    <textarea className="inp" rows={7} placeholder={sample} value={txt} onChange={e=>setTxt(e.target.value)}/>
    <div className="row" style={{marginTop:10,justifyContent:"space-between"}}>
      <span style={{fontSize:12,color:msg.startsWith("Invalid")?"var(--crimson)":"var(--arcane)"}}>{msg}</span>
      <div className="row">
        <button className="btn" onClick={()=>setTxt(sample)}>Load example</button>
        <button className="btn crim" onClick={()=>{setHomebrew({}); sSet("homebrew",{}); setMsg("Homebrew cleared.");}}>Clear all</button>
        <button className="btn gold" onClick={doImport}>Import</button>
        <button className="btn" onClick={close}>Close</button>
      </div>
    </div>
    <p style={{fontSize:12,color:"var(--muted)",marginTop:8}}>Loaded: {["species","backgrounds","feats","spells","classes","subclasses"].map(k=>`${(homebrew[k]||[]).length} ${k}`).join(" · ")}</p>
  </div></div>;
}



function CompendiumModal({close,c,set}){
  const [q,setQ]=useState(""); const [rar,setRar]=useState("all");
  const list=MAGIC_ITEMS.filter(i=>i[0].toLowerCase().includes(q.toLowerCase())).filter(i=>rar==="all"||i[1]===rar).slice(0,80);
  return <div className="modal"><div style={{maxWidth:680}}>
    <h2 style={{color:"var(--gold)"}}>Compendium — SRD Magic Items ({MAGIC_ITEMS.length})</h2>
    <div className="row" style={{margin:"10px 0"}}>
      <input className="inp" style={{flex:2}} placeholder="Search items…" value={q} onChange={e=>setQ(e.target.value)}/>
      <select className="inp" style={{flex:1}} value={rar} onChange={e=>setRar(e.target.value)}>
        <option value="all">All rarities</option>
        {["Common","Uncommon","Rare","Very Rare","Legendary","Artifact"].map(r=><option key={r}>{r}</option>)}
      </select>
    </div>
    <div style={{maxHeight:380,overflow:"auto"}}>
      {list.map(i=>(
        <div key={i[0]} className="spl">
          <div className="row" style={{justifyContent:"space-between"}}>
            <span><b style={{color:"var(--gold)"}}>{i[0]}</b> <span className="mut">· {i[1]} {i[2]}{i[3]?" · requires attunement":""}</span></span>
            {c && <button className="btn sm gold" disabled={(c.magicItems||[]).includes(i[0])}
              onClick={()=>set({...c, magicItems:[...(c.magicItems||[]),i[0]]})}>{(c.magicItems||[]).includes(i[0])?"Owned":"+ Add"}</button>}
          </div>
          <div className="mut">{i[4]}</div>
        </div>))}
      {!list.length && <p style={{color:"var(--muted)"}}>Nothing matches.</p>}
    </div>
    <div className="row" style={{marginTop:12,justifyContent:"flex-end"}}><button className="btn" onClick={close}>Close</button></div>
  </div></div>;
}

/* ============ COMBAT MODE ============ */
function CombatMode({c,set,back,openModal,homebrew}){
  const cls=CLASSES.find(x=>x.name===c.className)||{};
  const sp=[...SPECIES,...(homebrew.species||[])].find(x=>x.name===c.species)||{speed:30};
  const pb=profBonus(c.level);
  const fin=a=>finalAbility(c,a);
  const maxHP=calcMaxHP({...c,hitDie:cls.die});
  const ac=calcAC(c);
  const [log,setLog]=useState([]);
  const [dmgIn,setDmgIn]=useState("");
  const addLog=(t)=>setLog(l=>[t,...l].slice(0,8));
  const allSpells=[...SPELLS,...(homebrew.spells||[])];
  const castM=cls.castAbil?mod(fin(cls.castAbil)):0;
  const slots=slotsFor(cls,c.level);
  const dying=c.hp<=0;

  const takeDamage=(n)=>{
    if(n<=0) return;
    let t=c.tempHP||0, rem=n;
    const absorbed=Math.min(t,rem); t-=absorbed; rem-=absorbed;
    set({...c, tempHP:t, hp:Math.max(0,c.hp-rem), concentration: c.concentration && rem>0 ? c.concentration : c.concentration});
    if(c.concentration && rem>0) addLog(`⚠ Concentration check! DC ${Math.max(10,Math.ceil(rem/2))}`);
  };
  const rollAtk=(w)=>{
    const fin_=w[2].includes("Finesse"), ranged=w[2].includes("Ammunition");
    const m=(fin_||ranged)?Math.max(mod(fin("dex")),fin_?mod(fin("str")):-99):mod(fin("str"));
    const d=roll(20);
    const dice=w[1].match(/(\d+)d(\d+)/);
    let dmg=m; if(dice){ for(let i=0;i<+dice[1];i++) dmg+=roll(+dice[2]); }
    addLog(`${w[0]}: ${d===20?"💥 NAT 20":d===1?"💀 NAT 1":"d20="+d} → ${d+m+pb} to hit · ${Math.max(1,dmg)} damage${d===20?" (roll crit dice again!)":""}`);
  };
  const rollD20=(label,m)=>{ const d=roll(20); addLog(`${label}: d20=${d} → ${d+m}`); };

  return <div>
    <div className="row noprint" style={{marginBottom:12,justifyContent:"space-between"}}>
      <h2 style={{color:"var(--crimson)"}}>⚔ Combat — {c.name||"Hero"}</h2>
      <div className="row">
        <button className="btn arc" onClick={()=>openModal("shortrest")}>Short Rest</button>
        <button className="btn arc" onClick={()=>openModal("longrest")}>Long Rest</button>
        <button className="btn" onClick={back}>← Sheet</button>
      </div>
    </div>

    <div className="row" style={{marginBottom:12}}>
      {[["AC",ac],["Init",fmtMod(mod(fin("dex"))+((c.feats||[]).some(f=>f.startsWith("Alert"))?pb:0))],["Speed",sp.speed+" ft"],["Prof","+"+pb],["Spell DC",cls.castAbil?8+pb+castM:"—"]].map(([l,v])=>(
        <div className="stat" key={l} style={{flex:1,minWidth:80}}><span>{l}</span><b>{v}</b></div>))}
    </div>

    <div className="panel" style={{marginBottom:12,borderColor:dying?"var(--crimson)":"var(--line)"}}>
      <div className="row" style={{justifyContent:"space-between"}}>
        <span className="lbl" style={{margin:0}}>HP {c.hp}/{maxHP}{c.tempHP?` (+${c.tempHP} temp)`:""}</span>
        <div className="row">
          <input className="inp" style={{width:70}} placeholder="dmg" value={dmgIn} onChange={e=>setDmgIn(e.target.value.replace(/\D/g,""))}/>
          <button className="btn crim" onClick={()=>{takeDamage(+dmgIn||0); setDmgIn("");}}>Damage</button>
          <button className="btn gold" onClick={()=>{set({...c,hp:Math.min(maxHP,c.hp+(+dmgIn||0))}); setDmgIn("");}}>Heal</button>
          <button className="btn" onClick={()=>{set({...c,tempHP:(+dmgIn||0)}); setDmgIn("");}}>Set Temp</button>
        </div>
      </div>
      <div className="hpbar" style={{marginTop:6}}><div className="hpfill" style={{width:(100*c.hp/maxHP)+"%"}}/></div>
      <div className="row" style={{marginTop:8,justifyContent:"space-between"}}>
        <label style={{fontSize:13,cursor:"pointer"}}>
          <input type="checkbox" checked={c.concentration} onChange={e=>set({...c,concentration:e.target.checked})}/> Concentrating
        </label>
        {dying && <div className="row" style={{fontSize:13}}>
          <span style={{color:"var(--muted)"}}>Death saves:</span>
          {[0,1,2].map(i=><span key={"s"+i} className="slot" style={{borderColor:"var(--gold)",background:i<c.deathS?"var(--gold)":"transparent"}} onClick={()=>set({...c,deathS:i<c.deathS?i:i+1})}/>)}
          <span style={{color:"var(--muted)"}}>/</span>
          {[0,1,2].map(i=><span key={"f"+i} className="slot" style={{borderColor:"var(--crimson)",background:i<c.deathF?"var(--crimson)":"transparent"}} onClick={()=>set({...c,deathF:i<c.deathF?i:i+1})}/>)}
          <button className="btn sm" onClick={()=>{const d=roll(20); if(d===20){set({...c,hp:1,deathS:0,deathF:0}); addLog("Death save: NAT 20 — back up on 1 HP!");} else if(d>=10){set({...c,deathS:c.deathS+1}); addLog(`Death save: ${d} — success`);} else {set({...c,deathF:c.deathF+(d===1?2:1)}); addLog(`Death save: ${d} — failure${d===1?" ×2":""}`);}}}>Roll</button>
        </div>}
      </div>
    </div>

    <div className="sheetgrid">
      <div>
        <div className="panel" style={{marginBottom:12}}>
          <h3 style={{color:"var(--gold)"}}>Attacks</h3>
          {c.weaponsChosen.length===0 && <p style={{color:"var(--muted)",fontSize:13}}>No weapons selected on the sheet.</p>}
          {c.weaponsChosen.map(n=>{const w=WEAPONS.find(x=>x[0]===n); if(!w) return null;
            return <div key={n} className="row" style={{justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid var(--line)"}}>
              <span style={{fontSize:14}}>{w[0]} <small style={{color:"var(--muted)"}}>{w[1]}</small></span>
              <button className="btn sm gold" onClick={()=>rollAtk(w)}>Roll</button>
            </div>;})}
          <div className="row" style={{marginTop:10}}>
            <button className="btn sm" onClick={()=>rollD20("d20",0)}>d20</button>
            {ABILITIES.map(a=><button key={a} className="btn sm" onClick={()=>rollD20(ABIL_NAMES[a]+" check",mod(fin(a)))}>{a.toUpperCase()}</button>)}
          </div>
        </div>
        {cls.caster && cls.caster!=="none" && <div className="panel" style={{marginBottom:12}}>
          <h3 style={{color:"var(--arcane)"}}>Slots & Combat Spells</h3>
          {cls.caster==="pact" ?
            <div style={{margin:"6px 0"}}><span className="lbl" style={{display:"inline"}}>Pact (lv {PACT[c.level][1]}) </span>
              {Array.from({length:PACT[c.level][0]},(_,i)=>(<span key={i} className={"slot"+(i<c.pactUsed?" used":"")} onClick={()=>set({...c,pactUsed:i<c.pactUsed?i:i+1})}/>))}
            </div> :
            slots.map((n,li)=>(<div key={li}><span className="lbl" style={{display:"inline-block",width:50,margin:0}}>Lv {li+1}</span>
              {Array.from({length:n},(_,i)=>(<span key={i} className={"slot"+(i<(c.slotsUsed[li+1]||0)?" used":"")} onClick={()=>{const u=c.slotsUsed[li+1]||0; set({...c,slotsUsed:{...c.slotsUsed,[li+1]:i<u?i:i+1}});}}/>))}
            </div>))}
          <div style={{marginTop:8,maxHeight:220,overflow:"auto"}}>
            {c.spells.map(n=>{const spl=allSpells.find(x=>x[0]===n); return spl?(
              <div key={n} className="spl"><b>{spl[0]}</b> <span className="mut">· {spl[1]===0?"Cantrip":"Lv "+spl[1]} · {spl[4]} · {spl[5]}</span><div className="mut">{spl[6]}</div></div>):null;})}
          </div>
        </div>}
      </div>
      <div>
        <div className="panel" style={{marginBottom:12}}>
          <h3 style={{color:"var(--gold)"}}>Conditions</h3>
          <div style={{marginTop:6}}>{CONDITIONS.map(cn=>(
            <span key={cn} className={"pill"+((c.conditions||[]).includes(cn)?" on":"")} style={{cursor:"pointer"}}
              onClick={()=>set({...c,conditions:(c.conditions||[]).includes(cn)?c.conditions.filter(x=>x!==cn):[...(c.conditions||[]),cn]})}>{cn}</span>))}
          </div>
        </div>
        <div className="panel">
          <h3 style={{color:"var(--gold)"}}>Roll Log</h3>
          {log.length===0 && <p style={{color:"var(--muted)",fontSize:13,marginTop:6}}>Rolls appear here.</p>}
          {log.map((l,i)=><p key={i} style={{fontSize:13,padding:"4px 0",borderBottom:"1px solid var(--line)",color:i===0?"var(--gold)":"var(--muted)"}}>{l}</p>)}
        </div>
      </div>
    </div>
  </div>;
}

/* ============ APP ============ */
const STEPS=["Class","Origin","Abilities","Spells","Equipment","Details"];

export default function CharacterForge(){
  const [view,setView]=useState("roster"); // roster | wizard | sheet
  const [step,setStep]=useState(0);
  const [c,setC]=useState(newCharacter());
  const [chars,setChars]=useState([]);
  const [homebrew,setHomebrew]=useState({});
  const [modal,setModal]=useState(null);
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{ (async()=>{
    const list=await sGet("characters"); if(list) setChars(list);
    const hb=await sGet("homebrew"); if(hb) setHomebrew(hb);
    setLoaded(true);
  })(); },[]);

  useEffect(()=>{ (homebrew.classes||[]).forEach(hc=>{ if(!CLASSES.some(x=>x.name===hc.name)) CLASSES.push(hc); }); },[homebrew]);

  const saveChar=async(ch)=>{
    const list=chars.some(x=>x.id===ch.id) ? chars.map(x=>x.id===ch.id?ch:x) : [...chars,ch];
    setChars(list); await sSet("characters",list);
  };
  const setAndSave=(ch)=>{ setC(ch); if(view==="sheet") saveChar(ch); };

  const finishWizard=()=>{
    const cls=CLASSES.find(x=>x.name===c.className);
    const maxHP=calcMaxHP({...c,hitDie:cls.die});
    const ch={...c, hitDie:cls.die, hp:maxHP};
    setC(ch); saveChar(ch); setView("sheet");
  };
  const exportJSON=()=>{
    const blob=new Blob([JSON.stringify(c,null,2)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
    a.download=(c.name||"character").replace(/\s+/g,"-")+".json"; a.click();
  };
  const canNext=()=>{
    if(step===0) return !!c.className && c.skillsChosen.length===(CLASSES.find(x=>x.name===c.className)?.skills.n||0);
    if(step===1) return !!c.species && !!c.background && Object.values(c.bgBonus).reduce((a,b)=>a+b,0)===3;
    return true;
  };

  if(!loaded) return <div className="forge"><style>{CSS}</style><div className="shell"><p style={{color:"var(--muted)"}}>Opening the vault…</p></div></div>;

  return <div className="forge"><style>{CSS}</style><div className="shell">
    <div className="topbar noprint">
      <div className="brand">CHARACTER FORGE<small>D&D 5e · 2024 Rules · SRD 5.2</small></div>
      <div style={{flex:1}}/>
      <button className="btn" onClick={()=>setView("roster")}>My Characters</button>
      <button className="btn" onClick={()=>setModal("compendium")}>Compendium</button>
      <button className="btn arc" onClick={()=>setModal("homebrew")}>Homebrew</button>
      {view==="sheet" && <>
        <button className="btn" onClick={()=>window.print()}>Print</button>
        <button className="btn" onClick={exportJSON}>Export JSON</button>
      </>}
    </div>

    {view==="roster" && <div>
      <h2 style={{marginBottom:14}}>Your Adventurers</h2>
      <div className="cards">
        <div className="card" style={{borderStyle:"dashed",textAlign:"center"}} onClick={()=>{setC(newCharacter()); setStep(0); setView("wizard");}}>
          <h3 style={{fontSize:26}}>＋</h3><div className="mut">Forge a new character</div>
        </div>
        {chars.map(ch=>(
          <div key={ch.id} className="card">
            <h3 onClick={()=>{setC(ch); setView("sheet");}}>{ch.name||"Unnamed"}</h3>
            <div className="mut" onClick={()=>{setC(ch); setView("sheet");}}>Lv {ch.level} {ch.species} {ch.className}</div>
            <div className="row" style={{marginTop:8}}>
              <button className="btn sm gold" onClick={()=>{setC(ch); setView("sheet");}}>Open</button>
              <button className="btn sm crim" onClick={async()=>{const l=chars.filter(x=>x.id!==ch.id); setChars(l); await sSet("characters",l);}}>Delete</button>
            </div>
          </div>))}
      </div>
      {chars.length===0 && <p style={{color:"var(--muted)",marginTop:14}}>No characters yet. The forge awaits.</p>}
    </div>}

    {view==="wizard" && <div>
      <div className="steps">
        {STEPS.map((s,i)=>(
          <div key={s} className={"step"+(i===step?" on":i<step?" done":"")} onClick={()=>i<step&&setStep(i)}>
            {i<step?"✦ ":""}{s}
          </div>))}
      </div>
      <div className="panel">
        {step===0 && <StepClass c={c} set={setC}/>}
        {step===1 && <StepOrigin c={c} set={setC} homebrew={homebrew}/>}
        {step===2 && <StepAbilities c={c} set={setC}/>}
        {step===3 && <div><h2 style={{marginBottom:12}}>Spells</h2><SpellPicker c={c} set={setC} homebrew={homebrew} max={maxSpellLevel(CLASSES.find(x=>x.name===c.className)||{caster:"none"},1)}/></div>}
        {step===4 && <StepEquipment c={c} set={setC}/>}
        {step===5 && <StepDetails c={c} set={setC}/>}
      </div>
      <div className="row" style={{marginTop:14,justifyContent:"space-between"}}>
        <button className="btn" disabled={step===0} onClick={()=>setStep(step-1)}>← Back</button>
        {step<STEPS.length-1 ?
          <button className="btn gold" disabled={!canNext()} onClick={()=>setStep(step+1)}>Next →</button> :
          <button className="btn gold" disabled={!c.name} onClick={finishWizard}>⚒ Forge Character</button>}
      </div>
    </div>}

    {view==="sheet" && <Sheet c={c} set={setAndSave} homebrew={homebrew} openModal={setModal} goCombat={()=>setView("combat")}/>}
    {view==="combat" && <CombatMode c={c} set={setAndSave} homebrew={homebrew} openModal={setModal} back={()=>setView("sheet")}/>}

    {modal==="levelup" && <LevelUpModal c={c} set={setAndSave} close={()=>setModal(null)} homebrew={homebrew}/>}
    {modal==="shortrest" && <RestModal c={c} set={setAndSave} close={()=>setModal(null)} type="short"/>}
    {modal==="longrest" && <RestModal c={c} set={setAndSave} close={()=>setModal(null)} type="long"/>}
    {modal==="homebrew" && <HomebrewModal close={()=>setModal(null)} homebrew={homebrew} setHomebrew={setHomebrew}/>}
    {modal==="compendium" && <CompendiumModal close={()=>setModal(null)} c={view==="sheet"||view==="combat"?c:null} set={setAndSave}/>}
  </div></div>;
}
