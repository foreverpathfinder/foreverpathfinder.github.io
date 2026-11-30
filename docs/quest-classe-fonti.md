# Quest di classe: fonti e controlli

Generato da `node src/tools/classquests.js <cartella>` il 2026-11-30 (dati: `src/data/classquests.json`, pagina Classe › Quest dell’addon).

## Fonti

- **QuestieDB per Forever** (repo `Questie/QuestieDB`, dati del client di Forever più tracce raccolte in gioco): elenco, razze, catene (`preQuestSingle`/`preQuestGroup`), chi dà la quest, XP registrata in Forever (`support/Forever/QuestXP/xpDB-traces.lua`), nomi spagnoli e francesi (`l10n/Forever`).
- **Wowhead Forever** (database di Forever): elenchi «Class-specific» per classe (`wowhead.com/forever/quests?filter=37;<classe>;0`) e quest giver della mappa del mondo.
- **CMaNGOS classic-db** (`cmangos/classic-db`, Classic 1.12): nome, livello, classi, razze, catena e chi dà la quest nel Classic. Serve solo come conferma: dove Forever è diverso vale Forever.

## Regole

- Una quest entra se **QuestieDB e Wowhead Forever** la danno alla classe; oppure se la classe la confermano **QuestieDB e il Classic** e la quest è stata consegnata in Forever (XP registrata da Questie); oppure se Wowhead Forever la dà alla classe, QuestieDB la ha senza classe e sta in mezzo a una catena già dentro.
- Razze e fazione: da QuestieDB (Forever ha combinazioni razza-classe che il Classic non ha), con le stesse correzioni di `questinfo.js`. Senza razze, vale la fazione di chi dà la quest.
- Fuori: raid (Zul’Gurub, Ahn’Qiraj e guerra di Silithus, Naxxramas, Atiesh), set dei dungeon 0.5, quest di profession, eventi, quest aperte a 3 classi o più, quest `<NYI>`.
- Catene: ogni quest finale (che nessun’altra quest della classe richiede) con tutti i passi prima, dal primo all’ultimo. Tra quest alternative (`preQuestSingle`) una sola, quella per la razza.

## Catene per classe

`f` = solo in Forever (non c’è nel Classic). Per razza: la pagina mostra solo quelle del personaggio.

### Warrior (24)

- Simple Letter (3100, 1) — human
- The Warrior's Path (92532 f, 2) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, tauren, undead, skyborne_h
- A Warrior's Training (1638, 10) → Bartleby the Drunk (1639, 10) → Beat Bartleby (1640, 10) → Bartleby's Mug (1665, 10) → Marshal Haggard (1666, 10) → Dead-tooth Jack (1667, 10) — human, dwarf, gnome, nightelf, skyborne_a
- Yorus Barleybrew (1698, 20) → The Rethban Gauntlet (1699, 22) → The Shieldsmith (1702, 22) → Fire Hardened Mail (1701, 28) → Grimand Elmore (1700, 28) → Burning Blood (1705, 28) → Grimand's Armor (1706, 30) — human, gnome
- The Islander (1718, 30) → The Affray (1719, 30) → The Windwatcher (1791, 30) → Cyclonian (1712, 40) → The Summoning (1713, 40) → Whirlwind Weapon (1792, 40) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, tauren, undead, skyborne_h
- Essence of the Exile (1714, 37) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, tauren, undead, skyborne_h
- A Troubled Spirit (8417, 50) → Warrior Kinship (8423, 52) → War on the Shadowsworn (8424, 52) → Voodoo Feathers (8425, 52) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, tauren, undead, skyborne_h
- Legacy of Valor (84124 f, 60) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, tauren, undead, skyborne_h
- Simple Rune (3106, 1) — dwarf
- Yorus Barleybrew (1698, 20) → The Rethban Gauntlet (1699, 22) → The Shieldsmith (1702, 22) → Fire Hardened Mail (1701, 28) → Klockmort Spannerspan (1704, 28) → Iron Coral (1708, 29) → Klockmort's Creation (1709, 30) — dwarf, gnome
- Simple Memorandum (3112, 1) — gnome
- Simple Sigil (3116, 1) — nightelf
- Yorus Barleybrew (1698, 20) → The Rethban Gauntlet (1699, 22) → The Shieldsmith (1702, 22) → Fire Hardened Mail (1701, 28) → Mathiel (1703, 28) → Sunscorched Shells (1710, 30) → Mathiel's Armor (1711, 30) — nightelf
- The Skybreaker Bulwark (94003 f, 10) — skyborne_a, skyborne_h
- Yorus Barleybrew (1698, 20) → The Rethban Gauntlet (1699, 22) → The Shieldsmith (1702, 22) → Fire Hardened Mail (1701, 28) — skyborne_a
- Simple Parchment (2383, 1) — orc
- Speak with Dillinger (1818, 10) → Ulag the Cleaver (1819, 10) → Speak with Coleman (1820, 10) → Agamand Heirlooms (1821, 11) → Heirloom Weapon (1822, 11) — orc, troll, tauren, undead, skyborne_h
- Speak with Ruga (1823, 20) → Trial at the Field of Giants (1824, 20) → Speak with Thun'grim (1825, 20) → Brutal Armor (1838, 30) → Ula'elek and the Brutal Gauntlets (1839, 30) → Satyr Hooves (1842, 30) → Brutal Gauntlets (1843, 30) — orc, troll, tauren, undead, skyborne_h
- Speak with Ruga (1823, 20) → Trial at the Field of Giants (1824, 20) → Speak with Thun'grim (1825, 20) → Brutal Armor (1838, 30) → Orm Stonehoof and the Brutal Helm (1840, 30) → Chimaeric Horn (1844, 30) → Brutal Helm (1845, 30) — orc, troll, tauren, undead, skyborne_h
- Speak with Ruga (1823, 20) → Trial at the Field of Giants (1824, 20) → Speak with Thun'grim (1825, 20) → Brutal Armor (1838, 30) → Velora Nitely and the Brutal Legguards (1841, 30) → Dragonmaw Shinbones (1846, 30) → Brutal Legguards (1847, 30) — orc, troll, tauren, undead, skyborne_h
- Speak with Ruga (1823, 20) → Trial at the Field of Giants (1824, 20) → Speak with Thun'grim (1825, 20) → Brutal Armor (1838, 30) → Brutal Hauberk (1848, 30) — orc, troll, tauren, undead, skyborne_h
- Simple Tablet (3065, 1) — troll
- Simple Note (3091, 1) — tauren
- Simple Scroll (3095, 1) — undead

### Paladin (60)

- Consecrated Letter (3101, 1) — human
- The Symbol of Life (1790, 12) — human
- Tome of Divinity (2998, 12) → The Tome of Divinity (1641, 12) → The Tome of Divinity (1642, 12) → The Tome of Divinity (1643, 12) → The Tome of Divinity (1644, 13) → The Tome of Divinity (1780, 13) → The Tome of Divinity (1781, 13) → The Tome of Divinity (1786, 13) → The Tome of Divinity (1787, 13) → The Tome of Divinity (1788, 13) — human
- The Tome of Valor (1793, 20) — human, dwarf
- The Tome of Valor (1649, 20) → The Tome of Valor (1650, 23) → The Tome of Valor (1651, 25) → The Tome of Valor (1652, 25) → The Test of Righteousness (1653, 21) → The Test of Righteousness (1654, 22) → The Test of Righteousness (1806, 22) — human, dwarf
- The Tome of Valor (1649, 20) → The Tome of Valor (1650, 23) → The Tome of Valor (1651, 25) → The Tome of Valor (1652, 25) → The Test of Righteousness (1653, 21) → Seeking the Kor Gem (1442, 22) — human, dwarf
- Bailor's Ore Shipment (1655, 22) — human, dwarf
- A Strange Artifact (78088 f, 30) → Advice From Stormwind (78089 f, 30) → A Second Opinion (78090 f, 30) → Earning Your Salt (78091 f, 30) → It Must Be Destroyed (78092 f, 30) → Return to Delgren (78093 f, 30) — human, dwarf
- The Tome of Nobility (1661, 40) — human, dwarf
- The Tome of Nobility (4485, 40) — human, dwarf
- The Broken Hammer (79939 f, 40) → A Lost Brother (79940 f, 40) — human, dwarf
- Orders from the Grand Crusader (79945 f, 40) → A Brother In Need (79946 f, 40) — human, dwarf
- By The Light's Grace (79963 f, 40) — human, dwarf
- Aeonas the Vindicated (79970 f, 40) — human, dwarf
- Battle at the Mannoroc Coven (96438 f, 40) — human, dwarf
- Aeonas's Secret Refuge (96449 f, 40) — human, dwarf
- Some Good News (81762 f, 50) — human, dwarf
- The Mysterious Merchant (81764 f, 50) — human, dwarf
- Elrick, Paladin of the Silver Hand (81765 f, 50) — human, dwarf
- The Bloody Missive (81766 f, 50) — human, dwarf
- Chillwind Point (8415, 52) → Dispelling Evil (8414, 52) → Inert Scourgestones (8416, 52) → Forging the Mightstone (8418, 52) — human, dwarf
- Materials of Significance (81790 f, 53) — human, dwarf
- The Ritual (81885 f, 53) — human, dwarf
- A Newly Discovered Purpose... (81944 f, 53) — human, dwarf
- The Price of Hope (82135 f, 53) — human, dwarf
- In Search of Aeonas (96476 f, 53) — human, dwarf
- Oi! (84318 f, 57) → Oh No Ye Don't! (84319 f, 58) — human, dwarf, undead
- A Wee Bit O' Necromancy (84330 f, 59) — human, dwarf, undead
- A Thane's Gratitude (84332 f, 59) — human, dwarf, undead
- Send Me On Me Way (84414 f, 59) — human, dwarf, undead
- Lord Grayson Shadowbreaker (7638, 60) → Emphasis on Sacrifice (7637, 60) → To Show Due Judgment (7639, 60) → Exorcising Terrordale (7640, 60) → The Work of Grimand Elmore (7641, 60) → Collection of Goods (7642, 60) → Ancient Equine Spirit (7643, 60) → Blessed Arcanite Barding (7644, 60) → The Divination Scryer (7646, 60) → Judgment and Redemption (7647, 60) → Again Into the Great Ossuary (7666, 60) — human, dwarf
- Lord Grayson Shadowbreaker (7638, 60) → Emphasis on Sacrifice (7637, 60) → To Show Due Judgment (7639, 60) → Exorcising Terrordale (7640, 60) → The Work of Grimand Elmore (7641, 60) → Collection of Goods (7642, 60) → Grimand's Finest Work (7648, 60) — human, dwarf
- Manna-Enriched Horse Feed (7645, 60) — human, dwarf
- Blessed Arcanite Barding (97183 f, 60) — human, dwarf, undead
- Consecrated Rune (3107, 1) — dwarf
- The Symbol of Life (1789, 12) — dwarf
- Tome of Divinity (2997, 12) → The Tome of Divinity (1645, 12) → The Tome of Divinity (1646, 12) → The Tome of Divinity (1647, 12) → The Tome of Divinity (1648, 13) → The Tome of Divinity (1778, 13) → The Tome of Divinity (1779, 13) → The Tome of Divinity (1783, 13) → The Tome of Divinity (1784, 13) → The Tome of Divinity (1785, 13) — dwarf
- A Difficult Path (98601 f, 1) — undead
- Rediscovering the Light (90902 f, 2) → Coming to Terms (91208 f, 4) — undead
- Continue Your Training (91209 f, 4) — undead
- A Second Home (91282 f, 11) — undead
- Murlocs at the Gates (91285 f, 11) → Touring the Grounds (91294 f, 11) → Making Repairs (91316 f, 11) — undead
- Murlocs at the Gates (91285 f, 11) → Touring the Grounds (91294 f, 11) → The Tarnished (91317 f, 12) → A Token of Good Faith (95803 f, 12) — undead
- A Lesson in Divinity (94427 f, 12) → A Lesson in Divinity (94434 f, 12) → A Lesson in Divinity (94435 f, 12) → A Lesson in Divinity (94436 f, 12) → A Lesson in Divinity (94438 f, 12) → A Lesson in Divinity (94440 f, 12) → A Lesson in Divinity (94441 f, 12) — undead
- Diplomatic Incident (91858 f, 22) → A Curious Pair (91859 f, 22) → A Grim Fate (91860 f, 22) → Into Fenris Keep (91861 f, 22) → Lumina Windsinger (91862 f, 22) → The Windshaper's Wrath (96204 f, 22) → The Debt (95034 f, 24) → A Moon-Kissed Blade (95036 f, 25) → An Underrated Talent (95111 f, 25) → Ott's Masterwork (95125 f, 25) → The Moonsilver Blade (95126 f, 25) → Old Fire-Eye (95140 f, 26) — undead
- Seeking the Kor Gem (95042 f, 25) — undead
- A Paladin's Steed (94971 f, 40) — undead
- Report to Danitha (97022 f, 40) — undead
- The Reliquary of Tyr (99187 f, 58) — undead
- A Worthy Endeavor (97174 f, 60) — undead
- Due Sacrifice (97175 f, 60) — undead
- Exorcising Terrordale (97176 f, 60) — undead
- Acts of Mercy (97177 f, 60) — undead
- Ott of Tarren Mill (97178 f, 60) — undead
- Collection of Goods (97179 f, 60) — undead
- Ott's Finest Work (97180 f, 60) — undead
- An Offering of Vengeance (97182 f, 60) — undead
- The Divination Scryer (97184 f, 60) — undead
- Justice and Retribution (97185 f, 60) — undead
- Manna-Enriched Horse Feed (97186 f, 60) — undead

### Hunter (18)

- The Way of the Hunter (92482 f, 2) — human, dwarf, nightelf, skyborne_a, orc, troll, tauren, skyborne_h
- Taming the Beast (94792 f, 10) → Taming the Beast (94863 f, 10) → Taming the Beast (94864 f, 10) → Training the Beast (94793 f, 10) — human, dwarf, nightelf, skyborne_a
- The Hunter's Charm (8151, 52) → Courser Antlers (8153, 52) → Wavethrashing (8231, 52) → The Green Drake (8232, 52) — human, dwarf, nightelf, skyborne_a, orc, troll, tauren, skyborne_h
- The Ancient Leaf (7632, 60) → Ancient Sinew Wrapped Lamina (7634, 60) — human, dwarf, nightelf, skyborne_a, orc, troll, tauren, skyborne_h
- The Ancient Leaf (7632, 60) → A Proper String (7635, 60) — human, dwarf, nightelf, skyborne_a, orc, troll, tauren, skyborne_h
- The Ancient Leaf (7632, 60) → Stave of the Ancients (7636, 60) — human, dwarf, nightelf, skyborne_a, orc, troll, tauren, skyborne_h
- An Introduction (7633, 60) — human, dwarf, nightelf, skyborne_a, orc, troll, tauren, skyborne_h
- Etched Rune (3108, 1) — dwarf
- The Hunter's Path (6074, 10) → Taming the Beast (6064, 10) → Taming the Beast (6084, 10) → Taming the Beast (6085, 10) → Training the Beast (6086, 10) — dwarf
- Etched Sigil (3117, 1) — nightelf
- The Hunter's Path (6071, 10) → Taming the Beast (6063, 10) → Taming the Beast (6101, 10) → Taming the Beast (6102, 10) → Training the Beast (6103, 10) — nightelf
- Taming the Beast (94007 f, 10) — skyborne_a, skyborne_h
- Taming the Beast (94978 f, 10) → Taming the Beast (94979 f, 10) → Taming the Beast (94013 f, 10) → Training the Beast (94050 f, 10) — skyborne_a, skyborne_h
- Etched Parchment (3087, 1) — orc
- The Hunter's Path (6068, 10) → Taming the Beast (6062, 10) → Taming the Beast (6083, 10) → Taming the Beast (6082, 10) → Training the Beast (6081, 10) — orc, troll
- Etched Tablet (3082, 1) — troll
- Etched Note (3092, 1) — tauren
- The Hunter's Path (6065, 10) → Taming the Beast (6061, 10) → Taming the Beast (6087, 10) → Taming the Beast (6088, 10) → Training the Beast (6089, 10) — tauren

### Rogue (29)

- Encrypted Letter (3102, 1) — human
- At Home in the Shadows (92483 f, 2) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- Seek out SI: 7 (2205, 10) → Snatch and Grab (2206, 10) — human, dwarf, gnome, nightelf, skyborne_a
- Seek out SI: 7 (2205, 10) → SI:7 (2300, 16) → Redridge Rendezvous (2281, 16) → Alther's Mill (2282, 20) — human, dwarf, gnome, nightelf, skyborne_a
- Mathias and the Defias (2360, 20) → Klaven's Tower (2359, 24) → The Touch of Zanzil (2607, 20) → The Touch of Zanzil (2608, 20) → The Touch of Zanzil (2609, 20) — human, dwarf, gnome, nightelf, skyborne_a
- Goblin Lockpicks (78270 f, 23) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- The Horn of Xelthos (78261 f, 23) → The Horn of Xelthos (78307 f, 23) → The Eye of Bhossca (78676 f, 35) → The Eye of Bhossca (78699 f, 35) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- The Manor, Ravenholdt (6681, 24) → Syndicate Sabotage (96779 f, 24) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- The Manor, Ravenholdt (6681, 24) → What's the Big Idea? (96781 f, 36) → Covert Extraction (96782 f, 36) — human, dwarf, gnome, nightelf, skyborne_a
- The Manor, Ravenholdt (6681, 24) → A Way In (96783 f, 36) → Master of Disguise (96784 f, 36) → Ain't No Telling (96785 f, 36) → The Syndicate Sting (96786 f, 36) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- The Manor, Ravenholdt (6681, 24) → Syndicate Emblems (6701, 60) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- Best Laid Plans (80453 f, 50) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- One Last Drop (80454 f, 50) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- Biding Our Time (80455 f, 50) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- Fool Me Twice (80526 f, 50) → The Talisman of Kazdor (80411 f, 50) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- A Simple Request (8233, 52) → Sealed Azure Bag (8234, 52) → Encoded Fragments (8235, 52) → The Azure Key (8236, 52) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- Junkboxes Needed (8249, 60) — human, dwarf, gnome, nightelf, skyborne_a, orc, troll, undead, skyborne_h
- Encrypted Rune (3109, 1) — dwarf
- Encrypted Memorandum (3113, 1) — gnome
- Encrypted Sigil (3118, 1) — nightelf
- Encrypted Parchment (3088, 1) — orc
- Therzok (1859, 10) → The Shattered Hand (1963, 13) → The Shattered Hand (1858, 13) — orc
- Find the Shattered Hand (2378, 16) → Zando'zan (2379, 16) → Wrenix of Ratchet (2382, 16) → Plundering the Plunderers (2381, 18) — orc, troll, undead, skyborne_h
- The Shattered Salute (2460, 20) → Deep Cover (2458, 20) → Mission: Possible But Not Probable (2478, 24) → Hinott's Assistance (2479, 26) → Hinott's Assistance (2480, 20) — orc, troll, undead, skyborne_h
- The Manor, Ravenholdt (6681, 24) → What's the Big Idea? (96781 f, 36) — orc, troll, undead, skyborne_h
- Encrypted Tablet (3083, 1) — troll
- Encrypted Scroll (3096, 1) — undead
- Mennet Carkad (1885, 10) → The Deathstalkers (1886, 13) → The Deathstalkers (1898, 13) → The Deathstalkers (1899, 13) → The Deathstalkers (1978, 13) — undead
- Fenwick Thatros (1998, 16) → Tools of the Trade (1999, 20) — undead

### Priest (27)

- Hallowed Letter (3103, 1) — human
- In Favor of the Light (5623, 4) → Garments of the Light (5624, 4) — human
- Divine Grace (94773 f, 10) — human
- Arcane Feedback (5676, 20) — human
- The Troll Scroll (79731 f, 35) — human, dwarf, gnome, nightelf, troll, undead
- Cenarion Aid (8254, 52) → Of Coursers We Know (8255, 52) → The Ichor of Undeath (8256, 52) → Blood of Morphaz (8257, 52) — human, dwarf, gnome, nightelf, troll, undead
- A Warning (7621, 60) — human, dwarf, gnome, nightelf, troll, undead
- The Balance of Light and Shadow (7622, 60) — human, dwarf, gnome, nightelf, troll, undead
- Hallowed Rune (3110, 1) — dwarf
- In Favor of the Light (5626, 4) → Garments of the Light (5625, 4) — dwarf, gnome
- Desperate Prayer (5634, 10) — dwarf
- A Lack of Fear (5641, 20) — dwarf
- Hallowed Memorandum (98574 f, 1) — gnome
- Confounding Flash (94817 f, 10) — gnome
- Contingency Plan (94818 f, 20) — gnome
- Hallowed Sigil (3119, 1) — nightelf
- In Favor of Elune (5622, 4) → Garments of the Moon (5621, 4) — nightelf
- Returning Home (5628, 10) → Stars of Elune (5627, 10) — nightelf
- Elune's Grace (5672, 20) — nightelf
- Hallowed Tablet (3085, 1) — troll
- In Favor of Spirituality (5649, 4) → Garments of Spirituality (5648, 4) — troll
- Hex of Weakness (5652, 10) — troll
- Shadowguard (5642, 20) — troll
- Hallowed Scroll (3097, 1) — undead
- In Favor of Darkness (5651, 4) → Garments of Darkness (5650, 4) — undead
- Touch of Weakness (5658, 10) — undead
- Dark Sacrifice (5644, 20) — undead

### Shaman (33)

- Archaic Rune (98581 f, 1) — dwarf
- Call of Earth (94373 f, 4) → Earth Sapta (94472 f, 4) — dwarf
- Call of Earth (94373 f, 4) → Call of Earth (94374 f, 4) → Call of Earth (94375 f, 4) — dwarf
- Call of Earth (96243 f, 4) — dwarf
- Call of Fire (94449 f, 10) — dwarf
- Call of Fire (94465 f, 11) → Call of Fire (94466 f, 14) → Fire Sapta (94473 f, 13) — dwarf
- Call of Fire (94465 f, 11) → Call of Fire (94466 f, 14) → Call of Fire (94467 f, 14) → Call of Fire (94468 f, 14) — dwarf
- Call of Water (94494 f, 20) → Call of Water (94495 f, 22) → Call of Water (94497 f, 22) → Call of Water (94499 f, 22) → Call of Water (94500 f, 23) → Call of Water (94501 f, 23) → Water Sapta (94616 f, 20) — dwarf
- Call of Water (94494 f, 20) → Call of Water (94495 f, 22) → Call of Water (94497 f, 22) → Call of Water (94499 f, 22) → Call of Water (94500 f, 23) → Call of Water (94501 f, 23) → Call of Water (94502 f, 23) → Call of Water (94503 f, 23) → Call of Water (94505 f, 23) — dwarf
- Call of Air (94789 f, 30) → Elemental Aid (96264 f, 33) → Storm, Earth, and Fire (79358 f, 43) → Heed My Call (96135 f, 40) → The Tempest's Weapons (96016 f, 40) — dwarf
- Challenge of the Desert Wolf (95753 f, 45) — dwarf, orc, troll, tauren, skyborne_h
- Material Assistance (97168 f, 60) — dwarf
- The Darkreaver Menace (97169 f, 60) — dwarf
- Rune-Inscribed Parchment (3089, 1) — orc
- Embracing the Elements (92484 f, 2) — orc, troll, tauren, skyborne_h
- Earth Sapta (1462, 4) — orc, troll, tauren, skyborne_h
- Earth Sapta (1463, 4) — orc, troll, tauren, skyborne_h
- Call of Earth (1516, 4) → Call of Earth (1517, 4) → Call of Earth (1518, 4) — orc, troll, skyborne_h
- Call of Fire (1522, 10) → Call of Fire (1524, 11) → Call of Fire (1525, 12) → Call of Fire (1526, 13) → Call of Fire (1527, 13) — orc, troll, tauren, skyborne_h
- Fire Sapta (1464, 13) — orc, troll, tauren, skyborne_h
- Call of Water (1528, 20) → Call of Water (1530, 22) → Call of Water (1535, 22) → Call of Water (1536, 22) → Call of Water (1534, 23) → Call of Water (220, 23) → Call of Water (63, 23) → Call of Water (100, 23) → Call of Water (96, 23) — orc, troll, tauren, skyborne_h
- Call of Water (1528, 20) → Call of Water (1530, 22) → Call of Water (1535, 22) → Call of Water (1536, 22) → Call of Water (1534, 23) → Call of Water (220, 23) → Call of Water (63, 23) → Call of Water (100, 23) → Call of Water (1103, 23) — orc, troll, tauren, skyborne_h
- Grant's Shield (79362 f, 25) — orc, troll, tauren
- Silvia's Sword (79363 f, 27) — orc, troll, tauren
- Call of Air (1531, 30) → Elemental Aid (79360 f, 33) → Eyes on the Sky (79364 f, 33) → Storm, Earth, and Fire (79361 f, 43) → Heed My Call (79366 f, 40) → The Tempest's Weapons (79442 f, 40) — orc, troll, tauren
- With Wind Beneath Your Wings (79365 f, 40) — orc, tauren
- Elemental Mastery (8410, 50) → Spirit Totem (8412, 52) → Da Voodoo (8413, 52) — orc, troll, tauren, skyborne_h
- Material Assistance (7667, 60) → The Darkreaver Menace (8258, 60) — orc, troll, tauren, skyborne_h
- Rune-Inscribed Tablet (3084, 1) — troll
- Rune-Inscribed Note (3093, 1) — tauren
- Call of Earth (1519, 4) → Call of Earth (1520, 4) → Call of Earth (1521, 4) — tauren
- Call of Fire (98517 f, 10) — skyborne_h
- Call of Air (96136 f, 35) → Elemental Aid (79360 f, 33) → Eyes on the Sky (79364 f, 33) → Storm, Earth, and Fire (79361 f, 43) → Heed My Call (79366 f, 40) → The Tempest's Weapons (79442 f, 40) — skyborne_h

### Mage (23)

- Glyphic Letter (3104, 1) — human
- A Student of the Arcane (92481 f, 2) — human, gnome, skyborne_a
- Speak with Bink (1879, 10) → Mage-tastic Gizmonitor (1880, 10) — human, gnome
- Speak with Belann (93791 f, 10) → Boughs in the Wind (93797 f, 10) — human, gnome, skyborne_a
- Report to Jennea (1919, 15) → Investigate the Blue Recluse (1920, 16) → Gathering Materials (1921, 15) → Manaweave Robe (1941, 15) — human, gnome
- Research Access (97286 f, 20) — human, gnome, skyborne_a, orc, troll, undead
- High Sorcerer Andromath (1939, 26) → Ur's Treatise on Shadow Magic (1938, 28) → Pristine Spider Silk (1940, 26) → Astral Knot Garment (1942, 26) — human, gnome
- Journey to the Marsh (1947, 38) → Hidden Secrets (1949, 38) → Get the Scoop (1950, 30) → Rituals of Power (1951, 40) → Mage's Wand (1952, 40) — human, gnome, skyborne_a, orc, troll, undead
- Items of Power (1948, 40) — human, gnome, skyborne_a, orc, troll, undead
- Return to the Marsh (1953, 40) → The Infernal Orb (1954, 40) → The Exorcism (1955, 40) → Power in Uldaman (1956, 40) → Mana Surges (1957, 40) → Celestial Power (1958, 40) — human, gnome, skyborne_a, orc, troll, undead
- A Lesson in Literacy (82084 f, 45) — human, gnome, skyborne_a, orc, troll, undead
- Magecraft (8250, 52) → Magic Dust (8251, 52) → The Siren's Coral (8252, 52) → Destroy Morphaz (8253, 52) — human, gnome, skyborne_a, orc, troll, undead
- Arcane Refreshment (7463, 60) — human, gnome, skyborne_a, orc, troll, undead
- Warlord Krellian (9362, 60) → Fragmented Magic (9364, 60) — human, gnome, skyborne_a, orc, troll, undead
- Scalebeard (90789 f, 60) — human, gnome, skyborne_a, orc, troll, undead
- Glyphic Memorandum (3114, 1) — gnome
- Glyphic Parchment (98576 f, 1) — orc
- Speak with Un'thuwa (1883, 10) → Ju-Ju Heaps (1884, 10) — orc
- Glyphic Tablet (3086, 1) — troll
- Speak with Anastasia (1881, 10) → The Balnir Farmstead (1882, 10) — troll, undead
- Report to Anastasia (1959, 15) → Investigate the Alchemist Shop (1960, 16) → Gathering Materials (1961, 15) → Spellfire Robes (1962, 15) — troll, undead
- Speak with Deino (1943, 26) → Waters of Xavian (1944, 26) → Laughing Sisters (1945, 26) → Nether-lace Garment (1946, 26) — troll, undead
- Glyphic Scroll (3098, 1) — undead

### Warlock (33)

- Tainted Letter (3105, 1) — human
- The Stolen Tome (1598, 4) — human, gnome
- Beginnings (1599, 4) — human, gnome
- Gakin's Summons (1685, 10) → Surena Caledon (1688, 10) → The Binding (1689, 10) — human, gnome
- Gakin's Summons (1717, 20) → Devourer of Souls (1716, 20) → Heartswood (1738, 20) → The Binding (1739, 20) — human, gnome
- The Orb of Soran'ruk (1740, 25) — human, gnome, orc, troll, undead
- You Have Served Us Well (397, 30) — human, gnome
- Seeking Strahad (1798, 30) → Tome of the Cabal (1758, 30) → Tome of the Cabal (1802, 30) → Tome of the Cabal (1804, 30) → The Binding (1795, 30) — human, gnome
- In Search of Menara Voidrender (4737, 31) → Components for the Enchanted Gold Bloodrobe (1796, 31) → Components for the Enchanted Gold Bloodrobe (4781, 34) → Components for the Enchanted Gold Bloodrobe (4782, 34) → Components for the Enchanted Gold Bloodrobe (4783, 37) → Fine Gold Thread (4785, 37) — human, gnome
- In Search of Menara Voidrender (4737, 31) → Components for the Enchanted Gold Bloodrobe (1796, 31) → Components for the Enchanted Gold Bloodrobe (4781, 34) → Components for the Enchanted Gold Bloodrobe (4782, 34) → Components for the Enchanted Gold Bloodrobe (4783, 37) → Components for the Enchanted Gold Bloodrobe (4784, 37) → The Completed Robe (4786, 38) — human, gnome
- Knowledge of the Orb of Orahil (4965, 35) → Fragments of the Orb of Orahil (1799, 40) → Cleansing of the Orb of Orahil (4961, 40) → Returning the Cleansed Orb (4976, 40) → The Completed Orb of Dar'Orahil (4964, 40) — human, gnome
- Summon Felsteed (4487, 40) → Summon Felsteed (4490, 40) — human, gnome
- Shard of a Felhound (4962, 40) — human, gnome, orc, troll, undead
- What Niby Commands (7601, 50) → Flawless Fel Essence (7602, 55) → Kroshius' Infernal Core (7603, 55) — human, gnome, orc, troll, undead
- An Imp's Request (8419, 52) → The Wrong Stuff (8421, 52) → Trolls of a Feather (8422, 52) — human, gnome, orc, troll, undead
- Mor'zul Bloodbringer (7562, 58) → Rage of Blood (7563, 58) → Wildeyes (7564, 58) → Lord Banehollow (7623, 58) → Ulathek the Traitor (7624, 58) → Xorothian Stardust (7625, 60) → Imp Delivery (7629, 60) → Bell of Dethmoora (7626, 60) → Wheel of the Black March (7627, 60) → Doomsday Candle (7628, 60) → Arcanite (7630, 60) → Dreadsteed of Xoroth (7631, 60) — human, gnome, orc, troll, undead
- The Prison's Bindings (7581, 60) → The Prison's Casing (7582, 60) → Suppression (7583, 60) — human, gnome, orc, troll, undead
- Tainted Memorandum (3115, 1) — gnome
- Tainted Parchment (3090, 1) — orc, troll, undead
- Piercing the Veil (1470, 3) — orc, troll, undead
- Vile Familiars (1485, 4) → Vile Familiars (1499, 4) — orc, troll, undead
- Halgar's Summons (1478, 10) — orc, troll
- Gan'rul's Summons (1506, 10) → Creature of the Void (1501, 11) → The Binding (1504, 11) — orc, troll, undead
- Devourer of Souls (1507, 20) → Blind Cazul (1508, 20) → News of Dogran (1509, 20) → News of Dogran (1510, 20) → Ken'zigla's Draught (1511, 20) → Dogran's Captivity (1515, 20) → Love's Gift (1512, 20) → The Binding (1513, 20) — orc, troll, undead
- Tome of the Cabal (1801, 30) → Tome of the Cabal (1803, 30) → Tome of the Cabal (1805, 30) → The Binding (1795, 30) — orc, troll, undead
- Seeking Strahad (2996, 30) — orc, troll, undead
- In Search of Menara Voidrender (4736, 31) → Components for the Enchanted Gold Bloodrobe (1796, 31) → Components for the Enchanted Gold Bloodrobe (4781, 34) → Components for the Enchanted Gold Bloodrobe (4782, 34) → Components for the Enchanted Gold Bloodrobe (4783, 37) → Fine Gold Thread (4785, 37) — orc, troll, undead
- In Search of Menara Voidrender (4736, 31) → Components for the Enchanted Gold Bloodrobe (1796, 31) → Components for the Enchanted Gold Bloodrobe (4781, 34) → Components for the Enchanted Gold Bloodrobe (4782, 34) → Components for the Enchanted Gold Bloodrobe (4783, 37) → Components for the Enchanted Gold Bloodrobe (4784, 37) → The Completed Robe (4786, 38) — orc, troll, undead
- Knowledge of the Orb of Orahil (4968, 35) → Fragments of the Orb of Orahil (1799, 40) → Cleansing of the Orb of Orahil (4961, 40) → Returning the Cleansed Orb (4976, 40) → The Completed Orb of Dar'Orahil (4964, 40) — orc, troll, undead
- Summon Felsteed (3631, 40) → Summon Felsteed (4490, 40) — orc, troll, undead
- Tainted Tablet (98575 f, 1) — troll
- Tainted Scroll (3099, 1) — undead
- Halgar's Summons (1478, 10) → Creature of the Void (1473, 10) → The Binding (1471, 10) — undead

### Druid (21)

- Verdant Sigil (3120, 1) — nightelf
- A Student of Nature (92485 f, 2) — nightelf, skyborne_a, tauren, skyborne_h
- Heeding the Call (5923, 10) → Moonglade (5921, 10) → Great Bear Spirit (5929, 10) → Back to Darnassus (5931, 10) → Body and Heart (6001, 10) — nightelf
- Lessons Anew (6121, 14) → The Principal Source (6122, 14) → Gathering the Cure (6123, 14) → Curing the Sick (6124, 14) → Power over Poison (6125, 14) — nightelf
- A Lesson to Learn (27, 16) → Trial of the Lake (29, 16) → Trial of the Sea Lion (272, 16) → Aquatic Form (5061, 16) — nightelf
- The Great Cat Spirit (98393 f, 20) → The Great Cat Spirit (98394 f, 20) → The Great Cat Spirit (98396 f, 20) → Blessings of the Great Cat Spirit (98731 f, 20) → To Darnassus (98397 f, 20) — nightelf
- Wisdom of the Guardians (81924 f, 50) — nightelf, tauren
- Torwa Pathfinder (9063, 52) → Bloodpetal Poison (9052, 52) → Toxic Test (9051, 52) → A Better Ingredient (9053, 52) — nightelf, skyborne_a, tauren, skyborne_h
- The Great Ursera Spirit (94006 f, 10) → Strength and Mercy (94638 f, 10) — skyborne_a, skyborne_h
- Child of Nature (94912 f, 10) — skyborne_a
- Moonglade (94914 f, 10) — skyborne_a
- Lessons Anew (6121, 14) → The Principal Source (6122, 14) → Gathering the Cure (6123, 14) → Curing the Sick (6124, 14) — skyborne_a
- A Lesson to Learn (27, 16) — skyborne_a
- The Great Cat Spirit (98393 f, 20) → The Great Windborne Cat Spirit (98341 f, 20) → The Great Windborne Cat Spirit (98404 f, 20) → Blessings of the Great Windborne Cat Spirit (98738 f, 20) → To Darnassus (98397 f, 20) — skyborne_a
- Verdant Note (3094, 1) — tauren
- Heeding the Call (5926, 10) → Moonglade (5922, 10) → Great Bear Spirit (5930, 10) → Back to Thunder Bluff (5932, 10) → Body and Heart (6002, 10) — tauren
- Lessons Anew (6126, 14) → The Principal Source (6127, 14) → Gathering the Cure (6128, 14) → Curing the Sick (6129, 14) → Power over Poison (6130, 14) — tauren
- A Lesson to Learn (26, 16) → Trial of the Lake (28, 16) → Trial of the Sea Lion (30, 16) → Aquatic Form (31, 16) — tauren
- The Great Cat Spirit (98340 f, 20) → The Great Cat Spirit (98405 f, 20) → The Great Cat Spirit (98342 f, 20) → Blessings of the Great Cat Spirit (98739 f, 20) → To Thunder Bluff (98362 f, 20) — tauren
- Lessons Anew (6126, 14) — skyborne_h
- The Great Cat Spirit (98340 f, 20) → The Great Windborne Cat Spirit (98341 f, 20) → The Great Windborne Cat Spirit (98404 f, 20) → Blessings of the Great Windborne Cat Spirit (98738 f, 20) → To Thunder Bluff (98362 f, 20) — skyborne_h

## Differenze tra le fonti (quest nella pagina)

- A Lesson to Learn (26): chi la dà: QuestieDB Turak Runetotem, Wowhead Forever Mathrengyl Bearwalker
- A Lesson to Learn (27): chi la dà: QuestieDB Mathrengyl Bearwalker, Wowhead Forever Turak Runetotem
- Call of Earth (1517): quest prima: QuestieDB [1516,1519,92466,94373], Classic [1516]
- Call of Earth (1518): quest prima: QuestieDB [1517,1520,92467,94374], Classic [1517]
- Call of Earth (1520): quest prima: QuestieDB [1516,1519,92466,94373], Classic [1519]
- Call of Earth (1521): quest prima: QuestieDB [1517,1520,92467,94374], Classic [1520]
- The Tome of Divinity (1641): quest prima: QuestieDB [], Classic [2998,3681]
- The Tome of Divinity (1642): quest prima: QuestieDB [1641], Classic []
- The Tome of Divinity (1645): quest prima: QuestieDB [], Classic [2997,2999,3000]
- The Tome of Divinity (1646): quest prima: QuestieDB [1645], Classic []
- Surena Caledon (1688): quest prima: QuestieDB [], Classic [1685]
- Grimand Elmore (1700): razze: QuestieDB 65, Classic 1 (Forever ha combinazioni razza-classe nuove)
- Devourer of Souls (1716): quest prima: QuestieDB [], Classic [1717]
- Components for the Enchanted Gold Bloodrobe (1796): quest prima: QuestieDB [], Classic [4736,4737,4738,4739]
- Fragments of the Orb of Orahil (1799): quest prima: QuestieDB [], Classic [4965,4967,4968,4969]
- Satyr Hooves (1842): quest prima: QuestieDB [1848], Classic [1839]; quest prima scelte a mano: 1839 (QuestieDB [1848])
- Speak with Un'thuwa (1883): razze: QuestieDB 0, Classic 144 (Forever ha combinazioni razza-classe nuove)
- Ju-Ju Heaps (1884): razze: QuestieDB 146, Classic 144 (Forever ha combinazioni razza-classe nuove)
- Waters of Xavian (1944): razze: QuestieDB 146, Classic 144 (Forever ha combinazioni razza-classe nuove)
- Investigate the Alchemist Shop (1960): razze: QuestieDB 146, Classic 144 (Forever ha combinazioni razza-classe nuove)
- Gathering Materials (1961): razze: QuestieDB 146, Classic 144 (Forever ha combinazioni razza-classe nuove)
- Spellfire Robes (1962): chi la dà: QuestieDB Josef Gregorian, Wowhead Forever Rhiannon Davis
- Snatch and Grab (2206): quest prima: QuestieDB [2205], Classic []
- Redridge Rendezvous (2281): quest prima: QuestieDB [], Classic [2300]
- SI:7 (2300): quest prima: QuestieDB [2205], Classic []
- The Tome of Nobility (4485): chi la dà: QuestieDB Arthur the Faithful, Wowhead Forever Tiza Battleforge
- Summon Felsteed (4490): quest prima: QuestieDB [], Classic [3631,4487,4488,4489]
- Garments of the Light (5625): razze: QuestieDB 68, Classic 4 (Forever ha combinazioni razza-classe nuove)
- In Favor of the Light (5626): razze: QuestieDB 68, Classic 4 (Forever ha combinazioni razza-classe nuove)
- Desperate Prayer (5634): razze: QuestieDB 4, Classic 5 (Forever ha combinazioni razza-classe nuove); chi la dà: QuestieDB Lariia, Wowhead Forever High Priestess Laurena
- A Lack of Fear (5641): nome su Wowhead Forever «Chastise»; chi la dà: QuestieDB High Priestess Laurena, Wowhead Forever High Priest Rohan
- Dark Sacrifice (5644): nome nel Classic «Devouring Plague»; chi la dà: QuestieDB Zayus, Wowhead Forever Miles Welsh
- Touch of Weakness (5658): chi la dà: QuestieDB Father Lankester, Wowhead Forever Aelthalyste
- Elune's Grace (5672): chi la dà: QuestieDB Laurna Morninglight, Wowhead Forever Priestess Alathea
- Arcane Feedback (5676): chi la dà: QuestieDB Brother Joshua, Wowhead Forever High Priestess Laurena
- Moonglade (5921): quest prima: QuestieDB [], Classic [5923,5924,5925]
- Moonglade (5922): quest prima: QuestieDB [], Classic [5926,5927,5928]
- Heeding the Call (5923): chi la dà: QuestieDB Kal, Wowhead Forever Denatharion
- Heeding the Call (5926): chi la dà: QuestieDB Gennia Runetotem, Wowhead Forever Innkeeper Pala
- Taming the Beast (6061): quest prima: QuestieDB [], Classic [6065,6066,6067]
- Taming the Beast (6062): quest prima: QuestieDB [], Classic [6068,6069,6070]
- Taming the Beast (6063): quest prima: QuestieDB [], Classic [6071,6072,6073,6721,6722]
- Taming the Beast (6064): quest prima: QuestieDB [], Classic [6074,6075,6076]
- The Hunter's Path (6068): chi la dà: QuestieDB Jen'shan, Wowhead Forever Sian'dur
- The Hunter's Path (6074): chi la dà: QuestieDB Thorgas Grimson, Wowhead Forever Olmin Burningbeard
- Training the Beast (6081): razze: QuestieDB 146, Classic 130 (Forever ha combinazioni razza-classe nuove)
- Sealed Azure Bag (8234): quest prima: QuestieDB [], Classic [8233]
- Elemental Mastery (8410): livello 50 in QuestieDB, 52 su Wowhead Forever
- Spirit Totem (8412): quest prima: QuestieDB [8410], Classic [8410,8411]
- Dispelling Evil (8414): quest prima: QuestieDB [], Classic [8415]
- A Troubled Spirit (8417): livello 50 in QuestieDB, 52 su Wowhead Forever
- Warrior Kinship (8423): quest prima: QuestieDB [], Classic [8417]

## Catene interrotte per razza (razze di QuestieDB)

Di solito è giusto (la quest dopo è di un’altra razza); con le combinazioni nuove di Forever (Skyborne, Undead Paladin, Human Hunter, Dwarf Shaman…) può essere un buco di QuestieDB: da verificare in gioco.

- druid 27 A Lesson to Learn: la catena si ferma qui: il passo dopo, 29 Trial of the Lake, non è per questa razza — skyborne_a
- druid 272 Trial of the Sea Lion: tolta: il passo prima [29] non è per questa razza — skyborne_a
- druid 6124 Curing the Sick: la catena si ferma qui: il passo dopo, 6125 Power over Poison, non è per questa razza — skyborne_a
- druid 6126 Lessons Anew: la catena si ferma qui: il passo dopo, 6127 The Principal Source, non è per questa razza — skyborne_h
- mage 1861 Mirror Lake: tolta: il passo prima [1860] non è per questa razza — skyborne_a
- mage 1920 Investigate the Blue Recluse: tolta: il passo prima [1919] non è per questa razza — skyborne_a
- mage 1921 Gathering Materials: tolta: il passo prima [1920] non è per questa razza — skyborne_a
- mage 1938 Ur's Treatise on Shadow Magic: tolta: il passo prima [1939] non è per questa razza — skyborne_a
- mage 1940 Pristine Spider Silk: tolta: il passo prima [1938] non è per questa razza — skyborne_a
- mage 1944 Waters of Xavian: tolta: il passo prima [1943] non è per questa razza — orc
- mage 1960 Investigate the Alchemist Shop: tolta: il passo prima [1959] non è per questa razza — orc
- mage 1961 Gathering Materials: tolta: il passo prima [1960] non è per questa razza — orc
- rogue 1858 The Shattered Hand: tolta: il passo prima [1963] non è per questa razza — troll
- rogue 1963 The Shattered Hand: tolta: il passo prima [1859] non è per questa razza — troll
- rogue 96781 What's the Big Idea?: la catena si ferma qui: il passo dopo, 96782 Covert Extraction, non è per questa razza — orc, troll, undead, skyborne_h
- warlock 1478 Halgar's Summons: la catena si ferma qui: il passo dopo, 1473 Creature of the Void, non è per questa razza — orc, troll
- warrior 1701 Fire Hardened Mail: la catena si ferma qui: il passo dopo, 1700 Grimand Elmore, non è per questa razza — skyborne_a
- warrior 1701 Fire Hardened Mail: la catena si ferma qui: il passo dopo, 1703 Mathiel, non è per questa razza — skyborne_a
- warrior 1701 Fire Hardened Mail: la catena si ferma qui: il passo dopo, 1704 Klockmort Spannerspan, non è per questa razza — skyborne_a
- warrior 1705 Burning Blood: tolta: il passo prima [1700] non è per questa razza — dwarf, nightelf, skyborne_a
- warrior 1706 Grimand's Armor: tolta: il passo prima [1705] non è per questa razza — dwarf, nightelf, skyborne_a
- warrior 1708 Iron Coral: tolta: il passo prima [1704] non è per questa razza — human, nightelf, skyborne_a
- warrior 1709 Klockmort's Creation: tolta: il passo prima [1708] non è per questa razza — human, nightelf, skyborne_a
- warrior 1710 Sunscorched Shells: tolta: il passo prima [1703] non è per questa razza — human, dwarf, gnome, skyborne_a
- warrior 1711 Mathiel's Armor: tolta: il passo prima [1710] non è per questa razza — human, dwarf, gnome, skyborne_a

## Da verificare (non nella pagina)

- druid 7506 The Emerald Dream...: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- druid 81919 Brought to Heel: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- druid 94911 Child of Nature: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- druid 94913 Moonglade: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- hunter 7503 The Greatest Race of Hunters: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- hunter 81919 Brought to Heel: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- hunter 92479 A Scribbled Letter: classe solo in QuestieDB (Wowhead Forever: classi 1), XP registrata in Forever
- mage 7500 The Arcanist's Cookbook: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- paladin 7501 The Light and How To Swing It: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- paladin 7509 The Forging of Quel'Serrar: classe solo in Wowhead Forever (QuestieDB senza classe)
- paladin 95771 A Taste of Darkness: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- priest 7504 Holy Bologna: What the Light Won't Tell You: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- rogue 2358 Horns of Nez'ra: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- rogue 7498 Garona: A Study on Stealth and Treachery: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- rogue 98529 Junkboxes Needed: classe solo in Wowhead Forever (QuestieDB senza classe)
- shaman 7505 Frost Shock and You: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- shaman 97243 Call of Fire: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- shaman 97244 Call of Fire: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- shaman 97245 Call of Fire: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- shaman 97257 Call of Fire: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- warlock 65593 Hearts of the Lovers: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 65597 The Binding: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 65601 Love Hurts: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 65602 What Is Love?: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 65603 The Binding: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 65604 The Binding: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 65610 Wish You Were Here: classe solo in Wowhead Forever (QuestieDB senza classe)
- warlock 7502 Harnessing Shadows: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- warrior 1782 Furen's Armor: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- warrior 7499 Codex of Defense: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe)
- warrior 7509 The Forging of Quel'Serrar: classe solo in Wowhead Forever (QuestieDB senza classe)
- warrior 84135 Beach Bot: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- warrior 84211 Poacher's Den: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- warrior 84213 Rift Away: classe solo in QuestieDB (Wowhead Forever non la dà come quest di classe), XP registrata in Forever
- warrior 92479 A Scribbled Letter: classe solo in Wowhead Forever (QuestieDB: classi 4)

## Escluse di proposito

- per 3 classi o più (non è di classe): 20 (Vile Familiars, A Gently Shaken Gift, Wild Leather Vest)
- quest di profession: 52 (On Iron Pauldrons, Horns of Frenzy, The Origins of Smithing, In Search of Galvan, Smelt On, Smelt Off, The Great Silver Deceiver, The Art of the Imbue, Expert Blacksmith!, …)
- raid o set dei dungeon 0.5 (fuori dal leveling): 304 (Strength of Mount Mugamba, The Rage of Mount Mugamba, Paragons of Power: The Vindicator's Armguards, Paragons of Power: The Vindicator's Belt, Paragons of Power: The Vindicator's Breastplate, Armaments of War, Conqueror's Spaulders, Signet of Unyielding Strength, …)
- segnata <NYI> nei dati del client: 14 (<NYI> A Blessing of Light, <NYI> The Light Protects You, <NYI> <TXT> In the Dark it was Created, <NYI> In the Dark It was Created, <NYI> <TXT> Undead Priest Robe, <NYI> No Longer a Shadow, <NYI> <TXT> Flirting With Darkness, <NYI> Flirting With Darkness)
