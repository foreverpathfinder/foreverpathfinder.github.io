// node src/tools/classquests.js <cartella> → src/data/classquests.json e docs/quest-classe-fonti.md
// Quest di classe per la pagina Classe › Quest dell'addon, incrociando tre fonti (QuestieDB da solo ha errori):
// - QuestieDB per Forever: qall.json e npc.json di qdb.js, xpDB-traces.lua, l10n (Quests-esES.lua, tr-Quests-esES.lua, Npcs-…, anche frFR);
// - Wowhead Forever: cls.txt (elenchi «Class-specific» per classe: "1=id:0:livello,…", classi di Wowhead), wm.json (quest giver della mappa);
// - CMaNGOS classic-db (Classic 1.12): db.sql (Full_DB/ClassicDB_*.sql.gz scompattato).
// Una quest entra se QuestieDB e Wowhead Forever la danno a quella classe, oppure se la classe la confermano QuestieDB e CMaNGOS e la
// quest ha XP registrata in Forever (qualcuno l'ha consegnata), oppure se Wowhead la dà alla classe, QuestieDB la ha
// senza classe ed è un passo di una catena già dentro. Fuori: raid (ZG, AQ, Naxxramas, Atiesh), set dei dungeon 0.5, profession,
// eventi, quest per 3 classi o più, <NYI>. Il resto finisce nell'elenco «da verificare» del documento.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), DIR = process.argv[2];
if (!DIR) { console.log('uso: node src/tools/classquests.js <cartella con qall.json, npc.json, xpDB-traces.lua, l10n, cls.txt, wm.json, db.sql>'); process.exit(1); }
const rd = f => fs.readFileSync(path.join(DIR, f), 'utf8'), J = f => JSON.parse(rd(f));
const Q = J('qall.json'), N = J('npc.json');
const XP = new Set([...rd('xpDB-traces.lua').matchAll(/db\[(\d+)\]/g)].map(m => +m[1]));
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
const WM = {}; for (const p of J('wm.json')) for (const q of p.quests) (WM[q[0]] = WM[q[0]] || { n: q[1], lv: q[2], by: [] }).by.push(p.name);
// --- costanti come in questinfo.js
const S = 2 ** 32, R = { HUMAN: 1, ORC: 2, DWARF: 4, NIGHT_ELF: 8, UNDEAD: 16, SCOURGE: 16, TAUREN: 32, GNOME: 64, TROLL: 128, SKYBORNE_ALLIANCE: S, SKYBORNE_HORDE: 2 * S, NONE: 0 };
R.ALL_ALLIANCE = R.HUMAN + R.DWARF + R.NIGHT_ELF + R.GNOME + R.SKYBORNE_ALLIANCE; R.ALL_HORDE = R.ORC + R.UNDEAD + R.TAUREN + R.TROLL + R.SKYBORNE_HORDE;
const C = { WARRIOR: 1, PALADIN: 2, HUNTER: 4, ROGUE: 8, PRIEST: 16, SHAMAN: 64, MAGE: 128, WARLOCK: 256, DRUID: 1024, NONE: 0 };
const ev = (x, T) => { if (x == null) return 0; if (typeof x === 'number') return x; let v = 0; for (const m of String(x).matchAll(/([+-]?)\s*(?:\w+IDs\.)?(\w+)/g)) { const n = /^\d+$/.test(m[2]) ? +m[2] : T[m[2]]; if (n === undefined) throw new Error('costante ' + m[2]); v += m[1] === '-' ? -n : n; } return v; };
const bit = (m, b) => Math.floor(m / b) % 2 === 1;
// stesse correzioni di FIX in questinfo.js (razze che QuestieDB non dà): tenerle uguali
const FIXR = { 6126: R.SKYBORNE_HORDE, 27: R.SKYBORNE_ALLIANCE };
const RB = { human: R.HUMAN, orc: R.ORC, dwarf: R.DWARF, nightelf: R.NIGHT_ELF, undead: R.UNDEAD, tauren: R.TAUREN, gnome: R.GNOME, troll: R.TROLL, skyborne_a: R.SKYBORNE_ALLIANCE, skyborne_h: R.SKYBORNE_HORDE };
const FAC = { human: 'A', dwarf: 'A', gnome: 'A', nightelf: 'A', skyborne_a: 'A', orc: 'H', troll: 'H', tauren: 'H', undead: 'H', skyborne_h: 'H' };
const CLS = { warrior: C.WARRIOR, paladin: C.PALADIN, hunter: C.HUNTER, rogue: C.ROGUE, priest: C.PRIEST, shaman: C.SHAMAN, mage: C.MAGE, warlock: C.WARLOCK, druid: C.DRUID };
const nbits = m => Object.values(CLS).filter(b => bit(m, b)).length;
// raid e set 0.5 (zoneOrSort di QuestieDB): ZG, AQ e guerra di Silithus, Naxxramas, Atiesh, «An Earnest Proposition» e seguito
const RAID = new Set(['19', '1977', '3428', '3456', '1377', '-344', '1537', '1637', 'zoneIDs.IRONFORGE']);
const zoneName = z => z && z.replace(/^zona zoneIDs\./, '').replace(/^zona /, '').split('_').map(w => w[0] + w.slice(1).toLowerCase()).join(' ');
const npcOf = id => N[id] ? { n: N[id][0], z: /^zona \d+$/.test(N[id][1] || '') ? '' : (/^zona zoneIDs\./.test(N[id][1] || '') ? zoneName(N[id][1]) : N[id][1] || ''), f: N[id][2] || '' } : null;
// --- scelta delle quest per classe
const IN = {}, OUT = {}; // IN[classe][id] = motivo; OUT[id] = motivo dell'esclusione
const why = {};
for (const [cls, cb] of Object.entries(CLS)) {
  const inc = IN[cls] = {};
  for (const [id, q] of Object.entries(Q)) {
    const qc = ev(q.c, C), w = WH[id], cm = CM[id];
    if (!bit(qc, cb) && !(w && bit(w.c, cb))) continue;
    const tag = cls + ' ' + id + ' ' + q.n;
    if (/<NYI>|<TXT>/.test(q.n)) { OUT[tag] = 'segnata <NYI> nei dati del client'; continue; }
    if (RAID.has(String(q.z)) || /Valthalak|Components of Importance|An Earnest Proposition/.test(q.n)) { OUT[tag] = 'raid o set dei dungeon 0.5 (fuori dal leveling)'; continue; }
    if (q.sk || /^Camping 101/.test(q.n)) { OUT[tag] = 'quest di profession'; continue; }
    if (qc && nbits(qc) >= 3) { OUT[tag] = 'per 3 classi o più (non è di classe)'; continue; }
    if (bit(qc, cb) && w && bit(w.c, cb)) inc[id] = 'qw';
    else if (bit(qc, cb) && cm && bit(cm.c, cb) && XP.has(+id)) inc[id] = 'qc';
    else if (bit(qc, cb)) OUT[tag] = 'classe solo in QuestieDB' + (w ? ' (Wowhead Forever: classi ' + w.c + ')' : ' (Wowhead Forever non la dà come quest di classe)') + (XP.has(+id) ? ', XP registrata in Forever' : '');
    else if (!qc) why[cls + id] = 1; // solo Wowhead: dentro se è un passo di una catena già dentro (sotto)
    else OUT[tag] = 'classe solo in Wowhead Forever (QuestieDB: classi ' + qc + ')';
  }
  // solo Wowhead + QuestieDB senza classe: dentro se tra le quest prima o dopo ce n'è una già dentro
  for (let again = true; again;) {
    again = false;
    for (const k of Object.keys(why)) {
      if (!k.startsWith(cls)) continue;
      const id = k.slice(cls.length), q = Q[id];
      const linked = q.pre.some(p => inc[p]) || Object.keys(inc).some(i => Q[i].pre.includes(+id));
      if (linked) { inc[id] = 'wc'; delete why[k]; again = true; }
    }
  }
  for (const k of Object.keys(why)) if (k.startsWith(cls)) { const id = k.slice(cls.length); OUT[cls + ' ' + id + ' ' + Q[id].n] = 'classe solo in Wowhead Forever (QuestieDB senza classe)'; delete why[k]; }
}
// --- razze e fazione di ogni quest (0 = tutte; senza razze, la fazione di chi la dà)
const raceOk = (id, rk) => {
  const q = Q[id], r = ev(q.r, R) + (FIXR[id] || 0);
  if (r) return bit(r, RB[rk]);
  const fr = q.by.map(b => (N[b] || [])[2] || '').filter(Boolean);
  return !fr.length || fr.some(f => f.includes(FAC[rk]));
};
// --- catene: per ogni razza-classe, le quest finali (che nessun'altra quest della classe richiede) con tutti i passi prima, in ordine
const combos = [];
for (const f of ['alliance', 'horde']) for (const [rk0, r] of Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/factions', f + '.json'), 'utf8')).races)) {
  const rk = rk0 === 'skyborne_windshaper' ? 'skyborne_h' : rk0; for (const c of r.classes) combos.push([rk, c]);
}
// quest prima: quelle di QuestieDB più, come alternative, quelle del Classic (spesso le quest «breadcrumb» delle capitali, che
// QuestieDB non collega); PRE = scelte a mano dove le due fonti non vanno d'accordo
const PRE = {
  1842: [1839], // Satyr Hooves la dà Ula'elek: viene dopo «Ula'elek and the Brutal Gauntlets» (Classic), non dopo Brutal Hauberk (QuestieDB)
};
const preOf = id => { const q = Q[id]; if (PRE[id]) return { g: [], s: PRE[id] }; return { g: q.pg, s: [...new Set([...q.ps, ...(q.pg.length ? [] : [...(CMPRE[id] || [])].sort((a, b) => a - b))])] }; };
const K = {}, used = new Set(), GAP = {}; // GAP: catene che QuestieDB interrompe per una razza
const gap = (rk, cls, id, why) => { const k = cls + ' ' + id + ' ' + Q[id].n + ': ' + why; (GAP[k] = GAP[k] || []).push(rk); };
for (const [rk, cls] of combos) {
  const set = new Set(Object.keys(IN[cls]).filter(id => raceOk(id, rk)).map(Number));
  const inCls = id => IN[cls][id];
  // senza i passi prima (quest di classe che questa razza non può fare) la quest non si può prendere: via, finché non cambia niente
  for (let again = true; again;) {
    again = false;
    for (const id of [...set]) {
      const p = preOf(id), g = p.g.filter(inCls), a = p.s.filter(inCls);
      if (g.some(x => !set.has(x)) || (a.length && !a.some(x => set.has(x)))) { set.delete(id); again = true; gap(rk, cls, id, 'tolta: il passo prima [' + [...g, ...a].join(',') + '] non è per questa razza'); }
    }
  }
  // tra le alternative una sola: quella del Classic se c'è (QuestieDB mette insieme le linee di razze diverse, es. Call of Earth),
  // poi la più legata alla razza (meno razze ammesse), poi l'ID più basso
  const spec = id => { const r = ev(Q[id].r, R) + (FIXR[id] || 0); return r ? r.toString(2).split('1').length - 1 : 99; };
  const best = (id, a) => { const c = CMPRE[id] || new Set(); return a.slice().sort((x, y) => c.has(y) - c.has(x) || spec(x) - spec(y) || x - y)[0]; };
  const chosen = id => { const p = preOf(id), a = p.s.filter(x => set.has(x)); return [...p.g.filter(x => set.has(x)), ...(a.length ? [best(id, a)] : [])]; };
  // le alternative non scelte (di solito le «breadcrumb» delle altre capitali) non diventano catene a sé
  const isPre = new Set(); for (const id of set) { const p = preOf(id); for (const x of [...p.g, ...p.s]) if (set.has(x)) isPre.add(x); }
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
  chains.sort((a, b) => score(a) - score(b) || b.length - a.length || a[0] - b[0]);
  chains = chains.reduce((keep, ch) => keep.some(k => excl(k, ch)) ? keep : keep.concat([ch]), []);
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
const q = {}, notes = [];
for (const id of [...used].sort((a, b) => a - b)) {
  const x = Q[id], cm = CM[id], wm = WM[id], w = WH[id];
  const gs = x.by.map(npcOf).filter(Boolean), wb = wm ? wm.by : [];
  let giver = gs.find(g => wb.includes(g.n)) || gs[0], fromWh = false;
  if (!giver && wb.length) { const nid = Object.keys(N).find(k => N[k][0] === wb[0]); giver = nid ? npcOf(nid) : { n: wb[0], z: '' }; fromWh = true; }
  const gid = giver && (fromWh ? +(Object.keys(N).find(k => N[k][0] === giver.n) || 0) : x.by[gs.indexOf(giver)]);
  const e = { n: x.n, lv: x.lv > 0 ? x.lv : x.rq || 0 };
  if (x.rq > 0 && x.rq !== e.lv) e.rq = x.rq; // livello richiesto per prenderla (la pagina la mette «più avanti» se sei sotto)
  if (giver) { e.by = giver.n; if (giver.z) e.z = giver.z; }
  for (const L of ['es', 'fr']) { if (LQ[L][id] && LQ[L][id] !== x.n) e[L] = LQ[L][id]; if (gid && LN[L][gid] && LN[L][gid] !== giver.n) e[L + 'By'] = LN[L][gid]; if (giver && ZL[L][giver.z]) e[L + 'Z'] = ZL[L][giver.z]; }
  if (x.x.length) e.x = x.x;
  // fonti: c = Classic (CMaNGOS) uguale; f = solo Forever (non c'è nel Classic)
  e.src = cm ? 'c' : 'f';
  const d = [];
  if (cm && cm.n !== x.n) d.push('nome nel Classic «' + cm.n + '»');
  if (wm && wm.n !== x.n) d.push('nome su Wowhead Forever «' + wm.n + '»');
  if (w && w.lv && e.lv && w.lv !== e.lv) d.push('livello ' + e.lv + ' in QuestieDB, ' + w.lv + ' su Wowhead Forever');
  if (cm && cm.lv > 0 && e.lv && cm.lv !== e.lv) d.push('livello ' + cm.lv + ' nel Classic');
  if (cm) {
    const a = [...(CMPRE[id] || [])].filter(p => Q[p]).sort().join(), b = [...x.pre].sort().join();
    if (a !== b) d.push('quest prima: QuestieDB [' + b + '], Classic [' + a + ']');
    const cr = cm.r || 0, qr = ev(x.r, R) % S;
    if (cr !== qr && !(cr === 255 && qr === 0) && !(cr === 77 && qr === R.ALL_ALLIANCE % S) && !(cr === 178 && qr === R.ALL_HORDE % S)) d.push('razze: QuestieDB ' + qr + ', Classic ' + cr + ' (Forever ha combinazioni razza-classe nuove)');
    if (gs.length && CMS[id] && !gs.some(g => CMS[id].includes(g.n))) d.push('chi la dà: QuestieDB ' + gs.map(g => g.n).join('/') + ', Classic ' + CMS[id].join('/'));
  }
  if (gs.length && wb.length && !gs.some(g => wb.includes(g.n))) d.push('chi la dà: QuestieDB ' + gs.map(g => g.n).join('/') + ', Wowhead Forever ' + wb.join('/'));
  if (fromWh) d.push('chi la dà solo da Wowhead Forever (' + giver.n + ')');
  if (PRE[id]) d.push('quest prima scelte a mano: ' + PRE[id].join(', ') + ' (QuestieDB [' + x.pre.join(',') + '])');
  if (d.length) notes.push([id, x.n, d]);
  q[id] = e;
}
const out = { source: 'QuestieDB per Forever + Wowhead Forever (classi, mappa) + CMaNGOS classic-db; src/tools/classquests.js', made: new Date().toISOString().slice(0, 10), q, k: K };
fs.writeFileSync(path.join(ROOT, 'src/data/classquests.json'), JSON.stringify(out) + '\n');
// --- documento delle fonti
const CN = { warrior: 'Warrior', paladin: 'Paladin', hunter: 'Hunter', rogue: 'Rogue', priest: 'Priest', shaman: 'Shaman', mage: 'Mage', warlock: 'Warlock', druid: 'Druid' };
let md = '# Quest di classe: fonti e controlli\n\nGenerato da `node src/tools/classquests.js <cartella>` il ' + out.made + ' (dati: `src/data/classquests.json`, pagina Classe › Quest dell’addon).\n\n';
md += '## Fonti\n\n- **QuestieDB per Forever** (repo `Questie/QuestieDB`, dati del client di Forever più tracce raccolte in gioco): elenco, razze, catene (`preQuestSingle`/`preQuestGroup`), chi dà la quest, XP registrata in Forever (`support/Forever/QuestXP/xpDB-traces.lua`), nomi spagnoli e francesi (`l10n/Forever`).\n';
md += '- **Wowhead Forever** (database di Forever): elenchi «Class-specific» per classe (`wowhead.com/forever/quests?filter=37;<classe>;0`) e quest giver della mappa del mondo.\n';
md += '- **CMaNGOS classic-db** (`cmangos/classic-db`, Classic 1.12): nome, livello, classi, razze, catena e chi dà la quest nel Classic. Serve solo come conferma: dove Forever è diverso vale Forever.\n\n';
md += '## Regole\n\n- Una quest entra se **QuestieDB e Wowhead Forever** la danno alla classe; oppure se la classe la confermano **QuestieDB e il Classic** e la quest è stata consegnata in Forever (XP registrata da Questie); oppure se Wowhead Forever la dà alla classe, QuestieDB la ha senza classe e sta in mezzo a una catena già dentro.\n';
md += '- Razze e fazione: da QuestieDB (Forever ha combinazioni razza-classe che il Classic non ha), con le stesse correzioni di `questinfo.js`. Senza razze, vale la fazione di chi dà la quest.\n';
md += '- Fuori: raid (Zul’Gurub, Ahn’Qiraj e guerra di Silithus, Naxxramas, Atiesh), set dei dungeon 0.5, quest di profession, eventi, quest aperte a 3 classi o più, quest `<NYI>`.\n';
md += '- Catene: ogni quest finale (che nessun’altra quest della classe richiede) con tutti i passi prima, dal primo all’ultimo. Tra quest alternative (`preQuestSingle`) una sola, quella per la razza.\n\n';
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
md += '## Differenze tra le fonti (quest nella pagina)\n\n';
for (const [id, n, d] of notes) md += '- ' + n + ' (' + id + '): ' + d.join('; ') + '\n';
md += '\n## Catene interrotte per razza (razze di QuestieDB)\n\nDi solito è giusto (la quest dopo è di un’altra razza); con le combinazioni nuove di Forever (Skyborne, Undead Paladin, Human Hunter, Dwarf Shaman…) può essere un buco di QuestieDB: da verificare in gioco.\n\n';
for (const [k, v] of Object.entries(GAP).sort()) md += '- ' + k + ' — ' + [...new Set(v)].join(', ') + '\n';
md += '\n## Da verificare (non nella pagina)\n\n';
for (const [k, v] of Object.entries(OUT).filter(([, v]) => /^classe solo/.test(v)).sort()) md += '- ' + k + ': ' + v + '\n';
md += '\n## Escluse di proposito\n\n';
const ex = {}; for (const [k, v] of Object.entries(OUT)) if (!/^classe solo/.test(v)) (ex[v] = ex[v] || []).push(k.split(' ').slice(2).join(' '));
for (const [v, a] of Object.entries(ex)) md += '- ' + v + ': ' + a.length + ' (' + [...new Set(a)].slice(0, 8).join(', ') + (new Set(a).size > 8 ? ', …' : '') + ')\n';
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/quest-classe-fonti.md'), md);
console.log('quest', used.size, '· combinazioni', Object.keys(K).length, '· differenze', notes.length, '· da verificare', Object.values(OUT).filter(v => /^classe solo/.test(v)).length);
