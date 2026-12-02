// node src/tools/addon-test.js → prova l'addon fuori dal gioco: carica Data.lua e Core.lua in un WoW finto (addon-test.lua)
// con fengari (Lua in JavaScript). Serve fengari: npm i --prefix <cartella> fengari, poi FENGARI=<cartella>/node_modules/fengari
const path=require('path'),{lua,lauxlib,lualib,to_luastring}=require(process.env.FENGARI||process.env.LOCALAPPDATA+'/fp-lua/node_modules/fengari');
const DIR=path.join(__dirname,'../../addon/ForeverPathfinder').replace(/\\/g,'/');
const CASES=[
 {LOCALE:'enUS',RACE:'Human',CLASS:'WARRIOR',FACTION:'Alliance',EXPECT_KEY:'human-warrior',ADDON_LANG:'it'},
 {LOCALE:'enUS',RACE:'Scourge',CLASS:'MAGE',FACTION:'Horde',EXPECT_KEY:'undead-mage'},
 {LOCALE:'deDE',RACE:'Skyborne',CLASS:'DRUID',FACTION:'Horde',EXPECT_KEY:'skyborne_h-druid'},
 {LOCALE:'itIT',RACE:'NightElf',CLASS:'HUNTER',FACTION:'Alliance',EXPECT_KEY:'nightelf-hunter'}, // senza lingua salvata: inglese, anche col gioco in italiano
 // col gioco in spagnolo o francese, senza lingua salvata: la lingua del gioco
 {LOCALE:'esES',RACE:'Tauren',CLASS:'SHAMAN',FACTION:'Horde',EXPECT_KEY:'tauren-shaman'},
 {LOCALE:'esMX',RACE:'Gnome',CLASS:'MAGE',FACTION:'Alliance',EXPECT_KEY:'gnome-mage'},
 {LOCALE:'frFR',RACE:'Dwarf',CLASS:'PALADIN',FACTION:'Alliance',EXPECT_KEY:'dwarf-paladin'}];
// quest dei dungeon limitate a una fazione, razza o classe (questinfo.json da QuestieDB): la prova 4e controlla che l'addon non le mostri ad altri
const fs=require('fs'),QI=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/questinfo.json'),'utf8')).quests,DGS=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/dungeons.json'),'utf8')).dungeons;
const RID={human:1,orc:2,dwarf:3,nightelf:4,undead:5,tauren:6,gnome:7,troll:8,skyborne_a:33,skyborne_h:34},CID={warrior:1,paladin:2,hunter:3,rogue:4,priest:5,shaman:7,mage:8,warlock:9,druid:11},bit=(m,n)=>!m||Math.floor(m/2**(n-1))%2===1;
const RS=[];for(const n of new Set(Object.values(DGS).flatMap(x=>Object.values(x.q||{}).flat().map(q=>q[0])))){const e=QI[n];if(!e)continue;
 const f=new Set(e.map(x=>x[0])),ks=(ids,i)=>e.some(x=>!x[i])?'':Object.keys(ids).filter(k=>e.some(x=>bit(x[i],ids[k]))).join(','),fa=f.size===1&&!f.has(0)?(f.has(1)?'A':'H'):'',r=ks(RID,1),c=ks(CID,2);
 if(fa||r||c)RS.push('['+JSON.stringify(n)+']={'+JSON.stringify(fa)+','+JSON.stringify(r)+','+JSON.stringify(c)+'}')}
const RESTRICT_SRC='return {'+RS.join(',')+'}';
let bad=0;
// quest di classe (Classe › Quest, classquests.json): ogni quest di ogni razza-classe deve essere fattibile per quella razza, classe e
// fazione anche secondo questinfo.json (stesso controllo della prova 4e per i dungeon); le quest che questinfo non ha non contano,
// e nemmeno quelle con ID 77000–91999 che Forever ha davvero (XP registrata), perché questinfo le scarta e ne vede solo gli omonimi
{const CQ=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/classquests.json'),'utf8')),SIDE={human:1,dwarf:1,gnome:1,nightelf:1,skyborne_a:1,orc:2,undead:2,troll:2,tauren:2,skyborne_h:2};
 const START={human:['Elwynn Forest'],dwarf:['Dun Morogh'],gnome:['Dun Morogh'],nightelf:['Teldrassil'],orc:['Durotar'],troll:['Durotar'],tauren:['Mulgore'],undead:['Tirisfal Glades'],skyborne_a:['Zephras Isle'],skyborne_h:['Zephras Isle']},START_Z=new Set(Object.values(START).flat());
 for(const [k,chains] of Object.entries(CQ.k)){const [r,c]=k.split('-');for(const id of chains.flat()){const e=id>=77000&&id<=91999?null:QI[CQ.q[id].n]; // questinfo scarta gli ID 77000–91999 (Season of Discovery): lì vale solo per nome e sbaglia
  
  {const e=CQ.q[id],fa=SIDE[r]===1?'A':'H',g=fa==='H'&&e.h?e.h:e,i0=chains.find(ch=>ch.includes(id)).indexOf(id)===0,lv=e.rq||e.lv;
   // l'NPC mostrato è della fazione del personaggio (Magecraft, A Simple Request: uno per fazione, campo h)
   if(g.f&&!g.f.includes(fa)&&!g.fo){ // fo: l'unico NPC che la dà è dell'altra fazione (es. Brave Stonetorch, tauren, per i Paladin dell'Alleanza)
   bad++;console.log('ERRORE quest di classe',k,id,e.n,'NPC',g.by,'dell\'altra fazione')}
   // il primo passo di una catena sotto il livello 10 (o a Zephras Isle) in una zona iniziale è della razza che nasce lì
   if(i0&&START_Z.has(g.z)&&!START[r].includes(g.z)&&(lv<10||g.z==='Zephras Isle')){bad++;console.log('ERRORE quest di classe',k,id,e.n,'è della zona iniziale',g.z,'di un\'altra razza')}}
  if((CQ.ra[id]||[]).includes(r))continue; // razza aggiunta dalla maggioranza delle fonti (docs/quest-classe-fonti.md), QuestieDB non ce l'ha
  if(e&&!e.some(x=>(!x[0]||x[0]===SIDE[r])&&bit(x[1],RID[r])&&bit(x[2],CID[c]))){bad++;console.log('ERRORE quest di classe',k,id,CQ.q[id].n,'non è per questo personaggio secondo questinfo.json')}}}}
for(const c of CASES){const L=lauxlib.luaL_newstate();lualib.luaL_openlibs(L);
 for(const [k,v] of Object.entries({DIR,LEVEL:1,FREE:0,SPENT:0,RESTRICT_SRC,...c})){if(typeof v==='number')lua.lua_pushinteger(L,v);else lua.lua_pushstring(L,to_luastring(v));lua.lua_setglobal(L,to_luastring(k))}
 const st=lauxlib.luaL_loadfile(L,to_luastring(path.join(__dirname,'addon-test.lua')))||lua.lua_pcall(L,0,0,0);
 if(st){bad++;console.log('ERRORE',c.EXPECT_KEY,c.LOCALE,'\n'+lua.lua_tojsstring(L,-1))}}
// Lua accetta 200 local per file: Core.lua deve lasciarne almeno 3 liberi (variabili nuove nella tabella V o in un blocco do … end)
{const src=fs.readFileSync(DIR+'/Core.lua','utf8'),NL=String.fromCharCode(10);let n=0;for(;n<=3;n++){const L=lauxlib.luaL_newstate();if(lauxlib.luaL_loadstring(L,to_luastring(src+NL+Array.from({length:n+1},(_,i)=>'local zz'+i).join(NL)))!==0)break}
 if(n<3){bad++;console.log('ERRORE Core.lua: solo',n,'local liberi su 200 (ne servono almeno 3)')}}
console.log(bad?bad+' prove fallite':'addon: tutte le prove ok');process.exitCode=bad?1:0;
