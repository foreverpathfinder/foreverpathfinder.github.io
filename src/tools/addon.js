// node src/tools/addon.js → esporta per l'addon in gioco (addon/ForeverPathfinder/Data.lua) tutta la guida di ogni razza/classe,
// in italiano e inglese, leggendola dalla pagina già generata (stesso motore del sito) per ogni combinazione delle opzioni che
// l'addon permette di scegliere: build, dungeon sì/no, cambio continente (niente profession). Testi e pagine delle schede vanno in
// un elenco unico senza doppioni (Pool); ogni variante li richiama per numero. Poi crea ForeverPathfinder.zip da scaricare dal sito.
// Prima: node src/tools/build.js (scrive le pagine in build/, che addon.js serve da sé: niente server locale)
const {chromium}=require(process.env.LOCALAPPDATA+'/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
// lingue: pagina del sito e chiave in Data.lua. Spagnolo e francese hanno i nomi di quest, NPC, zone e boss del client (names-<l>.json):
// _en = nome tradotto → inglese, per controllare le quest su quests.txt e per le ricerche dell'addon (ForeverPathfinderEN)
const LANGS=[['','it'],['_EN','en'],['_ES','es'],['_FR','fr']],LL=LANGS.map(x=>x[1]);
const ROOT=path.join(__dirname,'../..'),OUT=path.join(ROOT,'addon/ForeverPathfinder'),BUILD=path.join(ROOT,'build');
// schede del sito portate nell'addon (Percorso, Profession e Mappa sono disegnate dall'addon stesso)
const TABS=['talent','classe','dungeon','alt','altro','info'];
// i font di WoW mostrano solo l'alfabeto latino di base: via emoji e simboli, le frecce diventano "->", "|" è un codice di WoW
const clean=s=>s.replace(/→/g,'->').replace(/\|/g,'/').replace(/[^\x20-\xFF–—‘’“”…•‹›€œŒ\n]/g,'').replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').trim();
const lua=s=>'"'+String(s).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n')+'"';
(async()=>{const b=await chromium.launch({channel:'chrome'}),all={};
 for(const [f,l] of LANGS){const p=await b.newPage();await p.addInitScript(l=>localStorage.setItem('wfcLang',l),l);
  // classi e rotte sono file a parte (fetch): li serve Playwright da build/ su un indirizzo finto; il resto (cdnjs, Wowhead) passa in rete
  await p.route('http://fp.local/**',r=>{const q=path.join(BUILD,decodeURIComponent(new URL(r.request().url()).pathname));return fs.existsSync(q)?r.fulfill({path:q}):r.fulfill({status:404})});
  await p.goto('http://fp.local/WoW_Forever_Leveling_Companion'+f+'.html#gnome-mage',{waitUntil:'load'});
  all[l]=await p.evaluate(async TABS=>{await loadAll();
   // una scheda del sito → righe: "1"/"2"/"3" titoli, "0" paragrafi; grassetto tra \x01 e \x02 (l'addon lo colora)
   // voci dell'ordine dei talent point (pulsanti sul sito): una riga ciascuna, senza icona; le card delle build (Scegli la build) no
   const isO=n=>n.tagName==='BUTTON'&&n.classList.contains('o');
   const SKIP=/^(BUTTON|INPUT|SELECT|TEXTAREA|IMG|SVG|SCRIPT|STYLE|CANVAS|DIALOG|NAV)$/,BLOCK=/^(DIV|P|UL|OL|LI|TABLE|THEAD|TBODY|TR|H1|H2|H3|H4|H5|DETAILS|SUMMARY|SECTION|HEADER|FOOTER|BLOCKQUOTE|PRE|FIGURE|LABEL|DL|DT|DD)$/;
   // via ciò che vale solo sul sito: mappe, il calcolatore dei talent (iframe di wowforever.be), i pulsanti-link
   const hidden=e=>e.hidden||e.classList.contains('bcard')||e.classList.contains('visits')||e.getAttribute('aria-hidden')==='true'||e.style.display==='none'||e.classList.contains('lwrap')||e.id==='wfBox'||e.classList.contains('wfhead')||e.classList.contains('wfmodes')||(e.previousElementSibling||{}).id==='wfBox'||(e.tagName==='A'&&e.classList.contains('btn'));
   // elementi non "inline" (span in flex o in griglia) sul sito sono separati dal layout: qui da uno spazio
   // icona del gioco (Wowhead usa gli stessi nomi del client): \x03nome\x04, poi la riga la porta davanti come "^nome^"
   const ico=n=>{const m=(n.getAttribute('src')||'').match(/zamimg\.com\/images\/wow\/icons\/\w+\/([\w-]+)\.jpg/);return m?'\x03'+m[1]+'\x04':''};
   const inl=n=>{if(n.nodeType===3)return n.textContent;if(n.nodeType===1&&n.tagName==='IMG')return n.closest('.order')?'':ico(n);if(n.nodeType!==1||SKIP.test(n.tagName)||hidden(n))return'';if(n.tagName==='BR')return'\n';
    const t=[].map.call(n.childNodes,inl).join(''),sp=getComputedStyle(n).display!=='inline'?' ':'';return sp+(/^(B|STRONG)$/.test(n.tagName)&&t.trim()?'\x01'+t+'\x02':t)+sp};
   // le icone della riga vanno davanti (al massimo 8, es. la sequenza della rotation): tipo + "^nome,nome^" + testo
   const icoFront=x=>{const m=[...new Set([...x.matchAll(/\x03([^\x04]+)\x04/g)].map(z=>z[1]))].slice(0,8),r=x.slice(1).replace(/\x03[^\x04]*\x04/g,'').replace(/^\s+/,'');return m.length?x[0]+'^'+m.join(',')+'^'+r:x[0]+r};
   const lines=root=>{const out=[];let buf='';const flush=()=>{const t=buf.replace(/\s*\n\s*/g,'\n').replace(/[ \t\r]+/g,' ').trim();if(t.replace(/[\x01\x02]|\x03[^\x04]*\x04/g,'').trim())out.push('0'+t);buf=''};
    const walk=el=>{for(const n of el.childNodes){
     if(n.nodeType!==1||!(BLOCK.test(n.tagName)||isO(n))){buf+=inl(n);continue}
     if(hidden(n))continue;flush();const tg=n.tagName;
     if(/^H[1-5]$/.test(tg)||tg==='SUMMARY'){const t=inl(n).replace(/[\x01\x02]/g,'').replace(/\s+/g,' ').trim();if(t)out.push((tg==='H2'?'1':tg==='H3'?'2':'3')+t);continue}
     if(tg==='TR'){const c=[].map.call(n.children,td=>{const t=inl(td).replace(/\s+/g,' ').trim();return td.tagName==='TH'&&t?'\x01'+t+'\x02':t}).filter(x=>x.replace(/[\x01\x02]/g,'').trim());if(c.length)out.push('0'+c.join(' · '));continue}
     if(tg==='LI'&&![].some.call(n.children,c=>BLOCK.test(c.tagName))){const t=inl(n).replace(/\s+/g,' ').trim();if(t)out.push('0• '+t);continue}
     walk(n);flush()}};
    // via le istruzioni per i pulsanti del sito ("Tocca un dungeon…", "Tap a class…")
    // e i titoli rimasti senza contenuto (es. "Scegli la build": sul sito sono schede da toccare, qui si sceglie nelle Opzioni)
    walk(root);flush();const o=out.map(icoFront).filter(x=>!/^0(\^[^^]*\^)?(Tocca|Tap) /.test(x));
    return o.filter((x,i)=>x[0]==='0'||(o[i+1]&&(o[i+1][0]==='0'||o[i+1][0]>x[0])))};
   const out={};
   for(const r of Object.keys(D.races))for(const c of D.races[r].classes){if(!D.classes[c])continue;
    S.r=r;S.c=c;S.o.prof=[];S.o.tal=0;S.o.x=0;S.o.dg=1;S.o.b[c]=undefined;bind();
    const builds=(CL.builds||[]).map(x=>[x.id,x.name]),xs=transferFor(D.routes[RA.start])?[0,1]:[0],v={};
    for(const bb of builds.length?builds.map(x=>x[0]):['a'])for(const dg of [1,0])for(const x of xs){
     S.o.b[c]=bb;S.o.dg=dg;S.o.x=x;renderAll();
     const ch=[],tasks=[];document.querySelectorAll('#chaps .chap').forEach((d,i)=>{ch.push(d.querySelector('summary b').textContent);
      // solo il testo della voce: via i pulsanti (mappa, calcolatore), liste separate da "; "
      d.querySelectorAll('.task').forEach(t=>{const y=t.querySelector('.tx').cloneNode(true);y.querySelectorAll('button,a').forEach(e=>e.remove());y.querySelectorAll('br').forEach(e=>e.replaceWith(' '));y.querySelectorAll('li').forEach(e=>e.append('; '));
       const im=t.querySelector('img.ic'),ic=im?ico(im).replace(/^\x03(.*)\x04$/,'^$1^'):'';
       // segnaposti 📍 (coordinate globali della mappa del sito) e nomi in grassetto (candidati quest)
       const pins=[...t.querySelectorAll('button.go[data-x]')].map(e=>[+e.dataset.x,+e.dataset.y,e.textContent.replace(/^\W+/,'').trim()]);
       const bold=[...t.querySelectorAll('.tx b')].map(e=>e.textContent.replace(/[:\s]+$/,'').trim());
       tasks.push([parseInt(t.querySelector('.lv').textContent.replace(/\D/g,''))||1,i+1,ic+y.textContent.replace(/;\s*$/,'').trim(),pins,bold,t.querySelector('input[data-id]').dataset.id])})});
     const tl=b=>b.map((k,i)=>{const t=TAL.trees.filter(z=>z[0]===k.split('/')[0])[0];return [i+T0,TAL.n[k][0],t?t[1]:'']});
     // respec: segno "@livello:testo", poi il secondo ordine dal primo punto
     const tal=CL.respec?tl(CL.build).concat([[0,'@'+CL.respec.at,CL.respec.text.replace(/;/g,',')]],tl(CL.respec.build)):tl(CL.build);
     const tabs={};for(const t of TABS){const e=document.getElementById('t-'+t);tabs[t]=e?lines(e):[]}
     v[bb+dg+x]={build:CL.B?CL.B.name:CL.spec,ch,tasks,tal,tabs}}
    out[r+'-'+c]={name:RA.name+' '+CL.name,faction:RA.faction,builds,xs,v}}
   // schede Talent e Classe dell'addon (1.6): dati per classe e per razza, già nella lingua della pagina
   const cls={},rcs={};
   for(const c of Object.keys(D.classes)){const K=D.classes[c];
    // spell del trainer + spell dei talenti (1 = talento); B e C hanno i loro (bsp)
    // nib (build.js): posizioni in talentSpells dei talenti «(non in build)», uguali in tutte le lingue
    const sl=(ts,nib)=>K.spells.filter(x=>x[0]<=MAXL).map(x=>[x[0],x[1],x[2],x[3],0]).concat(ts.filter((x,i)=>x[0]<=MAXL&&!(nib||[]).includes(i)).map(x=>[x[0],x[1],x[2],x[3],1])).sort((a,b)=>a[0]-b[0]);
    cls[c]={why:K.why||{},summary:K.summary||'',bsum:Object.fromEntries((K.builds||[]).slice(1).filter(b=>b.when).map(b=>[b.id,b.when])),rot:K.rotation||[],brot:Object.fromEntries((K.builds||[]).filter(b=>b.rotation&&b.rotation.length).map(b=>[b.id,b.rotation])),
     notes:(K.rotNotes||[]).map(a=>[a.title,a.html]),stats:K.stats||'',forever:K.forever||[],races:K.races||{},
     spells:sl(K.talentSpells,K.nib),bsp:Object.fromEntries((K.builds||[]).filter(b=>b.talentSpells).map(b=>[b.id,sl(b.talentSpells)]))}}
   for(const r of Object.keys(D.races)){const R=D.races[r];rcs[r]={name:R.name,racials:R.racials||[],tips:R.tips||''}}
   out._cls=cls;out._rcs=rcs;
   // dungeon per fazione, come nella scheda Dungeon: livelli, giudizio, ingresso, quest (anche di classe)
   const G=(D.dungeons||{}).dungeons||{},dg={};
   for(const f of ['A','H'])dg[f]=D.factions[f].dungeons.filter(d=>d[1]<=MAXL+2).map(d=>{const x=G[EN(d[0].replace(/[★✔🟡]/g,'').trim()).replace(/^The /,'').toLowerCase()]||{},v=(x.v||{})[f]||[],q=x.q||{},last=a=>a.filter(s=>typeof s==='string').pop()||'';
    // dal menu dei dungeon (1.5): anche dove si trova e nota della fazione, catena della chiave, boss e consigli (tb: per ogni consiglio il boss, 1 = il primo, 0 = in generale)
    // chi può fare le quest (x.qa da QuestieDB, come nella scheda Dungeon del sito): via quelle dell'altra fazione; razze e classi
    // ammesse ("human,dwarf", "" = tutte) le controlla l'addon col personaggio
    const qa=x.qa||{},qf=n=>{const a=qa[EN(n)];return !a||!a[0]||a[0]===f},qx=n=>{const a=qa[EN(n)]||[];return [(a[1]||[]).join(','),(a[2]||[]).join(',')]};
    return [d[0].replace(/[★✔🟡]/g,'').trim(),d[1],d[2],v[0]||'',v[1]||'',v[2]||'',x.e||'',(q[f]||[]).concat(q.N||[]).filter(y=>qf(y[0])).map(y=>[y[0],last(y.slice(1)),...qx(y[0])]),(q.C||[]).filter(y=>qf(y[0])).map(y=>[y[0],y[1],last(y.slice(2)),qx(y[0])[0]]),
     (x.k||{})[f]||'',x.b||[],x.t||[],d[3]||'',d[4]||'',/★/.test(d[0]),(x.tb||[]).map(i=>i+1)]});
   // scheda Profession (1.7): percorsi 1–300 di profs.json, già nella lingua della pagina
   const X=D.profs;const nm=t=>String(t).replace(/\s*🟡/g,'');out._prof={ranks:X.ranks,src:nm(X.routeSource),picks:Object.fromEntries(Object.entries(X.classPicks||{}).map(([c,t])=>[c,nm(t)])),list:X.professions.map(p=>({name:p.name,icon:p.icon,type:p.type,route:p.route||[],alt:p.alt||[],altTitle:p.altTitle||'',how:p.rankHow||{},forever:p.forever||[],camp:p.camp||'',gold:p.gold||'',tips:p.tips||[],ap:p.apprentice||[]}))};
   out._dg=dg;out._dginfo=[(D.dungeons||{}).general||[],(D.dungeons||{}).glossary||''];out._dgpos=D.map.dg.map(d=>[d[0],d[2],d[3],d[6]||'']);out._en=D.en||{};out._tabs=[...document.querySelectorAll('nav button[data-tab]')].map(x=>[x.dataset.tab,x.textContent.trim()]);return out},TABS);await p.close()}
 await b.close();
 // elenco unico dei testi (voci della checklist e pagine delle schede): ogni testo una volta sola
 const pool=[],pix=new Map(),P=s=>{s=clean(s);if(!pix.has(s)){pix.set(s,pool.length+1);pool.push(s)}return pix.get(s)};
 // pagina di una scheda → numeri delle sue righe ("1…", "2…", "3…" titoli, "0…" paragrafi; grassetto tra { }): righe uguali in più varianti una volta sola
 // e la pagina stessa (lista di numeri) va nell'elenco Pages, perché molte varianti hanno la stessa
 const pages=[],gix=new Map(),G=k=>{if(!gix.has(k)){gix.set(k,pages.length+1);pages.push(k)}return gix.get(k)},page=ls=>G(ls.map(x=>P(x.replace(/\x01/g,'{').replace(/\x02/g,'}'))).join(','));
 // collegamenti col gioco per ogni voce: segnaposti (continente k/e/z e posizione 0–1 sulla sua mappa, dalla tela unica del sito)
 // e quest nominate in grassetto che esistono davvero in Forever (indice quests.txt), per spuntare la voce alla consegna
 const WM=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/worldmap.json'),'utf8')).continents,CONT={kalimdor:'k','eastern-kingdoms':'e','zephras-isle':'z'};
 // zona del gioco in un punto (pixel locali del continente): griglia delle zone di Wowhead (uimaps.json), esatta anche dove i rettangoli si sovrappongono
 const GRID=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/uimaps.json'),'utf8')).grids;
 const zoneAt=(k,x,y)=>{const g=GRID[k];if(!g)return 0;const r=Math.floor((y-g.y)/g.cell),c=Math.floor((x-g.x)/g.cell),row=g.rows.find(w=>w[0]===r);if(!row)return 0;for(let i=1;i+2<row.length;i+=2)if(c>=row[i]&&c<row[i+2])return row[i+1];return 0};
 const where=(x,y)=>{for(const [k,c] of Object.entries(WM))if(x>=c.ox&&x<c.ox+c.w&&y>=c.oy&&y<c.oy+c.h)return [CONT[k],(x-c.ox)/c.w,(y-c.oy)/c.h,zoneAt(k,x-c.ox,y-c.oy)];return null};
 const zf=z=>z?', z = '+z:'';
 const QL=fs.readFileSync(path.join(ROOT,'src/data/quests.txt'),'utf8').split('\n').map(x=>x.split(' | ').map(y=>y.trim())).filter(x=>x[0]),QN=new Set(QL.map(x=>x[0]));
 // quest di una voce: i nomi in grassetto che esistono in Forever; se non ce ne sono, i nomi di quest lunghi scritti nel testo
 // (es. "Grund and Gozwin"), ma non i nomi di NPC né le voci Trainer (si spuntano con le spell) e "Prima di partire" (tante cose insieme). "Lettera di classe: NPC": tutte le lettere di livello 1 di quell'NPC (Simple/Etched/Glyphic… Rune,
 // Letter, Memorandum…), any = true: ognuno può fare solo quella della sua classe, quindi basta una consegnata
 const LETTER=/^(Simple|Etched|Consecrated|Encrypted|Glyphic|Hallowed|Tainted|Archaic|Verdant|Rune-Inscribed) /,NPCN=new Set(QL.map(x=>x[2])),QLONG=[...QN].filter(n=>n.length>=12&&n.includes(' ')&&!NPCN.has(n)),qc=new Map();
 // chi può fare una quest (questinfo.json, da MapUtils): fazione, razze, classi a bit; CUR = il personaggio che si sta esportando.
 // Una quest che non c'è nell'indice resta collegata (meglio una spunta che manca che una voce che non si spunta mai)
 const QI=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/questinfo.json'),'utf8')).quests;
 const RID={human:1,orc:2,dwarf:3,nightelf:4,scourge:5,tauren:6,gnome:7,troll:8,skyborne_a:33,skyborne_h:34},CID={warrior:1,paladin:2,hunter:3,rogue:4,priest:5,shaman:7,mage:8,warlock:9,druid:11};
 const bit=(m,n)=>!m||!n||Math.floor(m/2**(n-1))%2===1;let CUR=null;
 // quest con lo stesso nome (Encrypted Letter: lettera del Rogue al 1 e un'altra al 34): contano quelle entro 10 livelli dalla voce, se ce ne sono
 let ENM={},FWD={};const EnN=n=>ENM[n]||n,Fw=n=>FWD[n]||n;
 const doable=(n,lv)=>{n=EnN(n);if(!CUR||!QI[n])return true;const near=QI[n].filter(e=>Math.abs(e[3]-lv)<=10),E=near.length?near:QI[n];return E.some(e=>(!e[0]||e[0]===CUR.side)&&bit(e[1],CUR.race)&&bit(e[2],CUR.cls))};
 // "★ In alternativa, Mount Hyjal: …" (milestone 58–59, in ogni lingua): le quest dopo il segno sono l'altra strada, alt = quante
 // vengono prima. L'addon spunta la voce quando uno dei due gruppi è consegnato tutto (prima le chiedeva tutte)
 const ALT=/★\s*(In alternativa|Or|O|Ou)\b/;
 const altOf=t=>{const at=t[2].search(ALT),b=new Set();let pos=0;if(at>=0)for(const x of t[4]){const i=t[2].indexOf(x,pos);if(i>=0){pos=i+x.length;if(i>at)b.add(x)}}return b};
 const questsOf=t=>{const o=questsAll(t),b=altOf(t);o.q=o.q.filter(n=>doable(n,t[0]));if(o.any&&o.q.length===1)o.any=false;
  const A=o.q.filter(n=>!b.has(n)),B=o.q.filter(n=>b.has(n));if(A.length&&B.length){o.q=A.concat(B);o.alt=A.length}return o};
 const questsAll=t=>{const plain=clean(t[2]).replace(/^\^[^^]*\^/,''),m=plain.match(/^(?:Lettera di classe|Class letter|Carta de clase|Lettre de classe)\s?:\s*([^,.]+)/);
  if(m)return {q:[...new Set(QL.filter(x=>x[2]===EnN(m[1].trim())&&x[1]==='1'&&LETTER.test(x[0])).map(x=>Fw(x[0])))],any:true};
  // "Prendi il Flight Path: Southshore": il luogo in grassetto non è la quest omonima (la voce si spunta col volo imparato)
  if(/Flight Path ?: /.test(plain))return {q:[]};
  const q=[...new Set(t[4].filter(x=>QN.has(EnN(x))))];if(q.length||/^(Trainer|Prima di partire|Before you leave|Antes de salir|Avant de partir)/.test(plain))return {q};
  if(!qc.has(plain))qc.set(plain,QLONG.map(Fw).filter(n=>plain.includes(n)));return {q:qc.get(plain).slice()}};
 // la stessa frase può avere segnaposti diversi per razza (es. "Trainer: Fireball…": Northshire per l'Human, Anvilmar per lo Gnome):
 // allora prende un altro numero dell'elenco, con lo stesso testo, perché l'addon legge i collegamenti per numero
 const ext=new Map(),sig=new Map(),Tk=t=>{const pins=t[3].map(p=>{const w=where(p[0],p[1]);return w&&[w[0],w[1].toFixed(4),w[2].toFixed(4),clean(p[2]),w[3]]}).filter(Boolean),{q,any,alt}=questsOf(t);
  const e=(pins.length||q.length)?{pins,q,any,alt}:null,k=clean(t[2])+'\x00'+JSON.stringify(e);if(sig.has(k))return sig.get(k);
  let i=P(t[2]);if(ext.has(i)){pool.push(clean(t[2]));i=pool.length}ext.set(i,e);sig.set(k,i);return i};
 const CM=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/common.json'),'utf8'));
 let s='-- generato da src/tools/addon.js: non modificare a mano\nForeverPathfinderConst = { maxLevel = '+CM.maxLevel+', talentStart = '+CM.talentStart+' }\nForeverPathfinderData = {\n';
 const pools={},pagesL={},links={};
 for(const l of LL){pool.length=0;pix.clear();pages.length=0;gix.clear();ext.clear();sig.clear();s+=' '+l+' = {\n';
  ENM=all[l]._en;FWD=Object.fromEntries(Object.entries(ENM).map(([a,b])=>[b,a]));
  s+='  _tabs = { '+all[l]._tabs.filter(t=>TABS.includes(t[0])||t[0]==='livello'||t[0]==='prof').map(t=>'{ '+lua(t[0])+', '+lua(clean(t[1]))+' }').join(', ')+' },\n';
  for(const [k,g] of Object.entries(all[l]))if(k[0]!=='_'){const [rk,ck]=k.split('-');CUR={side:g.faction==='A'?1:2,race:RID[rk],cls:CID[ck]};
   s+='  ['+lua(k)+'] = { name = '+lua(g.name)+', faction = '+lua(g.faction)+', x = '+(g.xs.length>1)+',\n   builds = { '+g.builds.map(x=>'{ '+lua(x[0])+', '+lua(clean(x[1]))+' }').join(', ')+' },\n   v = {\n';
   for(const [vk,v] of Object.entries(g.v))
    // ch e tasks ("livello,tappa,testo;…" con i numeri dell'elenco unico) stanno in Pages, lette solo quando servono
    s+='    ['+lua(vk)+'] = { build = '+lua(clean(v.build))+', ch = '+G(v.ch.map(P).join(','))+', tasks = '+G(v.tasks.map(t=>t[0]+','+t[1]+','+Tk(t)+','+t[5]).join(';'))+
     // tal: "nome:albero;…" dal livello 10, uguale per tutte le varianti della stessa build
     ', tal = '+P(v.tal.map(t=>t[1]+':'+t[2]).join(';'))+',\n     tabs = { '+TABS.map(t=>t+' = '+page(v.tabs[t])).join(', ')+' } },\n';
   s+='   },\n  },\n'}
  s+=' },\n';pools[l]=pool.slice();pagesL[l]=pages.slice();links[l]=[...ext].filter(e=>e[1])}
 s+='}\n-- elenco unico dei testi: le varianti li richiamano per numero\nForeverPathfinderPool = {\n';
 for(const l of LL)s+=' '+l+' = {\n'+pools[l].map(x=>'  '+lua(x)+',').join('\n')+'\n },\n';
 s+='}\n-- pagine delle schede, tappe e checklist: numeri dell\'elenco unico separati da , (e ; tra le voci della checklist)\nForeverPathfinderPages = {\n';
 for(const l of LL)s+=' '+l+' = {\n'+pagesL[l].map(x=>'  '+lua(x)+',').join('\n')+'\n },\n';
 // collegamenti delle voci (numero del testo): p = segnaposti { continente, x, y, nome }, q = quest da consegnare
 s+='}\nForeverPathfinderLinks = {\n';
 for(const l of LL)s+=' '+l+' = {\n'+links[l].map(([i,e])=>'  ['+i+'] = { p = { '+e.pins.map(p=>'{ '+lua(p[0])+', '+p[1]+', '+p[2]+', '+lua(p[3])+zf(p[4])+' }').join(', ')+' }, q = { '+e.q.map(lua).join(', ')+' }'+(e.any?', any = true':'')+(e.alt?', alt = '+e.alt:'')+' },').join('\n')+'\n },\n';
 // dungeon: { nome, min, max, giudizio go/opt/skip, livello ideale, perché, ingresso, {quest, dove}, {quest di classe, classe, dove},
 //   catena della chiave, {boss}, {consigli}, dove si trova, nota, nuovo (true/false) }; grassetto tra { } (l'addon lo colora)
 const tx=x=>lua(clean(String(x).replace(/<[^>]+>/g,''))),txb=x=>lua(clean(String(x).replace(/<b>/g,'{').replace(/<\/b>/g,'}').replace(/<[^>]+>/g,'')));
 s+='}\nForeverPathfinderDungeons = {\n';
 for(const l of LL){s+=' '+l+' = {\n';
  for(const f of ['A','H'])s+='  '+f+' = {\n'+all[l]._dg[f].map(d=>'   { '+tx(d[0])+', '+d[1]+', '+d[2]+', '+lua(d[3])+', '+tx(d[4])+', '+tx(d[5])+', '+tx(d[6])+',\n    { '+d[7].map(q=>'{ '+tx(q[0])+', '+tx(q[1])+', '+lua(q[2])+', '+lua(q[3])+' }').join(', ')+' },\n    { '+d[8].map(q=>'{ '+tx(q[0])+', '+lua(q[1])+', '+tx(q[2])+', '+lua(q[3])+' }').join(', ')+' },\n    '+tx(d[9])+', { '+d[10].map(tx).join(', ')+' }, { '+d[11].map(txb).join(', ')+' }, '+tx(d[12])+', '+tx(d[13])+', '+(d[14]?'true':'false')+', { '+d[15].join(', ')+' } },').join('\n')+'\n  },\n';
  // consigli generali e glossario della scheda Dungeon del sito
  s+='  info = { '+all[l]._dginfo[0].map(txb).join(', ')+' }, glossary = '+txb(all[l]._dginfo[1])+',\n';
  s+=' },\n'}
 // schede Talent e Classe (1.6). Alberi del client (talents/<classe>.json, uguali nelle due lingue):
 //   { nome albero, { { talent, icona, riga, colonna, rank max, talent richiesto, descrizione al rank max } } }
 const htm=x=>lua(clean(String(x||'').replace(/\s*✔\s*client\b/g,'').replace(/\s*\((★|✔|🟡)\)/g,'').replace(/<li>/g,'\n• ').replace(/<\/(p|ul|ol|li|tr|h\d)>/g,'\n').replace(/<br\s*\/?>/g,'\n').replace(/<b>/g,'{').replace(/<\/b>/g,'}').replace(/<[^>]+>/g,'').replace(/\n+/g,'\n').trim()));
 const TD=path.join(ROOT,'src/data/talents');
 // piante dei dungeon (src/tools/dgmaps.js, da Twinmap): terreno g e stanze p: per chiave della scheda Dungeon, una voce per ala
 const PLF=path.join(__dirname,'..','data','dgplan.json'),PK={};
 // x = altri ingressi (etichetta nelle 4 lingue), t = trainer delle profession dentro il dungeon { nome, x, y, icona, profession }
 const I18=Object.fromEntries(['en','es','fr'].map(l=>[l,JSON.parse(fs.readFileSync(path.join(ROOT,'src/i18n',l+'.json'),'utf8'))])),L4=t=>'{ '+LL.map(l=>l+' = '+lua(clean(l==='it'?t:(I18[l][t]||t)))).join(', ')+' }';
 for(const m of fs.existsSync(PLF)?JSON.parse(fs.readFileSync(PLF,'utf8')).maps:[])(PK[m.k]=PK[m.k]||[]).push(m);
 s+='}\nForeverPathfinderPlan = {\n'+Object.entries(PK).map(([k,a])=>' ['+lua(k)+'] = { '+a.map(m=>'{ n = '+lua(m.n)+', w = '+m.w+', h = '+m.h+(m.e?', e = { '+m.e.join(', ')+' }':'')+(m.g&&m.g.length?',\n   g = { '+m.g.map(q=>'{ '+q.join(', ')+' }').join(', ')+' }':'')+(m.mk?', mk = '+lua(m.mk):'')+(m.x?', x = { '+m.x.map(e=>'{ '+e[1]+', '+e[2]+', l = '+L4(e[0])+' }').join(', ')+' }':'')+(m.t?', t = { '+m.t.map(t=>'{ '+lua(t[0])+', '+t[1]+', '+t[2]+', '+lua(t[3])+', '+lua(t[4])+' }').join(', ')+' }':'')+',\n   b = { '+m.b.map(b=>'{ '+lua(b[0])+', '+b[1]+', '+b[2]+(b[3]?', '+(typeof b[3]==='number'?b[3]:lua(b[3])):'')+' }').join(', ')+' },\n   p = { '+m.p.map(q=>'{ '+q.join(', ')+' }').join(', ')+' } }').join(', ')+' },').join('\n')+'\n';
 s+='}\nForeverPathfinderTrees = {\n';
 for(const fn of fs.readdirSync(TD).filter(n=>n.endsWith('.json'))){const TT=JSON.parse(fs.readFileSync(path.join(TD,fn),'utf8'));
  s+='  '+fn.replace('.json','')+' = { '+TT.trees.map(t=>'{ '+lua(t.name)+', { '+Object.values(t.nodes).sort((a,b)=>a.index-b.index).map(n=>'{ '+lua(n.name)+', '+lua(n.icon)+', '+n.row+', '+n.col+', '+n.max+', '+lua(n.req&&t.nodes[n.req]?t.nodes[n.req].name:'')+', '+lua(clean(n.rmax||n.r1||''))+' }').join(', ')+' } }').join(', ')+' },\n'}
 // per lingua e classe: perché di ogni talent, scelta della build, rotazione (anche per build), note, stats, novità, razze, spell
 // { livello, nome, icona, testo, talent }; _races: { nome, { { racial, icona, testo } }, consigli }
 const rot=r=>'{ '+r.map(x=>'{ '+tx(x.title)+', { '+x.seq.map(q=>'{ '+lua(q[0])+', '+tx(q[1])+' }').join(', ')+' }, '+htm(x.text)+' }').join(', ')+' }';
 s+='}\nForeverPathfinderClass = {\n';
 // spell della scheda Classe: { livello, nome, icona, descrizione, talento }
 const spl=L=>'{ '+L.map(x=>'{ '+x[0]+', '+tx(x[1])+', '+lua(x[2])+', '+htm(x[3])+', '+(x[4]?'true':'false')+' }').join(', ')+' }';
 for(const l of LL){s+=' '+l+' = {\n';
  for(const [c,K] of Object.entries(all[l]._cls))s+='  '+c+' = { why = { '+Object.entries(K.why).map(([k,v])=>'['+lua(k)+'] = '+htm(v)).join(', ')+' },\n   summary = '+htm(K.summary)+', bsum = { '+Object.entries(K.bsum||{}).map(([b,t])=>b+' = '+htm(t)).join(', ')+' }, rot = '+rot(K.rot)+',\n   brot = { '+Object.entries(K.brot).map(([b,r])=>b+' = '+rot(r)).join(', ')+' },\n   notes = { '+K.notes.map(n=>'{ '+tx(n[0])+', '+htm(n[1])+' }').join(', ')+' }, stats = '+htm(K.stats)+', forever = { '+K.forever.map(htm).join(', ')+' },\n   races = { '+Object.entries(K.races).map(([k,v])=>'['+lua(k)+'] = '+htm(v)).join(', ')+' },\n   spells = '+spl(K.spells)+',\n   bsp = { '+Object.entries(K.bsp||{}).map(([b,l])=>b+' = '+spl(l)).join(', ')+' } },\n';
  s+='  _races = { '+Object.entries(all[l]._rcs).map(([k,R])=>'['+lua(k)+'] = { '+tx(R.name)+', { '+R.racials.map(x=>'{ '+tx(x[0])+', '+lua(x[1])+', '+htm(x[2])+' }').join(', ')+' }, '+htm(R.tips)+' }').join(', ')+' },\n';
  s+=' },\n'}
 // trainer di classe (mappa del sito, coordinate del continente): per classe { NPC, continente, x, y, fazione 0/1/2 }
 // → l'addon li mette tutti sulla mappa del mondo (quelli della tua classe e fazione), non solo quello della voce del Percorso
 const TRN={};for(const [k,c] of Object.entries(WM))for(const [cl,a] of Object.entries(c.trainers||{}))for(const t of a)(TRN[cl]=TRN[cl]||[]).push('{ '+lua(clean(t[0]))+', '+lua(CONT[k])+', '+(t[2]/c.w).toFixed(4)+', '+(t[3]/c.h).toFixed(4)+', '+(t[1]||0)+zf(zoneAt(k,t[2],t[3]))+' }');
 s+='}\nForeverPathfinderTrainers = {\n'+Object.entries(TRN).map(([cl,a])=>'  '+cl+' = { '+a.join(', ')+' },').join('\n')+'\n';
 // profession (1.7): per lingua gradi { cap, nome, livello, skill }, fonte, consiglio per classe, e per profession (per nome inglese)
 //   icona, tipo, route e alt = passi { da, a, cosa, id oggetto, icona, volte, { { quanti, nome, id, icona, vendor 1/0 } }, dove }, how = gradi
 //   che non si imparano dal trainer, novità, camp, gold, consigli
 const step=x=>'{ '+x[0]+', '+x[1]+', '+tx(x[2])+', '+(x[3]||0)+', '+lua(x[4]||'')+', '+(x[5]||0)+', { '+x[6].map(m=>'{ '+m[0]+', '+tx(m[1])+', '+(m[2]||0)+', '+lua(m[3]||'')+', '+(m[4]||0)+' }').join(', ')+' }, '+tx(x[7]||'')+' }';
 s+='}\nForeverPathfinderProfs = {\n';
 for(const l of LL){const X=all[l]._prof;s+=' '+l+' = { ranks = { '+X.ranks.map(r=>'{ '+r[0]+', '+lua(r[1])+', '+r[2]+', '+r[3]+' }').join(', ')+' }, src = '+tx(X.src)+',\n  picks = { '+Object.entries(X.picks).map(([c,t])=>c+' = '+htm(t)).join(', ')+' },\n  order = { '+X.list.map(p=>lua(p.name)).join(', ')+' },\n  list = {\n'+
  X.list.map(p=>'   ['+lua(p.name)+'] = { icon = '+lua(p.icon)+', type = '+lua(p.type)+', altTitle = '+tx(p.altTitle)+', how = { '+Object.entries(p.how).map(([k,v])=>k+' = '+tx(v)).join(', ')+' },\n    route = { '+p.route.map(step).join(', ')+' },\n    alt = { '+p.alt.map(step).join(', ')+' },\n    forever = { '+p.forever.map(htm).join(', ')+' }, camp = '+htm(p.camp)+', gold = '+htm(p.gold)+', tips = { '+p.tips.map(htm).join(', ')+' } },').join('\n')+'\n  } },\n'}
 // trainer delle profession (mappa del sito): { NPC, continente, x, y, fazione 0/1/2, ap = insegna solo Apprentice }
 // mx = grado più alto che il trainer insegna (2 Journeyman, 3 Expert, 4 Artisan; profs.json trainerMax, dai dati del gioco via Twinmap)
 const TMX={};for(const p of require('../data/profs.json').professions)if(p.trainerMax)TMX[p.name.toLowerCase().replace(/ /g,'-')]=p.trainerMax;
 const AP=new Set(all.it._prof.list.flatMap(p=>p.ap)),PTR={};for(const [k,c] of Object.entries(WM))for(const [pk,a] of Object.entries(c.prof||{}))for(const t of a)(PTR[pk]=PTR[pk]||[]).push('{ '+lua(clean(t[0]))+', '+lua(CONT[k])+', '+(t[2]/c.w).toFixed(4)+', '+(t[3]/c.h).toFixed(4)+', '+(t[1]||0)+zf(zoneAt(k,t[2],t[3]))+(AP.has(t[0])?', ap = true':'')+((TMX[pk]||{})[t[0]]?', mx = '+TMX[pk][t[0]]:'')+' }');
 s+='}\nForeverPathfinderProfTrainers = {\n'+Object.entries(PTR).map(([pk,a])=>'  ['+lua(pk)+'] = { '+a.join(', ')+' },').join('\n')+'\n';
 // reagent vendor e Trade Supplies (1.10.16, data/vendors.json da src/tools/vendors.js): { nome, "R"/"T", fazione, uiMapID, x, y } con x, y 0–1
 const VND=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/vendors.json'),'utf8')).vendors;
 s+='}\nForeverPathfinderVendors = {\n'+VND.map(v=>'  { '+lua(v[0])+', '+lua(v[1])+', '+lua(v[2])+', '+v[3]+', '+(v[4]/100).toFixed(4)+', '+(v[5]/100).toFixed(4)+' },').join('\n')+'\n';
 // zone consigliate (1.9, data/zones.json): z = segnaposto della zona { continente, x, y, nome, lv = livelli, z = mappa del gioco };
 // rec = per razza, per livello, "indice:quest adatte,…" (indici da 1, come in Lua)
 {const ZR=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/zones.json'),'utf8'));
  s+='}\nForeverPathfinderZones = {\n z = {\n'+ZR.zones.map(z=>{const c=WM[z[2]];return '  { '+lua(CONT[z[2]])+', '+(z[3]/c.w).toFixed(4)+', '+(z[4]/c.h).toFixed(4)+', '+lua(z[0])+', lv = '+lua(z[1])+zf(zoneAt(z[2],z[3],z[4]))+' },'}).join('\n')+'\n },\n rec = {\n'+Object.entries(ZR.rec).map(([r,a])=>'  '+r+' = { '+a.map(l=>lua(l.map(x=>(x[0]+1)+':'+x[1]).join(','))).join(', ')+' },').join('\n')+'\n },\n';}
 // ingressi dei dungeon (data/entrances.json, via la mappa del sito): { nome, continente, x, y, l = etichetta } per il pulsante Ingresso; più voci = più ingressi, la prima è la principale
 s+='}\nForeverPathfinderDungeonPos = {\n'+all.it._dgpos.map((d,i)=>{const w=where(d[1],d[2]);return w&&'  { '+lua(clean(d[0]))+', '+lua(w[0])+', '+w[1].toFixed(4)+', '+w[2].toFixed(4)+zf(w[3])+(d[3]?', l = { '+LL.map(l=>l+' = '+lua(clean(all[l]._dgpos[i][3]))).join(', ')+' }':'')+['es','fr'].map(l=>all[l]._dgpos[i][0]!==d[0]?', '+l+' = '+lua(clean(all[l]._dgpos[i][0])):'').join('')+' },'}).filter(Boolean).join('\n')+'\n';
 // nome tradotto → inglese dei nomi che compaiono nei dati (boss, dungeon, quest): l'addon lo usa per Questie e le piante dei dungeon
 s+='}\nForeverPathfinderEN = {\n'+['es','fr'].map(l=>' '+l+' = { '+Object.entries(all[l]._en).filter(([a])=>s.includes(lua(clean(a)))).map(([a,b])=>'['+lua(clean(a))+'] = '+lua(clean(b))).join(', ')+' },').join('\n')+'\n';
 // zone del gioco (uiMapID e rettangolo 0–1 sul continente del sito, da uimaps.json): l'addon ci converte i segnaposti, perché
 // i bordi della mappa del continente nel gioco non sono quelli di Wowhead, quelli delle zone sì
 const UM=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/uimaps.json'),'utf8')).continents;
 s+='}\nForeverPathfinderZoneMaps = {\n'+Object.entries(UM).map(([k,a])=>{const c=WM[k];return '  '+CONT[k]+' = { '+a.map(z=>'{ '+z[0]+', '+(z[2]/c.w).toFixed(4)+', '+(z[3]/c.h).toFixed(4)+', '+(z[4]/c.w).toFixed(4)+', '+(z[5]/c.h).toFixed(4)+', '+lua(z[1])+' }').join(', ')+' },'}).join('\n')+'\n';
 // quest di classe (Classe › Quest, da classquests.js): q = per ID { nome, livello, NPC, zona, es/fr = nome del client, esBy/frBy, esZ/frZ,
 // x = quest esclusive (fatta una, conta fatta anche questa), h = NPC e zona per l'Orda se diversi { by, z, esBy... } }; k = per razza-classe le catene, ognuna gli ID dal primo passo all'ultimo
 const CQ=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/classquests.json'),'utf8'));
 s+='}\nForeverPathfinderClassQuests = {\n q = {\n'+Object.entries(CQ.q).map(([id,e])=>'  ['+id+'] = { '+lua(e.n)+', '+e.lv+', '+lua(e.by||'')+', '+lua(e.z||'')+(e.rq?', rq = '+e.rq:'')+['es','esBy','esZ','fr','frBy','frZ'].filter(k=>e[k]).map(k=>', '+k+' = '+lua(e[k])).join('')+(e.x?', x = { '+e.x.join(', ')+' }':'')+(e.h?', h = { '+lua(e.h.by||'')+', '+lua(e.h.z||'')+['esBy','esZ','frBy','frZ'].filter(k=>e.h[k]).map(k=>', '+k+' = '+lua(e.h[k])).join('')+' }':'')+' },').join('\n')+'\n },\n k = {\n'+Object.entries(CQ.k).map(([k,a])=>'  ['+lua(k)+'] = { '+a.map(ch=>'{ '+ch.join(', ')+' }').join(', ')+' },').join('\n')+'\n },\n';
 // perché fare le quest del percorso (questwhy.js), solo quelle nei collegamenti delle voci. q = per nome inglese le varianti
 // { r, c = razze e classi ("" = tutte, come V.forMe), l livello, xp, hi = XP alta, rw = oggetti, cq = quest di classe, dg = dungeon,
 //   first = primo passo, ch = mete { nome, "d"|"c"|"r", dungeon | classi | { oggetti } } }; items = { nome, classe, sottoclasse, slot,
 //   qualità, es, fr }; nomi di quest e dungeon nel client spagnolo e francese in names; hand = sblocchi scritti a mano, nelle 4 lingue
 const QW=JSON.parse(fs.readFileSync(path.join(ROOT,'src/data/questwhy.json'),'utf8')),NM={es:JSON.parse(fs.readFileSync(path.join(ROOT,'src/i18n/names-es.json'),'utf8')),fr:JSON.parse(fs.readFileSync(path.join(ROOT,'src/i18n/names-fr.json'),'utf8'))};
 const RK={1:'human',2:'orc',3:'dwarf',4:'nightelf',5:'undead',6:'tauren',7:'gnome',8:'troll',33:'skyborne_a',34:'skyborne_h'},CK={1:'warrior',2:'paladin',3:'hunter',4:'rogue',5:'priest',7:'shaman',8:'mage',9:'warlock',11:'druid'};
 const keys=(m,K)=>m?Object.keys(K).filter(n=>bit(m,+n)).map(n=>K[n]).join(','):'',races=v=>keys(v.r||(v.s===1?4294967373:v.s===2?8589934770:0),RK);
 const USED=new Set(links.en.flatMap(([,e])=>e.q)),WI=new Set(),WN=new Set();
 const wq=Object.entries(QW.quests).filter(([n])=>USED.has(n)).map(([n,a])=>'  ['+lua(n)+'] = { '+a.map(v=>{(v.rw||[]).forEach(i=>WI.add(i));(v.ch||[]).forEach(g=>{WN.add(g[0]);if(g[1]==='d')WN.add(g[2]);if(g[1]==='r')g[2].forEach(i=>WI.add(i))});if(v.dg)WN.add(v.dg);
  return '{ r = '+lua(races(v))+', c = '+lua(keys(v.c,CK))+', l = '+v.l+(v.xp?', xp = '+v.xp:'')+(v.hi?', hi = true':'')+(v.rw?', rw = { '+v.rw.join(', ')+' }':'')+(v.cq?', cq = true':'')+(v.dg?', dg = '+lua(v.dg):'')+(v.first?', first = true':'')+
   (v.ch?', ch = { '+v.ch.map(g=>'{ '+lua(g[0])+', '+lua(g[1])+', '+(g[1]==='d'?lua(g[2]):g[1]==='c'?lua(keys(g[2],CK)):'{ '+g[2].join(', ')+' }')+' }').join(', ')+' }':'')+' }'}).join(', ')+' },');
 s+='}\nForeverPathfinderWhy = {\n q = {\n'+wq.join('\n')+'\n },\n items = {\n'+[...WI].sort((a,b)=>a-b).filter(i=>QW.items[i]).map(i=>{const x=QW.items[i];return '  ['+i+'] = { '+lua(x[0]||'')+', '+(x[1]??-1)+', '+(x[2]??-1)+', '+(x[3]??-1)+', '+(x[4]??-1)+['es','fr'].filter(l=>NM[l][x[0]]).map(l=>', '+l+' = '+lua(NM[l][x[0]])).join('')+' },'}).join('\n')+
  '\n },\n names = { es = { '+[...WN].filter(n=>NM.es[n]).sort().map(n=>'['+lua(n)+'] = '+lua(NM.es[n])).join(', ')+' }, fr = { '+[...WN].filter(n=>NM.fr[n]).sort().map(n=>'['+lua(n)+'] = '+lua(NM.fr[n])).join(', ')+' } },\n hand = {\n'+Object.entries(QW.hand).filter(([n])=>USED.has(n)).map(([n,t])=>'  ['+lua(n)+'] = '+L4(t)+',').join('\n')+'\n },\n';
 fs.writeFileSync(path.join(OUT,'Data.lua'),s+'}\n');
 const zip=path.join(ROOT,'ForeverPathfinder.zip');if(fs.existsSync(zip))fs.unlinkSync(zip);
 // tar di Windows (non quello di Git, che non fa zip): percorsi con / (lo zip di PowerShell usa \ e su Mac si estrae male)
 execFileSync(path.join(process.env.SystemRoot,'System32/tar.exe'),['-a','-c','-f',zip,'-C',path.dirname(OUT),path.basename(OUT)]);
 const nv=Object.values(all.it).filter(g=>g.v).reduce((a,g)=>a+Object.keys(g.v).length,0);
 console.log('Data.lua',(fs.statSync(path.join(OUT,'Data.lua')).size/1024).toFixed(0),'KB ·',Object.keys(all.it).filter(k=>k[0]!=='_').length,'combinazioni ·',nv,'varianti · testi',pools.it.length,'/',pools.en.length,'· zip',(fs.statSync(zip).size/1024).toFixed(0),'KB')})();
