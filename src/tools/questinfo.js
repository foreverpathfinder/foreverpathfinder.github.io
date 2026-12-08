// node src/tools/questinfo.js <cartella QuestieDB> → src/data/questinfo.json
// Chi può fare ogni quest di Forever. Fonte: QuestieDB (strati fusi da qdb.js: lancia prima `node qdb.js` nella cartella, che scrive
// qall.json e npc.json). Indice ridotto: nome → [[fazione, razze, classi, livello], …] (0 = tutti; bit come nel gioco: razza n = 2^(n-1),
// Skyborne 33 Alleanza / 34 Orda; classe n = 2^(n-1)). Fazione: dalle razze ammesse, altrimenti da chi dà la quest (NPC amico solo di
// una fazione: una quest di Thunder Bluff è dell'Orda anche senza razze). Le quest che QuestieDB non ha restano quelle del vecchio
// indice di MapUtils (data/forever/questgivers.lua). Lo usano build.js (filtro delle milestone), test.js e addon.js.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.log('uso: node src/tools/questinfo.js <cartella QuestieDB con qall.json e npc.json di qdb.js>'); process.exit(1) }
const OUT = path.join(__dirname, '../data/questinfo.json'), old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')).quests : {};
const Q = JSON.parse(fs.readFileSync(path.join(dir, 'qall.json'), 'utf8')), N = JSON.parse(fs.readFileSync(path.join(dir, 'npc.json'), 'utf8'));
const S = 2 ** 32, R = { HUMAN: 1, ORC: 2, DWARF: 4, NIGHT_ELF: 8, UNDEAD: 16, SCOURGE: 16, TAUREN: 32, GNOME: 64, TROLL: 128, SKYBORNE_ALLIANCE: S, SKYBORNE_HORDE: 2 * S, NONE: 0 };
R.ALL_ALLIANCE = R.HUMAN + R.DWARF + R.NIGHT_ELF + R.GNOME + R.SKYBORNE_ALLIANCE; R.ALL_HORDE = R.ORC + R.UNDEAD + R.TAUREN + R.TROLL + R.SKYBORNE_HORDE;
const C = { WARRIOR: 1, PALADIN: 2, HUNTER: 4, ROGUE: 8, PRIEST: 16, SHAMAN: 64, MAGE: 128, WARLOCK: 256, DRUID: 1024, NONE: 0 };
// "raceIDs.ALL_HORDE-raceIDs.UNDEAD" → numero (somme e sottrazioni di costanti)
const ev = (x, T) => { if (x == null) return 0; if (typeof x === 'number') return x; let v = 0;
  for (const m of String(x).matchAll(/([+-]?)\s*(?:\w+IDs\.)?(\w+)/g)) { const n = /^\d+$/.test(m[2]) ? +m[2] : T[m[2]]; if (n === undefined) throw new Error('costante ' + m[2]); v += m[1] === '-' ? -n : n; } return v };
const sub = (a, b) => a > 0 && Array.from({ length: 34 }, (_, i) => Math.floor(a / 2 ** i) % 2 ? 2 ** i : 0).every(x => !x || Math.floor(b / x) % 2);
// correzioni a QuestieDB, per ID: c = classe che manca (requiredClasses vuoto), r = razze da aggiungere.
// - Tabetha's Task (2861) la danno solo i cinque Mage Trainer delle capitali (Ursyn Ghull a Thunder Bluff, Deino, Anastasia Hartwell,
//   Bink, Jennea Cannon), come nel Classic: senza la classe compariva nella scheda Dungeon di Zul'Farrak di tutti, anche di un Human Paladin;
// - Lessons Anew dell'Orda (6126): QuestieDB la dà solo ai Tauren ma tra chi la dà c'è Hana Lighthoof, Druid Trainer degli Skyborne
//   (deciso dall'utente il 29 nov: vale anche per lo Skyborne dell'Orda);
// - A Lesson to Learn dell'Alleanza (27): solo Night Elf in QuestieDB, ma le quest dopo (Trial of the Sea Lion) sono anche per gli
//   Skyborne (29 nov: vale per lo Skyborne dell'Alleanza; a quello dell'Orda la guida non la mostra più)
const FIX = { 2861: { c: C.MAGE }, 6126: { r: R.SKYBORNE_HORDE }, 27: { r: R.SKYBORNE_ALLIANCE } };
const out = {};
let n = 0;
for (const [id, q] of Object.entries(Q)) {
  if (+id >= 77000 && +id <= 91999) continue; // Season of Discovery: in Forever non ci sono
  const X = FIX[id] || {}, r = Number(BigInt(ev(q.r, R)) | BigInt(X.r || 0)), c = ev(q.c, C) || X.c || 0;
  let f = r && sub(r, R.ALL_ALLIANCE) ? 1 : r && sub(r, R.ALL_HORDE) ? 2 : 0;
  if (!f && q.by.length) { const fr = q.by.map(b => (N[b] || [])[2] || ''); if (fr.every(x => x === 'A')) f = 1; else if (fr.every(x => x === 'H')) f = 2; }
  const e = [f, r, c, q.lv > 0 ? q.lv : q.rq || 0];
  (out[q.n] = out[q.n] || []).some(x => x.join() === e.join()) || out[q.n].push(e); n++;
}
// a chi sono amici gli NPC: A, H o AH (friendlyToFaction di QuestieDB; nomi con più NPC: solo se sono tutti uguali). build.js corregge
// gli NPC che Wowhead lascia neutrali (Palah Thunderhoof e Hana Lighthoof, trainer a Thunder Bluff), test.js cerca gli NPC nemici
const npc = {}, seen = {};
for (const v of Object.values(N)) { const f = ['A', 'H', 'AH'].includes(v[2]) ? v[2] : '-'; seen[v[0]] = seen[v[0]] === undefined || seen[v[0]] === f ? f : '-'; }
for (const [k, f] of Object.entries(seen)) if (f !== '-') npc[k] = f;
let kept = 0; for (const [k, v] of Object.entries(old)) if (!out[k]) { out[k] = v; kept++ }
fs.writeFileSync(OUT, JSON.stringify({ source: 'QuestieDB (qdb.js: qall.json, npc.json); quest assenti: MapUtils data/forever/questgivers.lua', made: new Date().toISOString().slice(0, 10), quests: out, npc }) + '\n');
console.log(n, 'quest ·', Object.keys(out).length, 'nomi ·', kept, 'solo da MapUtils ·', Object.keys(npc).length, 'NPC con fazione');
