// node src/tools/classquests.js <cartella> → src/data/classquests.json e docs/quest-classe-fonti.md
// Quest di classe per la pagina Classe › Quest dell'addon. Ogni fonte può sbagliare (QuestieDB e il Classic compresi): una cosa vale
// quando la dicono più fonti, e le fonti di Forever pesano più del Classic. Fonti, tutte dentro <cartella>:
// - QuestieDB per Forever: qall.json e npc.json di qdb.js, xpDB-traces.lua, l10n (Quests-esES.lua, tr-Quests-esES.lua, Npcs-…, anche frFR);
// - Wowhead Forever: cls.txt (elenchi «Class-specific» per classe: "1=id:0:livello,…", classi di Wowhead), wm.json (quest giver della mappa);
// - Polestar forever-db (guides/polestar/forever-db/data: quest, quest_prereq, quest_start, npc);
// - addon di guide per Forever: guides.json di guidevotes.js (RestedXP, WoW-Pro, APR, Polestar: classi dei passi, razze, consegna → presa);
// - CMaNGOS classic-db (Classic 1.12): db.sql (Full_DB/ClassicDB_*.sql.gz scompattato).
// Una quest entra per una classe se almeno 2 fonti di Forever la danno a quella classe e i voti a favore (Classic compreso) superano
// quelli contro (fonti che la danno ad altre classi). Fuori: raid (ZG, AQ, Naxxramas, Atiesh), set dei dungeon 0.5, profession,
// eventi, quest per 3 classi o più, <NYI>. Il resto finisce nell'elenco «da verificare» del documento.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), DIR = process.argv[2];
if (!DIR) { console.log('uso: node src/tools/classquests.js <cartella con qall.json, npc.json, xpDB-traces.lua, l10n, cls.txt, wm.json, db.sql, guides.json, guides/polestar>'); process.exit(1); }
const rd = f => fs.readFileSync(path.join(DIR, f), 'utf8'), J = f => JSON.parse(rd(f));
const Q = J('qall.json'), N = J('npc.json');
// --- CMaNGOS: quest_template (titolo, livelli, classi, razze), chi dà le quest, nomi degli NPC
const sql = rd('db.sql');
function tuples(line) {
  const out = []; let i = line.indexOf('VALUES') + 6; const n = line.length;
  while (i < n) {
    while (i < n && line[i] !== '(') i++; if (i >= n) break; i++;
    const row = []; let cur = '', inS = false, isS = false;
    for (; i < n; i++) {
      const c = line[i];
      if (inS) { if (c === '\\') { cur += line[++i]; continue; } if (c === "'") { if (line[i + 1] === "'") { cur += "'"; i++; continue; } inS = false; continue; } cur += c; continue; }
      if (c === "'") { inS = isS = true; continue; }
      if (c === ',' || c === ')') { row.push(isS ? cur : cur === 'NULL' ? null : +cur); cur = ''; isS = false; if (c === ')') { i++; break; } continue; }
      cur += c;
    }
    out.push(row);
  }
  return out;
}
const cols = t => { const a = sql.indexOf('CREATE TABLE `' + t + '`'); return [...sql.slice(a, sql.indexOf(') ENGINE', a)).matchAll(/^\s+`(\w+)`/gm)].map(m => m[1]); };
const rows = t => { let r = []; for (const l of sql.split('\n')) if (l.startsWith('INSERT INTO `' + t + '` ')) r = r.concat(tuples(l)); return r; };
const qc = cols('quest_template'), ix = k => qc.indexOf(k), CM = {};
for (const r of rows('quest_template')) CM[r[0]] = { n: r[ix('Title')], lv: r[ix('QuestLevel')], c: r[ix('RequiredClasses')], r: r[ix('RequiredRaces')], prev: r[ix('PrevQuestId')], next: r[ix('NextQuestId')], nic: r[ix('NextQuestInChain')] };
const CMN = {}; { const ct = cols('creature_template'); for (const r of rows('creature_template')) CMN[r[0]] = r[ct.indexOf('Name')]; }
const CMS = {}; for (const [npc, q] of rows('creature_questrelation')) (CMS[q] = CMS[q] || []).push(CMN[npc]);
// catena nel Classic: prima di q c'è PrevQuestId>0, oppure una quest con NextQuestId/NextQuestInChain = q
const CMPRE = {}; for (const [id, x] of Object.entries(CM)) { if (x.prev > 0) (CMPRE[id] = CMPRE[id] || new Set()).add(+x.prev); for (const nx of [x.next, x.nic]) if (nx > 0) (CMPRE[nx] = CMPRE[nx] || new Set()).add(+id); }
// --- Wowhead Forever
const WHC = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16, 7: 64, 8: 128, 9: 256, 11: 1024 }, WH = {};
for (const l of rd('cls.txt').trim().split('\n')) { const [c, s] = l.split('='); for (const e of s.split(',')) { const [id, , lv] = e.split(':'); (WH[id] = WH[id] || { c: 0, lv: +lv }).c |= WHC[c]; } }
// quest che QuestieDB ha solo come nome (tracce del 12 dic: Arcane Feedback, Again Into the Great Ossuary): livello da Wowhead Forever, se no dal Classic
for (const [id, x] of Object.entries(Q)) if (!(x.lv > 0) && !(x.rq > 0)) x.lv = (WH[id] && WH[id].lv) || (CM[id] && +CM[id].lv) || 0;
// --- Polestar forever-db e addon di guide
const PSD = path.join(DIR, 'guides/polestar/forever-db/data'), jl = f => fs.readFileSync(path.join(PSD, f + '.jsonl'), 'utf8').trim().split(/\r?\n/).map(l => JSON.parse(l));
const PS = {}; for (const x of jl('quest')) PS[x.id] = x;
// quest che Polestar toglie perché non sono in Forever (corrections/quests.json, remove: tabelle del server, registrazioni dei giocatori)
const PSREM = {}; for (const [id, x] of Object.entries(JSON.parse(fs.readFileSync(path.join(PSD, '../corrections/quests.json'), 'utf8')))) if (x.remove) PSREM[id] = x.note || '';
const PSPRE = {}; for (const x of jl('quest_prereq')) (PSPRE[x.quest] = PSPRE[x.quest] || new Set()).add(x.pre);
const PSN = {}; for (const x of jl('npc')) PSN[x.id] = x.name;
const PSS = {}; for (const x of jl('quest_start')) if (x.kind === 'npc' && PSN[x.id]) (PSS[x.quest] = PSS[x.quest] || []).push(PSN[x.id]);
const GV = J('guides.json');
const PAIR = {}; for (const ps of Object.values(GV.pairs)) for (const [a, b] of ps) (PAIR[b] = PAIR[b] || new Set()).add(a);
const PSVER = JSON.parse(fs.readFileSync(path.join(PSD, '../index.json'), 'utf8')).version;
const WM = {}; for (const p of J('wm.json')) for (const q of p.quests) (WM[q[0]] = WM[q[0]] || { n: q[1], lv: q[2], by: [] }).by.push(p.name);
// --- costanti come in questinfo.js
const S = 2 ** 32, R = { HUMAN: 1, ORC: 2, DWARF: 4, NIGHT_ELF: 8, UNDEAD: 16, SCOURGE: 16, TAUREN: 32, GNOME: 64, TROLL: 128, SKYBORNE_ALLIANCE: S, SKYBORNE_HORDE: 2 * S, NONE: 0 };
R.ALL_ALLIANCE = R.HUMAN + R.DWARF + R.NIGHT_ELF + R.GNOME + R.SKYBORNE_ALLIANCE; R.ALL_HORDE = R.ORC + R.UNDEAD + R.TAUREN + R.TROLL + R.SKYBORNE_HORDE;
const C = { WARRIOR: 1, PALADIN: 2, HUNTER: 4, ROGUE: 8, PRIEST: 16, SHAMAN: 64, MAGE: 128, WARLOCK: 256, DRUID: 1024, NONE: 0 };
const ev = (x, T) => { if (x == null) return 0; if (typeof x === 'number') return x; let v = 0; for (const m of String(x).matchAll(/([+-]?)\s*(?:\w+IDs\.)?(\w+)/g)) { const n = /^\d+$/.test(m[2]) ? +m[2] : T[m[2]]; if (n === undefined) throw new Error('costante ' + m[2]); v += m[1] === '-' ? -n : n; } return v; };
const bit = (m, b) => Math.floor(m / b) % 2 === 1;
// stesse correzioni di FIX in questinfo.js (razze che QuestieDB non dà): tenerle uguali
const FIXR = { 6126: R.SKYBORNE_HORDE, 27: R.SKYBORNE_ALLIANCE, 98529: R.ALL_HORDE, 97183: R.ALL_HORDE }; // 97183: Blessed Arcanite Barding dei Forsaken (QuestieDB senza razze né NPC; la sua serie su Wowhead la dà Danitha Morr), l’Alleanza ha la 7644 // 98529: Junkboxes Needed dell’Orda (Wowhead Forever); l’Alleanza ha la 8249
const RB = { human: R.HUMAN, orc: R.ORC, dwarf: R.DWARF, nightelf: R.NIGHT_ELF, undead: R.UNDEAD, tauren: R.TAUREN, gnome: R.GNOME, troll: R.TROLL, skyborne_a: R.SKYBORNE_ALLIANCE, skyborne_h: R.SKYBORNE_HORDE };
const FAC = { human: 'A', dwarf: 'A', gnome: 'A', nightelf: 'A', skyborne_a: 'A', orc: 'H', troll: 'H', tauren: 'H', undead: 'H', skyborne_h: 'H' };
const CLS = { warrior: C.WARRIOR, paladin: C.PALADIN, hunter: C.HUNTER, rogue: C.ROGUE, priest: C.PRIEST, shaman: C.SHAMAN, mage: C.MAGE, warlock: C.WARLOCK, druid: C.DRUID };
const nbits = m => Object.values(CLS).filter(b => bit(m, b)).length;
// raid e set 0.5 (zoneOrSort di QuestieDB): ZG, AQ e guerra di Silithus, Naxxramas, Atiesh, «An Earnest Proposition» e seguito (Just Compensation, Anthion’s Parting Words, Saving the Best for Last)
const RAID = new Set(['19', '1977', '3428', '3456', '1377', '-344', '1537', '1637', 'zoneIDs.IRONFORGE']);
const zoneName = z => z && z.replace(/^zona zoneIDs\./, '').replace(/^zona /, '').split('_').map(w => w[0] + w.slice(1).toLowerCase()).join(' ');
const npcOf = id => N[id] ? { n: N[id][0], z: /^zona \d+$/.test(N[id][1] || '') ? '' : (/^zona zoneIDs\./.test(N[id][1] || '') ? zoneName(N[id][1]) : N[id][1] || ''), f: N[id][2] || '' } : null;
// --- voti di classe: per ogni fonte la maschera delle classi (0 o assente = non dice niente)
// fonti di Forever: QuestieDB, Wowhead, Polestar (forever-db, o le sue guide dove il db non ha classi), RestedXP, WoW-Pro, APR; poi il Classic
// pagine web e commenti dei giocatori su Forever (controllati a mano il 1° dic 2026, per le quest rimaste da verificare): un voto di
// Forever come le guide; c = 0: in Forever non è una quest di classe (fuori, col perché)
const WEB = {
  98529: { c: C.ROGUE, n: 'Rogue, Orda, da Fahrad (outof.games/realms/forever/quest/98529-junkboxes-needed)' },
  92479: { c: C.HUNTER, n: 'si consegna a Tordrin Sternblade, trainer degli Human Hunter (warcraft.wiki.gg/wiki/Tordrin_Sternblade, guide Hunter di Forever); il campo Warrior di Wowhead è sbagliato' },
  81919: { c: 0, n: 'un commento su Wowhead Forever: «Not limited to Paladin, Hunter and Druid anymore in Forever»; Wowhead non le dà classi' },
  84135: { c: 0, n: 'catena della Red Bag aperta a tutte le classi in Forever (Wowhead senza classe, guide di wowforever.be e kami-labs.fr)' },
  84211: { c: 0, n: 'catena della Red Bag aperta a tutte le classi in Forever (Wowhead senza classe, guide di wowforever.be e kami-labs.fr)' },
  84213: { c: 0, n: 'catena della Red Bag aperta a tutte le classi in Forever (Wowhead senza classe, guide di wowforever.be e kami-labs.fr)' },
  78132: { c: 0, n: 'Wowhead Forever: per entrambe le fazioni, senza classe; nessuna pagina la dà al Warrior' },
  78133: { c: 0, n: 'Wowhead Forever: per entrambe le fazioni, senza classe; nessuna pagina la dà al Warrior' },
  78134: { c: 0, n: 'Wowhead Forever: per entrambe le fazioni, senza classe; nessuna pagina la dà al Warrior' },
};
const SRC = { qdb: 'QuestieDB', wh: 'Wowhead', ps: 'Polestar', psg: 'guide Polestar', rxp: 'RestedXP', wowpro: 'WoW-Pro', apr: 'APR', web: 'pagine web', cm: 'Classic' };
const masks = id => ({ qdb: ev(Q[id].c, C), wh: WH[id] ? WH[id].c : 0, ps: (PS[id] && PS[id].classes) || 0, psg: (GV.c.polestar || {})[id] || 0,
  rxp: (GV.c.rxp || {})[id] || 0, wowpro: (GV.c.wowpro || {})[id] || 0, apr: (GV.c.apr || {})[id] || 0, web: WEB[id] ? WEB[id].c : 0, cm: CM[id] ? CM[id].c || 0 : 0 });
const VOTE = {}; // VOTE[id] = maschere per fonte, per il documento
const tally = (m, cb) => { const pro = [], con = []; for (const [k, v] of Object.entries(m)) if (v) (bit(v, cb) ? pro : con).push(k); return { pro, con, fpro: pro.filter(k => k !== 'cm').length, db: pro.some(k => DB.includes(k)) }; };
const DB = ['qdb', 'wh', 'ps']; // le guide confermano soltanto: almeno uno di questi database deve dare la classe
const vtxt = m => Object.entries(m).filter(([, v]) => v).map(([k, v]) => SRC[k] + ' ' + Object.keys(CLS).filter(c => bit(v, CLS[c])).join('+')).join(', ');
const IN = {}, OUT = {}; // IN[classe][id] = fonti a favore; OUT[«classe id nome»] = motivo dell'esclusione
const cand = new Set([...Object.keys(Q), ...Object.keys(WH)].filter(id => Q[id]));
for (const [cls, cb] of Object.entries(CLS)) {
  const inc = IN[cls] = {};
  for (const id of cand) {
    const q = Q[id], m = masks(id), qc = m.qdb, t = tally(m, cb);
    if (!t.db) continue; // senza un database che le dia la classe non è candidata (le guide da sole confermano soltanto)
    const tag = cls + ' ' + id + ' ' + q.n;
    if (/<NYI>|<TXT>/.test(q.n)) { OUT[tag] = 'segnata <NYI> nei dati del client'; continue; }
    if (RAID.has(String(q.z)) || /Valthalak|Components of Importance|An Earnest Proposition|Just Compensation|Anthion's Parting Words|Saving the Best for Last/.test(q.n)) { OUT[tag] = 'raid o set dei dungeon 0.5 (fuori dal leveling)'; continue; }
    if (q.sk || /^Camping 101/.test(q.n)) { OUT[tag] = 'quest di profession'; continue; }
    if (qc && nbits(qc) >= 3) { OUT[tag] = 'per 3 classi o più (non è di classe)'; continue; }
    if (PSREM[id] !== undefined) { OUT[tag] = 'non c’è in Forever: ' + PSREM[id].split('. ')[0] + ' (Polestar forever-db, correzioni)'; continue; }
    if (WEB[id] && !WEB[id].c) { OUT[tag] = 'non è di classe in Forever: ' + WEB[id].n; continue; }
    VOTE[id] = m;
    if (t.db && t.fpro >= 2 && t.pro.length > t.con.length) inc[id] = t.pro;
    else OUT[tag] = 'classe data da ' + (t.pro.map(k => SRC[k]).join(', ') || 'nessuno') + (t.con.length ? '; contro: ' + t.con.map(k => SRC[k]).join(', ') : '') + ' (' + vtxt(m) + ')';
  }
}
// --- razze e fazione di ogni quest (0 = tutte; senza razze, la fazione di chi la dà)
// voti: QuestieDB e Polestar forever-db (maschere delle razze), le guide di Polestar (passi `only` per razza: solo voti a favore).
// Il Classic non vota: Forever ha combinazioni razza-classe nuove. A pari voti vale QuestieDB. RACE: dove il risultato non è QuestieDB
const RACE = {};
// zone iniziali: una quest sotto il livello 10 data solo da NPC di zone iniziali (o di Zephras Isle, a ogni livello: è un'isola dei soli
// Skyborne) è della razza che nasce lì. QuestieDB apre a tutta la fazione le lettere di classe di Zephras Isle e le prime quest dei
// Warlock (Beginnings a Dun Morogh, Piercing the Veil a Tirisfal...), così uno gnomo mago vedeva A Student of the Arcane degli Skyborne
const START = { human: ['Elwynn Forest'], dwarf: ['Dun Morogh'], gnome: ['Dun Morogh'], nightelf: ['Teldrassil'], orc: ['Durotar'], troll: ['Durotar'], tauren: ['Mulgore'], undead: ['Tirisfal Glades'], skyborne_a: ['zona zoneIDs.ZEPHRAS_ISLE'], skyborne_h: ['zona zoneIDs.ZEPHRAS_ISLE'] };
const START_Z = new Set(Object.values(START).flat()), ZEPH = 'zona zoneIDs.ZEPHRAS_ISLE';
const startOk = (id, rk, cls) => { if (Q[id].pre.some(p => IN[cls][p])) return true; /* solo i primi passi: a metà catena l'NPC può essere evocato (Minor Manifestation of Earth) */ const g = Q[id].by.map(b => N[b]).filter(Boolean).map(n => n[1]); if (!g.length || !g.every(z => START_Z.has(z))) return true; if (!g.every(z => z === ZEPH) && (Q[id].rq || Q[id].lv) >= 10) return true; return g.some(z => START[rk].includes(z)); };
const raceOk = (id, rk) => {
  const q = Q[id], r = Number(BigInt(ev(q.r, R)) | BigInt(FIXR[id] || 0)), pr = PS[id] && PS[id].races, gr = GV.r[id] || [];
  let yes = 0, no = 0; const v = x => x ? yes++ : no++;
  if (r) v(bit(r, RB[rk])); if (pr) v(bit(pr, RB[rk]));
  const gname = rk.startsWith('skyborne') ? 'skyborne' : rk;
  if (gr.includes(gname) || (rk === 'undead' && gr.includes('scourge'))) if (!rk.startsWith('skyborne') || !PS[id] || !PS[id].side || PS[id].side === (rk === 'skyborne_a' ? 1 : 2)) yes++;
  if (!yes && !no) { const fr = q.by.map(b => (N[b] || [])[2] || '').filter(Boolean); return !fr.length || fr.some(f => f.includes(FAC[rk])); }
  const ok = yes === no ? (r ? bit(r, RB[rk]) : true) : yes > no;
  if (r && ok !== bit(r, RB[rk])) (RACE[id] = RACE[id] || new Set()).add(rk + (ok ? ' sì' : ' no'));
  return ok;
};
// --- catene: per ogni razza-classe, le quest finali (che nessun'altra quest della classe richiede) con tutti i passi prima, in ordine
const combos = [];
for (const f of ['alliance', 'horde']) for (const [rk0, r] of Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/factions', f + '.json'), 'utf8')).races)) {
  const rk = rk0 === 'skyborne_windshaper' ? 'skyborne_h' : rk0; for (const c of r.classes) combos.push([rk, c]);
}
// quest prima: quelle di QuestieDB più, come alternative, quelle del Classic e di Polestar (spesso le quest «breadcrumb» delle capitali,
// che QuestieDB non collega); fra le alternative vince quella che più fonti danno (QuestieDB, Classic, Polestar, guide che la
// consegnano e prendono la quest dopo nello stesso passo); un passo prima che dà solo Polestar serve confermato da un'altra fonte.
// PRE = scelte a mano dove le fonti sono pari
const PRE = {
  1842: [1839], // Satyr Hooves la dà Ula'elek: viene dopo «Ula'elek and the Brutal Gauntlets» (Classic, Polestar), non dopo Brutal Hauberk (QuestieDB, Polestar)
  1462: [1520], // Earth Sapta la dà Seer Ravenfeather a Mulgore: segue Call of Earth 1520 del Tauren (parentQuest di QuestieDB, Classic); Polestar dal 10 dic dà anche 1517 di Durotar, che ha la sua Earth Sapta 1463
};
// serie di Wowhead Forever (riquadro «Series» delle pagine delle quest, letto il 2 dic 2026) dove nessun'altra fonte dà l'ordine;
// 81766 → 96476 → 81790: «Leads to the quest called Materials of Significance» (commento su In Search of Aeonas)
const SERIES = [[79945, 79946, 79963, 79970], [81762, 81764, 81765], [81885, 82135], [81766, 96476, 81790], [84318, 84319, 84330, 84414, 84332], [91208, 91209],
  [97022, 94971], [96438, 79939, 79940], [97174, 97175, 97177, 97176, 97182], [97178, 97179], [97183, 97184, 97185]];
const SPRE = {}; for (const ch of SERIES) ch.slice(1).forEach((id, i) => (SPRE[id] = SPRE[id] || new Set()).add(ch[i]));
const preOf = id => { const q = Q[id]; if (PRE[id]) return { g: [], s: PRE[id] }; return { g: q.pg, s: [...new Set([...q.ps, ...(SPRE[id] || []), ...(q.pg.length ? [] : [...new Set([...(CMPRE[id] || []), ...[...(PSPRE[id] || [])].filter(p => preVotes(id, p) >= 2)])].sort((a, b) => a - b))])] }; };
const preVotes = (id, p) => +Q[id].pre.includes(p) + +(SPRE[id] || new Set()).has(p) + +(CMPRE[id] || new Set()).has(p) + +(PSPRE[id] || new Set()).has(p) + +(PAIR[id] || new Set()).has(p);
const HOME = { human: 'Stormwind City', dwarf: 'Ironforge', gnome: 'Ironforge', nightelf: 'Darnassus', orc: 'Orgrimmar', troll: 'Orgrimmar', tauren: 'Thunder Bluff', undead: 'Undercity' };
const K = {}, used = new Set(), GAP = {}; // GAP: catene che QuestieDB interrompe per una razza
const gap = (rk, cls, id, why) => { const k = cls + ' ' + id + ' ' + Q[id].n + ': ' + why; (GAP[k] = GAP[k] || []).push(rk); };
for (const [rk, cls] of combos) {
  const set = new Set(Object.keys(IN[cls]).filter(id => raceOk(id, rk) && startOk(id, rk, cls)).map(Number));
  const inCls = id => IN[cls][id];
  // senza i passi prima (quest di classe che questa razza non può fare) la quest non si può prendere: via, finché non cambia niente
  for (let again = true; again;) {
    again = false;
    for (const id of [...set]) {
      const p = preOf(id), g = p.g.filter(inCls), a = p.s.filter(inCls);
      if (g.some(x => !set.has(x)) || (a.length && !a.some(x => set.has(x)))) { set.delete(id); again = true; gap(rk, cls, id, 'tolta: il passo prima [' + [...g, ...a].join(',') + '] non è per questa razza'); }
    }
  }
  // tra le alternative una sola: quella che più fonti danno (QuestieDB mette insieme le linee di razze diverse, es. Call of Earth),
  // poi la più legata alla razza (meno razze ammesse), poi l'ID più basso
  const spec = id => { const r = ev(Q[id].r, R) + (FIXR[id] || 0); return r ? r.toString(2).split('1').length - 1 : 99; };
  // lettere di più capitali che portano allo stesso passo (es. Call of Fire): quella della capitale della razza
  const home = x => +Q[x].by.some(b => N[b] && N[b][1] === HOME[rk]);
  const best = (id, a) => a.slice().sort((x, y) => home(y) - home(x) || preVotes(id, y) - preVotes(id, x) || spec(x) - spec(y) || x - y)[0];
  const chosen = id => { const p = preOf(id), a = p.s.filter(x => set.has(x)); return [...p.g.filter(x => set.has(x)), ...(a.length ? [best(id, a)] : [])]; };
  // le alternative non scelte (di solito le «breadcrumb» delle altre capitali) non diventano catene a sé
  const isPre = new Set(); for (const id of set) { const p = preOf(id); for (const x of [...p.g, ...p.s]) if (set.has(x) && (!PSPRE[id] || !PSPRE[id].has(x) || Q[id].pre.includes(x) || (CMPRE[id] || new Set()).has(x) || chosen(id).includes(x))) isPre.add(x); }
  let chains = [];
  for (const fin of [...set].filter(id => !isPre.has(id))) {
    const order = [], seen = new Set();
    const walk = id => { if (seen.has(id)) return; seen.add(id); for (const p of chosen(id)) walk(p); order.push(id); };
    walk(fin); chains.push(order);
  }
  // varianti che si escludono (exclusiveTo, es. le tre linee di Call of Earth dell'Orda): una sola, la più legata alla razza;
  // nell'addon una quest conta fatta anche se è fatta una delle sue esclusive (campo x)
  const excl = (a, b) => a.some(i => b.some(j => Q[i].x.includes(j) || Q[j].x.includes(i)));
  const score = ch => ch.reduce((s, id) => s + spec(id), 0) / ch.length;
  // quanto la catena è della razza: +1 per ogni quest che le guide di Polestar o il Classic danno a questa razza, -1 se la danno ad altre
  const gname = rk.startsWith('skyborne') ? 'skyborne' : rk;
  const fit = ch => ch.reduce((s, id) => { const g = GV.r[id] || [], cr = CM[id] && CM[id].r; if (g.length) s += g.includes(gname) || (rk === 'undead' && g.includes('scourge')) ? 1 : -1; if (cr && cr !== 255 && !rk.startsWith('skyborne')) s += bit(cr, RB[rk]) ? 1 : -1; return s + home(id); }, 0) / ch.length;
  const links = ch => ch.length < 2 ? 0 : ch.slice(1).reduce((s, id, i) => s + preVotes(id, ch[i]), 0) / (ch.length - 1); // quante fonti confermano i passaggi
  chains.sort((a, b) => fit(b) - fit(a) || links(b) - links(a) || score(a) - score(b) || b.length - a.length || a[0] - b[0]);
  // una catena che urta una già tenuta perde le lettere esclusive in testa (breadcrumb di un'altra capitale) e tiene il resto, se per
  // QuestieDB quelle lettere non sono obbligatorie;
  // se l'urto è più avanti, la catena è l'altra linea e va via
  chains = chains.reduce((keep, ch) => {
    const bad = ch.filter(i => keep.some(k => excl(k, [i]))); if (!bad.length) return keep.concat([ch]);
    let j = 0; while (j < ch.length && bad.includes(ch[j])) j++;
    const rest = ch.slice(j); if (!rest.length || rest.some(i => bad.includes(i)) || Q[rest[0]].pre.some(p => ch.slice(0, j).includes(p)) || keep.some(k => rest.every(i => k.includes(i)))) return keep;
    return keep.concat([rest]);
  }, []);
  chains.sort((a, b) => Q[a[0]].lv - Q[b[0]].lv || Q[a[a.length - 1]].lv - Q[b[b.length - 1]].lv || a[0] - b[0]);
  for (const ch of chains) { const fin = ch[ch.length - 1]; for (const n of Object.keys(IN[cls]).map(Number)) if (!set.has(n) && !raceOk(n, rk) && [...preOf(n).g, ...preOf(n).s].includes(fin)) gap(rk, cls, fin, 'la catena si ferma qui: il passo dopo, ' + n + ' ' + Q[n].n + ', non è per questa razza'); }
  chains.forEach(ch => ch.forEach(id => used.add(id)));
  K[rk + '-' + cls] = chains;
}
// --- nomi spagnoli e francesi del client (QuestieDB l10n, per ID; le traces raccolte in Forever vincono)
const loc = (T, L) => { const m = {}; for (const f of [T + '-' + L + '.lua', 'tr-' + T + '-' + L + '.lua']) { const p = path.join(DIR, 'l10n', f); if (fs.existsSync(p)) for (const x of fs.readFileSync(p, 'utf8').matchAll(/^\[(\d+)\] = \{?"((?:\\.|[^"])*)"/gm)) m[x[1]] = x[2].replace(/\\(["'\\])/g, '$1').replace(/[\u00a0\u202f]/g, ' '); } return m; };
const LQ = { es: loc('Quests', 'esES'), fr: loc('Quests', 'frFR') }, LN = { es: loc('Npcs', 'esES'), fr: loc('Npcs', 'frFR') };
const ZL = { es: JSON.parse(fs.readFileSync(path.join(ROOT, 'src/i18n/names-es.json'), 'utf8')), fr: JSON.parse(fs.readFileSync(path.join(ROOT, 'src/i18n/names-fr.json'), 'utf8')) };
// --- schede delle quest e controlli fra le fonti
const USEDF = {}; for (const [k, ch] of Object.entries(K)) for (const id of ch.flat()) (USEDF[id] = USEDF[id] || new Set()).add(FAC[k.split('-')[0]]);
const q = {}, notes = [];
for (const id of [...used].sort((a, b) => a - b)) {
  const x = Q[id], cm = CM[id], wm = WM[id], w = WH[id];
  const gs = x.by.map(npcOf).filter(Boolean), wb = wm ? wm.by : [];
  // chi la dà: il nome che più fonti danno (QuestieDB, mappa di Wowhead, Polestar, mezzo voto il Classic); a pari voti l'ordine di QuestieDB
  const GS = { QuestieDB: gs.map(g => g.n), Wowhead: wb, Polestar: PSS[id] || [], Classic: (cm && CMS[id]) || [] };
  const gv = n => Object.entries(GS).reduce((v, [k, a]) => v + (a.includes(n) ? (k === 'Classic' ? 0.5 : 1) : 0), 0); // il Classic conta metà: Forever può essere diverso
  let giver = gs.slice().sort((a, b) => gv(b.n) - gv(a.n))[0], fromWh = false;
  const other = [...wb, ...GS.Polestar].sort((a, b) => gv(b) - gv(a))[0];
  if (other && (!giver || gv(other) > gv(giver.n))) { const nid = Object.keys(N).find(k => N[k][0] === other); giver = nid ? npcOf(nid) : { n: other, z: '' }; fromWh = true; }
  // una quest che si prende in tutte e due le fazioni ha spesso un NPC per fazione (Magecraft, A Simple Request): a ognuna il suo.
  // by/z = NPC dell'Alleanza (o della sola fazione che la fa), h = quello dell'Orda se è un altro
  const okF = (g, f) => !g.f || g.f.includes(f), d0 = [];
  const forF = f => !giver || okF(giver, f) ? giver : gs.filter(g => okF(g, f)).sort((a, b) => gv(b.n) - gv(a.n))[0] || giver;
  const byA = USEDF[id].has('A') ? forF('A') : null, byH = USEDF[id].has('H') ? forF('H') : null;
  const gidOf = g => g && (gs.includes(g) ? x.by[gs.indexOf(g)] : +(Object.keys(N).find(k => N[k][0] === g.n) || 0));
  const fields = (g, fa) => { const o = {}; if (!g) return o; if (!okF(g, fa) && gs.every(x => !okF(x, fa))) { o.fo = 1; d0.push('chi la dà: ' + g.n + ' è dell’altra fazione ma è l’unico NPC che la dà (QuestieDB' + ((PSS[id] || []).includes(g.n) ? ', Polestar' : '') + ')'); } o.by = g.n; if (g.z) o.z = g.z; if (g.f) o.f = g.f; /* f: fazione dell'NPC, per addon-test */ const gi = gidOf(g); for (const L of ['es', 'fr']) { if (gi && LN[L][gi] && LN[L][gi] !== g.n) o[L + 'By'] = LN[L][gi]; if (ZL[L][g.z]) o[L + 'Z'] = ZL[L][g.z]; } return o; };
  giver = byA || byH;
  const e = { n: x.n, lv: x.lv > 0 ? x.lv : x.rq || 0 };
  if (x.rq > 0 && x.rq !== e.lv) e.rq = x.rq; // livello richiesto per prenderla (la pagina la mette «più avanti» se sei sotto)
  Object.assign(e, fields(giver, byA ? 'A' : 'H'));
  if (byA && byH && byH !== byA) e.h = fields(byH, 'H');
  for (const L of ['es', 'fr']) if (LQ[L][id] && LQ[L][id] !== x.n) e[L] = LQ[L][id];
  if (x.x.length) e.x = x.x;
  // fonti: c = Classic (CMaNGOS) uguale; f = solo Forever (non c'è nel Classic)
  e.src = cm ? 'c' : 'f';
  const d = d0;
  if (cm && cm.n !== x.n) d.push('nome nel Classic «' + cm.n + '»');
  if (wm && wm.n !== x.n) d.push('nome su Wowhead Forever «' + wm.n + '»');
  if (w && w.lv && e.lv && w.lv !== e.lv) d.push('livello ' + e.lv + ' in QuestieDB, ' + w.lv + ' su Wowhead Forever');
  if (cm && cm.lv > 0 && e.lv && cm.lv !== e.lv) d.push('livello ' + cm.lv + ' nel Classic');
  if (cm) {
    const a = [...(CMPRE[id] || [])].filter(p => Q[p]).sort().join(), b = [...x.pre].sort().join();
    if (a !== b) d.push('quest prima: QuestieDB [' + b + '], Classic [' + a + ']' + (PSPRE[id] ? ', Polestar [' + [...PSPRE[id]].sort().join() + ']' : ''));
    const cr = cm.r || 0, qr = ev(x.r, R) % S;
    if (cr !== qr && !(cr === 255 && qr === 0) && !(cr === 77 && qr === R.ALL_ALLIANCE % S) && !(cr === 178 && qr === R.ALL_HORDE % S)) d.push('razze: QuestieDB ' + qr + ', Classic ' + cr + ' (Forever ha combinazioni razza-classe nuove)');
  } else if (PSPRE[id] && [...PSPRE[id]].sort().join() !== [...x.pre].sort().join()) d.push('quest prima: QuestieDB [' + [...x.pre].sort().join() + '], Polestar [' + [...PSPRE[id]].sort().join() + ']');
  if (giver && Object.values(GS).some(a => a.length && !a.includes(giver.n))) d.push('chi la dà: ' + Object.entries(GS).filter(([, a]) => a.length).map(([k, a]) => k + ' ' + [...new Set(a)].join('/')).join(', ') + ' (scelto ' + giver.n + ')');
  const vm = VOTE[id]; if (vm && Object.values(vm).filter(Boolean).some(v => v !== Object.values(vm).find(Boolean))) d.push('classi: ' + vtxt(vm));
  if (RACE[id]) d.push('razze diverse da QuestieDB per la maggioranza delle fonti: ' + [...RACE[id]].join(', '));
  if (PRE[id]) d.push('quest prima scelte a mano: ' + PRE[id].join(', ') + ' (QuestieDB [' + x.pre.join(',') + '])');
  if (d.length) notes.push([id, x.n, d]);
  q[id] = e;
}
const out = { source: 'QuestieDB per Forever + Wowhead Forever + Polestar forever-db + guide Forever (RestedXP, WoW-Pro, APR, Polestar) + CMaNGOS classic-db; src/tools/classquests.js', made: new Date().toISOString().slice(0, 10), q, k: K,
  ra: Object.fromEntries(Object.entries(RACE).map(([id, v]) => [id, [...v].filter(x => x.endsWith(' sì')).map(x => x.split(' ')[0])]).filter(([, v]) => v.length)) }; // ra: razze che la maggioranza aggiunge a QuestieDB (per addon-test)
fs.writeFileSync(path.join(ROOT, 'src/data/classquests.json'), JSON.stringify(out) + '\n');
// --- documento delle fonti
const CN = { warrior: 'Warrior', paladin: 'Paladin', hunter: 'Hunter', rogue: 'Rogue', priest: 'Priest', shaman: 'Shaman', mage: 'Mage', warlock: 'Warlock', druid: 'Druid' };
let md = '# Quest di classe: fonti e controlli\n\nGenerato da `node src/tools/classquests.js <cartella>` il ' + out.made + ' (dati: `src/data/classquests.json`, pagina Classe › Quest dell’addon).\n\n';
md += '## Fonti\n\nOgni fonte può sbagliare, QuestieDB e il Classic compresi: per questo nessuna decide da sola.\n\n';
md += '- **QuestieDB per Forever** (repo `Questie/QuestieDB`, dati del client di Forever più tracce raccolte in gioco): elenco, classi, razze, catene (`preQuestSingle`/`preQuestGroup`), esclusive, chi dà la quest, nomi spagnoli e francesi (`l10n/Forever`).\n';
md += '- **Wowhead Forever** (database di Forever): elenchi «Class-specific» per classe (`wowhead.com/forever/quests?filter=37;<classe>;0`) e quest giver della mappa del mondo.\n';
md += '- **Polestar forever-db** ' + PSVER + ' (repo `fitzforge/polestar`, cartella `forever-db`, CC BY 4.0): classi, razze, quest prima e chi dà la quest in Forever. Unisce più fonti (client di Forever, EG Link, ForeverTDB, QuestieDB, VMaNGOS, CMaNGOS) con correzioni a mano: non è del tutto indipendente da QuestieDB e dal Classic.\n';
md += '- **Guide per Forever degli addon** (lette solo per il confronto, niente del loro testo è nell’addon): RestedXP (`RestedXP/RXPGuides`, `Guides/forever`, ' + (GV.files.rxp || 0) + ' file), WoW-Pro (`Ludovicus/WoW-Pro-Guides`, `WoWPro_Leveling/Forever`, ' + (GV.files.wowpro || 0) + '), Azeroth Pilot Reloaded (`Routes/Forever`, ' + (GV.files.apr || 0) + '), Polestar (`guides/forever`, ' + (GV.files.polestar || 0) + ', con le guide di classe). Da ciascuna: le classi dei passi che prendono o consegnano la quest, le razze dei passi di Polestar, le coppie «consegna una quest e prende la successiva nello stesso passo». Estratte da `node src/tools/guidevotes.js <cartella>`.\n';
md += '- **CMaNGOS classic-db** (`cmangos/classic-db`, Classic 1.12): classi, razze, catena e chi dà la quest nel Classic. Vota come le altre, ma non basta mai da solo: Forever può essere diverso.\n';
md += '- **Pagine web e commenti dei giocatori** (controllati a mano il 1° dicembre 2026, solo per le quest rimaste da verificare: commenti di Wowhead Forever, Warcraft Wiki, guide di Forever): un voto di Forever come le guide, o la prova che in Forever una quest non è di classe. Sono in `WEB` dentro `classquests.js`, ognuna con la sua fonte: ' + Object.entries(WEB).map(([id, w]) => (Q[id] ? Q[id].n : id) + ' (' + id + '): ' + w.n).join('; ') + '.\n';
md += '- **Serie di Wowhead Forever** (riquadro «Series» delle pagine, letto il 2 dicembre 2026) per le catene che nessun’altra fonte ordina: ' + SERIES.map(ch => ch.map(i => Q[i] ? Q[i].n : i).join(' → ')).join('; ') + '.\n';
md += '- **Quest che non sono in Forever** secondo le correzioni di Polestar (tabelle del server, registrazioni dei giocatori): fuori per tutti. Es. A Taste of Darkness (95771), segnalata da un giocatore: l’NPC non la dà.\n';
md += '- Non lette: Guidelime (con TUGs e Sage), Dugi Guides e Joana’s (codice chiuso, non installati nella cartella AddOns del gioco), Follow The Arrow (senza file Forever).\n\n';
md += '## Regole\n\n- **Classe.** Ogni fonte vota con le classi che dà alla quest (QuestieDB, Wowhead, Polestar forever-db, guida di Polestar, RestedXP, WoW-Pro, APR, Classic); chi non dà classi non vota. La quest entra per una classe se almeno **2 fonti di Forever** la danno a quella classe, almeno una è un database (QuestieDB, Wowhead o Polestar forever-db) e i voti a favore (Classic compreso) superano quelli contro. Una guida vota solo se la quest è in passi per 1 o 2 classi e mai in passi per tutti: le guide cambiano strada per classe, e un passo «solo Warlock» non fa di una quest di Westfall una quest di classe.\n';
md += '- **Razze.** Votano QuestieDB, Polestar forever-db e le guide di Polestar (righe `only` con la razza); il Classic no, perché Forever ha combinazioni razza-classe nuove. Vince la maggioranza, a pari voti QuestieDB (con le correzioni di `questinfo.js`). Senza razze in nessuna fonte, vale la fazione di chi dà la quest.\n';
md += '- **Zone iniziali.** Il primo passo di una catena sotto il livello 10, dato solo da NPC di zone iniziali (Elwynn Forest, Dun Morogh, Teldrassil, Durotar, Mulgore, Tirisfal Glades; Zephras Isle a ogni livello), è della razza che nasce lì: QuestieDB apre a tutta la fazione le lettere di classe degli Skyborne e le prime quest dei Warlock.\n';
md += '- **Fazione dell’NPC.** Una quest che si prende in tutte e due le fazioni mostra a ognuna il suo NPC (es. Magecraft: Juli Stormkettle all’Alleanza, Pierce Shackleton all’Orda). `addon-test.js` controlla su ogni razza-classe NPC, fazione e zone iniziali.\n';
md += '- **Catene.** Le quest prima sono quelle di QuestieDB più, come alternative, quelle del Classic e di Polestar (un passo che dà solo Polestar serve confermato da un’altra fonte). Fra le alternative vince quella della capitale della razza, poi quella che danno più fonti (QuestieDB, Classic, Polestar, guide che consegnano l’una e prendono l’altra nello stesso passo). Fra linee che si escludono (es. le Call of Earth delle razze dell’Orda) vince quella che le guide di Polestar e il Classic danno alla razza, poi quella coi passaggi confermati da più fonti.\n';
md += '- **Chi la dà.** Il nome che più fonti danno fra QuestieDB, la mappa di Wowhead e Polestar; il Classic conta mezzo voto. A pari voti QuestieDB.\n';
md += '- Fuori: raid (Zul’Gurub, Ahn’Qiraj e guerra di Silithus, Naxxramas, Atiesh), set dei dungeon 0.5, quest di profession, eventi, quest aperte a 3 classi o più, quest `<NYI>`.\n';
md += '- Ogni quest finale (che nessun’altra quest della classe richiede) è una catena con tutti i passi prima, dal primo all’ultimo.\n\n';
md += '## Catene per classe\n\n`f` = solo in Forever (non c’è nel Classic). Per razza: la pagina mostra solo quelle del personaggio.\n\n';
for (const cls of Object.keys(CLS)) {
  const seen = new Map();
  for (const [k, chains] of Object.entries(K)) if (k.endsWith('-' + cls)) for (const ch of chains) { const key = ch.join(','); if (!seen.has(key)) seen.set(key, []); seen.get(key).push(k.split('-')[0]); }
  md += '### ' + CN[cls] + ' (' + seen.size + ')\n\n';
  for (const [key, races] of [...seen.entries()]) {
    const ids = key.split(',').map(Number);
    md += '- ' + ids.map(i => q[i].n + ' (' + i + (q[i].src === 'f' ? ' f' : '') + ', ' + q[i].lv + ')').join(' → ') + ' — ' + races.join(', ') + '\n';
  }
  md += '\n';
}
md += '## Differenze tra le fonti (quest nella pagina; vale la maggioranza)\n\n';
for (const [id, n, d] of notes) md += '- ' + n + ' (' + id + '): ' + d.join('; ') + '\n';
md += '\n## Catene interrotte per razza\n\nDi solito è giusto (la quest dopo è di un’altra razza); con le combinazioni nuove di Forever (Skyborne, Undead Paladin, Human Hunter, Dwarf Shaman…) può essere un buco di QuestieDB: da verificare in gioco.\n\n';
for (const [k, v] of Object.entries(GAP).sort()) md += '- ' + k + ' — ' + [...new Set(v)].join(', ') + '\n';
md += '\n## Da verificare (non nella pagina)\n\nUn database di Forever dà la classe, ma non abbastanza fonti per la regola sopra.\n\n';
for (const [k, v] of Object.entries(OUT).filter(([, v]) => /^classe data/.test(v)).sort()) md += '- ' + k + ': ' + v + '\n';
md += '\n## Escluse di proposito\n\n';
const ex = {}; for (const [k, v] of Object.entries(OUT)) if (!/^classe data/.test(v)) (ex[v] = ex[v] || []).push(k.split(' ').slice(2).join(' '));
for (const [v, a] of Object.entries(ex)) md += '- ' + v + ': ' + a.length + ' (' + [...new Set(a)].slice(0, 8).join(', ') + (new Set(a).size > 8 ? ', …' : '') + ')\n';
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/quest-classe-fonti.md'), md);
console.log('quest', used.size, '· combinazioni', Object.keys(K).length, '· differenze', notes.length, '· da verificare', Object.values(OUT).filter(v => /^classe data/.test(v)).length);
