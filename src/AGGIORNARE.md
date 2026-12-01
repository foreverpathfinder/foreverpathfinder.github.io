# Forever Pathfinder: guida per chi ci lavora

Aggiornato il 30 nov 2026 · **addon 1.10.34** (quest di classe confrontate con più fonti: Polestar forever-db e le guide Forever di RestedXP, WoW-Pro, APR e Polestar oltre a QuestieDB, Wowhead e Classic, vedi §8 «Quest di classe»; prima, nell’addon 1.10.33: Classe › Quest: tutte le quest di classe a catene come nella scheda Dungeon, dati in `src/data/classquests.json` da `classquests.js`; prima, nell’addon 1.10.32: **guida web chiusa il 30 nov** (decisione dell’utente: il sito non si usava; resta solo la pagina di download `index.html` e quella delle segnalazioni `report.html`; le pagine della guida si generano ancora, in `build/` fuori da git, solo perché `addon.js` ne ricava `Data.lua`; i vecchi indirizzi `WoW_Forever_Leveling_Companion*.html` e `addon.html` rimandano al download; prima, nell’addon 1.10.31: rotta dell’Orda 33–60 del 30 nov: 24 tappe con lo stesso metodo dell’Alleanza, vedi §8 «Rotte 30–60»; ✔ solo dove le due rotte hanno almeno 5 quest in comune e almeno metà di quelle di APR, se no 🟡; prima, nel sito v41: spunte e segnaposti del 30 nov: le voci si spuntano anche senza QUEST_TURNED_IN, che su Forever a volte non arriva; milestone 58–59 con «In alternativa, Mount Hyjal» spuntate da uno dei due gruppi di quest; segnaposti sbiaditi per NPC; nomi spagnoli e francesi uguali a quelli del client; prima, nel sito v40: rotta dell’Alleanza 33–60 del 30 nov: 24 tappe sulle fasce di Mobalytics con l’ordine di Azeroth Pilot Reloaded e Polestar, quest presenti in tutte e due con XP registrata in Forever, vedi §8 «Rotte 30–60»; prima, struttura per il 30–60 del 30 nov, audit M12/M13/M14/B12: classi, talenti, rotte e nodi Ore/Herb in file a parte sotto `data/` caricati quando servono, pagina da 1,4 MB a 0,5 MB; livello massimo, primo talento e gradi delle profession in `common.json`; consiglio → boss dei dungeon e talenti «non in build» dai dati invece che dal testo tradotto; `test.js` e `icons.js` provano anche i livelli 40, 50 e 60; prima, audit del 29 nov in `docs/audit-2026-11-29.md`: link di condivisione e salvataggi validati in `fix()`, SRI sulle librerie di cdnjs, accessibilità e pulsanti da 44 px, slider e calcolatore più leggeri, addon con meno ridisegni e controllo dei `local`; prima, caccia ai bug del 29 nov: nomi delle quest dei dungeon come in QuestieDB, quest di classe del Rogue The Horn of Xelthos e The Eye of Bhossca, `/fp find` con le maiuscole accentate, pulsanti da 44 px nella scheda Profession; prima, nella 1.10.25: ogni personaggio vede solo le quest che può fare: chi può fare una quest viene da QuestieDB e restringe milestone e quest dei dungeon, `test.js` lo controlla su tutte le combinazioni, vedi §5 «Chi può fare una quest»; prima, nella 1.10.24: zone rimappate da Forever: 16 NPC di Stormwind, 19 tra NPC e mob di Mulgore e 2 delle Eastern Plaguelands che Wowhead aveva convertito due volte, più 3 NPC su cui ora due fonti concordano; nella 1.10.23: 23 NPC di Redridge spostati dove li ha il gioco: Wowhead li aveva alle coordinate del Classic, vedi §8 «Confronto con Twinmap»; prima, nella 1.10.22: gradi dei trainer delle profession dai dati del gioco via Twinmap: il titolo è un grado sopra, Artisan Enchanting solo da Annora a Uldaman; prima, nella 1.10.21: porte secondarie dei dungeon con il loro nome come Twinmap, Maraudon viola e arancione e Dire Maul East sul retro nuove; trainer dentro i dungeon, Annora a Uldaman e Henry Stern a Razorfen Downs, sulla mappa del dungeon e nei consigli di Enchanting e Cooking; beta su CurseForge a lotti, con `gh workflow run curseforge.yml`)).

Guida al leveling 1–60 per **WoW: Forever** (Classic+ di Blizzard, uscito il 5 nov 2026): 10 razze, 9 classi, in italiano, inglese, spagnolo e francese.
Il prodotto è l’**addon** per il gioco, che porta la guida in una finestra e la collega a mappa, quest, talenti e trainer. Il sito pubblicato ha solo due pagine scritte a mano: download dell’addon (`index.html`) e segnalazioni (`report.html`). Non c’è più lavoro doppio: si aggiornano i dati e si rigenera l’addon.

Il livello 1–30 è dettagliato quest per quest. Dal 30 al 60 Alleanza e Orda hanno 24 tappe ciascuna con le quest in ordine da due addon di rotte (30 nov); le poche tappe dell’Orda dove le due rotte concordano poco restano 🟡.

---

## 1. Inizio sessione

1. Leggi questo file e basta. Il resto si apre solo nel punto che serve (`grep -n`).
2. Nella cartella del progetto lancia `git status` e `git log --oneline -5`. A volte ci lavorano più sessioni: committa **solo i file che hai toccato**.
3. Il server locale non serve più: `addon.js` serve da sé le pagine di `build/`. Per guardare la pagina di download o delle segnalazioni basta il server `guida-wow` (cartella Desktop, porta 8765).

## 2. Dove sta cosa

| Cosa | Dove |
|---|---|
| Progetto | cartella `WoW Forever leveling companion/` sul Desktop (Windows 11, Git Bash e PowerShell) |
| Sito pubblicato | https://foreverpathfinder.github.io/ (GitHub Pages da `main`) = pagina di download dell’addon; segnalazioni `/report` |
| Repo | `foreverpathfinder/foreverpathfinder.github.io`. Il vecchio repo `Stalioot/wow-forever-leveling-companion` fa solo da rimando: non toccarlo |
| CurseForge | progetto 1787542, https://www.curseforge.com/wow/addons/forever-pathfinder (account dell'utente «Staliot») |
| Gioco dell'utente | `C:\Program Files (x86)\World of Warcraft\_forever_\`. Addon in `Interface\AddOns\`: ci sono anche Questie, OneForAll e MapUtils, con sorgenti leggibili |
| Pagina di prova | Pagina privata (link nelle note locali): l'addon in un WoW finto. Sorgenti in `src/prova/`, preparazione con `node src/tools/prova.js <cartella>`. È ferma all'aspetto di prima della 1.10 |

Il nome è **Forever Pathfinder**. Le pagine generate tengono il vecchio nome «WoW_Forever_Leveling_Companion» (in `build/`); nella radice restano col vecchio nome solo quattro rimandi alla pagina di download, nella lingua della pagina, per non rompere link e QR.

## 3. Ciclo di lavoro

Ciclo unico: **dati → addon**. Il sito non si prova e non si pubblica più.

1. **Modifica solo i sorgenti**: `src/data/*`, `src/i18n/*`, `addon/ForeverPathfinder/Core.lua`, e per la pagina di download `index.html` (e `report.html`). `src/engine.js`, `src/template.html`, `src/style.css` sono il generatore dei testi dell'addon: tocca solo se cambia una scheda. `build/`, `Data.lua` e lo zip sono **generati**: non toccarli a mano.
2. **Genera la guida**: `node src/tools/build.js` (scrive `build/`, fuori da git). Leggi gli avvisi:
   - «testi senza traduzione inglese/spagnola/francese» → `src/i18n/missing-<lingua>.json` (vanno aggiunti a `en.json`, `es.json`, `fr.json`, anche quando sono identici; vedi §5 «Testi e traduzioni»);
   - «<lingua>-ui: … non trovato» → una scritta di `template.html`/`engine.js` è cambiata: aggiorna la coppia in `en-ui.json`, `es-ui.json`, `fr-ui.json`;
   - talent, NPC o quest non validi → `src/check-report.txt`;
   - «ordine corto» per alcune build B/C: è normale.
3. **Prove**: solo quelle dell'addon (punto 4). Le prove del sito (`test.js`, `icons.js`) sono state tolte il 30 nov con la guida web: il filtro delle quest per personaggio lo controlla la prova 4e dell'addon.
4. **Addon**:
   - `node src/tools/addon.js` (circa 4 min; serve le pagine di `build/` da sé, niente server) → rigenera `Data.lua` e `ForeverPathfinder.zip`;
   - `node src/tools/addon-test.js` → «addon: tutte le prove ok» (7 client: enUS ×2, deDE, itIT, esES, esMX, frFR × 56 combinazioni; addon in it, en, es, fr). La prova 4e fa `/fp dungeon` dal 15 al 60 con ogni razza-classe e fallisce se compare una quest limitata (da `questinfo.json`) che non è per quel personaggio. Usa fengari in `%LOCALAPPDATA%/fp-lua`. Il Questie finto della prova è quello di un client inglese: i nomi spagnoli e francesi li trova solo ripiegando sull'inglese (`enName`).
5. **Guarda il risultato**:
   - pagina di download e segnalazioni, solo se le cambi: browser integrato a **390×844** e su desktop;
   - addon: `PV="Razza,CLASSE,livello" PVBG='#14181d' node src/tools/addon-preview.js itIT|enUS|esES|frFR <scheda> <cartella>`. Schede: `livello`, `talent`, `dungeon`, `prof`, `classe`, `alt`, `altro`, `info`, `opzioni`. Varianti: `"dungeon.<nome>"` clicca un pulsante (per i dungeon nuovi l’etichetta ha il pallino: `"dungeon.The Drowned City |cff7fd4b0•|r"`), `"talent~400"` scorre di 400 px;
   - **manda gli screenshot all'utente**.
6. **Versione**, quando cambia qualcosa di visibile:
   - `version` e `updated` in `src/data/common.json` erano la versione del sito (`v42`): dal 30 nov non servono più, si cambia solo la versione dell'addon. Se cambi `updated` (a mano: quel file ha un formato suo) Per una data nuova serve la riga in `en.json`, `es.json` e `fr.json` (es. «15 novembre 2026» → «November 15, 2026», «15 de noviembre de 2026», «15 novembre 2026»);
   - addon: `## Version` in `addon/ForeverPathfinder/ForeverPathfinder.toc` e le quattro pill «versione» in `index.html` (it, en, es, fr), poi aggiorna `addon/changelog.md` (in inglese). Le versioni non ancora caricate (sopra l'ultimo tag `cf/v<versione>`) stanno in **una sola sezione** in cima, col titolo della versione più nuova: se la sezione in cima è già caricata ne apri una nuova `### <versione>`, altrimenti rinomini il titolo di quella esistente con la tua versione. I tuoi punti vanno **al posto giusto per rilevanza** per chi gioca: prima le novità grosse e i fix importanti, poi i ritocchi. Scrivili come li scriverebbe una persona ai giocatori: frasi brevi, cosa cambia in gioco, niente dettagli interni (fonti, database, script, test). Le sezioni già caricate restano com'erano (esempio del formato: la 1.10.35).
7. **Commit** dei soli file toccati:
   - comando: `git -c user.email=80699208+Stalioot@users.noreply.github.com commit`;
   - messaggio in italiano, senza righe di attribuzione (niente `Co-Authored-By`, nessuna citazione di strumenti).
8. **Pubblica solo se l'utente lo dice** («pusha», «pusha in beta»):
   - `git push`. Pages (pagina di download e zip) si aggiorna in 1–2 minuti;
   - il merge su `main` aggiorna solo la pagina di download: **CurseForge non si carica più da solo** (decisione dell'utente del 30 nov). Le versioni dell'addon si accumulano e si caricano **a lotti di 2–3 modifiche**; subito solo per bug importanti o contenuti che mancavano;
   - per caricare, dalla cartella del repo, con `main` aggiornato: `gh workflow run curseforge.yml` (beta). Il workflow `.github/workflows/curseforge.yml` carica lo zip committato con la versione del `.toc` e, come changelog, la sezione in cima ad `addon/changelog.md` così com'è (tutto ciò che sta sopra l'ultima versione già caricata). Controlla con `gh run list --workflow curseforge.yml --limit 3`: il tag `cf/v<versione>` vuol dire «già caricata» (un secondo avvio non ricarica);
   - poi copia l'addon nel gioco: `cp -r addon/ForeverPathfinder/. "<gioco>/Interface/AddOns/ForeverPathfinder/"`. L'app CurseForge dell'utente a volte rimette la versione pubblicata: in quel caso ricopiala.

## 4. File

| File | Cosa contiene |
|---|---|
| `src/data/common.json` | versione, data, regole del gioco lette da sito e addon (`maxLevel` 60, `talentStart` 10 = primo talento, `profRanks` = `[livello, grado, skill da, skill max]` delle profession), `lateNote` (avviso sul 30–60), bonus XP, regole, camping, crate, fonti comuni. Per un livello o un grado nuovo si cambia solo qui (sito: `MAXL`, `T0`, `profTasks`; addon: `ForeverPathfinderConst` in `Data.lua` → `V.K`) |
| `build/data/` (generata, fuori da git) | parti della guida caricate a richiesta dalle pagine generate (`part()` in `engine.js`): `data/<it\|en\|es\|fr>/<classe>.json` (`{c: classe, t: talenti}`), `data/<lingua>/r-<rotta>.json`, `data/nodes.json` (nodi Ore/Herb, solo quando si accendono). La pagina tiene un indice leggero (nome, spec e build delle classi; nome e continente delle rotte) e in `D.parts` l'impronta di ogni file, usata come `?versione` per la cache |
| `src/data/classes/<classe>.json` | `build` (51 talent, uno per livello dal 10), `builds` A/B/C, `why` (perché di ogni talent), `summary`, `buildSource`, `compare`, `spells` e `talentSpells` (`[livello, nome, icona, testo]`), `rotation` e `rotNotes`, `milestones`, `camp`, `professions`, `stats`, `races`, `forever` (novità), `sources`, `doubts` |
| `src/data/talents/<classe>.json` | alberi del client da foreverchanges.pro: `node src/tools/fc.js <classe>`. Il campo `wfSame` dice se wowforever.be ha lo stesso albero: se sì, il sito incorpora il suo calcolatore |
| `src/data/factions/alliance.json`, `horde.json` | razze, rotte 1–30 (`segments` e `steps`), `late` (tappe 30–60), `milestones` di fazione, `dungeons` `[nome, min, max, dove, nota]`, `crates` |
| `src/data/dungeons.json` | scheda Dungeon (schema sotto); `general` e `glossary` = «Come conviene farli» |
| `src/data/dgmaps.json`, `build/dgmap/*.webp` | mappe dei dungeon della guida web (le immagini non sono più nel repo; l'addon usa `dgplan.json`): immagine, boss e ingresso in pixel, più `x` (altri ingressi visti da dentro, `[etichetta, x, y]`) e `t` (trainer delle profession dentro il dungeon, `[nome, x, y, icona, nota]`); li crea `dgmaps.js` (costante `INSIDE`, in yard come i boss) |
| `src/data/dgplan.json` | piante dei dungeon per l'addon (sezione «Pianta»/«Layout» della scheda Dungeon): terreno e stanze come FileID di texture del gioco, in yard (nello zip solo numeri). Lo crea `dgmaps.js`: i FileID del terreno li legge dal `.wdt` nell'archivio di Forever con il codice di Twinmap e le chiavi che il server ha messo in `_forever_/Cache/ADB` (servono per i dungeon nuovi). `addon.js` lo mette in `ForeverPathfinderPlan`. Nei dungeon all'aperto il terreno passa da una maschera fatta da noi (`addon/ForeverPathfinder/Masks/*.tga`, la sagoma attorno a boss e ingresso); in quelli al chiuso niente terreno. Visore con zoom e trascinamento; boss col ritratto dal `displayID` di OneForAll (`SetPortraitTextureFromCreatureDisplayID`), o la sua icona di riserva |
| `src/data/zones.json` | zone consigliate per razza e livello: `node src/tools/zones.js <cartella QuestieDB>` |
| `src/data/profs.json` | percorsi 1–300 delle professioni (fonte: wowforever.be «Leveling 1-300») |
| `src/data/alts.json`, `transfers.json` | scheda Alt (classifica, piano dell'alt, Legacy); cambi di continente |
| `src/data/worldmap.json`, `uimaps.json` | mappa di Wowhead (`map.js`); zone di Wowhead con gli uiMapID del gioco (`uimaps.js`), per i segnaposti nell'addon |
| `src/data/classquests.json` | quest di classe per la pagina Classe › Quest (`q` = per ID nome, livello, chi la dà, zona, nomi es/fr, esclusive `x`; `k` = per razza-classe le catene di ID dal primo passo all'ultimo). Lo crea `node src/tools/classquests.js <cartella>`, che scrive anche `docs/quest-classe-fonti.md` (fonti, differenze, quest da verificare); `addon.js` lo mette in `ForeverPathfinderClassQuests` |
| `src/data/quests.txt`, `questinfo.json` | elenco delle quest di Forever (`quests.js`; serve a controllare i nomi); chi può fare ogni quest e a chi sono amici gli NPC, da QuestieDB (`questinfo.js`, vedi §5) |
| `src/i18n/en.json`, `es.json`, `fr.json` | traduzione dei **dati**: `{"testo italiano esatto": "traduzione"}` |
| `src/i18n/en-ui.json`, `es-ui.json`, `fr-ui.json` | template ed engine: coppie `["italiano", "traduzione"]` sostituite come sottostringhe. Spagnolo e francese hanno in fondo anche le scritte uguali in italiano e in inglese (scheda «Dungeon», «Rotation», «Bags»…), che in `en-ui.json` non servono |
| `src/i18n/names-es.json`, `names-fr.json` | nomi del client spagnolo (esES) e francese di quest, NPC, oggetti, object e zone usati nella guida: `{"nome inglese": "nome del client"}`. Li crea `node src/tools/names.js <cartella QuestieDB>` (vedi §8) |
| `src/engine.js`, `template.html`, `style.css` | motore del sito (nessun dato di gioco), struttura, stile (colori come variabili in `:root`) |
| `addon/ForeverPathfinder/` | `.toc` (Interface 16001), `Core.lua` (scritto a mano), `Data.lua` (generato, ~10 MB: non leggerlo intero), `icon.tga`, `Fonts/` (Barlow e Barlow Condensed, licenza OFL). Niente librerie proprie: LibDBIcon arriva da Questie |
| `index.html`, `report.html` | pagina di download dell'addon (fino al 30 nov era `addon.html`, che ora rimanda qui) e pagina delle segnalazioni, scritte a mano, IT, EN, ES e FR nella stessa pagina (`data-l`) con il menu delle bandierine |
| `addon/pubblicazione/` | immagini e testi per CurseForge (`README.md`: riassunto, galleria, descrizione in Markdown, come riordinare la galleria) |
| `PRODUCT.md` | contesto di prodotto per la skill impeccable (design) |

**Strumenti** in `src/tools/` (quelli non citati altrove):
- `mobalytics.js`: lettori delle guide e confronto delle build (vedi §8);
- `qdb.js`, `dg35.js`: dati di QuestieDB e quest dei dungeon (vedi §8);
- `dgmaps.js`: mappe dei dungeon da Twinmap installato sul PC (terreno dai blocchi, stanze da `interiors.json`, boss da `DUNGEON_PINS`/`NEW_DUNGEON_PINS`). Rilancialo quando Twinmap si aggiorna; le immagini sono ricavate dai file del gioco e l'utente ha deciso di pubblicarle (17 nov). Ritratti: `displayID` e icone di riserva da OneForAll (`Data/Dungeons/*.lua`); sul sito la miniatura del modello su Wowhead, controllata a ogni esecuzione (molti modelli nuovi di Forever non ci sono: teschio). Nel sito i boss si numerano con l'ordine di `dungeons.json`; i nomi d'incontro diversi da quelli del mostro vanno in `AK` (`dgmBoss` in `engine.js`);
- `addon-preview.(js|lua)`: anteprime dell'addon;
- `addon-test.(js|lua)`: prove dell'addon;
- `quests-check.lua` con `runlua.js`: controllo dei collegamenti delle quest;
- `icon.js`, `logo.js`: icone dell'app e logo.

**Chiavi**:
- razze: `human dwarf gnome nightelf skyborne_a orc undead troll tauren skyborne_h`;
- rotte: `elwynn dunmorogh teldrassil zephras_a durotar mulgore tirisfal zephras_h`;
- fazioni: `A`, `H`.

## 5. Schemi dei dati

- **Testi e traduzioni**: ogni testo italiano dei dati ha la sua riga in `en.json`, con chiave = testo italiano **esatto**.
  - Se cambi un testo, cambia anche la chiave: togli la riga vecchia e aggiungi la nuova.
  - I nomi di gioco restano in inglese nella versione italiana e in quella inglese. In spagnolo e francese (decisione dell'utente del 23 nov) quest, NPC, oggetti, zone e boss hanno il **nome del client** dove c'è una fonte (`names-<lingua>.json`); spell, talenti, alberi, specializzazioni, profession e termini di gioco (Trainer, Flight Master, Rage…) restano in inglese.
  - **Aggiungere o cambiare un testo dei dati**: la chiave italiana va in `en.json`, `es.json` e `fr.json`, ognuna con la sua traduzione. Non servono i testi che sono esattamente un nome di `names-<lingua>.json` (`build.js` prende il nome del client) né i nomi di spell e talenti (restano come sono). Nei testi spagnoli e francesi un nome di quest, NPC o zona va scritto **esattamente** come in `names-<lingua>.json` (stesse maiuscole e accenti, articoli fuori dal `<b>`): sito e addon confrontano i nomi dei testi con quelli di mappa, boss e quest; le chiavi dei dati restano inglesi e si raggiungono con `D.en` (nome tradotto → inglese) e `EN()` in `engine.js`.
  - Tono: spagnolo col **tú** («misiones», «hechizos», «mazmorras», «entrenador»); francese col **vous** («quêtes», «sorts», «donjons», «alts», «PNJ», «Trainer»). Niente note del tipo «testo inglese → traduzione».
  - Le scritte di template ed engine vanno in `en-ui.json`, `es-ui.json`, `fr-ui.json`.
  - Per molti testi nuovi: uno script nello scratchpad che prepara i lotti con il glossario dei nomi, li fa tradurre e controlla tag, numeri, simboli e nomi prima di unirli.
  - Per modifiche grandi scrivi uno script Node nello scratchpad che cambia il JSON ed `en.json` insieme. Riscrivili con `JSON.stringify(o, null, 1) + "\n"`: è il formato dei file, tranne `common.json`.
- **Milestone**: `{"l":10,"t":"<b>Quest</b>: …","r":["dwarf"],"f":"A","npc":["Nome esatto"]}`.
  - `r` e `f` filtrano per razza e fazione, `c` per classe (chiavi delle classi; dal 28 nov, usato per nascondere a Paladin e Warlock il Journeyman Riding comune del 60);
  - `b: ["a"]` (milestone di classe): solo con quelle build. Serve per le milestone che parlano dei talenti di una build (es. «Ferocity ×3» della A).
  - `npc` crea il pulsante 📍 (il nome deve essere identico a quello in `worldmap.json`).
  - **Chi può fare una quest** (29 nov): `build.js` stringe `r`, `f`, `c` con quelli delle quest in `<b>` della milestone (`qAllow`, da `questinfo.json`; quest omonime: quelle entro 10 livelli; nomi di dungeon, zone e luoghi non contano). Una milestone di sole quest del Mage la vede solo il Mage, anche senza `c`. Se i filtri scritti a mano non hanno niente in comune con QuestieDB, il build avvisa («scritto a mano … diverso da QuestieDB») e tiene quelli a mano: chiedi all’utente. Le milestone ristrette sono in fondo a `check-report.txt`. Lo stesso vale per le quest dei dungeon (`x.qa`, filtro `qOk` nel sito e `V.forMe` nell’addon). I 📍 delle milestone hanno la fazione dell’NPC (4° campo) e il sito non mostra quelli nemici.
  - `questinfo.json` si rifà con QuestieDB: scarica in una cartella i file di `qdb.js` (§8; `whdq.json` può essere `{}`), lancia lì `node qdb.js` (scrive `qall.json` e `npc.json`), poi `node src/tools/questinfo.js <cartella>`. Le quest che QuestieDB non ha restano quelle del vecchio indice di MapUtils. Correzioni a mano in `FIX` dentro `questinfo.js` (Tabetha’s Task del Mage; Lessons Anew e A Lesson to Learn per i Druid Skyborne, decise dall’utente il 29 nov). `build.js` usa anche `npc` (A, H, AH) per gli NPC che Wowhead lascia neutrali: Palah Thunderhoof e Hana Lighthoof a Thunder Bluff mandavano lì i Shaman e Druid dell’Alleanza.
  - in `en.json` il testo serve due volte: con i `<b>` e senza tag (primi 140 caratteri, per l’addon). Se manca, `build.js` lo mette in `missing-en.json`.
- **Build**: `builds:[{id, name, spec, icon, when, pros, cons, ratings:{speed|ease|versatility|survival|aoe|gear:[1–5, motivo, fonte]}, build, rotation?, respec?, sources}]`.
  - B e C prendono dalla A solo ciò che non hanno: `rotation` (se manca, quella della A: mettila se la spec è diversa), il riepilogo («Scelta» / «Perché questa build» = il loro `when`), gli spell dei talenti (calcolati da `build.js` sull'ordine della build: descrizione da `talentSpells` della classe se c'è, altrimenti ogni talento con costo o cooldown nei dati del client).
  - `respec: {at, text, build}` (solo B e C): dal livello `at` vale `build`, un secondo ordine completo contato dal primo punto (i punti fino ad `at` si rimettono tutti insieme). Sito e addon lo mostrano come «Respec al N». `text` comincia in minuscolo (segue «Respec al N:»).
  - A = la guida più votata (vedi §8);
  - un voto c'è solo se una fonte lo giustifica.
- **Rotazione**: `[{title, seq:[[icona, etichetta]], text}]`.
  - Il titolo comincia con la fascia di livello: `"10–19 · …"`, `"40+ · …"` o `"30 · …"`. L'addon apre la fascia del tuo livello (`rangeOf`; se due fasce valgono, vince l'ultima);
  - le fasce senza livello (`"AoE"`, `"Pull multipli"`) vanno in fondo;
  - le icone sono nomi di icone del gioco: prendile da `spells`, `talentSpells` o dagli alberi.
- **Dungeon**: `dungeons.json` → `dungeons[chiave]`. La chiave è il nome in `factions/*.json`, minuscolo, senza ★ e senza «The » (es. `scarlet monastery: library`). Campi:
  - `e`: ingresso;
  - `k`: chiave d'ingresso per fazione;
  - `v`: giudizio per fazione `[go|opt|skip, livello ideale o "", perché]`;
  - `q`: quest `A`, `H`, `N` (tutte e due) = `[quest, "NPC, zona, dopo …"]`, più `C` per le quest di classe;
  - `b`: boss in ordine;
  - `t`: consigli. Un consiglio che nomina un boss in `<b>` finisce sotto quel boss: lo decide `build.js` una volta sola sui nomi inglesi (campo generato `tb`, indice del boss o -1), così sito e addon fanno lo stesso in tutte le lingue senza cercare il nome nel testo tradotto.

  Il giudizio `v` serve per ogni fazione che ha il dungeon in `factions/*.json`: se manca, il build avvisa (prima il «non consigliato» si ricavava dalla nota tradotta). Allo stesso modo i talenti `talentSpells` con «(non in build)» nel nome italiano finiscono nel campo generato `nib` della classe, che l'addon usa al posto del testo.

  I nomi devono essere uguali a quelli di OneForAll (es. «Scarlet Monastery: Library»), così il pulsante «Boss e loot» apre la pagina giusta.
- **Trainer delle profession** (`profs.json` → `professions[].trainerMax`): per le 6 di crafting, NPC → grado più alto che insegna (2 Journeyman, 3 Expert, 4 Artisan). Dal 28 nov viene dai dati del gioco letti da Twinmap (`profession-trainers.ts`, da CMaNGOS classic-db via OneForAll: bit dei gradi per id NPC, nomi da `OneForAll/Data/ProfessionTrainers.lua`); dove Twinmap non ha l’NPC, dal titolo in `foreverNpcDB.lua` **un grado sotto**, come nel Classic («Expert …» = Journeyman, «Artisan …» = Expert, «Master …» = Artisan: Kitta Firewind e Hgarth, «Artisan Enchanter», insegnano solo Expert; Artisan Enchanting solo Annora a Uldaman, messa in `worldmap.json` da `map.js` all’ingresso sul retro). Sito (`ptrain`) e addon (`nearestTrainer`, `mx`) per ogni grado da Journeyman in su scelgono il più vicino che lo insegna (se nessuno, uno qualsiasi). Raccolta e secondarie: nessun filtro. Se cambia `worldmap.json`, rifai `trainerMax` con `node src/tools/trainers.js [cartella QuestieDB]` (senza cartella applica solo Twinmap).
- **Trainer dentro i dungeon** (28 nov): Annora (Enchanting, tutti i gradi fino ad Artisan, Uldaman, dall’ingresso sul retro) e Henry Stern (ricetta Goldthorn Tea, Razorfen Downs), da Twinmap (`dungeon-trainers.ts`, posizioni da CMaNGOS classic-db). Annora è anche in `worldmap.json` (trainer Artisan, al punto dell’ingresso sul retro) e in `trainerMax`; tutti e due sono pin della mappa del dungeon (sito e pianta dell’addon, `pvPin(false, …)` = pin senza numero) e consigli in `profs.json`.
- **Classifica degli alt** (`alts.rank`): `tiers {classe: [voto Mobalytics, voto Timesaver]}` con S=4…D=0, `order` (spareggio), `profs`.

## 6. Generatore della guida (`engine.js`)

Le pagine non si pubblicano più: `addon.js` le apre in Chrome (Playwright) e ne legge le schede. Quello che segue descrive il motore com'era nel sito; mappa Leaflet, condivisione, PayPal e contatore restano nel codice ma non servono all'addon.


- **Stato**: in localStorage `wfcP`.
  - `S` = personaggio attuale: `r` razza, `c` classe, `L` livello, `tab`, `done` (spunte), `o` = opzioni;
  - opzioni: `x` cambio continente, `prof`, `dg`, `zn`, `tal`, `b` (build per classe).
  - `bind()` calcola `RA`, `CL`, `TAL`, `FA`, `RT`, `PT`; `renderAll(then)` ridisegna tutto. Se al personaggio manca un file di `data/` (classe, rotta, rotta d'arrivo del cambio di continente: `needs()`), prima lo scarica e poi disegna; `then` gira dopo il disegno. `addon.js`, che gira su tutte le combinazioni, chiama prima `await loadAll()`, poi resta sincrono.
- **Pagina iniziale** `#home`: personaggi, scelta di razza e classe, opzioni, salvataggio su file, riquadro dell'addon.
- **Schede**: Percorso (`renderLevel` + `renderPath`: livello, zone consigliate, tappe con checklist), Talent, Mappa (Leaflet con tessere Wowhead, `MAPI.fly`), Classe, Profession (`renderProf`), Dungeon, Alt, Altro, Info.
- **Altre funzioni**:
  - ricerca 🔍 (`sIndex`);
  - condivisione `#s=<base64>`: link, file di salvataggio e localStorage passano tutti da `fix()` (razza e classe solo chiavi proprie, profession solo quelle esistenti): un dato nuovo del personaggio va validato lì;
  - «Segnala un errore» (nella guida web chiusa) apriva `report.html` (link corto `foreverpathfinder.github.io/report`) (scritta a mano, IT/EN) col contesto già scritto; la pagina manda le segnalazioni, senza login, a un Google Form dell’utente (`FORM` ed `entry.*` in fondo alla pagina: se cambi i campi del modulo, aggiornali). L’addon (`/fp bug` e la riga in fondo alle Opzioni) e `index.html` puntano lì. Le risposte vengono controllate ogni giorno con il task pianificato `segnalazioni-forever-pathfinder`;
  - ☕ PayPal;
  - contatore hits.sh.
- **Librerie da cdnjs** (Leaflet 1.9.4, qrcode-generator 1.4.4) con `integrity` (SRI): se cambi versione, prendi i nuovi hash da `https://api.cdnjs.com/libraries/<nome>/<versione>?fields=sri`.
- **Cookie**: il calcolatore di wowforever.be si carica solo dopo «Accetta e carica», perché salva cookie di Google Analytics. Il sito da solo non salva cookie.
- **Accessibilità**: sotto 520 px tutto ciò che si tocca è almeno 44 px; meno animazioni se il sistema lo chiede.

## 7. Addon (`Core.lua`)

- **Finestra**: 680×500 (`W, H, TOP, RW`). Si apre dall'icona della minimappa (LibDBIcon di Questie) o con `/fp`, e si chiude con Esc.
  - Grandezza (1.10.9): le maniglie negli angoli in basso (texture del gioco `UI-ChatIM-SizeGrabber`, solo il percorso) cambiano la **scala** di tutta la finestra (0.6–1.6), salvata in `ForeverPathfinderDB.scale`. Il contenuto non si ridispone: resta largo `BW`.
  - Aspetto della 1.10: sfondo nero all'85%, accento **verderame #7fd4b0**, rame `e0a074` per i numeri nei sottotitoli, caratteri Barlow. La palette sta in `HEX`.
  - Schede in colonna a sinistra (`NAVORD`): Percorso, Talent, Dungeon, Profession | Classe, Alt, Altro, Info; Opzioni in fondo.
- **Schede**:

  | Scheda | Funzione | Cosa fa |
  |---|---|---|
  | Percorso | `drawPath` | «Adesso» (prima voce non spuntata, con i pulsanti Mappa, Questie e Fatto), le altre voci su una riga, RIMASTE INDIETRO, A QUESTO LIVELLO, ZONE CONSIGLIATE |
  | Talent | `drawTalents` | albero al livello scelto, barra di tutti i livelli con − e +, I PROSSIMI |
  | Classe | `drawClass` | Rotazione, Spell, Razza, Consigli, Quest (`V.drawClassQuests`: catene di `ForeverPathfinderClassQuests` con `chainRow`/`questRow` della scheda Dungeon e `questGroups`; fatta = consegnata, o una sua esclusiva, o un passo dopo) |
  | Dungeon | `drawDungeons` | menu, poi la scheda del dungeon con Quest, Boss, Come arrivarci, Consigli |
  | Profession | `drawProfs` | skill vera, passo della skill, materiali nelle borse, trainer più vicino |

- **Dati da `Data.lua`**:
  - `ForeverPathfinderData`, `Pool`, `Pages`: varianti, testi, tappe;
  - `Links`: segnaposti e quest per voce;
  - `Dungeons`, `DungeonPos`: dungeon e ingressi;
  - `ZoneMaps`, `Trees`, `Class`, `Zones`, `Profs`, `ProfTrainers`, `Trainers`.

  `addon.js` li ricava aprendo le pagine generate in `build/` per ogni razza, classe e variante di opzioni (524 varianti).
- **API**: Forever ha le API dei client moderni:
  - `C_QuestLog.*` per il registro delle quest;
  - `C_Spell.GetSpellInfo` e `IsPlayerSpell` per le spell;
  - `C_ClassTalents` e `C_Traits` per i punti spesi;
  - `C_Map` per i segnaposti.

  Tutto passa per i **nomi inglesi** del gioco.
- **Collegamenti con altri addon**:
  - **Questie** (obbligatorio, `RequiredDeps`): da nome a ID, quest già consegnate, segnaposto sul punto esatto (`qPointId`), catena delle quest dei dungeon (`qChain`), finestra Journey. Ogni chiamata ai moduli interni va in `pcall`;
  - **OneForAll** (facoltativo): import della build (`TalentCode`) e «Boss e loot» (`ofaDungeon`, per nome esatto);
  - **MapUtils** (facoltativo): non ha funzioni pubbliche. La mappa si apre sulla zona dell'ingresso (`dgFind`) e MapUtils mostra la sua icona.
- **Spunte automatiche**: quest consegnate, Flight Path imparati (`fpDone`), punti talento spesi, spell del trainer già nel libro.
  - Quest: `tick()` gira su QUEST_TURNED_IN e anche su **QUEST_REMOVED** + 1 s: Forever manda QUEST_TURNED_IN anche un minuto dopo o mai (lo scrive Questie in `QuestEventHandler.lua`), mentre il server segna la quest fatta entro QUEST_REMOVED; se dopo 1 s `qDoneId` è vero la quest è consegnata (se no abbandonata), come fa Questie.
  - `Links`: `q` tutte da consegnare, `any = true` ne basta una (lettere di classe), `alt = n` le prime n **oppure** le altre: `addon.js` lo mette quando il testo ha «★ In alternativa» (Or, O, Ou) prima di alcune quest in grassetto (milestone 58–59 con Mount Hyjal).
  - Segnaposti della tappa (`stagePins`): sbiaditi (`done`) quando la voce è spuntata **o** sono consegnate tutte le quest che quell’NPC dà o ritira (`pinQuests`); lo stesso NPC in più voci della tappa è fatto solo se lo è in tutte.
- **Lingua**: di base quella del gioco se è spagnolo (esES, esMX) o francese (frFR), altrimenti inglese (il gioco non ha l'italiano); l'utente la cambia nelle Opzioni (`LANGS`) o con `/fp lang it|en|es|fr` (`/fp lang` da solo torna alla precedente, `DB.prevLang`). Niente pulsante della lingua in testata. Testi in `TT.it/en/es/fr`.
  - Spagnolo e francese hanno i nomi del client: `ForeverPathfinderEN[lingua]` (tradotto → inglese, scritto da `addon.js`) e `enName()` fanno ripiegare sul nome inglese Questie (`qIDs`, quest sotto gli NPC), le piante dei dungeon e OneForAll; `ForeverPathfinderDungeonPos` ha `es`/`fr` per riconoscere i titoli. `UP()` mette in maiuscolo anche le lettere accentate.
  - Con il gioco in spagnolo o francese e l'addon in inglese o italiano i nomi inglesi non trovano le quest in Questie (che usa i nomi del client): da sistemare con gli ID delle quest calcolati al build.
- **Comandi**: `/fp`, `options`, `lang`, `dungeon`, `find <parola>`, `set <razza-classe>`, `auto`, `list`, `debug`, `help`. Se ne aggiungi uno, mettilo anche nelle quattro tabelle (IT, EN, ES, FR) di `index.html`.
- **Regole del gioco**: `V.K` = `ForeverPathfinderConst` di `Data.lua` (da `common.json`: `maxLevel`, `talentStart`), con valori di riserva se manca. Pulsanti mappa comuni in `V.questMap` e `V.pinBtn`; le quest di un dungeon per una classe in `V.dgQuests` (scheda Dungeon e `/fp dungeon`).
- **Limite di Lua**: al massimo 200 variabili locali per file. Lo stato delle schede sta nella tabella `V` (anche le funzioni `V.draw*` delle schede) e i blocchi grandi sono chiusi in `do … end`. `addon-test.js` fallisce se in Core.lua restano meno di 3 `local` liberi (29 nov: 10).

## 8. Fonti e come aggiornarle

**Regola**: le fonti si scelgono per voti e preferiti; i dati del client decidono i dettagli.
- ✔ = confermato da più fonti, 🟡 = una sola fonte o prima del lancio, ★ = novità di Forever.
- Niente siti che vendono boost o gold. Mai dati di Classic spacciati per Forever.
  - Eccezione decisa dall'utente il 18 nov: Timesaver e Conquest Capped (vendono boost e gold) si usano per la classifica degli alt e per i dungeon, dicendolo nel testo; si prende solo il loro giudizio sulle classi o sui dungeon.
- Il criterio di ogni consiglio va dichiarato.
- Negli elenchi delle fonti restano solo quelle da cui la guida ha preso qualcosa: niente video non visti, pagine non lette o «solo segnale» (pulizia del 18 nov).

**Siti e cosa prendere**:
- **Build A di ogni classe**: la guida di leveling con più ♥ su https://mobalytics.gg/wow-forever/leveling-guides.
  - Al 25 nov: Warlock Crix (922 ♥, agg. 23 nov; dal 22 nov la A è 40/11/0, senza Nightfall, con Demonic Sacrifice al 51; la sua variante Destruction è citata come scelta libera), Hunter Feor (775, 18 nov), Paladin yumytv (554, 12 nov), Shaman Tiqqle (505, 22 nov), Mage Asuna_qt (496, 25 nov), Warrior Ahlaundoh (473, 19 nov, scheda «Protection 1-60»; la B è la sua «Arms 1-60»), Druid yumytv (299, 14 nov), Priest DoubleZug (250, 9 nov; la sua guida non compare nei primi della lista ma resta la più votata, Twicks 147), Rogue Djexde (240, 12 nov). Il 25 nov i talenti di Warlock A e B, Shaman A e Mage A e B erano uguali ai nostri; il 28 nov anche Warrior A e B. Al 28 nov i ♥ erano cresciuti di poco (Crix 975, Feor 831, yumytv Paladin 591, Asuna_qt 534, Tiqqle 527, Ahlaundoh 501, yumytv Druid 319, Djexde 266, DoubleZug 262, letti a occhio): nei testi restano quelli del 25 nov.
  - Per aggiornare solo ♥ e date in tutti i testi (dati e traduzioni, anche i testi composti «data · signal» delle fonti): script come `hearts.js` del 25 nov, che cambia il numero solo dove compare «N ♥» e la data solo nelle stesse frasi; attenzione alle frasi storiche («Il 22 nov Crix ha tolto…»), da rimettere a mano.
  - Le build A sono tutte uguali alle loro. Dal 19 nov seguono le guide più votate anche Warlock B (Demonology di Crix), Mage B (scheda «Arcane Leveling 1-60» di Asuna_qt) e Rogue B (scheda «1-60 Subtlety» di Djexde); per le altre B e C restano Icy Veins o i dati del client.
  - ♥ e date compaiono nei testi delle classi (summary, buildSource, fonti): quando cambiano, aggiornali anche lì e in `en.json`.
  - Come leggerle: nel browser integrato, sulla pagina della guida, esegui con `javascript_tool` il codice stampato da `node src/tools/mobalytics.js talenti` (o `rotazione`). Le schede sono le righe dopo l'ultimo «Talents» o «… Talent Builds» (dal 25 nov, per le guide con testo introduttivo come quella di Crix). Poi confronta con `node src/tools/mobalytics.js confronta <classe> a "<riga>"`.
- **Alberi, spell, patch, dungeon**: https://foreverchanges.pro, che legge i dati del client. Ultimo hotfix letto: 25 nov, build 1.60.1.71139 (albero Balance del Druid rifatto: `fc.js druid` rilanciato il 28 nov; da allora wowforever.be ha un albero Druid diverso, quindi il sito non incorpora più il suo calcolatore per il Druid).
  - Pagine utili: `/talents/<classe>` (con `fc.js`), `/spellbook/<classe>` (spell anticipate in Forever), `/patch-notes`, `/dungeons` (livelli di ogni dungeon e ala) e `/dungeons/<nome>` (boss).
- **Quest**:
  - QuestieDB per Forever (repo `Questie/QuestieDB`): `data/Forever/foreverQuestDB.lua` e `foreverNpcDB.lua`, `src/corrections/Forever/generated|traces`, `foreverQuestFixes.lua`, `support/Forever/Zones/areaIdToUiMapId.lua`;
  - scaricali con `gh api repos/Questie/QuestieDB/contents/<percorso> -H "Accept: application/vnd.github.raw"` in una cartella, insieme a `whdq.json` (quest per dungeon dalle pagine zona di Wowhead, via `fetch` dal browser integrato);
  - copia lì `qdb.js` e `dg35.js` ed eseguili da lì. Dal 28 nov il parser di `qdb.js` legge anche le sottrazioni (`raceIDs.ALL_HORDE - raceIDs.UNDEAD`);
  - controllo veloce senza `whdq.json` (28 nov): scarica i 4 file delle quest (`foreverQuestDB`, `foreverBaseQuest`, `foreverQuestTraces`, `foreverQuestFixes`) alla data dell’ultimo controllo e a oggi (`?ref=<sha>`), fondi gli strati come fa `qdb.js` (attenzione: in `questKeys` le chiavi commentate riusano i numeri, tieni la prima) e confronta solo le quest nominate nei dati. Il 28 nov (confronto 20→28 nov): cambiano solo catene, quest alternative ed etichette dei dungeon; aggiunti i prerequisiti («dopo …») alle quest di The Drowned City, Krol’dok Stronghold, Blackmaw Hold e Alcaz Prison. I nomi spagnoli e francesi dei prerequisiti presi a mano da `l10n/Forever/traces/lookupQuests/<lingua>.lua` e aggiunti a `names-<lingua>.json`.
- **Quest di classe** (30 nov, `classquests.js`): QuestieDB da solo ha errori (es. Satyr Hooves dopo Brutal Hauberk invece che dopo Ula'elek). Nella cartella: `qall.json` e `npc.json` di `qdb.js` (che dal 30 nov scrive anche `ps`, `pg`, `x`), `l10n/` (`Quests-esES.lua`, `tr-Quests-esES.lua`, `Npcs-…` e frFR, da `l10n/Forever/lookup<Tipo>/` e `traces/`), `db.sql` di CMaNGOS (`cmangos/classic-db`, `Full_DB/ClassicDB_*.sql.gz` scompattato), `wm.json` (quest giver della mappa di Wowhead Forever: `pois` con `quests` dei dati di `quests.js`) e `cls.txt` (elenchi «Class-specific» di Wowhead Forever: nel browser integrato su wowhead.com, `fetch('/forever/quests?filter=37;<classe>;0')` per le classi 1 2 3 4 5 7 8 9 11, dal `data:[…]` della pagina `id:0:level`, una riga `<classe>=…` per classe; Wowhead non risponde a `curl`). Dal 1.10.34 (30 nov, richiesta dell’utente: «meglio avere più dati per essere sicuri») anche **Polestar forever-db** e le **guide Forever degli altri addon**: nella cartella `guides/` le copie parziali dei repo pubblici (`git clone --depth 1 --filter=blob:none --sparse`, poi `sparse-checkout set`): `guides/polestar` (`fitzforge/polestar`, ramo `next`: `forever-db` e `guides/forever`), `guides/rxp` (`RestedXP/RXPGuides`: `Guides/forever`), `guides/wowpro` (`Ludovicus/WoW-Pro-Guides`: `WoWPro_Leveling/Forever`), `guides/apr` (`Azeroth-Pilot-Reloaded/azeroth-pilot-reloaded`: `Routes/Forever`); poi `node src/tools/guidevotes.js <cartella>` (scrive `guides.json`: classi dei passi, razze di Polestar, coppie consegna → presa) e `node src/tools/classquests.js <cartella>`. Si leggono solo per il confronto: niente del loro testo va nell’addon (licenze: RestedXP CC BY-NC-SA, WoW-Pro CC BY-NC-ND, Polestar GPL-3 e CC BY 4.0 per forever-db). Guidelime con TUGs e Sage, Dugi e Joana’s sono chiusi e non sono nella AddOns del gioco: se vengono installati, si aggiunge un lettore in `guidevotes.js`. Nessuna fonte decide da sola: classe con almeno 2 fonti di Forever (una è un database) e la maggioranza; razze a maggioranza tra QuestieDB, Polestar e le guide di Polestar; regole intere e disaccordi in `docs/quest-classe-fonti.md`. Le scelte a mano dove le fonti sono pari stanno in `PRE` nel file. Raid, set 0.5, profession ed eventi restano fuori.
- **Boss dei dungeon**: Twinmap (twinmap.app, di un amico dell'utente; app installata in `%LOCALAPPDATA%/Programs/twinmap`). In `resources/app.asar` il renderer ha `DUNGEON_PINS` (dungeon classici) e `NEW_DUNGEON_PINS` (i 9 nuovi di Forever), ricostruiti dai file del gioco: per ogni dungeon nome, mappa, ingresso e boss con coordinate. L'ordine è quello degli incontri nei file, non il percorso; i nomi sono quelli degli incontri (es. «Deathless Guardians», «Ravasaur Hunters»): per il nome del mostro guarda gli NPC di Questie. L'asar si legge con un piccolo script node (intestazione JSON dopo 16 byte), senza installare niente.
- **Nomi spagnoli e francesi** (`names-es.json`, `names-fr.json`): QuestieDB ha i nomi dei client localizzati in `l10n/Forever/lookup<Tipo>/<lingua>.lua` e `l10n/Forever/traces/lookup<Tipo>/<lingua>.lua` (raccolti in Forever: vincono), i nomi inglesi in `data/Forever/forever*DB.lua` e `src/corrections/Forever/generated/foreverBase*.lua`; le zone vengono da Questie installato (`Localization/Translations/Zones`; in Classic vale `X` di `(Questie.IsClassic and X) or Y`). Scaricali con `gh api` in una cartella con gli stessi percorsi e lancia `node src/tools/names.js <cartella>`: tiene solo i nomi usati nella guida, scarta spell e talenti e, per le parole singole, tiene solo zone e NPC (quest e oggetti di una parola sono parole comuni).
- **Reagent vendor e Trade Supplies** (opzione della mappa nell'addon): `src/data/vendors.json` con `node src/tools/vendors.js <cartella QuestieDB>` (foreverNpcDB, foreverItemDB, lo strato generato foreverBaseNpc/foreverBaseItem e areaIdToUiMapId.lua). Reagent vendor = chi vende i reagent delle classi (Arcane Powder, Light Feather, candele, semi…), perché il sottotitolo in QuestieDB spesso manca; Trade Supplies dal sottotitolo. Se un giocatore segnala un vendor che lì non c'è, chiedigli il nome: QuestieDB può non averlo.
- **Ingressi dei dungeon**: `src/data/entrances.json` (coordinate della zona, più ingressi = più voci, il primo è il principale; dal 28 nov l’etichetta è un testo italiano tradotto in `en/es/fr.json` che sito e addon mostrano al posto di «Ingresso», con i nomi di Twinmap: «Ingresso anteriore», «Ingresso sul retro», «Ingresso viola»…, o «Ingresso: <zona>»; l’addon le riceve nelle 4 lingue, `l = { it, en, es, fr }`. Twinmap ha le porte secondarie in yard del continente, `MORE_DOORS` in `app/src/shared/dungeon-doors.ts` = punto d’uscita, qualche yard dentro la porta: si convertono con i `rect` di `%LOCALAPPDATA%/Twinmap/tiles/<build>/maps.json`, x% = (maxY − y)/(maxY − minY), y% = (maxX − x)/(maxX − minX). L’utente ha deciso il 28 nov di tenere le porte già verificate, Uldaman sul retro e ali di Dire Maul, e di prendere da Twinmap solo quelle nuove) sostituisce in `build.js` i segnaposti di Wowhead. Wowhead, MapUtils e Twinmap a volte segnano il portale o l'icona della mappa e si copiano a vicenda (Krol'dok era sbagliato in tutti e tre): per i dungeon classici vale la porta di QuestieDB (`support/Forever/Zones/dungeons.lua`, già convertita per le zone cambiate) confermata dalla meeting stone (`foreverObjectDB`); per quelli nuovi servono due fonti che concordano o la prova nel gioco. Se non è sicuro, metti la meeting stone. Coordinate nei testi «Come arrivarci» uguali a quelle del file.
- **Icy Veins, ordine dei talent**: il link «Open in Calculator» della guida ha l'ordine dei punti dopo `#tc-` (prima di `~`): ogni carattere è il `data-talenturlid` di un talento nel calcolatore. Apri il link nel browser integrato e leggi i nomi dagli `input[data-talenturlid]` (controlla che i conteggi coincidano con i ranghi mostrati).
- **Confronto con Twinmap e posizioni degli NPC** (28–29 nov): `node src/tools/posizioni.js <cartella QuestieDB>` (classicNpcDB, foreverNpcDB, foreverBaseNpc, areaIdToUiMapId) confronta gli NPC di `worldmap.json` (Wowhead) con QuestieDB di Forever. Forever ha ridisegnato quattro zone; la conversione Classic → Forever, in % della zona, è lineare e si ricava da QuestieDB con lo stesso NPC nei due database (residuo 0): Stormwind (1453) [0.774, 19.68, 0.774, 24.434], Mulgore (1412) [0.835, 7.004, 0.835, 13.155], Eastern Plaguelands (1423) [0.9, -1.647, 0.9, -3.779], Redridge (1433) x − 5,09. Per Stormwind la confermano i nodi di volo del gioco. Wowhead ha alcuni NPC al Classic (Redridge) e altri convertiti due volte (Stormwind, Mulgore, Eastern Plaguelands): `map.js` li corregge per nome (`REMAP`). **Non rilanciare `map.js` senza rifare il controllo**: i dati di Wowhead del 29 nov (dv=70) convertono due volte tutto Stormwind (Dungar Longdrink 74.8 80.5 invece di 71.6 72.3), mentre `worldmap.json` è quello del 17 nov. Le differenze che restano sono NPC che camminano, eventi o casi da provare nel gioco: elenco nella PR del 29 nov. Porte e flight path di Twinmap (`%LOCALAPPDATA%/Twinmap/tiles/<build>/travel.json`, unità → yard: Y = (32 − x/4) × 533,33, X = (32 − y/4) × 533,33): le porte sono il portale dell’istanza (campo Corpse della tabella Map), non la porta esterna, quindi le differenze sono attese; sbagliati in Twinmap Krol’dok Stronghold e Temple of Atal’Hakkar (77.3 35.9; il punto del gioco «Temple of Atal’Hakkar» è a 70.0 52.9).
- **Rotte 30–60** (30 nov, Alleanza; Orda lo stesso giorno, vedi sotto): zone per fascia dalla «Zone Map: Level Ranges» di Mobalytics (Verified, 23 nov; livelli uguali a Icy Veins del 16 nov e Warcraft Tavern), ordine di zone e quest da due addon open source: **Azeroth Pilot Reloaded** (repo `Azeroth-Pilot-Reloaded/azeroth-pilot-reloaded`, `Routes/Forever/Alliance/*.lua`: ID delle quest nei `PickUp`, `nextRoute` dà l'ordine; 3,9 M download) e **Polestar** (repo `fitzforge/polestar`, `guides/forever/alliance/{30-40,40-50,50-60}/*.guide`; 1 M download, rotte calcolate con una simulazione, accettato dall'utente come seconda fonte). Nel testo di ogni tappa vanno solo le quest che **tutte e due** prendono, con XP registrata in Forever (`support/Forever/QuestXP/xpDB-traces.lua` di QuestieDB, 3 M sessioni) e non più alte di 3 livelli oltre la tappa; niente quest di classe, di razza, di profession o dell'Orda. Gli script del 30 nov (copie nella cartella `rotte-30-60/` delle note delle sessioni, `AppData/Local/Claude-Data/…/side-session-notes/`: `apr.js`, `analisi.js`, `gen.js` con `rotta.json` e `intro.json`, `pulisci.js`) generano tappe, segmenti, milestone e testi nelle 4 lingue: frasi fisse più i nomi, che in spagnolo e francese vengono da `names-<l>.json` (rifatto con `names.js` tenendo i nomi già presenti). RestedXP (403), Dugi (a pagamento), Guidelime e WoW-Pro (solo Classic) non hanno rotte Forever leggibili. `build.js` accetta come quest di Forever anche quelle che Wowhead non mette sulla mappa ma che sono in `questinfo.json` (QuestieDB).
  - **Orda** (30 nov, sito v42): stesso metodo con `Routes/Forever/Horde/*.lua` di APR (catena `nextRoute` da `Hillsbrad-Foothills-Arathi-Highlands`, saltate le visite alternative `Desolace-Second-Visit` e `Swamp-of-Sorrows-Second-Visit`) e `guides/forever/horde/{30-40,40-50,50-60}/*.guide` di Polestar (ID dalle righe `accept`). Razze: `ALL_HORDE`, `NONE` o maschera con tutti i bit dell’Orda; via le quest di NPC dell’Alleanza. Tappa ✔ solo con almeno 5 quest in comune e almeno metà di quelle di APR (entro 3 livelli): Thousand Needles 33, Swamp of Sorrows 37 e Felwood/Winterspring 55 restano 🟡. Nelle milestone ogni quest ha il suo hub (luogo più vicino al quest giver), non la città della tappa. Script nella cartella `rotte-30-60/orda/` delle note delle sessioni (`analisi.js`, `gen.js`, `rotta.json`, `intro.json`, `pulisci.js`, `nota.js`, più `apr.js` e `pole.js` per scaricare i dati).
- **Altre**: Icy Veins (guide di leveling aggiornate il 13–17 nov, data in `dateModified`; Holy Paladin e Restoration Shaman ricontrollate il 19 nov: uguali alle nostre Paladin B e Shaman C; Arcane Mage aggiornata il 19 nov e ricontrollata il 25 nov: rotazione uguale alla nostra Mage B; Elemental 20 nov, Enhancement 21 nov e Fire Mage 19 nov, non usate), Wowhead Forever (mappa, zone), wowforever.be (calcolatore, professioni), Warcraft Tavern e Conquest Capped (dungeon, giudizi).

## 9. Regole dell'utente

- Rispondi in italiano, con i termini di gioco in inglese. Ogni testo visibile deve esistere in tutte e quattro le lingue (italiano, inglese, spagnolo, francese).
- Le domande all'utente sono **sempre cliccabili** (AskUserQuestion), una decisione alla volta.
- **Push e pubblicazioni solo quando l'utente lo dice.** Su CurseForge sempre in **beta**, mai release, a lotti di 2–3 modifiche (subito solo bug importanti o contenuti mancanti): `gh workflow run curseforge.yml`. Prima di azioni verso l'esterno (repo nuovi, account, pubblicazioni) chiedi.
- Ogni modifica visibile: controlla con l'anteprima dell'addon (le pagine di download e segnalazioni a 390 px e su desktop) e **manda lo screenshot**.
- L'utente giudica l'addon **usandolo nel gioco**: dopo una versione nuova copiala nella cartella del gioco e aspetta il suo «funziona».
- Mai file di Blizzard nello zip: le icone si usano per nome (`Interface\Icons\<nome>`).
- Contesto basso:
  - niente file grandi in chat (`Data.lua`, pagine generate): estrai solo le righe che servono;
  - script temporanei nello scratchpad.
- Agenti solo se servono: al massimo 2–3, con il modello più economico, e poi rivedi tu il risultato.
- Design: per lavori di interfaccia l'utente ha usato la skill impeccable (progettare con Fable, realizzare con Opus). Vuole un'interfaccia user friendly, che non sembri «fatta con IA», con sfondo nero, minimale, accento verderame.

## 10. Trappole già incontrate

- **Lua del gioco (5.1) e delle prove (fengari, 5.3)**: nel gioco `ipairs`/`pairs` su un testo danno errore. `addon-test.lua` li rende severi, ma con dati misti controlla sempre `type(x) == "table"`.
- **Caratteri dell'addon**: Barlow non ha ★ ✔ ↗ ■ e simili, che nel gioco escono come quadrati vuoti. Per «nuovo in Forever» si usa il pallino • verderame; controlla ogni simbolo nuovo sulla tabella cmap del font.
- **Season of Discovery**: i dati del client contengono le quest con ID 77000–91999, che in Forever di solito non ci sono: scartale, **tranne** quelle che hanno l’XP nelle tracce di Questie (`support/Forever/QuestXP/xpDB-traces.lua`, raccolta in gioco). Il 29 nov ci sono le quest di classe del Rogue The Horn of Xelthos (78261, Shadowfang Keep) e The Eye of Bhossca (78676, Scarlet Monastery), dal Dead Drop vicino a Pyrewood Village: QuestieDB le ha solo nelle tracce (`foreverQuestTraces.lua`), non in `foreverQuestDB`, e `questinfo.js` le scarta ancora (in `dungeons.json` la classe è scritta a mano). Nei dati delle quest i nomi vanno scritti come in QuestieDB (`questinfo.json`): «The Power to Destroy...», «Oh Brother. . .», non con «…».
- **QuestieDB**: nelle correzioni la zona è scritta come nome (`zoneIDs.RIVERGLADES`), non come numero: cercala in tutti e due i modi. Riverglades (2548) è nei dati dal 16 nov.
- **Siti che bloccano**:
  - Mobalytics e Icy Veins danno 403 a WebFetch: usa il browser integrato;
  - le pagine delle singole quest e spell di Wowhead chiedono la verifica umana: non usarle;
  - Reddit è bloccato.
- **Bash su Windows**:
  - script con backslash o regex: scrivili in un file `.js`, non in un heredoc;
  - `cat > /dev/null` prima di un heredoc resta in attesa per sempre;
  - Node non vede `/tmp`: usa lo scratchpad.
- **Spazi nei nomi francesi**: QuestieDB ha alcuni nomi del client francese con lo spazio non separabile («Bigobox 827», «Introduction au camping : la cuisine»), i testi tradotti lo spazio normale: il nome non tornava all’inglese e la voce restava senza quest (non si spuntava). `names.js` ora scrive lo spazio normale e l’addon toglie quello non separabile dai titoli del registro. Nei testi spagnoli e francesi un nome di quest in `<b>` diverso da `names-<lingua>.json` (maiuscole, articoli) fa lo stesso: controllalo confrontando le `q` di `ForeverPathfinderLinks` fra le lingue.
- **Nomi di file**: su Windows un `:` nel nome crea un file vuoto (stream alternativo). `addon-preview.js` lo sostituisce con `_`.
- **Zip**: usa `C:\Windows\System32\tar.exe -a -c -f`. Lo fa già `addon.js`; il `tar` di Git non fa zip.
- **addon.js legge l'HTML delle schede** (`lines()`): salta i `<button>` e legge i `<div>`, tranne le voci dell'ordine dei talent point (`button.o`), le card delle build (`.bcard`) e il contatore (`.visits`). Se cambi la struttura di una scheda, confronta Data.lua prima e dopo (testi uguali, cambiano solo i numeri): il 29 nov un `<div>` diventato `<button>` toglieva l'ordine dei talent dall'addon.
- **JS di pagina**: non chiamare variabili globali `top`, `name`, `status`.
- **CSS**: le regole con `#id` vincono su quelle con classe.
- **GitHub**: ogni tanto risponde 500 al push; riprova.
- **Pagina principale di CurseForge**: è in cache lato server, per cui riassunto e galleria si aggiornano dopo ore. Per riordinare la galleria serve la tastiera (vedi `addon/pubblicazione/README.md`).

## 11. Aperto e da fare

0. **Verso il 60** (deciso con l'utente il 30 nov): prima la struttura (fatta il 30 nov, sito v39 / addon 1.10.28: M12, M13, M14, B12 dell'audit), poi i contenuti 30–60 **una PR per fazione** (Alleanza fatta il 30 nov, sito v40 / addon 1.10.29; Orda fatta il 30 nov, sito v42 / addon 1.10.31, §8 «Rotte 30–60»; poi una PR per classi, spell e mount): rotte e milestone di `late`, quest di classe, dungeon, spell e rotazione, profession e mount, dalle guide più votate uscite dopo il lancio, togliendo il 🟡 solo dove due fonti concordano. Il codice non va toccato per i livelli: tutto sta nei dati. B10 (offline) resta fuori finché l'utente non lo chiede. Restano fissi nel codice solo gli uiMapID dei continenti dell'addon (1414, 1415, 946, 947: dati del client, non di livello) e i numeri nei testi (Legacy 25/45/60, «Talented» al 5).
1. **30–60 quest per quest**: fatto il 17 nov (44–60 con QuestieDB del 16 nov: quest con XP osservata, per hub; posizioni dei quest giver da `worldmap.json`, rinfrescato con `map.js`; `quests.txt` rinfrescato con `quests.js` per le quest di Mount Hyjal). Mount Hyjal ★ ha 33 quest 56–60: è la tappa del 60 e compare come alternativa nelle milestone 58–59. Da ricontrollare quando ci saranno guide provate (ordine delle quest 🟡). I dungeon 35–60 hanno giudizio, boss e consigli dal 17 nov (Warcraft Tavern, Conquest Capped, ordine dei boss da Twinmap): da ricontrollare quando ci saranno più run. Il 30–44 va ricontrollato quando ci saranno guide provate. Il 20 nov: `quests.txt` e `questinfo.json` rifatti (Wowhead e MapUtils del 20 nov); confronto delle correzioni di QuestieDB dal 16 al 20 nov sulle quest della guida: nessuna quest tolta, prerequisiti dei dungeon giusti, cambiano solo razze di alcune quest di classe e qualche livello minimo.
2. **Build B e C fino al 60**: fatto il 17 nov. Mage B è Arcane vera (dal 19 nov ordine di Asuna_qt, prima Icy Veins 10–60; la partenza Arcane con respec Frost al 31 dal 31 era uguale alla A) e Priest B (Discipline, respec Shadow al 40) ha il `respec`; Paladin B (Holy) e Shaman C (Restoration) seguono Icy Veins 10–60; Warlock C l'ordine 10–60 di wowforever.be.
3. **Da ricontrollare nel gioco uscito**:
   - classifica degli alt: fatto il 18 nov. Tre voti (`rank.voters`): Mobalytics (17 set, prima del lancio), Timesaver (13 nov) e Conquest Capped (10 nov), rifatte dopo il lancio. Da ricontrollare quando Mobalytics aggiorna la sua.
   - Legacy: fatto il 18 nov (wiki del 15 nov e Icy Veins: 65 challenge con PvP 12, punti non duplicabili, Talented 9/8/7/6/5, Field Guide 8/16/25%, Bartering 5/10%, Bear Cub a 25). Resta sconosciuto il costo del reset.
   - Scarlet Monastery Alleanza: fatto il 18 nov. Graveyard «skip» (nessuna quest), Library, Armory e Cathedral «opzionale» con le 3 quest Alleanza e il viaggio apposta. Rituals of Power spostata tra le quest di classe (solo Mage).
4. **Gold farming**: solo quando ci saranno testimonianze dal gioco. Il 19 nov letta la «Rogue Gold Farming Guide» di Rogue's Diary (Mobalytics, Verified, 18 nov): l'elenco è quello del Classic («la maggior parte resterà valida») con stime, quindi non basta.
5. **Wago**: l'addon non c'è ancora.
6. **Pagina di prova**: aggiornarla all'aspetto della 1.10, se l'utente la chiede.
7. **Dubbi aperti**:
   - build 31–60 da una sola fonte per alcune classi;
   - tappe delle rotte da una sola fonte e livelli di Zephras stimati;
   - alcuni racial con valori discordi;
   - Hotfix non messi nella guida perché la guida non ne parla: 22–24 nov Oath of Light dura 1 ora, poisons del Rogue BoP e senza valore di vendita, Mortal Strike solo col talento; 25 nov Shadow Focus del Priest vale anche per Mana Burn e Vampiric Embrace, i pet di Hunter e Warlock fanno di nuovo critici in mischia, Exorcism può di nuovo fare critico.
   - Druid B (Balance): ordine dai checkpoint di wowforever.gg del 26 nov (al 39 Improved Starfire 1/2 al posto di Moonfury, tolto); i voti della B (Tavern, Method) sono dell’albero di prima, con Moonkin Form ora più forte (+10% danni Arcane e Nature).
