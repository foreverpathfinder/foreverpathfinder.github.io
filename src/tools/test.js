// node src/tools/test.js [it,en,es,fr] → prova in Chrome, in ogni lingua, tutte le combinazioni razza/classe/percorso e i click-and-go; nelle pagine non italiane cerca anche
// testo italiano rimasto (nita), in spagnolo e francese anche frasi inglesi rimaste (neng: fuori da grassetto, link e codice, nomi di spell e talenti a parte).
// Le frasi trovate vanno in src/i18n/rimasto-<lingua>.txt. Serve il server locale: preview "guida-wow", porta 8765
const {chromium}=require(process.env.LOCALAPPDATA+'/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),PAGES={it:'',en:'_EN',es:'_ES',fr:'_FR'},ONLY=(process.argv[2]||'it,en,es,fr').split(',');
const ENJ=JSON.parse(fs.readFileSync(path.join(__dirname,'../i18n/en.json'),'utf8')),IDN=Object.keys(ENJ).filter(k=>ENJ[k]===k&&k.length>3&&!/<|\s(the|and|with|you|your|from)\s.*\s(the|and|with|you|your|from)\s/i.test(k)).sort((a,b)=>b.length-a.length);
(async()=>{const b=await chromium.launch({channel:'chrome'});
for(const lang of ONLY){const f=PAGES[lang],p=await b.newPage({viewport:{width:1100,height:900}});await p.addInitScript(l=>localStorage.setItem('wfcLang',l),lang);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/'+encodeURI(path.relative(require('os').homedir()+'/Desktop',path.join(__dirname,'../..')).split(path.sep).join('/'))+'/WoW_Forever_Leveling_Companion'+f+'.html#gnome-mage',{waitUntil:'networkidle'});
// classi e rotte sono file a parte (M12): prima si scaricano tutti, poi i giri sono sincroni come prima
const r=await p.evaluate(async()=>{await loadAll();const bad=[];let n=0;const LG=document.documentElement.lang;
 // pagine non italiane: testo (anche delle schede nascoste) con parole italiane (nomi di gioco a parte non ce ne devono essere);
 // le parole comuni anche alla lingua della pagina non contano (cosa e fino in spagnolo, il e non in francese)
 const SAME={es:['cosa','fino'],fr:['il','non']}[LG]||[];
 const ita=new Set(),IT=new RegExp('[^.!?;:]{0,40}(?<![\\wÀ-ÿ’\'-])('+'della|delle|degli|dello|nella|nelle|che|non|sono|anche|più|già|quando|dopo|oppure|puoi|devi|è|il|livello|livelli|razza|perché|questo|questa|ogni|alla|alle|dal|dalla|sulla|cosa|fino|tutte|tutti'.split('|').filter(w=>!SAME.includes(w)).join('|')+')(?![\\wÀ-ÿ’\'-])[^.!?;:]{0,40}','gi');
 // spagnolo e francese: frasi inglesi fuori da grassetto, corsivo, link e codice (lì stanno i nomi di gioco), tolti i nomi di spell e talenti
 const eng=new Set(),EW=/[^.!?;:]{0,40}(?<![\wÀ-ÿ’'-])(the|and|with|you|your|when|after|before|from|this|that|which|until|then|only|into|while|because|should|level|levels|quests? giver|to get|you can)(?![\wÀ-ÿ’'-])[^.!?;:]{0,40}/gi;
 const NAMES=[...new Set([].concat(...Object.values(D.classes).map(c=>(c.spells||[]).concat(c.talentSpells||[]).map(s=>s[1])),...Object.values(D.talents).map(t=>Object.values(t.n||{}).map(x=>x[0]))))].filter(x=>x&&x.length>3).sort((a,b)=>b.length-a.length);
 const plain=q=>{const o=[],w=document.createTreeWalker(document.querySelector(q),NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode())if(!x.parentElement.closest('a,code,b,strong,i,script,style'))o.push(x.nodeValue);let s=o.join('\n');for(const nm of NAMES)s=s.split(nm).join(' ');return s};
 const scan=()=>{if(LG==='it')return;['header','#home','#cbar','main','footer'].forEach(q=>{const s=document.querySelector(q).textContent;let m;IT.lastIndex=0;while(m=IT.exec(s))ita.add(m[0].trim());
  if(LG==='es'||LG==='fr'){const t=plain(q);EW.lastIndex=0;while(m=EW.exec(t))eng.add(m[0].trim())}})};
 for(const r of Object.keys(D.races))for(const c of D.races[r].classes)for(const x of [0,1]){S.r=r;S.c=c;S.o.x=x;S.o.prof=['Mining','Skinning'];
  try{renderAll();if(x&&!PT&&transferFor(D.routes[RA.start]))bad.push(r+c+' no transfer');
   for(const L of [1,10,15,20,30,40,50,MAXL]){S.L=L;renderLevel();const t=document.getElementById('plan').innerText+document.getElementById('chaps').innerText;if(/undefined|NaN|\[object/.test(t))bad.push(r+'-'+c+'-'+x+'@'+L)}
   if(!document.querySelectorAll('#chaps .chap').length)bad.push(r+c+' nochap');scan();n++}catch(e){bad.push(r+'-'+c+'-'+x+' '+e.message)}}
 // ogni build (A/B/C) di ogni classe: talent, calcolatore, planner
 for(const r of Object.keys(D.races))for(const c of D.races[r].classes)for(const B of (D.classes[c].builds||[])){S.r=r;S.c=c;S.o.x=0;S.o.b[c]=B.id;try{renderAll();for(const L of [10,20,30,40,50,MAXL]){S.L=L;renderLevel();if(!/[?]t=|[?]b=/.test(document.getElementById('wfLink').href))bad.push(r+c+B.id+'@'+L+' enc');if(/undefined|NaN/.test(document.getElementById('plan').innerText))bad.push(r+c+B.id+'@'+L)}n++}catch(e){bad.push(r+c+B.id+' '+e.message)}S.o.b[c]='a'}
 // checklist + go
 const cb=document.querySelector('#chaps input[data-id]');cb.click();const okc=!!S.done[CK][cb.dataset.id];
 const go=document.querySelector('#qgo .go[data-x]');go.click();await new Promise(r=>setTimeout(r,800));
 goHome(true);scan();
 return {lang:LG,n,bad:bad.slice(0,10),nbad:bad.length,okc,zoom:MAP.getZoom(),popup:!!document.querySelector('.leaflet-popup'),ita:[...ita],eng:[...eng]}});
// filtro per personaggio: in ogni razza × classe × cambio continente × build, nel Percorso e nella scheda Dungeon non devono comparire
// quest che quel personaggio non può fare (classe, razza o fazione da QuestieDB, questinfo.json; quest omonime: quelle entro 10 livelli)
// né pulsanti 📍 su NPC della fazione nemica (worldmap.json) o su punti dentro una città nemica
const QJ=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/questinfo.json'),'utf8')),QI=QJ.quests,WMC=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/worldmap.json'),'utf8')).continents;
// fazione degli NPC: QuestieDB (friendlyToFaction: A, H, AH = neutrale) dove c'è, altrimenti il lato di Wowhead (che per i goblin dà la fazione delle quest)
const SIDE={},TOWN=[];for(const M of Object.values(WMC)){for(const p of [...M.quests,...M.inn,...M.fp,...Object.values(M.trainers).flat(),...Object.values(M.prof).flat()])(SIDE[p[0]]=SIDE[p[0]]||[]).push(p[1]);
 for(const p of M.places)if(p[2]&&(p[1]==='capital'||p[1]==='town'))TOWN.push([p[0],p[2],p[3]+M.ox,p[4]+M.oy,p[1]==='capital'?400:150])}
for(const [n,f] of Object.entries(QJ.npc||{}))SIDE[n]=[{A:1,H:2,AH:0}[f]];
const NOTQ=[...new Set(Object.values(WMC).flatMap(M=>[...M.dg,...M.places,...M.zones].map(x=>x[0])))];
const filt=await p.evaluate(async({QI,SIDE,TOWN,NOTQ})=>{await loadAll();const bad=[],RID={human:1,orc:2,dwarf:3,nightelf:4,undead:5,tauren:6,gnome:7,troll:8,skyborne_a:33,skyborne_h:34},CID={warrior:1,paladin:2,hunter:3,rogue:4,priest:5,shaman:7,mage:8,warlock:9,druid:11};
 const bit=(m,n)=>!m||Math.floor(m/2**(n-1))%2===1,nq=new Set(NOTQ.concat(Object.values(D.factions).flatMap(F=>F.dungeons.map(d=>d[0].replace(/[★✔🟡]/g,'').trim()))).map(n=>n.replace(/^The /,'')));
 const can=(n,l,dg)=>{const e=QI[n];if(!e||(!dg&&nq.has(n.replace(/^The /,''))))return true;const near=e.filter(x=>Math.abs(x[3]-l)<=10),E=near.length&&!dg?near:e,s=RA.faction==='A'?1:2;
  return E.some(x=>(!x[0]||x[0]===s)&&bit(x[1],RID[S.r])&&bit(x[2],CID[S.c]))};
 const pin=(g,l,who)=>{const n=EN(g.textContent.replace(/^\W+/,'').trim()),s=RA.faction==='A'?1:2,sd=SIDE[n],x=+g.dataset.x,y=+g.dataset.y;
  if(sd&&!sd.some(v=>!v||v===s))return who+' liv. '+l+': 📍 '+n+' è della fazione nemica';
  const t=!nq.has(n.replace(/[★✔🟡]/g,'').trim().replace(/^The /,''))&&TOWN.find(t=>t[1]!==s&&(t[2]-x)**2+(t[3]-y)**2<t[4]**2);if(t&&!(sd&&sd.some(v=>v===s)))return who+' liv. '+l+': 📍 '+n+' è dentro '+t[0]};
 for(const r of Object.keys(D.races))for(const c of D.races[r].classes)for(const x of [0,1])for(const B of (D.classes[c].builds||[{id:'a'}])){
  S.r=r;S.c=c;S.o.x=x;S.o.b[c]=B.id;S.o.dg=1;try{renderAll()}catch(e){bad.push(r+'-'+c+' '+e.message);continue}if(x&&!PT)continue;const who=r+'-'+c+(x?'-x':'')+'-'+B.id;
  document.querySelectorAll('#chaps .chap').forEach(ch=>{const l0=+(ch.querySelector('summary small').textContent.match(/\d+/)||[1])[0];
   ch.querySelectorAll('.body>.btns .go[data-x]').forEach(g=>{const m=pin(g,l0,who);if(m)bad.push(m)});
   ch.querySelectorAll('.task').forEach(t=>{const l=+t.querySelector('.lv').textContent.replace(/\D/g,'')||l0;
    t.querySelectorAll('.tx b').forEach(b=>{const n=EN(b.textContent.replace(/[:\s]+$/,'').trim());if(!can(n,l))bad.push(who+' liv. '+l+': quest «'+n+'» non è per '+r+' '+c)});
    t.querySelectorAll('.go[data-x]').forEach(g=>{const m=pin(g,l,who);if(m)bad.push(m)})})});
  document.querySelectorAll('#dlist .dg').forEach(d=>d.querySelectorAll('ul.dq>li').forEach(li=>{const b=li.querySelector('b');if(b&&!can(EN(b.textContent.trim()),+d.dataset.a,1))bad.push(who+' dungeon '+d.querySelector('summary b').textContent+': quest «'+EN(b.textContent.trim())+'» non è per '+r+' '+c);
   li.querySelectorAll('.go[data-x]').forEach(g=>{const m=pin(g,+d.dataset.a,who+' dungeon');if(m)bad.push(m)})}))}
 S.o.b={};renderAll();return [...new Set(bad)]},{QI,SIDE,TOWN,NOTQ});
r.nfiltro=filt.length;r.nbad+=filt.length;r.bad=r.bad.concat(filt).slice(0,10);if(filt.length)fs.writeFileSync(path.join(__dirname,'../i18n/filtro-'+lang+'.txt'),filt.join('\n')+'\n');
// frasi inglesi: non contano quelle che lo sono solo per nomi propri rimasti in inglese (testi uguali in italiano e in inglese: zone, quest, fonti)
const EW=/(?<![\w’'-])(the|and|with|you|your|when|after|before|from|this|that|which|until|then|only|into|while|because|should|level|levels|quests? giver|to get|you can)(?![\w’'-])/i;
r.eng=r.eng.filter(s=>{for(const n of IDN)if(s.includes(n))s=s.split(n).join(' ');return EW.test(s)});
const left=[...r.ita,...r.eng];r.nita=r.ita.length;if(lang==='es'||lang==='fr')r.neng=r.eng.length;delete r.ita;delete r.eng;
console.log(JSON.stringify(r),'errors',JSON.stringify(errs.slice(0,5)));
const out=path.join(__dirname,'../i18n/rimasto-'+lang+'.txt');if(left.length)fs.writeFileSync(out,left.join('\n')+'\n');else if(fs.existsSync(out))fs.unlinkSync(out);await p.close()}
await b.close()})();
