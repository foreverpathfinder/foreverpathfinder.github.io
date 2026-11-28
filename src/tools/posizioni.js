// node src/tools/posizioni.js <cartella QuestieDB>   (classicNpcDB.lua, foreverNpcDB.lua, foreverBaseNpc.lua, areaIdToUiMapId.lua)
// Controlla le posizioni degli NPC e dei mob di worldmap.json (Wowhead) contro QuestieDB di Forever, in % della zona (rettangoli di uimaps.json):
// 1. zone rimappate in Forever: trasformazione Classic → Forever t = [a, b, c, d] (x' = a·x + b, y' = c·y + d) stimata dallo stesso NPC nei due database;
// 2. NPC che Wowhead ha convertito due volte (= t(QuestieDB)) o lasciato al Classic (= t⁻¹(QuestieDB)): vanno in REMAP di map.js;
// 3. le altre differenze oltre 30 yard (escono anche NPC che camminano, eventi e spawn che Wowhead e QuestieDB vedono diversi).
// Da rilanciare dopo map.js: Wowhead cambia (dv=70 del 29 nov converte due volte tutto Stormwind; worldmap.json resta quello del 17 nov).
const fs = require('fs'), path = require('path'), Q = process.argv[2]; if (!Q) { console.log('serve la cartella di QuestieDB'); process.exit(1); }
const R = path.join(__dirname, '../data'), J = (f) => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), WM = J('worldmap.json').continents, UZ = J('uimaps.json').continents;
const A2U = {}; for (const m of fs.readFileSync(path.join(Q, 'areaIdToUiMapId.lua'), 'utf8').matchAll(/\[(\d+)\] = (\d+),/g)) A2U[m[1]] = A2U[m[1]] || +m[2];
const spawns = (s) => { const a = []; for (const z of (s || '').matchAll(/\[(\d+)\]\s*=\s*\{((?:\s*\{[^}]*\},?)*)\s*\}/g)) for (const c of z[2].matchAll(/\{\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\}/g)) if (+c[1] >= 0 && A2U[z[1]]) a.push([A2U[z[1]], +c[1], +c[2]]); return a; };
const db = (f) => { const o = {}; for (const l of fs.readFileSync(path.join(Q, f), 'utf8').split('\n')) { const m = l.match(/^\[(\d+)\] = \{'((?:[^'\\]|\\.)*)',[^{]*?(\{.*?\}\}|nil),/); if (m) o[m[1]] = { name: m[2].replace(/\\'/g, "'"), a: spawns(m[3]) }; } return o; };
const C = db('classicNpcDB.lua'), F = db('foreverNpcDB.lua');
const gn = fs.readFileSync(path.join(Q, 'foreverBaseNpc.lua'), 'utf8'), ri = /\n\s*\[(\d+)\] = \{[^\n]*\n([\s\S]*?)\n\s*\},/g; let g;
while ((g = ri.exec(gn))) { const n = F[g[1]] || (F[g[1]] = { name: '', a: [] }), v = (k) => (g[2].match(new RegExp('\\[npcKeys\\.' + k + '\\]\\s*=\\s*(.*?),?\\s*(--.*)?$', 'm')) || [])[1];
  if (v('name')) n.name = v('name').replace(/^"|"$/g, ''); if (v('spawns')) n.a = spawns(v('spawns')); }
// 1. zone rimappate
const fit = (x, y) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n, k = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0); return [k, my - k * mx]; };
const pairs = {}; for (const [id, f] of Object.entries(F)) { const c = C[id]; if (c && c.a.length === 1 && f.a.length === 1 && c.a[0][0] === f.a[0][0]) (pairs[f.a[0][0]] = pairs[f.a[0][0]] || []).push([c.a[0], f.a[0]]); }
const T = {};
for (const [u, a] of Object.entries(pairs)) { const m = a.filter((p) => Math.hypot(p[0][1] - p[1][1], p[0][2] - p[1][2]) > 0.3); if (m.length < 20 || m.length < a.length * 0.6) continue;
  const fx = fit(m.map((p) => p[0][1]), m.map((p) => p[1][1])), fy = fit(m.map((p) => p[0][2]), m.map((p) => p[1][2])); T[u] = [fx[0], fx[1], fy[0], fy[1]]; }
console.log('zone rimappate (uiMap: t):'); for (const [u, t] of Object.entries(T)) console.log('  ' + u + ': [' + t.map((v) => +v.toFixed(3)).join(', ') + ']');
// 2. e 3.
const byName = {}; for (const f of Object.values(F)) if (f.name) for (const s of f.a) (byName[f.name] = byName[f.name] || []).push(s);
const out = { doppio: {}, classic: {}, altro: [] }, seen = new Set();
for (const [k, M] of Object.entries(WM)) {
  const lists = [[M.fp, 2], [M.inn, 2], [M.quests, 2], [M.pets, 3], ...Object.values(M.trainers).map((a) => [a, 2]), ...Object.values(M.prof).map((a) => [a, 2])];
  for (const [a, xi] of lists) for (const e of a) for (const z of UZ[k] || []) {
    const p = [(e[xi] - z[2]) / (z[4] - z[2]) * 100, (e[xi + 1] - z[3]) / (z[5] - z[3]) * 100]; if (p[0] < 0 || p[0] > 100 || p[1] < 0 || p[1] > 100) continue;
    const qs = (byName[e[0]] || []).filter((s) => s[0] === z[0]); if (!qs.length) continue;
    const key = e[0] + z[0] + Math.round(p[0]) + Math.round(p[1]); if (seen.has(key)) continue; seen.add(key);
    const d = (q) => Math.hypot(q[1] - p[0], q[2] - p[1]), best = qs.sort((a, b) => d(a) - d(b))[0]; if (d(best) < 0.4) continue;
    const t = T[z[0]];
    if (t && qs.some((q) => Math.hypot(t[0] * q[1] + t[1] - p[0], t[2] * q[2] + t[3] - p[1]) < 0.5)) { (out.doppio[z[0]] = out.doppio[z[0]] || new Set()).add(e[0]); continue; }
    if (t && qs.some((q) => Math.hypot((q[1] - t[1]) / t[0] - p[0], (q[2] - t[3]) / t[2] - p[1]) < 0.5)) { (out.classic[z[0]] = out.classic[z[0]] || new Set()).add(e[0]); continue; }
    const yd = Math.hypot((best[1] - p[0]) * (z[4] - z[2]), (best[2] - p[1]) * (z[5] - z[3])) / 100 / 0.96; // 0,96 pixel per yard
    if (xi === 2 && yd > 30) out.altro.push([e[0], z[1], p.map((v) => v.toFixed(1)).join(' '), best[1].toFixed(1) + ' ' + best[2].toFixed(1)]);
  }
}
for (const [kind, o] of [['convertiti due volte da Wowhead', out.doppio], ['al Classic in Wowhead', out.classic]]) for (const [u, s] of Object.entries(o)) console.log(kind, u + ':', [...s].sort().join(', '));
console.log('altre differenze (Wowhead | QuestieDB):', out.altro.length); for (const a of out.altro) console.log('  ' + a.join(' | '));
