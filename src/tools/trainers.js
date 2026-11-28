// node src/tools/trainers.js [cartella QuestieDB con foreverNpcDB.lua]
// → src/data/profs.json professions[].trainerMax = { NPC: 2 Journeyman | 3 Expert | 4 Artisan } per le 6 profession di crafting.
//   Prima il titolo dell'NPC in QuestieDB Forever, un grado sotto («Expert Alchemist» = Journeyman, «Artisan …» = Expert, «Master …» = Artisan); poi, dove c'è, il grado vero dai
//   dati del gioco letti da Twinmap (profession-trainers.ts: trainers = { id NPC: bit dei gradi 1/2/4/8 }), con i nomi da OneForAll
//   (Data/ProfessionTrainers.lua). Il titolo inganna: «Artisan Enchanter» (Kitta Firewind, Hgarth) insegna solo fino a Expert.
//   Vale per i trainer di worldmap.json (rifallo dopo map.js). Senza cartella QuestieDB tiene i gradi che ci sono e applica solo Twinmap.
//   Senza grado: il sito e l'addon lo usano solo per Journeyman.
const fs=require('fs'),path=require('path');const Q=process.argv[2];
const R=path.join(__dirname,'../data');
const P=path.join(R,'profs.json'),p=JSON.parse(fs.readFileSync(P,'utf8')),w=JSON.parse(fs.readFileSync(path.join(R,'worldmap.json'),'utf8')).continents;
const CRAFT={Alchemy:'Alchemist',Blacksmithing:'Blacksmith',Enchanting:'Enchanter',Engineering:'Engineer',Leatherworking:'Leather',Tailoring:'Tailor'};
if(Q){const sub={};
 for(const line of fs.readFileSync(path.join(Q,'foreverNpcDB.lua'),'utf8').split('\n')){const m=line.match(/^\[(\d+)\] = \{'((?:[^'\\]|\\.)*)',(.*)\},?\s*$/);if(!m)continue;
  const name=m[2].replace(/\\'/g,"'"),strs=[...m[3].matchAll(/"([^"]*)"/g)].map(x=>x[1]);(sub[name]=sub[name]||new Set()).add(strs.length>=2?strs[strs.length-1]:'')}
 // come nel Classic il titolo è un grado sopra quello insegnato (verificato su tutti i trainer che Twinmap ha, 28 nov)
 const rank=t=>/^Master\b/.test(t)?4:/^Artisan\b/.test(t)?3:/^Expert\b/.test(t)?2:/^(Journeyman|Apprentice)\b/.test(t)?1:0;
 for(const pr of p.professions){const word=CRAFT[pr.name];if(!word){delete pr.trainerMax;continue}
  const key=pr.name.toLowerCase().replace(/ /g,'-'),tm={};
  for(const c of Object.values(w))for(const t of (c.prof||{})[key]||[]){const r=Math.max(0,...[...(sub[t[0]]||[])].filter(x=>x.includes(word)).map(rank));if(r)tm[t[0]]=r}
  pr.trainerMax=tm}}
// gradi veri da Twinmap: bit più alto → grado (8 Artisan = 4, 4 Expert = 3, 2 Journeyman = 2)
const TW=process.env.TWINMAP||'C:/Users/damia/Desktop/CLAUDE/TwinMap Forever/twinmap-forever/app/src/shared/profession-trainers.ts';
const OFA=(process.env.WOWADDONS||'C:/Program Files (x86)/World of Warcraft/_forever_/Interface/AddOns')+'/OneForAll/Data/ProfessionTrainers.lua';
if(fs.existsSync(TW)&&fs.existsSync(OFA)){const s=fs.readFileSync(TW,'utf8'),G=JSON.parse(s.slice(s.indexOf('{',s.indexOf('PROFESSION_TRAINERS')),s.lastIndexOf('}')+1)),NM={};
 for(const m of fs.readFileSync(OFA,'utf8').matchAll(/\{(\d+),"((?:[^"\\]|\\.)*)"/g))NM[m[1]]=m[2];
 for(const pr of p.professions){if(!pr.trainerMax||!G[pr.name])continue;const key=pr.name.toLowerCase().replace(/ /g,'-'),here=new Set(Object.values(w).flatMap(c=>((c.prof||{})[key]||[]).map(t=>t[0])));
  for(const [id,bits] of Object.entries(G[pr.name].trainers)){const n=NM[id],r=bits&8?4:bits&4?3:bits&2?2:0;if(!n||!here.has(n))continue;
   if(r>=2){if(pr.trainerMax[n]!==r)console.log(pr.name,n,pr.trainerMax[n]||'-','→',r);pr.trainerMax[n]=r}else if(pr.trainerMax[n]){console.log(pr.name,n,pr.trainerMax[n],'→ -');delete pr.trainerMax[n]}}}}
else console.log('Twinmap o OneForAll non trovati: gradi solo dai titoli');
for(const pr of p.professions)if(pr.trainerMax)console.log(pr.name,Object.keys(pr.trainerMax).length,'trainer con grado');
fs.writeFileSync(P,JSON.stringify(p,null,1)+'\n');
