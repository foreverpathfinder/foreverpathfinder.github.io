<a href="https://ko-fi.com/staliot"><img align="right" src="addon/pubblicazione/kofi.png" width="210" alt="Support me on Ko-fi"></a>
<img src="addon/pubblicazione/banner.png" width="600" alt="Forever Pathfinder">

<p>
  <img src="addon/pubblicazione/cf-1-route.png" width="400" alt="Route: the next thing to do, then the stage one line per item">
  <img src="addon/pubblicazione/cf-5-entrances.png" width="400" alt="Every entrance of a dungeon, one button each">
  <img src="addon/pubblicazione/cf-4-dungeon.png" width="400" alt="A dungeon: quests in your log, chains step by step, what to do now">
  <img src="addon/pubblicazione/cf-7-professions.png" width="400" alt="Professions: at a cap, the trainer who teaches the next rank">
</p>

A free leveling addon for **WoW: Forever**, from 1 to 60, for every race (Skyborne included) and every class: the whole guide in a window inside the game. [CurseForge](https://www.curseforge.com/wow/addons/forever-pathfinder) · [download and how to install](https://foreverpathfinder.github.io/).

## What you get

- **Route**: the next thing to do, step by step, for your starting zone. Items tick themselves when you turn in the quest, and the map button drops a waypoint where Questie says.
- **Talents**: the build at any level, with up to three builds per class to pick from, rotation, spells and racials.
- **Dungeons**: a verdict per faction, the quests to pick up first, bosses in order with tips, a map of the inside and the entrance, checked against the game.
- **Professions**: the 1–300 route, materials, and the trainer to visit at each cap.
- **Alts**: which alt to make next and how the Legacy points work.
- **English, Italian, Spanish or French**. Game names stay in English in English and Italian; Spanish and French use the game client's names.

## How the guide is made

Builds follow the most voted leveling guides on Mobalytics, with Icy Veins and the game data for the others. Routes, quests, zones, dungeon quests and entrances are checked against live game data (Wowhead, Questie's database, the game files). Every tip says whether it is confirmed by several sources, comes from a single one, or is new in Forever.

Found a mistake? [Report it](https://foreverpathfinder.github.io/report) (no account needed) or [open an issue](https://github.com/foreverpathfinder/foreverpathfinder.github.io/issues).

## Support

If the guide saves you some time, you can buy me a coffee:

[![Support me on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/staliot)

## Italiano

Guida di leveling gratuita per **WoW: Forever**, dall'1 al 60, per tutte le razze (Skyborne inclusi) e tutte le classi. L'[addon](https://foreverpathfinder.github.io/) porta la guida dentro il gioco, con le voci che si spuntano da sole e i segnaposti di Questie. Percorso, talenti a ogni livello, dungeon con quest, boss, mappa e ingresso, profession e alt. Testi in italiano e inglese. Errori? [Segnalali qui](https://foreverpathfinder.github.io/report.html), senza account.

## Development

- The website has only the download page (`index.html`) and the report page (`report.html`).
- Data in `src/data/`, texts in `src/i18n/` (Italian is the source, `en.json` the English).
- `node src/tools/build.js` renders the guide into `build/` (not published); `node src/tools/addon.js` reads it and writes the addon data and the zip; `node src/tools/addon-test.js` runs the checks.
- The full working guide (in Italian) is `src/AGGIORNARE.md`.
- When the version in `addon/ForeverPathfinder/ForeverPathfinder.toc` changes, a GitHub workflow uploads the zip to CurseForge as a beta.

Fonts: Barlow by Jeremy Tribby, SIL Open Font License. No Blizzard files are included in the addon: game icons are used by name. Addon license: MIT (`addon/LICENSE`).

*Free personal project, not affiliated with Blizzard Entertainment. World of Warcraft, icons and maps © Blizzard Entertainment; map tiles and data via Wowhead.*
