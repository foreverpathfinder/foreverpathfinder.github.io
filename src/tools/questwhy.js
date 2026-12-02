// node src/tools/questwhy.js <cartella> → src/data/questwhy.json e docs/quest-motivi-fonti.md
// Perché fare una quest del percorso (tooltip dei segnaposti sulla mappa e «Adesso» del Percorso): ricompensa utile, catena che porta
// a un dungeon, a una quest di classe o a una ricompensa, sblocchi scritti a mano, XP registrata in Forever. Come per le quest di classe
// nessuna fonte decide da sola: una ricompensa o un passo di catena valgono se li danno almeno 2 fonti. Fonti, dentro <cartella>:
// - QuestieDB per Forever: qall.json e items.json di qdb.js (catene, oggetti dati come ricompensa), xpDB-traces.lua (XP raccolta in gioco);
// - Polestar forever-db: guides/polestar/forever-db/data (quest, quest_reward, quest_prereq);
// - Wowhead Forever: wh.txt, una riga per quest «id|livello|xp|scelte|ricompense|serie», oggetti «id:qualità:slot» separati da ;
//   (dalle pagine /forever/quest=<id>: g_quests[id].itemchoices/itemrewards e WH.Gatherer.addData(3, …) per qualità e slot);
// - CMaNGOS classic-db (Classic 1.12): db.sql (ricompense, catene, qualità e slot degli oggetti del Classic).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), DIR = process.argv[2];
if (!DIR) { console.log('uso: node src/tools/questwhy.js <cartella con qall.json, items.json, xpDB-traces.lua, wh.txt, db.sql, guides/polestar/forever-db/data>'); process.exit(1); }
const rd = f => fs.readFileSync(path.join(DIR, f), 'utf8'), J = f => JSON.parse(rd(f)), SRC = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data', f), 'utf8'));
// sblocchi che i dati non dicono (spell, Flight Path, zone): scritti a mano dai testi delle milestone, in italiano (en/es/fr in src/i18n)
const MANO = {
  'Camping 101: Cooking': 'Sblocca: Basic Campfire', 'The Great Outdoors': 'Sblocca: Camping',
  'Heeding the Call': 'Sblocca: Bear Form', 'The Great Ursera Spirit': 'Sblocca: Bear Form', 'Moonglade': 'Sblocca: Teleport: Moonglade',
  'Lessons Anew': 'Sblocca: Cure Poison', 'A Lesson to Learn': 'Sblocca: Aquatic Form', 'The Great Cat Spirit': 'Sblocca: Cat Form',
  'The Great Windborne Cat Spirit': 'Sblocca: Cat Form', 'The Gift of Skysight': 'Sblocca: Skysight',
  'Confounding Flash': 'Sblocca: Confounding Flash', 'Desperate Prayer': 'Sblocca: Desperate Prayer', 'Divine Grace': 'Sblocca: Divine Grace',
  'Hex of Weakness': 'Sblocca: Hex of Weakness', 'Touch of Weakness': 'Sblocca: Touch of Weakness', 'Dark Sacrifice': 'Sblocca: Dark Sacrifice',
  'Shadowguard': 'Sblocca: Shadowguard', "Elune's Grace": "Sblocca: Elune's Grace", 'Redemption': 'Sblocca: Redemption',
  'Piercing the Veil': 'Sblocca: Summon Imp', 'Beginnings': 'Sblocca: Summon Imp', 'Creature of the Void': 'Sblocca: Summon Voidwalker',
  'Summon Felsteed': 'Sblocca: Summon Felsteed', 'Taming the Beast': 'Sblocca: Tame Beast', 'Training the Beast': 'Sblocca: Beast Training',
  'Message to Freewind Post': 'Sblocca: Flight Path di Freewind Post',
  'Journey to Hillsbrad Foothills': 'Porta a Hillsbrad Foothills', 'Journey to Stonetalon Peak': 'Porta a Stonetalon Peak',
  // bag che una fonte sola dà come ricompensa, ma che le milestone della guida nominano
  'Soft Saber Pelts': 'Ricompensa: Soft Saber Sack (bag)', "Vyrin's Revenge": 'Ricompensa: Hunting Satchel (bag)',
};
// --- quest del percorso: i nomi di quests.txt scritti nei testi di rotte, tappe e milestone (fazioni e classi)
const QL = fs.readFileSync(path.join(ROOT, 'src/data/quests.txt'), 'utf8').split('\n').map(x => x.split(' | ')[0].trim()).filter(Boolean);
const TXT = ['factions/alliance.json', 'factions/horde.json', ...fs.readdirSync(path.join(ROOT, 'src/data/classes')).map(f => 'classes/' + f)]
  .map(f => fs.readFileSync(path.join(ROOT, 'src/data', f), 'utf8')).join('\n').replace(/\\u2019|’/g, "'");
const ROUTE = new Set(QL.filter(n => n.length >= 4 && TXT.includes(n)));
// --- QuestieDB
const Q = J('qall.json'), IT = J('items.json');
const QRW = {}; for (const [i, x] of Object.entries(IT)) for (const q of x[3]) (QRW[q] = QRW[q] || new Set()).add(+i);
const XP = {}; for (const m of rd('xpDB-traces.lua').matchAll(/QuestXP\.db\[(\d+)\]\s*=\s*\{(\d+),\s*(\d+)\}/g)) XP[m[1]] = [+m[2], +m[3]];
// --- Polestar forever-db
const PSD = path.join(DIR, 'guides/polestar/forever-db/data'), jl = f => fs.readFileSync(path.join(PSD, f + '.jsonl'), 'utf8').trim().split(/\r?\n/).map(l => JSON.parse(l));
const PS = {}; for (const x of jl('quest')) PS[x.id] = x;
const PRW = {}; for (const x of jl('quest_reward')) if (x.kind === 'item' || x.kind === 'choice') (PRW[x.quest] = PRW[x.quest] || new Set()).add(x.id);
const PPRE = {}; for (const x of jl('quest_prereq')) (PPRE[x.quest] = PPRE[x.quest] || new Set()).add(x.pre);
// --- Wowhead Forever
const WH = {}, WHI = {};
for (const l of rd('wh.txt').trim().split(/\r?\n/)) {
  const [id, , , ch, rw] = l.split('|'), set = new Set();
  for (const e of [ch, rw].join(';').split(';').filter(Boolean)) { const [i, qu, sl] = e.split(':'); set.add(+i); WHI[i] = [qu === '' ? null : +qu, sl === '' ? null : +sl]; }
  WH[id] = set;
}
// --- CMaNGOS (stesso lettore di classquests.js)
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
const CRW = {}, CPRE = {};
{ const c = cols('quest_template'), ix = k => c.indexOf(k);
  for (const r of rows('quest_template')) {
    CRW[r[0]] = new Set([1, 2, 3, 4, 5, 6].map(k => r[ix('RewChoiceItemId' + k)]).concat([1, 2, 3, 4].map(k => r[ix('RewItemId' + k)])).filter(x => x > 0));
    if (r[ix('PrevQuestId')] > 0) (CPRE[r[0]] = CPRE[r[0]] || new Set()).add(r[ix('PrevQuestId')]);
    for (const nx of [r[ix('NextQuestId')], r[ix('NextQuestInChain')]]) if (nx > 0) (CPRE[nx] = CPRE[nx] || new Set()).add(r[0]);
  } }
const CI = {}; { const c = cols('item_template'), ix = k => c.indexOf(k); for (const r of rows('item_template')) CI[r[0]] = [r[ix('class')], r[ix('subclass')], r[ix('InventoryType')], r[ix('Quality')]]; }
// --- ricompense: un oggetto vale se lo danno almeno 2 fonti fra QuestieDB, Polestar, Wowhead Forever e Classic
const rewards = id => {
  const S = [QRW[id], PRW[id], WH[id], CRW[id]].map(s => s || new Set()), all = new Set(S.flatMap(s => [...s])), ok = [], dub = [];
  for (const i of all) (S.filter(s => s.has(i)).length >= 2 ? ok : dub).push(i);
  return { ok, dub };
};
// oggetto: [nome, classe, sottoclasse, slot, qualità] (classe e sottoclasse da QuestieDB o Classic, slot e qualità dal Classic o da Wowhead)
const itemOf = i => { const q = IT[i] || [], c = CI[i] || [], w = WHI[i] || [];
  return [q[0] || null, q[1] ?? c[0] ?? null, q[2] ?? c[1] ?? null, c[2] ?? w[1] ?? null, c[3] ?? w[0] ?? null]; };
// --- catene: A prima di B se lo dicono almeno 2 fonti fra QuestieDB (quest prima, nextQuestInChain), Polestar e Classic
const QPRE = {}; for (const [id, q] of Object.entries(Q)) { for (const p of [...(q.ps || []), ...(q.pg || [])]) (QPRE[id] = QPRE[id] || new Set()).add(+p); if (q.nx > 0) (QPRE[q.nx] = QPRE[q.nx] || new Set()).add(+id); }
const NEXT = {}, HASPRE = new Set();
{ const cand = new Set([...Object.keys(QPRE), ...Object.keys(PPRE), ...Object.keys(CPRE)]);
  for (const b of cand) for (const a of new Set([...(QPRE[b] || []), ...(PPRE[b] || []), ...(CPRE[b] || [])]))
    if ([QPRE[b], PPRE[b], CPRE[b]].filter(s => s && s.has(a)).length >= 2) { (NEXT[a] = NEXT[a] || []).push(+b); HASPRE.add(+b); } }
// mete delle catene: quest dei dungeon (scheda Dungeon), quest di classe (Classe › Quest), quest finale con un oggetto
const DG = SRC('dungeons.json').dungeons, DGN = {};
const dgName = {}; for (const f of ['alliance', 'horde']) for (const d of SRC('factions/' + f + '.json').dungeons) dgName[d[0].replace(/★/g, '').trim().toLowerCase().replace(/^the /, '')] = d[0].replace(/★/g, '').trim();
for (const [k, d] of Object.entries(DG)) for (const list of Object.values(d.q || {})) for (const [n] of list) DGN[n] = dgName[k] || k;
const CQ = new Set(Object.keys(SRC('classquests.json').q).map(Number));
const nameOf = id => (Q[id] && Q[id].n) || (PS[id] && PS[id].title);
// mete di una catena, una per tipo: il primo dungeon, l'ultima quest di classe, l'ultima quest con una ricompensa
// ([nome, "d", dungeon] | [nome, "c", classi a bit] | [nome, "r", oggetti]); l'addon mostra la prima che vale per il personaggio
function goals(id) {
  const seen = new Set([+id]); let front = [+id], d, c, r;
  for (let k = 0; k < 15 && front.length; k++) {
    const nx = []; for (const a of front) for (const b of NEXT[a] || []) if (!seen.has(b)) { seen.add(b); nx.push(b); }
    for (const b of nx) { const n = nameOf(b); if (!n) continue;
      if (DGN[n] && !d) d = [n, 'd', DGN[n]];
      if (CQ.has(b)) c = [n, 'c', (PS[b] && PS[b].classes) || 0];
      if (!(NEXT[b] || []).length && rewards(b).ok.length) r = [n, 'r', rewards(b).ok]; }
    front = nx;
  }
  return [d, c, r].filter(Boolean);
}
// --- XP alta: almeno 1,5 volte la mediana delle quest dello stesso livello (XP raccolta in gioco da Questie)
const med = {}; { const by = {}; for (const [lv, xp] of Object.values(XP)) (by[lv] = by[lv] || []).push(xp); for (const [lv, a] of Object.entries(by)) { a.sort((x, y) => x - y); med[lv] = a[a.length >> 1]; } }
// --- uscita: per nome inglese le varianti (quest con lo stesso nome), con fazione, razze e classi (maschere a bit) per l'addon
const byName = {}; for (const [id, q] of Object.entries(Q)) if (ROUTE.has(q.n)) (byName[q.n] = byName[q.n] || []).push(+id);
const out = { source: 'questwhy.js: QuestieDB, Polestar forever-db, Wowhead Forever, CMaNGOS classic-db', made: new Date().toISOString().slice(0, 10), quests: {}, items: {}, hand: MANO };
const items = new Set(), doubt = [];
for (const [n, ids] of Object.entries(byName).sort()) {
  out.quests[n] = ids.map(id => {
    const p = PS[id] || {}, q = Q[id], x = XP[id] || (p.xp ? [p.level, p.xp] : null), rw = rewards(id), g = goals(id);
    rw.ok.forEach(i => items.add(i)); g.filter(e => e[1] === 'r').forEach(e => e[2].forEach(i => items.add(i)));
    if (rw.dub.length) doubt.push([n, id, rw.dub]);
    const v = { id, s: p.side ?? 0, r: p.races || 0, c: p.classes || 0, l: (x && x[0]) || p.level || q.lv || 0 };
    if (x) { v.xp = x[1]; if (XP[id] && med[x[0]] && x[1] >= 1.5 * med[x[0]]) v.hi = 1; }
    if (rw.ok.length) v.rw = rw.ok;
    if (CQ.has(id)) v.cq = 1;
    if (DGN[n]) v.dg = DGN[n];
    if (g.length) { v.ch = g; if (!HASPRE.has(id)) v.first = 1; }
    return v;
  });
}
for (const i of [...items].sort((a, b) => a - b)) out.items[i] = itemOf(i);
fs.writeFileSync(path.join(ROOT, 'src/data/questwhy.json'), JSON.stringify(out, null, 1) + '\n');
// documento: fonti, regole, ricompense scartate (una fonte sola) e quest senza XP registrata
const noxp = Object.entries(out.quests).filter(([, a]) => !a.some(v => v.xp)).map(([n]) => n);
let md = '# Motivi delle quest del percorso: fonti e controlli\n\nGenerato da `node src/tools/questwhy.js <cartella>` il ' + out.made + ' (dati: `src/data/questwhy.json`, tooltip dei segnaposti e «Adesso» del Percorso).\n\n';
md += '## Regole\n\n- **Ricompensa**: un oggetto vale se lo danno almeno 2 fonti fra QuestieDB, Polestar forever-db, Wowhead Forever e Classic. L’addon la mostra solo se serve alla classe: bag sempre; armi e armature verdi o meglio che la classe usa (armatura del suo tipo, mantelli, anelli, collane); altri oggetti solo nelle quest di classe.\n';
md += '- **Catena**: A viene prima di B se lo dicono almeno 2 fonti fra QuestieDB, Polestar e Classic. Meta: una quest della scheda Dungeon, una quest di classe o l’ultima quest della catena con una ricompensa utile alla classe.\n';
md += '- **XP**: quella raccolta in gioco da Questie (`xpDB-traces.lua`); «XP alta» se è almeno 1,5 volte la mediana delle quest dello stesso livello. Senza tracce, l’XP di Polestar.\n';
md += '- **A mano** (`MANO` in `questwhy.js`): spell, Flight Path e zone che le quest sbloccano, dai testi delle milestone.\n\n';
md += '## Quest del percorso\n\n' + Object.keys(out.quests).length + ' nomi, ' + Object.values(out.quests).reduce((s, a) => s + a.length, 0) + ' quest.\n\n';
md += '## Ricompense con una fonte sola (non mostrate)\n\n' + (doubt.map(([n, id, d]) => '- ' + n + ' (' + id + '): ' + d.map(i => (itemOf(i)[0] || '#' + i) + ' ' + i).join(', ')).join('\n') || '- nessuna') + '\n\n';
md += '## Senza XP registrata\n\n' + (noxp.map(n => '- ' + n).join('\n') || '- nessuna') + '\n';
fs.writeFileSync(path.join(ROOT, 'docs/quest-motivi-fonti.md'), md);
console.log('quest', Object.keys(out.quests).length, 'oggetti', Object.keys(out.items).length, 'ricompense dubbie', doubt.length, 'senza XP', noxp.length);
