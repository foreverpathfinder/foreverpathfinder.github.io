// node src/tools/guidevotes.js <cartella> → <cartella>/guides.json
// Legge i file Forever degli addon di guide (solo per il confronto: niente del loro testo finisce nell'addon) e ne tiene tre fatti
// per quest: le classi dei passi che la prendono o la consegnano, le razze (solo Polestar, riga `only`) e le coppie
// «consegna A, poi prende B nello stesso passo» (conferma delle catene). Cartelle attese dentro <cartella>/guides:
// rxp (RestedXP/RXPGuides, Guides/forever), wowpro (Ludovicus/WoW-Pro-Guides, WoWPro_Leveling/Forever),
// apr (Azeroth-Pilot-Reloaded, Routes/Forever), polestar (fitzforge/polestar, guides/forever).
// Un passo vale come voto di classe solo se è per 1 o 2 classi (es. «tutti tranne Hunter» non dice niente), e solo se la guida non
// mostra mai la quest anche ad altre classi (una guida cambia strada per classe: un passo «solo Warlock» non fa la quest di classe).
const fs = require('fs'), path = require('path');
const DIR = process.argv[2];
if (!DIR) { console.log('uso: node src/tools/guidevotes.js <cartella con guides/{rxp,wowpro,apr,polestar}>'); process.exit(1); }
const G = path.join(DIR, 'guides');
const CB = { warrior: 1, paladin: 2, hunter: 4, rogue: 8, priest: 16, shaman: 64, mage: 128, warlock: 256, druid: 1024 };
const RACES = ['human', 'orc', 'dwarf', 'nightelf', 'undead', 'scourge', 'tauren', 'gnome', 'troll', 'skyborne'];
const files = (d, ext) => { const out = []; const go = p => { if (!fs.existsSync(p)) return; for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) go(f); else if (f.endsWith(ext)) out.push(f); } }; go(d); return out; };
// classi da un elenco di parole (Warrior/Shaman, "WARRIOR", Rogue,Druid); con una negazione (!Warrior, -Druid) nessun voto
const clsOf = words => { let m = 0; for (const w of words) { if (/^[!-]/.test(w)) return 0; const b = CB[w.toLowerCase()]; if (b) m |= b; } const n = Object.values(CB).filter(b => m & b).length; return n >= 1 && n <= 2 ? m : 0; };
const out = { c: {}, r: {}, pairs: {}, files: {} };
const open = {}; // open[src][q]: la guida la mostra in un passo senza classe
const vote = (src, q, m) => { if (!q) return; if (!m) { (open[src] = open[src] || {})[q] = 1; return; } const t = out.c[src] = out.c[src] || {}; t[q] = (t[q] || 0) | m; };
const pair = (src, a, b) => { if (a === b) return; (out.pairs[src] = out.pairs[src] || []).push([a, b]); };
// --- RestedXP: `step << Warrior/Shaman`, righe `.accept 123 ... << Warrior`
{
  const fl = files(path.join(G, 'rxp/Guides/forever'), '.lua'); out.files.rxp = fl.length;
  for (const f of fl) for (const st of fs.readFileSync(f, 'utf8').split(/\n(?=step\b)/)) {
    const head = st.split('\n')[0], sm = clsOf((head.split('<<')[1] || '').trim().split(/[\s/]+/));
    const tin = [], acc = [];
    for (const l of st.split('\n')) {
      const m = l.match(/^\s*\.(accept|turnin)\s+(\d+)/); if (!m) continue;
      const lm = l.includes('<<') ? clsOf(l.split('<<').pop().trim().split(/[\s/]+/)) : sm;
      vote('rxp', +m[2], lm); (m[1] === 'accept' ? acc : tin).push(+m[2]);
    }
    for (const a of tin) for (const b of acc) pair('rxp', a, b);
  }
}
// --- WoW-Pro: `A Nome|QID|123|...|C|Warrior|`
{
  const fl = files(path.join(G, 'wowpro/WoWPro_Leveling/Forever'), '.lua'); out.files.wowpro = fl.length;
  for (const f of fl) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = l.match(/^([AT]) [^|]*\|QID\|([\d.^;]+)\|/); if (!m) continue;
    const c = l.match(/\|C\|([^|]*)\|/);
    for (const q of m[2].split(/[\^;]/)) vote('wowpro', Math.floor(+q), c ? clsOf(c[1].split(/[,\s]+/)) : 0);
  }
}
// --- APR: passi `{ PickUp = { 1, 2 }, Done = {...}, Class = "WARRIOR" | { "MAGE", ... }, _index = n }`
{
  const fl = files(path.join(G, 'apr/Routes/Forever'), '.lua'); out.files.apr = fl.length;
  for (const f of fl) for (const st of fs.readFileSync(f, 'utf8').split(/_index = \d+/)) {
    const c = st.match(/\bClass = (?:"(\w+)"|\{([^}]*)\})/), cond = c && /conditions|AllOf|AnyOf/.test(st.slice(c.index - 40, c.index));
    const m = c && !cond ? clsOf(c[1] ? [c[1]] : [...c[2].matchAll(/"(\w+)"/g)].map(x => x[1])) : 0;
    for (const k of st.matchAll(/\b(PickUp|Done|PickUpDB)\s*=\s*\{([^}]*)\}/g)) for (const q of k[2].match(/\d+/g) || []) vote('apr', +q, m);
  }
}
// --- Polestar: intestazione `class Druid` (tutta la guida), passi con `only Shaman` / `only NightElf,Skyborne,Alliance`
{
  const fl = files(path.join(G, 'polestar/guides/forever'), '.guide'); out.files.polestar = fl.length;
  for (const f of fl) {
    const txt = fs.readFileSync(f, 'utf8'), hc = txt.match(/^class (.+)$/m), fm = hc ? clsOf(hc[1].split(/[,\s]+/)) : 0;
    for (const st of txt.split(/\n(?=step\b)/).slice(1)) {
      const only = (st.match(/^\s+only (.+)$/m) || [, ''])[1].split(/[,\s]+/).filter(Boolean);
      const sm = clsOf(only) || fm, races = only.map(w => w.toLowerCase()).filter(w => RACES.includes(w));
      const tin = [], acc = [];
      for (const m of st.matchAll(/^\s+(accept|turnin) (\d+)/gm)) {
        const q = +m[2]; vote('polestar', q, sm); (m[1] === 'accept' ? acc : tin).push(q);
        if (races.length && m[1] === 'accept') { const r = out.r[q] = out.r[q] || []; for (const x of races) if (!r.includes(x)) r.push(x); }
      }
      for (const a of tin) for (const b of acc) pair('polestar', a, b);
    }
  }
}
for (const [src, t] of Object.entries(out.c)) for (const q of Object.keys(t)) if ((open[src] || {})[q]) delete t[q];
fs.writeFileSync(path.join(DIR, 'guides.json'), JSON.stringify(out));
console.log('file', JSON.stringify(out.files), '· quest con classe', Object.fromEntries(Object.entries(out.c).map(([k, v]) => [k, Object.keys(v).length])), '· razze Polestar', Object.keys(out.r).length);
