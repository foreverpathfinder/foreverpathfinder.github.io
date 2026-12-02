# Motivi delle quest del percorso: fonti e controlli

Generato da `node src/tools/questwhy.js <cartella>` il 2026-12-02 (dati: `src/data/questwhy.json`, tooltip dei segnaposti e «Adesso» del Percorso).

## Regole

- **Ricompensa**: un oggetto vale se lo danno almeno 2 fonti fra QuestieDB, Polestar forever-db, Wowhead Forever e Classic. L’addon la mostra solo se serve alla classe: bag sempre; armi e armature verdi o meglio che la classe usa (armatura del suo tipo, mantelli, anelli, collane); altri oggetti solo nelle quest di classe.
- **Catena**: A viene prima di B se lo dicono almeno 2 fonti fra QuestieDB, Polestar e Classic. Meta: una quest della scheda Dungeon, una quest di classe o l’ultima quest della catena con una ricompensa utile alla classe.
- **XP**: quella raccolta in gioco da Questie (`xpDB-traces.lua`); «XP alta» se è almeno 1,5 volte la mediana delle quest dello stesso livello. Senza tracce, l’XP di Polestar.
- **A mano** (`MANO` in `questwhy.js`): spell, Flight Path e zone che le quest sbloccano, dai testi delle milestone.

## Quest del percorso

668 nomi, 1122 quest.

## Ricompense con una fonte sola (non mostrate)

- A Lesson in Divinity (94435): Symbol of Life 6866
- A Magical Affront (94413): Elixir of Lion's Strength 2454
- Aquatic Form (31): Idol of Shifting Tides 263411
- Aquatic Form (5061): Idol of Shifting Tides 263411
- Arugal's Folly (98298): Foulfur Gloves 281315
- Bartolo's Yeti Fur Cloak (565): Yeti Skinner 287069
- Big Game Hunter (208): #270084 270084, #270085 270085
- Blight No More (92449): #275438 275438
- Blight No More (95026): #276341 276341
- Bloodmaster's Ring (95063): Bloodmaster's Ring 275043
- Call of Air (94789): Air Totem 5178
- Call of Air (96136): Air Totem 5178
- Call to Arms (679): #270069 270069
- Catching Wind (92840): Weak Troll's Blood Potion 3382
- Dark Heart (3062): #270104 270104, #270105 270105
- Earth Sapta (94472): Earth Sapta 6635
- Elixir of Agony (515): #276727 276727
- Flags of Our Forebears (91794): #275742 275742
- Foul Magics (673): #270073 270073
- Gaseous Gold (96063): Riverglades Marsh Gas 274922
- Horde Presence (3514): Runed Gauntlets 270038
- Old Fire-Eye (95140): Wolfsbane 267369
- Raene's Cleansing (1046): Replica Dartol's Rod of Transformation 276242
- Remember That I Love You (95161): Tarnished Locket 279870
- Soft Saber Pelts (87288): Soft Saber Sack 280088
- Stronger than Steel (96260): #273654 273654
- Teldrassil (940): Forest Oracle's Cloak 281250
- The Moonsilver Blade (95126): Moonsilver Blade 268484
- The People's Militia (14): Boots of the People's Militia 270006
- The Sleeper Has Awakened (5321): Deerhide Pants 270014
- Vyrin's Revenge (531): Hunting Satchel 270017

## Senza XP registrata

- A Sealed Crate
- Earth Sapta
- Fire Sapta
- Light's Hope Chapel
- The Symbol of Life
- Water Sapta
- What Niby Commands
