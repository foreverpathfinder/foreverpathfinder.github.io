// Motore della guida: legge DATA (unito da tools/build.js) e disegna tutto per razza + classe + opzioni + livello.
var D=DATA,C=D.common,LF=window.L; // Leaflet: L resta il nome globale di Leaflet
// meno animazioni se il sistema lo chiede: scorrimenti istantanei, la mappa salta invece di volare
var RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),SM=RM?'auto':'smooth';
var IC=function(n){return 'https://wow.zamimg.com/images/wow/icons/large/'+n+'.jpg'};
// nome inglese di un nome di gioco tradotto (pagine spagnola e francese: D.en), per le chiavi dei dati (dungeon, boss)
function EN(s){return D.en&&D.en[s]||s}
function img(n,c,alt){return '<img class="ic'+(c?' '+c:'')+'" src="'+IC(n)+'" alt="'+(alt||'')+'" loading="lazy" onerror="icoFail(this,\''+n+'\')">'}
// icona mancante: prima wowforever.be, poi il punto di domanda di WoW (mai un riquadro vuoto)
function icoFail(i,n){if(!i.dataset.f){i.dataset.f=1;i.src='https://wowforever.be/icons/'+n+'.jpg'}else{i.onerror=null;i.src=IC('inv_misc_questionmark')}}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function $(id){return document.getElementById(id)}
function li(a){return a.map(function(x){return '<li>'+x+'</li>'}).join('')}
function card(icon,title,body,pill){return '<div class="card" style="margin:0;padding:10px"><div class="row">'+img(icon)+'<div><b>'+title+'</b>'+(pill?' '+pill:'')+'<br><span class="note">'+body+'</span></div></div></div>'}
function srcRow(s){return '<tr><td>'+(s[1]?'<a href="'+s[1]+'" target="_blank" rel="noopener">'+s[0]+'</a>':s[0])+'</td><td>'+(s[2]||'')+'</td><td>'+(s[3]||'')+'</td></tr>'}
function txt(h){return String(h||'').replace(/<[^>]+>/g,'')}
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
// regole del gioco in common.json (M13): livello massimo, primo talento, gradi delle profession
var MAXL=C.maxLevel,T0=C.talentStart,FN={A:'Alleanza',H:'Orda'},CN={kalimdor:'Kalimdor','eastern-kingdoms':'Eastern Kingdoms','zephras-isle':'Zephras Isle'};
var PROFS=D.profs?D.profs.professions.filter(function(p){return p.type!=='secondary'}).map(function(p){return [p.name,p.icon]}):[['Alchemy','trade_alchemy'],['Blacksmithing','trade_blacksmithing'],['Enchanting','trade_engraving'],['Engineering','trade_engineering'],['Herbalism','trade_herbalism'],['Leatherworking','trade_leatherworking'],['Mining','trade_mining'],['Skinning','inv_misc_pelt_wolf_01'],['Tailoring','trade_tailoring']];
var pkey=function(n){return n.toLowerCase().replace(/ /g,'-')};
function lv0(s){return parseInt(s)||1}
function lv1(s){var p=String(s).split(/[–-]/);return parseInt(p[1]||p[0])||MAXL}

/* ---- stato: personaggi salvati (preset), ognuno con razza, classe, opzioni, livello, checklist ---- */
// wfcP = {cur, sure, list:[{n: nome scelto, s: {r,c,L,o,tab,done}}]}; il vecchio wfc (un solo personaggio) diventa il primo preset
var SHARED=null,HOME=!/^#\w/.test(location.hash);
var P=(function(){var p=null;try{p=JSON.parse(store('wfcP'))}catch(e){}
 if(!p||!p.list||!p.list.length){var s={};try{s=JSON.parse(store('wfc')||'{}')}catch(e){}p={cur:0,sure:!!s.sure,in:!!s.r,list:[{n:'',s:s}]}}
 p.cur=Math.min(p.cur|0,p.list.length-1);var cur=p.list[p.cur].s,h=location.hash.match(/^#(\w+)-(\w+)$/);if(h){cur.r=h[1];cur.c=h[2]}
 // link da un altro dispositivo: #s=<base64 di {r,c,L,o,d,n}> → aggiorna il personaggio con la stessa razza e classe, altrimenti ne crea uno
 var m=location.hash.match(/^#s=([\w\-]+)/);if(m){try{var j=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,'+').replace(/_/g,'/'))))),i=-1;
  p.list.forEach(function(x,k){if(x.s.r===j.r&&x.s.c===j.c)i=k});if(i<0){i=p.list.push({n:j.n||'',s:{}})-1}
  var t=p.list[i].s;t.r=j.r;t.c=j.c;t.L=j.L;t.o=j.o;p.cur=i;SHARED=Array.isArray(j.d)?j.d:[]}catch(e){}}
 return p})();
// link, file e localStorage arrivano da fuori: chiavi solo proprie (niente «constructor»), oggetti veri, profession che esistono
function own(o,k){return typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)}
function obj(x){return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}
function fix(s){if(!own(D.races,s.r))s.r='gnome';if(!ok(s.r,s.c))s.c=D.races[s.r].classes.filter(function(c){return D.classes[c]})[0]||'mage';
 s.L=Math.max(1,Math.min(MAXL,+s.L||1));s.o=obj(s.o);if(s.o.dg===undefined)s.o.dg=1;if(s.o.zn===undefined)s.o.zn=1;s.o.prof=(Array.isArray(s.o.prof)?s.o.prof:[]).filter(function(p,i,a){return PROFS.some(function(x){return x[0]===p})&&a.indexOf(p)===i}).slice(0,2);s.o.ps=obj(s.o.ps);s.o.b=obj(s.o.b);s.done=obj(s.done);return s}
var S=fix(P.list[P.cur].s);
// P.in = è già entrato nella guida: riaprendo il link normale torna dritto al suo personaggio (👥 Personaggi riapre la pagina iniziale)
if(P.in)HOME=false;
function ok(r,c){return own(D.races,r)&&D.races[r].classes.indexOf(c)>-1&&own(D.classes,c)}
function save(){store('wfcP',JSON.stringify(P))}
function setHash(){history.replaceState(null,'',HOME?location.pathname+location.search:'#'+S.r+'-'+S.c)}
var RA,CL,TAL,RT,FA,PT,CK;
// build scelta (A/B/C): sovrascrive ordine dei talent, albero, spec e rotation della classe
function buildView(base){var bs=base.builds||[],B=bs.filter(function(b){return b.id===S.o.b[S.c]})[0]||bs[0];if(!B)return base;
 var o=Object.create(base);o.B=B;if(B.build&&B.build.length){o.build=B.build;o.treeIndex=B.treeIndex}o.respec=B.respec||null;if(B!==bs[0]&&B.when)o.summary=B.when;if(B.talentSpells)o.talentSpells=B.talentSpells;if(B.spec)o.spec=B.spec;if(B.icon)o.specIcon=B.icon;if(B.rotation&&B.rotation.length)o.rotation=B.rotation;return o}
function bind(){RA=D.races[S.r];CL=buildView(D.classes[S.c]);TAL=D.talents[S.c];FA=D.factions[RA.faction];RT=compose();CK=S.r+'-'+S.c+(PT?'-x':'');S.done[CK]=S.done[CK]||{};
 if(SHARED){SHARED.forEach(function(id){S.done[CK][id]=1});SHARED=null;setHash()}save()}

/* ---- percorso: rotta naturale, oppure zona iniziale + cambio di continente + rotta dell'altro continente ---- */
function transferFor(R){var to=R.trunk==='kalimdor'?'eastern-kingdoms':'kalimdor',t=D.transfers&&D.transfers[RA.faction+':'+R.trunk+'>'+to];return t&&D.routes[t.joinRoute]?t:null}
function compose(){
 var R=D.routes[RA.start];PT=S.o.x?transferFor(R):null;if(!PT)return R;
 // la rotta d'arrivo riprende dopo l'ultimo livello coperto dal passaggio (niente tappe doppie)
 var J=D.routes[PT.joinRoute],jn=lv0(PT.steps[0][1]),ms={},jl=Math.max(PT.joinLevel||jn,Math.max.apply(null,PT.steps.map(function(s){return lv1(s[1])}))+1);
 [[R.milestones,0,jn-1],[J.milestones,jl,99]].forEach(function(a){Object.keys(a[0]).forEach(function(k){if(+k>=a[1]&&+k<=a[2])ms[k]=(ms[k]||[]).concat(a[0][k])})});
 var tseg=PT.steps.map(function(s){return [lv0(s[1]),lv1(s[1]),s[0],'',s[6]]});
 return {name:R.name,icon:R.icon,hero:R.hero,trunk:J.trunk,junction:jn,
  segments:R.segments.filter(function(s){return s[0]<jn}).map(function(s){return [s[0],Math.min(s[1],jn-1),s[2],s[3],s[4]]}).concat(tseg,J.segments.filter(function(s){return s[1]>=jl}).map(function(s){return [Math.max(s[0],jl),s[1],s[2],s[3],s[4]]})),
  steps:R.steps.filter(function(s){return lv0(s[1])<jn}).concat(PT.steps,J.steps.filter(function(s){return lv1(s[1])>=jl})),
  quests:R.quests.concat(J.quests),fpNames:R.fpNames.concat(J.fpNames),zones:R.zones.concat(J.zones),milestones:ms,
  bags:R.bags.concat(J.bags.filter(function(b){return !R.bags.some(function(x){return x.name===b.name})})),
  flights:R.flights.concat(J.flights.filter(function(f){return !R.flights.some(function(x){return x.name===f.name})})),transport:R.transport.concat(J.transport)};
}

/* ---- talent (con il perk Talented i punti arrivano 5 livelli prima) ---- */
function off(){return S.o.tal?5:0}
// respec (build B/C): dal livello respec.at vale il secondo ordine, contato dal primo punto
function bAt(l){return CL.respec&&l>=CL.respec.at?CL.respec.build:CL.build}
function rankAt(l){var b=bAt(l),s={},n=Math.min(b.length,Math.max(0,l-T0+1+off()));for(var i=0;i<n;i++)s[b[i]]=(s[b[i]]||0)+1;return s}
function tEnc(l,fc){var s=rankAt(l);return TAL.trees.map(function(t,i){return ((fc&&fc[i])||t[2]).map(function(n){return n&&s[t[0]+'/'+n]||0}).join('').replace(/0+$/,'')}).join('-').replace(/-+$/,'')}
function tAt(l){var b=bAt(l),i=l-T0+off();return i>=0&&i<b.length?b[i]:null}

/* ---- click and go: pulsanti che portano sulla mappa ---- */
function mine(side){return !side||side===(RA.faction==='A'?1:2)}
// NPC più vicino della tua fazione, sullo stesso continente (sulla tela del sito i continenti sono affiancati: da Hillsbrad il Druid
// Trainer "più vicino" era su Zephras Isle); se lì non c'è, il più vicino in assoluto fuori da Zephras Isle (isola iniziale)
function contAt(x,y){var r=null;Object.keys(D.map.conts).forEach(function(k){var M=D.map.conts[k];if(x>=M.ox&&x<M.ox+M.w&&y>=M.oy&&y<M.oy+M.h)r=k});return r}
function near(list,x,y){var c=contAt(x,y),pick=function(same){var b=null,d=1e12;(list||[]).forEach(function(p){var pc=contAt(p[2],p[3]);if(!mine(p[1])||(same?pc!==c:pc==='zephras-isle'))return;var e=(p[2]-x)*(p[2]-x)+(p[3]-y)*(p[3]-y);if(e<d){d=e;b=p}});return b};return (c&&pick(true))||pick(false)}
function goBtn(label,x,y,z,pop){return '<button class="go" data-x="'+Math.round(x)+'" data-y="'+Math.round(y)+'" data-z="'+(z||6)+'" data-t="'+String(pop||label).replace(/"/g,'&quot;')+'">📍 '+label+'</button>'}
function npcBtn(p,label){return p?goBtn(label||p[0],p[2],p[3],6.25,'<b>'+(label||p[0])+'</b><br>'+p[0]):''}
function hubBtns(s){var x=s[2],y=s[3],h=goBtn(s[0],x,y,s[4],'<b>'+s[0]+'</b>');
 h+=npcBtn(near(D.map.trainers[S.c],x,y),CL.name+' Trainer')+npcBtn(near(D.map.fp,x,y),'Flight Master')+npcBtn(near(D.map.inn,x,y),'Inn');
 S.o.prof.forEach(function(p){h+=npcBtn(near(D.map.prof[pkey(p)],x,y),p+' Trainer')});return h}
function npcLinks(html,skip){var t=txt(html),h='',seen=skip||{};RT.quests.forEach(function(q){if(!seen[q[0]]&&t.indexOf(q[0])>-1){seen[q[0]]=1;h+=goBtn(q[0],q[2],q[3],6.25,'<b>'+q[0]+'</b><br>'+q[1])}});return h}
// milestone: {t, r?:[razze], f?:'A'|'H', n?:[[npc,x,y]]} → solo quelle della tua razza/fazione, con 📍 sugli NPC
// quest di un dungeon che il personaggio può fare (x.qa da QuestieDB: [fazione, razze, classi], 0 = tutte)
function qOk(x,n){var a=(x.qa||{})[EN(n)];return !a||((!a[0]||a[0]===RA.faction)&&(!a[1]||a[1].indexOf(S.r)>-1)&&(!a[2]||a[2].indexOf(S.c)>-1))}
function msFor(l){return [].concat(RT.milestones[l]||[],CL.milestones[l]||[],(FA.milestones&&FA.milestones[l])||[]).filter(function(m){return (!m.r||m.r.indexOf(S.r)>-1)&&(!m.f||m.f===RA.faction)&&(!m.c||m.c.indexOf(S.c)>-1)&&(!m.b||m.b.indexOf(CL.B?CL.B.id:'a')>-1)})}
function msBtns(m){var seen={},h=(m.n||[]).filter(function(n){return mine(n[3])}).map(function(n){seen[n[0]]=1;return goBtn(n[0],n[1],n[2],6.25,'<b>'+n[0]+'</b>')}).join('');return h+npcLinks(m.t,seen)}
function dgBtn(name,all){var n=EN(name.replace(/[★✔🟡]/g,'').trim()).toLowerCase(),d=D.map.dg.filter(function(x){return EN(x[0]).toLowerCase()===n||n.indexOf(EN(x[0]).toLowerCase())>-1||EN(x[0]).toLowerCase().indexOf(n)>-1})[0];if(!d)return '';return (all?D.map.dg.filter(function(x){return x[0]===d[0]}):[d]).map(function(x){return goBtn(x[6]&&all?x[6]:name,x[2],x[3],5.5,'<b>⚔ '+x[0]+'</b><br>Livelli '+x[1]+(x[6]?' · '+x[6]:''))}).join(' ')}
document.addEventListener('click',function(e){var b=e.target.closest('.go');if(!b)return;e.preventDefault();
 if(b.dataset.lv){S.L=+b.dataset.lv;renderLevel();return}
 if(b.dataset.sec){showTab('talent');$(b.dataset.sec).scrollIntoView({behavior:SM});return}
 if(b.dataset.dgm){DM.want=+b.dataset.dgm;S.dgm=D.dgmaps[DM.want].n;save();showTab('mappa');$('dgmh').scrollIntoView({behavior:SM});return}
 if(!MAPI.fly)return;if(S.tab!=='livello')showTab('mappa');$('lwrap').scrollIntoView({behavior:SM,block:'center'});MAPI.fly(+b.dataset.x,+b.dataset.y,+b.dataset.z,b.dataset.t)});

/* ---- attività per livello: usate da percorso e planner ---- */
function stepRange(i){var a=lv0(RT.steps[i][1]),n=RT.steps[i+1];return [i?a:1,n?Math.max(a,lv0(n[1])-1):MAXL]}
function stepAt(l){var k=0;RT.steps.forEach(function(s,i){if(lv0(s[1])<=l)k=i});return k}
// gradi delle profession (common.json profRanks: [livello, grado, skill da, skill max]); l'ultimo non è dal Trainer comune
function profTasks(l){var P=S.o.prof,R=C.profRanks,k=-1;R.forEach(function(x,i){if(x[0]===l)k=i});if(!P.length||k<0)return [];var a=esc(P.join(' e ')),r=R[k];
 if(!k)return ['Impara <b>'+a+'</b> dal Trainer ('+r[1]+', skill '+r[2]+'–'+r[3]+')'+(P.some(function(p){return /Mining|Herbalism|Skinning/.test(p)})?': raccogli lungo la rotta mentre fai quest.':'.')];
 return ['<b>'+a+'</b>: '+r[1]+' (skill '+r[2]+' → max '+r[3]+')'+(k<R.length-1?' dal Trainer.':'.')]}
function tasksFor(l,first){var t=[],sp=CL.spells.filter(function(x){return x[0]===l}),b=tAt(l);
 if(CL.respec&&l===CL.respec.at)t.push(['<b>Respec:</b> '+CL.respec.text,'<button class="go" data-sec="build">Calcolatore ›</button>']);
 if(b){var n=TAL.n[b];t.push([img(n[1])+'<b>Talent:</b> '+n[0]+' '+rankAt(l)[b]+'/'+n[2]+' <span class="note">'+(CL.why[n[0]]||'')+'</span>','<button class="go" data-sec="build">Calcolatore ›</button>'])}
 if(sp.length)t.push([img(sp[0][2])+'<b>Trainer:</b> '+sp.map(function(x){return x[1]}).join(', '),npcBtn(near(D.map.trainers[S.c],RT.steps[stepAt(l)][2],RT.steps[stepAt(l)][3]),CL.name+' Trainer')]);
 msFor(l).forEach(function(m){t.push([m.t,msBtns(m)])});
 profTasks(l).forEach(function(m){var s=RT.steps[stepAt(l)];t.push([m,S.o.prof.map(function(p){return npcBtn(ptrain(p,s[2],s[3],l>5),p+' Trainer')}).join('')])});
 if(l===10)t.push(['Le <b>Waylaid Crates</b> diventano utilizzabili (consegna: '+(FA.crates||'—')+')','']);
 // dungeon nella checklist: stesso giudizio della scheda Dungeon (niente "salta"), con il suo perché al posto delle note interne
 if(S.o.dg)FA.dungeons.forEach(function(d){var x=((D.dungeons||{}).dungeons||{})[EN(d[0].replace(/[★✔🟡]/g,'').trim()).replace(/^The /,'').toLowerCase()]||{},v=(x.v||{})[RA.faction];if(v&&v[0]==='skip')return;if(d[1]===l||(first&&d[1]<l&&d[2]>=l&&d[1]>=l-1))t.push(['⚔ <b>'+d[0]+'</b> ('+d[1]+'–'+d[2]+'): entra una volta, con tutte le quest.'+(v&&v[2]?' '+v[2]:''),dgBtn(d[0])])});
 return t}
// id della voce = capitolo + livello + posizione: uguale in tutte le lingue (i vecchi id, dal testo italiano, vengono convertiti)
var SEQ={};
function taskRow(t,l,key){var k=key+l,id=hash(k+':'+(SEQ[k]=(SEQ[k]||0)+1)),old=hash(key+t[0]),D0=S.done[CK];if(D0[old]&&old!==id){D0[id]=1;delete D0[old];save()}var on=!!D0[id];return '<div class="task'+(on?' ok':'')+'"><input type="checkbox" id="t'+id+'" data-id="'+id+'"'+(on?' checked':'')+'><label class="lv" for="t'+id+'">Liv. '+l+'</label><span class="tx"><label for="t'+id+'">'+t[0]+'</label>'+(t[1]?'<br>'+t[1]:'')+'</span></div>'}
document.addEventListener('change',function(e){var c=e.target;if(!c.dataset||!c.dataset.id)return;if(c.checked)S.done[CK][c.dataset.id]=1;else delete S.done[CK][c.dataset.id];save();c.parentNode.classList.toggle('ok',c.checked);progress()});

/* ---- scelta del personaggio e opzioni ---- */
function drawPick(){
 $('pkF').innerHTML=['A','H'].filter(function(f){return Object.keys(D.races).some(function(k){return D.races[k].faction===f})}).map(function(f){return '<button data-f="'+f+'" class="'+f+(RA.faction===f?' on':'')+'">'+FN[f]+'</button>'}).join('');
 $('pkR').innerHTML=Object.keys(D.races).filter(function(k){return D.races[k].faction===RA.faction}).map(function(k){var r=D.races[k];return '<button data-r="'+k+'"'+(k===S.r?' class="on" aria-pressed="true"':' aria-pressed="false"')+'><img loading="lazy" src="'+IC(r.icon)+'" alt="">'+r.name+'</button>'}).join('');
 $('pkInfo').innerHTML=pickInfo();drawPresets();
 $('pkC').innerHTML=RA.classes.map(function(k){var c=D.classes[k];return '<button data-c="'+k+'"'+(k===S.c?' class="on" aria-pressed="true"':' aria-pressed="false"')+(c?'':' disabled')+'><img loading="lazy" src="'+IC('classicon_'+k)+'" alt="">'+(c?c.name:k)+'</button>'}).join('');
 var R=D.routes[RA.start],T=transferFor(R),to=R.trunk==='kalimdor'?'eastern-kingdoms':'kalimdor',pick=D.profs&&D.profs.classPicks&&D.profs.classPicks[S.c]||'';
 var row=function(n,lab,btns,note){return '<div><div class="lab">'+n+' · '+lab+'</div><div class="opts">'+btns+'</div>'+(note?'<p class="note" style="margin:.3em 0 0">'+note+'</p>':'')+'</div>'};
 var b=function(k,v,on,label,dis){return '<button data-o="'+k+'" data-v="'+v+'"'+(on?' class="on" aria-pressed="true"':' aria-pressed="false"')+(dis?' disabled':'')+'>'+label+'</button>'};
 $('pkB').innerHTML=(D.classes[S.c].builds||[]).length>1?'<div class="lab">4 · Build</div><div class="bsel">'+bCards()+'</div>':'';
 $('pkO').innerHTML=row(5,'Percorso',b('x',0,!S.o.x,'Resta in '+CN[R.trunk])+b('x',1,!!S.o.x,T?'Passa in '+CN[to]:'Passa in '+CN[to]+' (in arrivo)',!T),T?(S.o.x?T.title+' · '+T.when:'Puoi spostarti in '+CN[to]+' dopo la zona iniziale: il percorso aggiunge quest, Flight Path e viaggi per arrivarci.'):'')+
  row(6,'Professions (max 2)',PROFS.map(function(p){var on=S.o.prof.indexOf(p[0])>-1;return '<button data-p="'+p[0]+'"'+(on?' class="on" aria-pressed="true"':' aria-pressed="false"')+'><img loading="lazy" src="'+IC(p[1])+'" alt="">'+p[0]+(pick.indexOf(p[0])>-1?' ★':'')+'</button>'}).join(''),pick?'★ consigliate per il '+CL.name+': '+pick:'')+
  row(7,'Dungeon',b('dg',1,S.o.dg,'Sì, con le quest')+b('dg',0,!S.o.dg,'No, solo quest all’aperto'))+
  row(8,'Perk Legacy “Talented”',b('tal',0,!S.o.tal,'Non ce l’ho')+b('tal',1,!!S.o.tal,'Ce l’ho: talent 5 livelli prima'))+
  row(9,'Zone consigliate',b('zn',1,!!S.o.zn,'Sì, nella scheda Percorso')+b('zn',0,!S.o.zn,'No, nascondile'))+
  (C.lateNote?'<p class="note" style="margin:.3em 0 0">'+C.lateNote+'</p>':'');
}
$('pg').addEventListener('click',function(e){if(e.target.closest('details.bwhy'))return;var b=e.target.closest('button');if(!b||b.disabled||b.closest('#pkO')&&!b.dataset.o&&!b.dataset.p)return;e.preventDefault();
 if(b.dataset.f&&b.dataset.f!==RA.faction){var r=Object.keys(D.races).filter(function(k){return D.races[k].faction===b.dataset.f});S.r=r.filter(function(k){return ok(k,S.c)})[0]||r[0]}
 if(b.dataset.r)S.r=b.dataset.r;if(b.dataset.c)S.c=b.dataset.c;
 if(b.dataset.o)S.o[b.dataset.o]=+b.dataset.v;
 if(b.dataset.bid)S.o.b[S.c]=b.dataset.bid;
 if(b.dataset.p){var P=S.o.prof,i=P.indexOf(b.dataset.p);if(i>-1)P.splice(i,1);else{P.push(b.dataset.p);if(P.length>2)P.shift()}}
 if(!ok(S.r,S.c))S.c=D.races[S.r].classes.filter(function(c){return D.classes[c]})[0];
 setHash();renderAll()});

/* ---- il tuo percorso: capitoli lineari con checklist ---- */
// voce "Prendi il Flight Path" di una capitale (già imparato in Forever)
var CAPFP=/Flight Path:\s*(<b>)?\s*(Stormwind|Ironforge|Darnassus|Orgrimmar|Thunder Bluff|Undercity)\b/;
function renderPath(){var h='';SEQ={};
 RT.steps.forEach(function(s,i){var r=stepRange(i),rows='',key=i+':';
  if(PT&&PT.steps.indexOf(s)>-1&&PT.steps.indexOf(s)===0)rows+=taskRow(['<b>Prima di partire:</b><ul>'+li(PT.unlocks)+'</ul>'+(PT.quests.length?'<b>Quest:</b><ul>'+li(PT.quests.map(function(q){return '<i>'+q[0]+'</i> – '+q[1]+', '+q[2]+' (liv. '+q[3]+'): '+q[4]}))+'</ul>':''),''],r[0],key);
  // in Forever i Flight Path delle capitali sono già imparati: niente voce (il numero della voce avanza lo stesso, così le spunte salvate restano al loro posto)
  var skip=function(l){SEQ[key+l]=(SEQ[key+l]||0)+1};
  if(s[7]){if(CAPFP.test('Flight Path: '+s[7]))skip(r[0]);else rows+=taskRow(['✈ Prendi il Flight Path: <b>'+s[7]+'</b>',npcBtn(near(D.map.fp,s[2],s[3]),'Flight Master')],r[0],key)}
  var fpn=s[7]?s[7].split(' (')[0]:'';
  for(var l=r[0];l<=r[1];l++)tasksFor(l,l===r[0]).forEach(function(t){if(fpn&&/Flight Path/i.test(t[0])&&txt(t[0]).indexOf(fpn)>-1)return;if(CAPFP.test(t[0])){skip(l);return}rows+=taskRow(t,l,key)}); // il Flight Path della tappa c'è già
  var cur=S.L>=r[0]&&S.L<=r[1],nxt=i===stepAt(S.L)+1;
  h+='<details class="chap'+(cur?' cur':'')+(nxt?' nxt':'')+'" data-i="'+i+'"'+(cur?' open':'')+'><summary><img loading="lazy" src="'+IC(s[5])+'" alt=""><span><b>'+(i+1)+'. '+s[0]+'</b><small>Livelli '+r[0]+(r[1]>r[0]?'–'+r[1]:'')+(PT&&PT.steps.indexOf(s)>-1?' · cambio continente':'')+'</small></span><span class="pct"></span></summary><div class="body"><p>'+s[6]+'</p><div class="btns" style="margin:6px 0">'+hubBtns(s)+'<button class="go" data-lv="'+r[0]+'">Sono qui</button></div>'+rows+'</div></details>'});
 $('chaps').innerHTML=h;progress()}
function progress(){var all=0,ok=0;[].forEach.call(document.querySelectorAll('#chaps .chap'),function(c){var t=c.querySelectorAll('input[data-id]'),d=c.querySelectorAll('input[data-id]:checked');all+=t.length;ok+=d.length;
  c.querySelector('.pct').textContent=d.length+'/'+t.length;c.classList.toggle('done',t.length>0&&d.length===t.length)});
 $('pgBar').style.transform='scaleX('+(all?ok/all:0)+')';$('pgTxt').textContent=ok+' di '+all+' cose fatte · '+RA.name+' '+CL.name+' '+CL.spec+(PT?' · '+PT.title:'')+(S.o.prof.length?' · '+S.o.prof.join(' + '):'')}

/* ---- planner per livello ---- */
function segAt(l){var a=RT.segments,b=null;a.forEach(function(s){if(l>=s[0]&&l<=s[1])b=s});return b||a.filter(function(s){return s[0]<=l}).pop()||a[0]}
// evidenzia nella scheda Dungeon quelli adatti al livello attuale
function dgNow(){[].forEach.call(document.querySelectorAll('#dlist .dg'),function(e){e.classList.toggle('now',!e.classList.contains('skip')&&S.L>=e.dataset.a-1&&S.L<=+e.dataset.b)})}
function renderLevel(){dgNow();
 S.L=Math.max(1,Math.min(MAXL,S.L));save();
 var L=S.L,z=segAt(L),s=rankAt(L),nx=tAt(L),si=stepAt(L),st=RT.steps[si];$('lvn').textContent=L;$('lvr').value=L;
 $('qgo').innerHTML=hubBtns(st)+(si?'<button class="go" data-lv="'+stepRange(si-1)[0]+'">‹ Tappa '+si+'</button>':'')+(si<RT.steps.length-1?'<button class="go" data-lv="'+stepRange(si+1)[0]+'">Tappa '+(si+2)+' ›</button>':'');
 var h='<div class="box"><b class="t">Zona · tappa '+(si+1)+' di '+RT.steps.length+'</b><div style="font:800 1.15rem Cinzel,serif;color:var(--ice)">'+z[2]+'</div><div class="note">'+z[3]+'</div><p style="margin:.4em 0 0">'+z[4]+'</p>'+npcLinks(z[4]+' '+st[6])+'</div>';
 // zone consigliate: quelle con più quest adatte alla tua razza e al tuo livello (dati del gioco); si toglie dalle opzioni
 var zr=S.o.zn&&D.zones?(D.zones.rec[S.r]||[])[L-1]||[]:[];
 if(zr.length)h+='<div class="box"><b class="t">Zone consigliate al livello '+L+'</b>'+zr.map(function(x){var q=D.zones.z[x[0]];return '<div class="zrec">'+goBtn(q[0],q[3],q[4],4)+'<small>Livelli '+q[1]+' · '+CN[q[2]]+' · <b>'+x[1]+'</b> quest adatte a te'+(z[2].indexOf(q[0])>-1?' · <span class="pill p-ok">nella tua tappa</span>':'')+'</small></div>'}).join('')+'<p class="note" style="margin:.4em 0 0">Le zone con più quest che puoi prendere adesso (dal livello '+Math.max(1,L-3)+' al '+(L+2)+'), dai dati del gioco. Si tolgono dalle opzioni del personaggio.</p></div>';
 h+='<div class="box"><b class="t">Talent a questo livello</b>';
 if(nx){var t=TAL.n[nx];h+='<div class="it">'+img(t[1])+'<div><b>'+t[0]+'</b> '+s[nx]+'/'+t[2]+'<small>'+(CL.why[t[0]]||t[3])+'</small></div></div><button class="go" data-sec="build">Vedi nel calcolatore ›</button>'}
 else h+='<p class="note">I talent iniziano al livello 10 (al 5 con il perk Talented).</p>';
 h+='</div>';
 var ns=CL.spells.filter(function(x){return x[0]===L});
 h+='<div class="box"><b class="t">Spell nuove dal Trainer</b>'+(ns.length?ns.map(function(x){return '<div class="it">'+img(x[2],'s')+'<div><b>'+x[1]+'</b><small>'+x[3]+'</small></div></div>'}).join('')+npcBtn(near(D.map.trainers[S.c],st[2],st[3]),CL.name+' Trainer più vicino'):'<p class="note">Nessuna spell nuova: '+(L%2?'aggiorna i Rank al prossimo livello pari.':'aggiorna i Rank dal Trainer.')+'</p>')+'</div>';
 var dg=FA.dungeons.filter(function(d){return L>=d[1]&&L<=d[2]});
 if(dg.length&&S.o.dg)h+='<div class="box"><b class="t">Dungeon nel range</b>'+dg.map(function(d){return dgBtn(d[0])}).join('')+'</div>';
 $('plan').innerHTML=h;
 var tl='';for(var l=1;l<=MAXL;l++){var it=[],b=tAt(l);if(b)it.push(img(TAL.n[b][1],'s')+' '+TAL.n[b][0]);
  CL.spells.filter(function(x){return x[0]===l}).forEach(function(x){it.push(x[1])});it=it.concat(msFor(l).map(function(m){return m.t}));if(!it.length)continue;
  tl+='<div class="ev'+(l<L?' done':l===L?' cur':'')+'"><span class="lv">Liv. '+l+'</span><span>'+it.join(' · ')+'</span></div>'}
 $('tl').innerHTML=tl;
 [].forEach.call(document.querySelectorAll('#chaps .chap'),function(c){var i=+c.dataset.i,r=stepRange(i),cur=L>=r[0]&&L<=r[1];c.classList.toggle('cur',cur);c.classList.toggle('nxt',i===si+1);if(cur)c.open=true});
 unsure();
 drawOrder();wfSet();if(MAPI.sync)MAPI.sync();
}
$('lvm').onclick=function(){S.L--;renderLevel()};
$('lvp').onclick=function(){S.L++;renderLevel()};
// lo slider manda molti input al secondo: un solo ridisegno per fotogramma (sul telefono renderLevel costa ~100 ms)
$('lvr').oninput=function(){S.L=+this.value;if(!LVQ)LVQ=requestAnimationFrame(function(){LVQ=0;renderLevel()})};var LVQ=0;

/* ---- talent: ordine + calcolatore di wowforever.be ---- */
function drawOrder(){
 var g=[],cnt={},o='',f=T0-off();
 var R=CL.respec,push=function(b,lv){if(lv>MAXL)return;if(g.length&&g[g.length-1].k===b&&!g[g.length-1].rs){g[g.length-1].n++;g[g.length-1].to=lv}else g.push({k:b,n:1,from:lv,to:lv})};
 CL.build.forEach(function(b,i){if(!R||f+i<R.at)push(b,f+i)});
 // respec: i punti fino al livello del respec si rimettono tutti insieme, poi uno per livello
 if(R){var m=g.push({rs:1,from:R.at});R.build.forEach(function(b,i){var lv=Math.max(R.at,f+i),x=lv===R.at&&g.slice(m).filter(function(y){return y.k===b})[0];if(x)x.n++;else push(b,lv)})}
 g.forEach(function(x){if(x.rs){cnt={};o+='<button type="button" class="o rs'+(S.L>x.from?' past':S.L===x.from?' cur':'')+'" data-lv="'+x.from+'"><span><b>Respec · liv. '+x.from+'</b>'+R.text.charAt(0).toUpperCase()+R.text.slice(1)+'</span></button>';return}cnt[x.k]=(cnt[x.k]||0)+x.n;var a=x.from,e=x.to,t=TAL.n[x.k];
  o+='<button type="button" class="o'+(S.L>e?' past':'')+(S.L>=a&&S.L<=e?' cur':'')+'" data-lv="'+a+'"'+(S.L>=a&&S.L<=e?' aria-current="step"':'')+'>'+img(t[1],'s')+'<span><b>'+t[0]+'</b>'+cnt[x.k]+'/'+t[2]+' · liv. '+(a===e?a:a+'–'+e)+'</span></button>'});
 $('order').innerHTML=o;
}
$('order').addEventListener('click',function(e){var b=e.target.closest('.o');if(b){S.L=+b.dataset.lv;renderLevel()}});
// Calcolatore wowforever.be a 380 px: alberi a y=763/1297/1832 (alti 512) (misurato il 1/11/2026, uguale per tutte le classi).
// ponytail: offset fissi; se il sito cambia impaginazione, c'è il pulsante "Tutti e 3 i talent tree".
// La pagina legge ?t= solo all'apertura: due iframe (il vecchio resta visibile finché il nuovo è pronto), un caricamento alla volta, solo se visibile.
var WF={mode:'tree',want:'',shown:null,loading:null,t:null,to:null,vis:false},WFY=[763,1297,1832];
var wfBox=$('wfBox'),wfF=[].slice.call(wfBox.querySelectorAll('iframe')),wfA=0,wfBadge=wfBox.querySelector('.wait');
function wfUrl(enc){return 'https://wowforever.be/it/talents/'+S.c+'/'+(enc?'?t='+enc:'')}
// "Tutti e 3": la pagina caricata larga 1100 px mette gli alberi affiancati (riga a x=30, y=452, 1029×512, uguale per tutte le classi): ritaglio quella riga e la rimpicciolisco.
function wfFit(){var W=wfBox.parentNode.clientWidth||380,all=WF.mode==='all',c=all?[22,444,1045,528]:[0,WFY[CL.treeIndex],380,520],s=Math.min(1,W/c[2]);
 wfBox.style.width=Math.round(c[2]*s)+'px';wfBox.style.height=Math.round(c[3]*s)+'px';
 wfF.forEach(function(f){f.style.width=(all?1100:380)+'px';f.style.height=(all?1400:2600)+'px';f.style.transform='scale('+s+') translate('+(-c[0])+'px,'+(-c[1])+'px)'})}
// iframe solo dopo il consenso: wowforever.be salva i cookie di Google Analytics
var wfOk=$('wfOk'),wfNo=$('wfNo');wfNo.hidden=store('wfcCk')!=='1';
wfOk.querySelector('button').onclick=function(){store('wfcCk','1');wfOk.hidden=true;wfNo.hidden=false;wfLoad()};
wfNo.onclick=function(e){e.preventDefault();store('wfcCk','0');location.reload()};
function wfLoad(){if(!WF.vis||WF.loading!==null||WF.want===WF.shown)return;if(store('wfcCk')!=='1'){wfOk.hidden=false;wfBadge.hidden=true;return}
 var u=WF.want,f=wfF[1-wfA];WF.loading=u;wfBadge.textContent='Carico il talent tree…';wfBadge.hidden=false;
 clearTimeout(WF.to);WF.to=setTimeout(function(){if(WF.loading===u){WF.loading=null;wfBadge.textContent='wowforever.be non risponde: tocca “Apri ↗”'}},15000);
 f.onload=function(){if(WF.loading!==u)return;f.style.visibility='visible';wfF[wfA].style.visibility='hidden';wfA=1-wfA;WF.shown=u;WF.loading=null;wfBadge.hidden=true;wfLoad()};
 f.src=u}
// albero cambiato e wowforever.be ancora vecchio (TAL.fc): niente iframe, «Apri ↗» porta al calcolatore di foreverchanges.pro (non si può incorporare)
function wfSet(){var lv=Math.max(T0-off(),S.L),fc=!!TAL.fc;$('wfLv').textContent=lv;
 ['wfBox','wfModes','wfNote'].forEach(function(i){$(i).style.display=fc?'none':''});$('fcNote').style.display=fc?'':'none';
 if(fc){$('wfLink').href='https://foreverchanges.pro/talents/'+S.c+'?b='+tEnc(lv,TAL.fc)+'&l='+lv;return}
 var u=wfUrl(tEnc(lv));$('wfLink').href=u;
 WF.want=u;clearTimeout(WF.t);WF.t=setTimeout(wfLoad,WF.shown?700:0)}
if('IntersectionObserver' in window)new IntersectionObserver(function(es){WF.vis=es[0].isIntersecting;wfLoad()},{rootMargin:'400px'}).observe(wfBox);else WF.vis=true;
$('wfm').onclick=function(){S.L=Math.max(T0-off(),S.L-1);renderLevel()};
$('wfp').onclick=function(){S.L=Math.max(T0-off(),S.L)+1;renderLevel()};
$('wfModes').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;WF.mode=b.dataset.m;
 [].forEach.call(this.children,function(c){c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',c===b)});wfFit()});
addEventListener('resize',wfFit);

/* ---- sezioni che dipendono da razza, classe e opzioni ---- */
function renderClass(){
 var tree=TAL.trees[CL.treeIndex][1];
 $('bTitle').textContent='Talents: '+CL.spec+' 1–'+MAXL;$('bSum').innerHTML='<b>Scelta:</b> '+CL.summary;
 $('wfLab').textContent=tree+' talent tree al livello';$('wfTreeBtn').textContent=tree+' talent tree';
 $('bCmp').innerHTML='<tr><th>Fonte</th><th>Segnale di qualità</th><th>10–19</th><th>20</th><th>21–30</th></tr>'+CL.compare.map(function(r){return '<tr><td>'+r.source+'</td><td>'+r.signal+'</td><td>'+r.l10_19+'</td><td>'+r.l20+'</td><td>'+r.l21_30+'</td></tr>'}).join('');
 $('bAlt').innerHTML=CL.alternatives.map(function(a){return '<details><summary>'+a.title+'</summary>'+a.html+'</details>'}).join('');
 $('rotc').innerHTML=CL.rotation.map(function(r){return '<div class="rc"><h4>'+r.title+'</h4><div class="seq">'+r.seq.map(function(x,i){return (i?'<i>→</i>':'')+'<span class="it" style="margin:0">'+img(x[0],'s')+'<small style="color:var(--tx)">'+x[1]+'</small></span>'}).join('')+'</div><p class="note" style="margin:0">'+r.text+'</p></div>'}).join('');
 $('rotn').innerHTML=CL.rotNotes.map(function(a){return '<details><summary>'+a.title+'</summary>'+a.html+'</details>'}).join('')+(CL.stats?'<details><summary>Stats e weapon</summary><p>'+CL.stats+'</p></details>':'')+(CL.forever&&CL.forever.length?'<details><summary>Novità di Forever ★ per la classe</summary><ul>'+li(CL.forever)+'</ul></details>':'');
 $('spells').innerHTML=CL.spells.filter(function(x){return x[0]<=MAXL}).map(function(x){return card(x[2],x[1],x[3],'<span class="pill p-ok">Liv. '+x[0]+'</span>')}).join('')+
  CL.talentSpells.filter(function(x){return x[0]<=MAXL}).map(function(x){return card(x[2],x[1],x[3],'<span class="pill p-new">Liv. '+x[0]+'</span>')}).join('');
 // razza
 var cr=CL.races[S.r]||CL.races[S.r.replace(/_[ah]$/,'')];
 $('rTitle').textContent='Razza: '+RA.name;
 $('rBody').innerHTML=(cr?'<div class="callout g"><b>'+RA.name+' '+CL.name+':</b> '+cr+'</div>':'')+'<div class="grid">'+RA.racials.map(function(r){return card(r[1],r[0],r[2])}).join('')+'</div>'+(RA.tips?'<p class="note">'+RA.tips+'</p>':'')+
  '<details><summary>Le altre razze per '+CL.name+'</summary><ul>'+Object.keys(CL.races).filter(function(k){return D.races[k]&&k!==S.r}).map(function(k){return '<li><b>'+D.races[k].name+'</b> ('+FN[D.races[k].faction]+'): '+CL.races[k]+'</li>'}).join('')+'</ul></details>';
 // viaggi
 $('vFp').innerHTML='<tr><th>#</th><th>Flight path</th><th>Flight Master</th><th>Quando</th></tr>'+RT.flights.map(function(f,i){return '<tr><td>'+(i+1)+'</td><td><b>'+f.name+'</b></td><td>'+(f.master||'—')+(f.way?' <code>/way '+f.way+'</code>':'')+'</td><td>'+(f.when||'')+'</td></tr>'}).join('');
 $('vCards').innerHTML=(PT?'<div class="card"><h3>'+PT.title+'</h3><p>'+PT.when+'</p><ul>'+li(PT.unlocks)+'</ul>'+(PT.pros?'<p class="note"><b>Pro:</b> '+PT.pros+'<br><b>Contro:</b> '+PT.cons+'</p>':'')+'</div>':'')+
  '<div class="card"><h3>Tram, Boat, Zeppelin</h3><ul>'+li(RT.transport.concat(FA.transport||[]))+'</ul></div>'+(CL.travel?'<div class="card"><h3>Perk del '+CL.name+'</h3>'+CL.travel+'</div>':'');
 // bag
 $('bagt').innerHTML='<tr><th>Liv.</th><th>Bag</th><th>Slot</th><th>Come</th></tr>'+RT.bags.map(function(b){return '<tr><td>'+b.lvl+'</td><td><b>'+b.name+'</b></td><td>'+b.slots+'</td><td>'+b.how+'</td></tr>'}).join('')+C.bagsCommon.map(function(b){return '<tr><td>'+b.join('</td><td>')+'</td></tr>'}).join('');
 renderProf();
 // crates
 $('crc').innerHTML='<p>'+C.crates+'</p><ul>'+li(C.cratesList.concat(FA.crates?['Consegna: <b>'+FA.crates+'</b>']:[]))+'</ul>';
 // camping
 $('campT').textContent='Priorità per il '+CL.name;
 $('camp').innerHTML=CL.camp.map(function(c,i){return card(c[2],c[0],c[3],'<span class="note">· '+c[1]+'</span>'+(i<3?' <span class="pill p-ok">priorità '+(i+1)+'</span>':''))}).join('');
 // dungeon
 // scheda Dungeon: una scheda apribile per dungeon (D.dungeons da data/dungeons.json), giudizio per la tua fazione, quest tue e della tua classe
 var DG=D.dungeons||{dungeons:{},general:[]},fk=RA.faction,ql=function(a,x,d){return a.map(function(q){var p=(x.qp||{})[(q.k||'C')+'|'+EN(q[0])];return '<li><b>'+q[0]+'</b> · '+q[q.length-1]+(p?' '+goBtn(p[2],p[0],p[1],6.25,'<b>'+q[0]+'</b><br>'+p[2]):p===0?' '+dgBtn(d[0]):'')+'</li>'}).join('')},
  // boss in ordine, ognuno con il suo consiglio (il consiglio che nomina il boss); quelli che non nominano un boss vanno in "In generale"
  // x.tb: per ogni consiglio il numero del boss che nomina (-1 = in generale), calcolato da build.js sui nomi inglesi
  bl=function(x){var tb=x.tb||[],li=(x.b||[]).map(function(b,bi){var n=b.replace(/\s*\(.*$/,''),t=(x.t||[])[tb.indexOf(bi)];return '<li>'+(t||'<b>'+b+'</b>')+(t&&b!==n?' <span class="note">'+b.slice(n.length).trim()+'</span>':'')+'</li>'}).join(''),
   rest=(x.t||[]).filter(function(t,i){return !(tb[i]>=0)});return (li?'<h4>Boss, in ordine: cosa fare</h4><ol>'+li+'</ol>':'')+(rest.length?'<h4>In generale</h4><ul>'+rest.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>':'')};
 $('dgen').innerHTML='<b class="t">Come conviene farli</b><ul>'+DG.general.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>'+(DG.glossary?'<p class="note">'+DG.glossary+'</p>':'');
 var dk=function(d){return EN(d[0].replace(/[★✔🟡]/g,'').trim()).replace(/^The /,'').toLowerCase()},dx=function(d){return DG.dungeons[dk(d)]||{}},sk=function(d){var v=(dx(d).v||{})[fk];return v&&v[0]==='skip'?1:0};
 $('dlist').innerHTML=FA.dungeons.filter(function(d){return d[1]<=MAXL+2}).sort(function(a,b){return sk(a)-sk(b)||a[1]-b[1]}).map(function(d){var x=dx(d),v=(x.v||{})[fk],q=x.q||{},
   tag=function(a,k){return (a||[]).map(function(c){var o=c.slice();o.k=k;return o})},mq=tag(q[fk],fk).concat(tag(q.N,'N')).filter(function(c){return qOk(x,c[0])}),cq=(q.C||[]).filter(function(c){return c[1]===S.c&&qOk(x,c[0])}),V={go:['p-ok','✔ Vai'],opt:['p-wa','🟡 Facoltativo'],skip:['p-bad','✖ Salta']}[v&&v[0]];
  return '<details class="dg'+(v&&v[0]==='skip'?' skip':'')+'" data-a="'+d[1]+'" data-b="'+d[2]+'"><summary><span><b>'+d[0]+'</b><small>Livelli '+d[1]+'–'+d[2]+' · '+d[3]+'</small></span>'+(V?'<span class="pill '+V[0]+'">'+V[1]+(v[1]?' '+v[1]:'')+'</span>':'')+'</summary>'+
   (v&&v[2]?'<p><b>'+v[2]+'</b></p>':'')+(x.e?'<p>📍 '+x.e+' '+dgBtn(d[0],1)+' '+dgmBtn(dk(d))+'</p>':'<p>'+dgBtn(d[0],1)+' '+dgmBtn(dk(d))+'</p>')+(x.k&&x.k[fk]?'<p>🔑 <b>Chiave:</b> '+x.k[fk]+'</p>':'')+
   (mq.length||cq.length?'<h4>Prima di entrare, prendi le quest</h4><ul class="dq">'+ql(mq,x,d)+ql(cq,x,d)+'</ul>':'')+bl(x)+
   '</details>'}).join('');
 dgNow();
 // fonti
 $('srct').innerHTML='<tr><th>Fonte</th><th>Data / segnale</th><th>Cosa ho preso</th></tr>'+CL.sources.concat(FA.sources,C.sources,D.profs?D.profs.sources:[],D.alts?D.alts.sources:[]).map(srcRow).join('');
 // testata
 document.title=RA.name+' '+CL.name+' '+CL.spec+' – Forever Pathfinder';document.documentElement.style.setProperty('--cc',CL.color||'var(--ice)');
 $('hsub').innerHTML='Guida leveling 1–'+MAXL+' per WoW: Forever · '+FN[RA.faction]+' · <b>'+C.version+'</b> · '+C.updated;
 $('herobg').innerHTML=RT.hero.map(function(u){return '<img src="'+u+'" alt="">'}).join('');
 var vi=document.querySelector('.visits img');vi.onerror=function(){vi.outerHTML='Contatore visite bloccato da un adblock: <a href="'+vi.dataset.src+'" target="_blank" rel="noopener">aprilo qui</a>'};if(!navigator.webdriver)vi.src=vi.dataset.src;
 $('foot').textContent='Guida personale · Forever Pathfinder · '+C.version+' ('+C.updated+'). Non affiliata a Blizzard. Icone © Blizzard via Wowhead.';
 $('lvr').max=MAXL;$('tlsum').textContent='Tutto il percorso 1–'+MAXL+' in una riga temporale';
 wfFit(); // l'iframe si ricarica solo se cambia l'indirizzo (classe, build, livello): wfLoad confronta WF.want con WF.shown
}

/* ---- professioni e alt ---- */
var PSEC=['Cooking','First Aid','Fishing'],PCUR;
function pby(n){return (D.profs?D.profs.professions:[]).filter(function(p){return p.name===n})[0]}
// trainer della profession più vicino; adv = per un grado dopo Apprentice (niente trainer che insegnano solo Apprentice)
// adv: true = dopo Apprentice; 2/3/4 = grado da imparare (Journeyman, Expert, Artisan): solo chi lo insegna (trainerMax, dai dati del gioco via Twinmap), se c'è
function ptrain(p,x,y,adv){var q=pby(p),ap=adv&&q&&q.apprentice||[],tm=q&&q.trainerMax,L=(D.map.prof[pkey(p)]||[]).filter(function(t){return ap.indexOf(t[0])<0});
 if(tm&&adv>1){var K=L.filter(function(t){return (tm[t[0]]||0)>=adv});if(K.length)L=K}return near(L,x,y)}
var RANKN={Journeyman:2,Expert:3,Artisan:4};
function renderProf(){var P=CL.professions,X=D.profs;
 $('profc').innerHTML='<div class="card"><h3>Main: gold subito</h3><p>'+(P.gold||C.profGold)+'</p></div><div class="card"><h3>Main: più forza in leveling</h3><p>'+P.power+'</p></div><div class="card"><h3>Il consiglio per il '+CL.name+'</h3><p>'+P.advice+(X&&X.classPicks&&X.classPicks[S.c]?'<br>'+X.classPicks[S.c]:'')+'</p></div>';
 renderAlt();if(!X){$('profP').innerHTML=$('profx').innerHTML='';return}
 // pulsanti: le 2 scelte nelle opzioni del personaggio e le secondarie (senza scelta: tutte); S.o.pv = quella aperta, S.o.ps = skill per profession
 var sel=S.o.prof,ps=X.professions,list=sel.length?sel.concat(PSEC):ps.map(function(p){return p.name}),cur=PCUR=pby(S.o.pv)?S.o.pv:list[0];
 if(list.indexOf(cur)<0)list=list.concat([cur]);
 var p=pby(cur),sk=Math.max(1,Math.min(300,+S.o.ps[cur]||1)),st=RT.steps[stepAt(S.L)],found=false,rt=p.route||[],tot={},keys=[],
  pill=function(n){return '<button type="button" data-pv="'+n+'"'+(n===cur?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+img(pby(n).icon)+n+(sel.indexOf(n)>-1?' ★':'')+'</button>'},
  tb=function(adv){return npcBtn(ptrain(cur,st[2],st[3],adv),cur+' Trainer')},
  rk=function(r){var how=(p.rankHow||{})[r[1]],cap=sk===r[0],t=how?null:ptrain(cur,st[2],st[3],RANKN[r[1]]);
   // al cap del grado: la riga si accende e dice da chi andare (il trainer più vicino che insegna questo grado)
   return '<li class="rk'+(sk>r[0]?' past':cap?' cur':sk>=r[3]?' due':'')+'"><span class="rg">'+r[0]+'</span><div>📜 Impara <b>'+r[1]+'</b> prima di '+r[0]+' <span class="note">· liv. '+r[2]+', skill '+r[3]+'</span>'+(cap?' <span class="pill p-here">sei al cap: vai a impararlo</span>':'')+(how?'<br><span class="note">Si impara con '+how+'</span>':t?'<br><span class="note">Trainer: </span>'+npcBtn(t):'')+'</div></li>'},
  steps=function(rt,rank){var o=rank?'<li class="rk'+(sk>1?' past':'')+'"><span class="rg">1</span><div>📜 Impara <b>Apprentice</b> (skill fino a 75) '+tb(false)+'</div></li>':'',ri=0;found=false;
   rt.forEach(function(s){if(rank)while(ri<X.ranks.length&&s[1]>X.ranks[ri][0])o+=rk(X.ranks[ri++]);
    var c=sk>=s[1]?'past':found?'':(found=true,'cur');
    o+='<li class="'+c+'"><span class="rg">'+s[0]+'–'+s[1]+'</span><div>'+img(s[4],'s')+' <b>'+s[2]+'</b>'+(s[5]?' <span class="pill">'+s[5]+'×</span>':'')+(c==='cur'?' <span class="pill p-here">sei qui</span>':'')+
     (s[6].length?'<br><span class="note">'+s[6].map(function(m){return m[0]+'× '+(m[3]?img(m[3],'s')+' ':'')+m[1]+(m[4]?' (vendor)':'')}).join(', ')+'</span>':'')+(s[7]?'<br><span class="note">📍 '+s[7]+'</span>':'')+'</div></li>'});
   return '<ol class="proute">'+o+'</ol>'};
 // lista della spesa: materiali dei passi che restano da fare (fusione compresa)
 rt.concat(p.alt||[]).forEach(function(s){if(s[1]>sk)s[6].forEach(function(m){if(!tot[m[1]]){tot[m[1]]=[0,m[4],m[3]];keys.push(m[1])}tot[m[1]][0]+=m[0]})});
 $('profP').innerHTML='<div class="pick"><div class="opts">'+list.map(pill).join('')+'</div></div>'+(sel.length?'':'<p class="note">Non hai ancora scelto le profession: sceglile nelle opzioni del personaggio (👥 Personaggi). Intanto puoi guardarle tutte.</p>')+
  '<div class="card"><h3>'+img(p.icon,'s')+' '+p.name+' <span class="note">· '+({gathering:'raccolta',crafting:'crafting',secondary:'secondaria'}[p.type]||p.type)+'</span></h3>'+
  '<div class="lvctl pskill"><button type="button" data-ps="-1" aria-label="Fascia prima">‹</button><label>Skill <input type="number" id="psk" min="1" max="300" inputmode="numeric" value="'+sk+'"></label><button type="button" data-ps="1" aria-label="Fascia dopo">›</button><span class="note">la tua skill attuale: si salva per questo personaggio</span></div>'+
  steps(rt,true)+(p.alt?'<h3>'+p.altTitle+'</h3>'+steps(p.alt,false):'')+'<p class="note">'+X.routeSource+'</p></div>'+
  (keys.length?'<details><summary>Lista della spesa da '+sk+' a 300</summary><ul>'+keys.sort().map(function(k){return '<li>'+tot[k][0]+'× '+(tot[k][2]?img(tot[k][2],'s')+' ':'')+k+(tot[k][1]?' <span class="note">(vendor)</span>':'')+'</li>'}).join('')+'</ul></details>':'')+
  '<details><summary>Novità di Forever, camp e gold</summary>'+(p.forever&&p.forever.length?'<ul>'+li(p.forever)+'</ul>':'')+(p.camp?'<p><b>Camping:</b> '+p.camp+'</p>':'')+'<p><b>Gold:</b> '+p.gold+'</p>'+(p.pairs&&p.pairs.length?'<p><b>Si abbina con:</b> '+p.pairs.join(', ')+'</p>':'')+(p.skillByLevel?'<p><b>Trainer e cap:</b> '+p.skillByLevel+'</p>':'')+
  (p.recipes&&p.recipes.length?'<div class="wrap"><table><tr><th>Item / recipe</th><th>Skill</th><th>Perché</th></tr>'+p.recipes.map(function(r){return '<tr><td>'+r.join('</td><td>')+'</td></tr>'}).join('')+'</table></div>':'')+(p.tips&&p.tips.length?'<ul>'+li(p.tips)+'</ul>':'')+'</details>';
 $('profx').innerHTML='<h3>Tutte le profession</h3><div class="pick"><div class="opts">'+ps.map(function(q){return pill(q.name)}).join('')+'</div></div><p class="note">Tocca una profession per vederne il percorso; quelle del personaggio si scelgono nelle opzioni (👥 Personaggi).</p>'+
  '<h3>Le coppie migliori</h3><div class="wrap card"><table><tr><th>Coppia</th><th>Per chi</th><th>Perché</th><th>Fonti</th></tr>'+X.pairs.map(function(p){return '<tr><td><b>'+p.pair+'</b></td><td>'+p.for+'</td><td>'+p.why+'</td><td class="note">'+(p.signal||'')+'</td></tr>'}).join('')+'</table></div>'+
  (X.plan&&X.plan.length?'<h3>Come livellarle mentre livelli</h3><div class="card"><ol>'+li(X.plan)+'</ol></div>':'')+
  (X.gold&&X.gold.length?'<h3>Gold</h3><div class="card"><ul>'+li(X.gold)+'</ul></div>':'')+
  '<div class="btns"><button class="btn" type="button" onclick="showTab(\'alt\')">Guida agli alt: cosa far fare all’alt ›</button></div>';
}
// pulsanti della scheda: profession da aprire, fascia prima/dopo (‹ ›: inizio della fascia), skill scritta a mano
$('prof').addEventListener('click',function(e){var b=e.target.closest('button[data-pv],button[data-ps]');if(!b)return;
 if(b.dataset.pv){S.o.pv=b.dataset.pv;if(b.closest('#profx'))$('profP').scrollIntoView({behavior:SM,block:'start'})}
 else{var sk=+S.o.ps[PCUR]||1,bs=pby(PCUR).route.map(function(s){return s[0]}).concat([300]);
  S.o.ps[PCUR]=+b.dataset.ps>0?(bs.filter(function(v){return v>sk})[0]||300):(bs.filter(function(v){return v<sk}).pop()||1)}
 save();renderProf()});
$('prof').addEventListener('change',function(e){if(e.target.id!=='psk')return;S.o.ps[PCUR]=Math.max(1,Math.min(300,parseInt(e.target.value)||1));save();renderProf()});

/* ---- guida alt (data/alts.json; prima versione in profs.json) ---- */
// chi alimenta chi: gathering → crafting che ne usa i materiali, e viceversa (Tailoring/Enchanting si aiutano: stoffa e disenchant)
var FEED={Mining:['Blacksmithing','Engineering'],Herbalism:['Alchemy'],Skinning:['Leatherworking'],Blacksmithing:['Mining'],Engineering:['Mining'],Alchemy:['Herbalism'],Leatherworking:['Skinning'],Tailoring:['Enchanting'],Enchanting:['Tailoring']};
// una profession per ciascuna del main, poi le seconde scelte
// scheda Alt: classifica dei migliori alt con criteri e fonti dichiarati (alts.json → rank), indipendente dal main,
// e piano dell'alt (classe, razza, lavori) salvato a parte dai personaggi in P.alt
var TIER={S:4,A:3,B:2,C:1,D:0},GATHER=['Herbalism','Mining','Skinning'];
function altRank(R){var T=R.tiers||{},o=R.order||[];return Object.keys(T).filter(function(c){return D.classes[c]}).map(function(c){return {c:c,t:T[c],s:T[c].reduce(function(a,x){return a+TIER[x]},0)/T[c].length,o:o.indexOf(c)}}).sort(function(x,y){return y.s-x.s||x.o-y.o})}
function renderAlt(){var A=D.alts||{},R=A.rank||{},L=altRank(R),pa=P.alt=P.alt||{prof:[]},M={},X={};
 (A.altClasses||[]).forEach(function(c){M[c['class']]=c});(A.altRaces||[]).forEach(function(r){X[r.race]=r});
 var VO=R.voters||[],tiers=function(t){return t.map(function(x,i){return '<span class="tier t'+x+'" title="'+(VO[i]||'')+'">'+x+'</span>'}).join('')};
 $('altCrit').innerHTML=(R.criteria||'')+' <span class="srcs">'+(R.sources||[]).map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+s[0]+'</a>'}).join(' · ')+'</span>';
 $('altRank').innerHTML='<ol class="arank">'+L.map(function(x,i){var c=M[x.c]||{},pr=(R.profs||{})[x.c]||[];
  return '<li><button type="button" data-ac="'+x.c+'"'+(pa.c===x.c?' class="on" aria-pressed="true"':' aria-pressed="false"')+'><b class="n">'+(i+1)+'</b>'+img('classicon_'+x.c)+'<span class="w"><span class="h"><b>'+D.classes[x.c].name+'</b>'+tiers(x.t)+'</span><small>'+(c.role||'')+'</small>'+(pr.length?'<small>Lavori: '+pr[0]+' + '+pr[1]+'</small>':'')+'</span></button></li>'}).join('')+'</ol>';
 $('altPlan').innerHTML=altPlan(A,R,L,pa,M,X);
 var Lg=A.legacy||{},ul=function(a,ol){return a&&a.length?'<'+(ol?'ol':'ul')+'>'+li(a)+'</'+(ol?'ol':'ul')+'>':''},fold=function(t,body){return body?'<details><summary>'+t+'</summary>'+body+'</details>':''};
 $('altx').innerHTML=
  fold('Il primo alt, passo per passo',ul(A.firstAlt,1))+fold('Livellare l’alt più in fretta',ul(A.faster))+
  fold('Legacy: cosa resta all’account',(Lg.how?ul(Lg.how):'')+((Lg.perks||[]).length?'<div class="wrap"><table><tr><th>Perk</th><th>Effetto</th><th>Costo</th><th>Note</th></tr>'+Lg.perks.map(function(r){return '<tr><td><b>'+r[0]+'</b></td><td>'+r[1]+'</td><td>'+(r.length>3?r[2]:'')+'</td><td>'+(r.length>3?r[3]:r[2]||'')+'</td></tr>'}).join('')+'</table></div>':''))+
  fold('Lavori: main → alt',(A.complements||[]).length?'<div class="wrap"><table><tr><th>Main</th><th>Alt</th><th>Perché</th></tr>'+A.complements.map(function(c){return '<tr><td><b>'+c.main+'</b></td><td><b>'+c.alt+'</b></td><td>'+c.why+'</td></tr>'}).join('')+'</table></div>':'')+
  fold('Tutte le classi come alt',altClasses(A))+fold('Tutte le razze come alt',altRaces(A))+
  fold('Bank alt',ul(A.bankAlt))+fold('Alt per il crafting',ul(A.craftAlts||A.craftAlt))+fold('Errori da evitare',ul(A.mistakes))+fold('Consigli',ul(A.tips))}
// piano dell'alt: classe dalla classifica, poi razza (★ consigliata per la classe) e 2 lavori (★ coppia consigliata), poi il giudizio
function altPlan(A,R,L,pa,M,X){var c=pa.c;if(!c||!D.classes[c])return '<p class="note">Tocca una classe nella classifica qui sopra: qui scegli razza e lavori e vedi se la combinazione funziona.</p>';
 var K=D.classes[c],rs=Object.keys(D.races).filter(function(r){return D.races[r].classes.indexOf(c)>-1}),best=rs.filter(function(r){return X[r]&&(X[r].bestFor||[]).indexOf(c)>-1}),
  sug=(R.profs||{})[c]||[],pf=pa.prof=(pa.prof||[]).filter(function(p){return PROFS.some(function(x){return x[0]===p})}),pos=L.map(function(x){return x.c}).indexOf(c),x=L[pos],m=M[c]||{};
 if(pa.r&&rs.indexOf(pa.r)<0)pa.r=null;
 var bt=function(k,v,on,label,star){return '<button type="button" '+k+'="'+v+'" aria-pressed="'+!!on+'"'+(on?' class="on"':'')+'>'+label+(star?' ★':'')+'</button>'};
 var h='<div class="pick"><div><div class="lab">Razza <span class="note">★ = consigliata per il '+K.name+'</span></div><div class="opts">'+rs.map(function(r){return bt('data-ar',r,pa.r===r,img(D.races[r].icon)+D.races[r].name,best.indexOf(r)>-1)}).join('')+'</div></div>'+
  '<div><div class="lab">Lavori (2) <span class="note">★ = coppia consigliata per il '+K.name+'</span></div><div class="opts">'+PROFS.map(function(p){return bt('data-ap',p[0],pf.indexOf(p[0])>-1,img(p[1])+p[0],sug.indexOf(p[0])>-1)}).join('')+'</div></div></div>';
 // giudizio: ✔ quando la scelta segue i criteri, 🟡 quando no (con l'alternativa)
 var ok=function(y,t){return '<li>'+(y?'✔ ':'🟡 ')+t+'</li>'},o=[];
 o.push(ok(pos<3,'<b>Classe:</b> '+(pos+1)+'ª su '+L.length+' nella classifica ('+x.t.map(function(v,i){return ((R.voters||[])[i]||'')+' '+v}).join(', ')+'). '+(m.leveling||'')));
 if(m.role)o.push('<li>➕ <b>Porta all’account:</b> '+m.role+'.'+((m.why||[]).length?' '+m.why[0]:'')+'</li>');
 o.push(pa.r&&!best.length?'<li>✔ <b>Razza:</b> '+D.races[pa.r].name+'. Le fonti non indicano una razza migliore per il '+K.name+'.'+(X[pa.r]&&X[pa.r].why&&X[pa.r].why[0]?' '+X[pa.r].why[0]:'')+'</li>':pa.r?ok(best.indexOf(pa.r)>-1,'<b>Razza:</b> '+(best.indexOf(pa.r)>-1?D.races[pa.r].name+' è tra le consigliate per il '+K.name+'.':D.races[pa.r].name+' va bene, ma per il '+K.name+' sono consigliate: '+best.map(function(r){return D.races[r].name}).join(', ')+'.')+(X[pa.r]&&X[pa.r].why&&X[pa.r].why[0]?' '+X[pa.r].why[0]:'')):'<li>Scegli la razza.</li>');
 if(pf.length<2)o.push('<li>Scegli 2 lavori'+(sug.length?': per il '+K.name+' è consigliata <b>'+sug[0]+' + '+sug[1]+'</b> ('+sug[2]+').':'.')+'</li>');
 else{var same=sug.length&&sug.indexOf(pf[0])>-1&&sug.indexOf(pf[1])>-1,feed=(FEED[pf[0]]||[]).indexOf(pf[1])>-1,g=pf.filter(function(p){return GATHER.indexOf(p)>-1}).length;
  o.push(ok(same||feed,'<b>Lavori:</b> '+pf.join(' + ')+'. '+(same?'È la coppia consigliata per il '+K.name+' ('+sug[2]+').':feed?'Si riforniscono da soli: uno raccoglie quello che l’altro usa.':g===2?'Sono due lavori di raccolta: tutto da vendere in AH o da mandare agli altri personaggi.':g===0?'Nessuno dei due raccoglie: i materiali vanno comprati o mandati da un altro personaggio.':'Non si riforniscono a vicenda.')+(same||!sug.length?'':' Consigliata per il '+K.name+': <b>'+sug[0]+' + '+sug[1]+'</b> ('+sug[2]+').')))}
 o.push('<li>⭐ <b>Legacy:</b> vale 3 punti (livelli 25, 45 e 60) solo se nessun tuo personaggio ha già portato il '+K.name+' a quei livelli.</li>');
 return '<div class="row aplan">'+img('classicon_'+c)+'<div><b class="an">'+(pa.r?D.races[pa.r].name+' ':'')+K.name+'</b>'+(pf.length?'<br><span class="note">'+pf.join(' + ')+'</span>':'')+'</div></div>'+h+'<ul class="averd">'+o.join('')+'</ul>'}
// tocchi nella scheda Alt: classe (dalla classifica), razza, lavori (massimo 2); tutto in P.alt, i personaggi non cambiano
$('alt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var pa=P.alt=P.alt||{prof:[]};
 if(b.dataset.ac){pa.c=b.dataset.ac;if(pa.r&&D.races[pa.r].classes.indexOf(pa.c)<0)pa.r=null}else if(b.dataset.ar)pa.r=b.dataset.ar;
 else if(b.dataset.ap){var p=pa.prof=pa.prof||[],i=p.indexOf(b.dataset.ap);if(i>-1)p.splice(i,1);else{p.push(b.dataset.ap);if(p.length>2)p.shift()}}else return;
 save();renderAlt();if(b.dataset.ac)$('altPlan').scrollIntoView({behavior:SM,block:'start'})});

// classi come alt: tutte e 9, con utilità per l'account, gold, leveling e abbinamento col tuo main
function altClasses(A){var L=A.altClasses||(A.classes||[]).filter(function(c){return D.classes[c['class']]}).map(function(c){return {'class':c['class'],why:[c.why]}});if(!L.length)return '';
 var ord=altRank(A.rank||{}).map(function(x){return x.c});
 return '<p class="note">Nello stesso ordine della classifica.</p><div class="grid">'+L.slice().sort(function(x,y){return ord.indexOf(x['class'])-ord.indexOf(y['class'])}).map(function(c){var k=c['class'],X=D.classes[k]||{name:k};
  return '<div class="card" style="margin:0;padding:10px"><div class="row">'+img('classicon_'+k)+'<div><b>'+X.name+'</b>'+(c.role?' <span class="note">· '+c.role+'</span>':'')+
  '<ul>'+li(c.why||[])+'</ul>'+(c.gold?'<p class="note" style="margin:.2em 0"><b>Gold e profession:</b> '+c.gold+'</p>':'')+(c.leveling?'<p class="note" style="margin:.2em 0"><b>Leveling:</b> '+c.leveling+'</p>':'')+'</div></div></div>'}).join('')+'</div>'}
// razze come alt: tutte e 10, racial dai dati del client (⚒ = profession) + perché sceglierla
var PROFRE=/Herbalism|Mining|Skinning|Engineering|Alchemy|Leatherworking|Blacksmithing|Tailoring|Enchanting|Fishing|Cooking|First Aid|Lockpicking|\berb[ae]\b/i;
function altRaces(A){var M={};(A.altRaces||[]).forEach(function(r){M[r.race]=r});
 return '<p class="note">⚒ = racial che aiuta una profession. Solo le razze della tua fazione possono scambiarsi oggetti via mail con il main.</p><div class="grid">'+Object.keys(D.races).sort(function(x,y){return (D.races[x].faction===RA.faction?0:1)-(D.races[y].faction===RA.faction?0:1)}).map(function(k){var R=D.races[k],r=M[k]||{},mine=R.faction===RA.faction;
  return '<div class="card" style="margin:0;padding:10px'+(mine?'':';opacity:.75')+'"><div class="row">'+img(R.icon)+'<div><b>'+R.name+'</b> <span class="note">· '+FN[R.faction]+'</span>'+(mine?'':' <span class="pill p-wa">altra fazione</span>')+
  (r.why&&r.why.length?'<ul>'+li(r.why)+'</ul>':'')+'<p class="note" style="margin:.3em 0 0"><b>Racial:</b> '+R.racials.map(function(x){return (PROFRE.test(x[0]+' '+x[2])?'⚒ ':'')+'<b>'+x[0]+'</b>'}).join(' · ')+'</p>'+
  ((r.bestFor||[]).length?'<p class="note" style="margin:.2em 0 0"><b>Classi:</b> '+r.bestFor.filter(function(c){return D.classes[c]}).map(function(c){return D.classes[c].name}).join(', ')+'</p>':'')+'</div></div></div>'}).join('')+'</div>'}

/* ---- sezioni fisse ---- */
(function(){
 $('xpc').innerHTML=C.xpCards.map(function(x){return card(x[0],x[1],x[2])}).join('');$('xpr').innerHTML=li(C.rules);
 $('bagn').innerHTML=C.bagsNote;$('proft').innerHTML=C.profTier;$('profe').innerHTML=li(C.profErrors);$('camps').innerHTML=li(C.campSteps);
 $('limits').innerHTML='<b>Limiti onesti:</b> '+C.limits;
})();

/* ---- mappa del mondo: i 3 continenti sulla stessa tela (coordinate globali di Wowhead, pixel a zoom 7) ---- */
// Una sola mappa per tutta la pagina: le tessere e i nomi delle zone si creano una volta; al cambio di personaggio si rifanno solo i livelli che dipendono da fazione/classe/rotta.
// Le tessere che non esistono (oceano) non vengono chieste al server: niente 404, molto meno lag.
var MAP=null,MAPI={},MG={};
var ll=function(x,y){return [-y/128,x/128]},PL=function(a){return a.map(function(p){return ll(p[0],p[1])})};
var BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',WORLD=[ll(8192,0),ll(44544,29700)];
var NODE={cu:['ore','Copper Vein','#e08a3c'],sn:['ore','Tin Vein','#c3ccd2'],ag:['ore','Silver Vein','#e6eef5'],fe:['ore','Iron Deposit','#9aa3ad'],pb:['herb','Peacebloom','#fff6d8'],sl:['herb','Silverleaf','#a6e3a1'],er:['herb','Earthroot','#c8925a'],mr:['herb','Mageroyal','#c9a3ff'],bt:['herb','Briarthorn','#ff7d7d'],bw:['herb','Bruiseweed','#6fcf6f'],sk:['herb','Stranglekelp','#3fa58a'],ws:['herb','Wild Steelbloom','#b7c4cf'],kb:['herb','Kingsblood','#d0473f']};
// marker raggiungibili da tastiera: il nome viene dal popup, così lo screen reader non legge «!» o niente
if(LF)LF.Marker.addInitHook(function(){this.on('add',function(){var el=this.getElement(),p=this.getPopup(),c=p&&p.getContent();if(el&&!el.title&&!el.getAttribute('aria-label')&&typeof c==='string')el.setAttribute('aria-label',txt(c.replace(/<br>/g,' · ')).trim())})});
function pin(n,sz,cls){return LF.divIcon({className:'gpin '+(cls||''),html:'<img loading="lazy" src="'+IC(n)+'" alt="">',iconSize:[sz,sz],iconAnchor:[sz/2,sz/2],popupAnchor:[0,-sz/2]})}
function initMap(){
 var box=$('lmap');if(!LF){box.innerHTML='<p class="note" style="padding:16px">La mappa ha bisogno di internet (Leaflet e le immagini della mappa).</p>';return}
 var map=MAP=LF.map(box,{crs:LF.CRS.Simple,minZoom:1,maxZoom:7,zoomSnap:.25,zoomDelta:.5,preferCanvas:true,maxBounds:[ll(4000,-4000),ll(48000,34000)],maxBoundsViscosity:.6});
 var TL=LF.TileLayer.extend({getTileUrl:function(c){var K=this.options.k,M=D.map.conts[K],f=256*Math.pow(2,7-c.z),x=c.x-M.ox/f,y=c.y-M.oy/f,r=M.tiles[c.z]&&M.tiles[c.z][y];
  if(!r||!r.some(function(a){return x>=a[0]&&x<=a[1]}))return BLANK;return 'https://wow.zamimg.com/images/wow/classicplus/world-map/v3/'+K+'/'+c.z+'/'+y+'/'+x+'.webp'}});
 Object.keys(D.map.conts).forEach(function(k,i){var M=D.map.conts[k];new TL('',{k:k,tileSize:256,minZoom:1,maxZoom:7,minNativeZoom:2,maxNativeZoom:7,noWrap:true,keepBuffer:1,updateWhenZooming:false,bounds:[ll(M.ox,M.oy),ll(M.ox+M.w,M.oy+M.h)],
  attribution:i?'':'Mappa © Blizzard Entertainment · tessere e dati <a href="https://www.wowhead.com/forever/world-map" target="_blank" rel="noopener">Wowhead</a>'}).addTo(map)});
 var zl=LF.layerGroup().addTo(map),tl=LF.layerGroup();MG.zl=zl;
 MG.zm=D.map.zones.map(function(z){return [z[0],LF.marker(ll(z[2],z[3]),{interactive:false,keyboard:false,icon:LF.divIcon({className:'zlab',html:'<span><b>'+z[0]+'</b><small>'+z[1]+'</small></span>',iconSize:[0,0]})}).addTo(zl)]});
 D.map.places.forEach(function(t){LF.marker(ll(t[1],t[2]),{interactive:false,keyboard:false,icon:LF.divIcon({className:'tlab',html:'<span>'+(t[3]?'<b>'+t[0]+'</b>':t[0])+'</span>',iconSize:[0,0]})}).addTo(tl)});
 function zcls(){var z=map.getZoom();box.classList.toggle('zfar',z<2.75);box.classList.toggle('zmid',z<3.75);if(z>=4.25)tl.addTo(map);else map.removeLayer(tl)}
 map.on('zoomend',zcls);map.fitBounds(WORLD);zcls();
 var wrap=$('lwrap'),fs=$('lfs');
 fs.onclick=function(){var f=wrap.classList.toggle('full');fs.textContent=f?'✕ Chiudi':'⛶ Schermo intero';document.body.style.overflow=f?'hidden':'';setTimeout(function(){map.invalidateSize()},50)};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&wrap.classList.contains('full'))fs.click()});
 $('lworld').onclick=function(){RM?map.fitBounds(WORLD,{animate:false}):map.flyToBounds(WORLD,{duration:.6})};
 MAPI.fly=function(x,y,z,html){var to=ll(x,y),far=map.distance(map.getCenter(),to)>60;if(far)map.setView(to,z,{animate:false});else if(RM)map.setView(to,z,{animate:false});else map.flyTo(to,z,{duration:.5});
  if(html)LF.popup({autoPan:false}).setLatLng(to).setContent(html).openOn(map)};
}
function drawMap(){
 var map=MAP;if(!map)return;
 Object.keys(MG).forEach(function(k){if(k!=='zl'&&MG[k] instanceof LF.Layer)map.removeLayer(MG[k])});
 MG.zm.forEach(function(z){var el=z[1].getElement();if(el)el.classList.toggle('r',RT.zones.indexOf(z[0])>-1)});
 var steps=RT.steps,G={},hidden=store('wfcLay')?JSON.parse(store('wfcLay')):{};
 var LAY=[['route','Rotta',RT.icon,1],['fp','Flight Master','ability_mount_gryphon_01',1],['q','Quest della guida','',1],['dg','Dungeons','achievement_dungeon_classicdungeonmaster',1],
  ['boat','Boat, Zeppelin, Tram','inv_misc_anchor',1],['tr',CL.name+' Trainer','classicon_'+S.c,1],['inn','Innkeeper','inv_misc_rune_01',0],['fly','Flight Path','',0],
  ['ore','Ore','inv_ore_copper_01',0],['herb','Herbalism','inv_misc_flower_02',0]];
 if(S.c==='hunter')LAY.push(['pet','Pet da tame','ability_hunter_beasttaming',0]);
 // i livelli pesanti (nodi, pet, rotte di volo) si creano solo quando li accendi
 var make={
  route:function(g){var pts=steps.map(function(s){return [s[2],s[3]]});
   for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],travel=steps[i][8]!==steps[i-1][8]||Math.hypot(a[0]-b[0],a[1]-b[1])>3500;
    LF.polyline(PL([a,b]),{color:'#000',weight:travel?5:8,opacity:.35,interactive:false}).addTo(g);LF.polyline(PL([a,b]),{color:'#f2c14e',weight:travel?2.5:4.5,dashArray:travel?'4 10':null,lineCap:'round',opacity:.95,interactive:false}).addTo(g)}
   MG.stepM=steps.map(function(s,i){var m=LF.marker(ll(s[2],s[3]),{zIndexOffset:1000,title:(i+1)+'. '+txt(s[0]),icon:LF.divIcon({className:'spin',html:'<img loading="lazy" src="'+IC(s[5])+'" alt=""><b>'+(i+1)+'</b>',iconSize:[38,38],iconAnchor:[19,19]})}).addTo(g);m.on('click',function(){go(i,true)});return m})},
  fp:function(g){D.map.fp.filter(function(f){return mine(f[1])}).forEach(function(f){var on=RT.fpNames.indexOf(f[0])>-1;LF.marker(ll(f[2],f[3]),{icon:pin('ability_mount_gryphon_01',on?28:20,on?'':'dim'),zIndexOffset:on?500:0}).bindPopup('<b>✈ '+(f[4]||f[0])+'</b><br>Flight Master: '+f[0]+(on?'<br><span style="color:#7dff9a">Sulla tua rotta</span>':'')).addTo(g)})},
  q:function(g){RT.quests.forEach(function(q){LF.marker(ll(q[2],q[3]),{zIndexOffset:1200,icon:LF.divIcon({className:'',html:'<span class="qm">!</span>',iconSize:[20,26],iconAnchor:[10,13]})}).bindPopup('<b>'+q[0]+'</b><br>'+q[1]).addTo(g)})},
  dg:function(g){D.map.dg.forEach(function(d){var lv=parseInt(d[1])||99,nr=lv<=MAXL+2;LF.marker(ll(d[2],d[3]),{icon:pin('achievement_dungeon_classicdungeonmaster',nr?28:20,nr?'':'dim')}).bindPopup('<b>⚔ '+d[0]+'</b>'+(d[6]?' · '+d[6]:'')+(d[4]?' ★ nuovo':'')+(d[5]?' (raid)':'')+'<br>Livelli '+(d[1]||'—')).addTo(g)})},
  boat:function(g){D.map.ships.forEach(function(s){LF.polyline(PL(s[1]),{color:s[0]==='zeppelin'?'#ffb070':'#7fd3ff',weight:2.5,dashArray:'6 6',opacity:.8,interactive:false}).addTo(g)});
   D.map.boat.filter(function(b){return mine(b[2])}).forEach(function(b){LF.marker(ll(b[3],b[4]),{icon:pin(b[1]==='tram'?'inv_gizmo_02':b[1]==='zeppelin'?'inv_misc_enggizmos_06':'inv_misc_anchor',24)}).bindPopup('<b>'+({tram:'Deeprun Tram',zeppelin:'Zeppelin',ship:'Boat'}[b[1]]||b[1])+'</b><br>'+b[0]).addTo(g)})},
  tr:function(g){(D.map.trainers[S.c]||[]).filter(function(t){return mine(t[1])}).forEach(function(t){LF.marker(ll(t[2],t[3]),{icon:pin('classicon_'+S.c,24)}).bindPopup('<b>'+CL.name+' Trainer</b><br>'+t[0]).addTo(g)})},
  inn:function(g){D.map.inn.filter(function(t){return mine(t[1])}).forEach(function(t){LF.marker(ll(t[2],t[3]),{icon:pin('inv_misc_rune_01',20)}).bindPopup('<b>Innkeeper</b><br>'+t[0]).addTo(g)})},
  fly:function(g){D.map.flights.filter(function(f){return mine(f[0])}).forEach(function(f){LF.polyline(PL(f[1]),{color:'#cfe8ff',weight:1.5,opacity:.55,interactive:false}).addTo(g)})},
  pet:function(g){D.map.pets.forEach(function(p){LF.circleMarker(ll(p[3],p[4]),{radius:4,color:'#000',weight:1,fillColor:'#ffd75a',fillOpacity:.95}).bindTooltip(p[0]+' ('+p[1]+(p[2]?', liv. '+p[2]:'')+')').addTo(g)})},
  ore:function(g){nodes(g,'ore')},herb:function(g){nodes(g,'herb')}};
 function nodes(g,t){if(!D.map.nodes){part('nodes').then(function(){nodes(g,t)});return}Object.keys(NODE).forEach(function(k){if(NODE[k][0]!==t)return;var a=D.map.nodes[k]||[],n=NODE[k];for(var i=0;i<a.length;i+=2)LF.circleMarker(ll(a[i],a[i+1]),{radius:3.5,color:'#000',weight:1,fillColor:n[2],fillOpacity:.95}).bindTooltip(n[1]).addTo(g)})}
 function show(k,on){if(on){if(!G[k]){G[k]=MG[k]=LF.layerGroup();make[k](G[k])}G[k].addTo(map)}else if(G[k])map.removeLayer(G[k])}
 var vis=function(l){return hidden[l[0]]===undefined?!!l[3]:!hidden[l[0]]};
 $('lchips').innerHTML=LAY.map(function(l){var dot=l[0]==='fly'?'<i style="background:#cfe8ff"></i>':l[0]==='q'?'<span class="qm" style="width:14px;font-size:16px;line-height:18px">!</span>':'<img loading="lazy" src="'+IC(l[2])+'" alt="">';
  if(l[0]==='ore')dot+='<i style="background:#e08a3c"></i><i style="background:#c3ccd2"></i>';if(l[0]==='herb')dot+='<i style="background:#fff6d8"></i><i style="background:#a6e3a1"></i><i style="background:#c9a3ff"></i>';
  return '<button data-k="'+l[0]+'" class="'+(vis(l)?'on':'')+'" aria-pressed="'+!!vis(l)+'">'+dot+l[1]+'</button>'}).join('');
 LAY.forEach(function(l){show(l[0],vis(l))});
 $('lchips').onclick=function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.k,on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);hidden[k]=!on;store('wfcLay',JSON.stringify(hidden));show(k,on)};
 $('msteps').innerHTML=steps.map(function(s,i){return '<button class="mstep" data-i="'+i+'"><img loading="lazy" src="'+IC(s[5])+'" alt=""><span>'+(i+1)+'. '+s[0]+'<small>liv. '+s[1]+'</small></span></button>'}).join('');
 var cur=-1;
 function go(i,fly){var s=steps[i];cur=i;
  [].forEach.call(document.querySelectorAll('.mstep'),function(b){b.classList.toggle('on',+b.dataset.i===i);b.setAttribute('aria-current',+b.dataset.i===i?'step':'false');if(+b.dataset.i===i&&fly)b.scrollIntoView({inline:'center',block:'nearest',behavior:SM})});
  (MG.stepM||[]).forEach(function(m,j){var el=m.getElement();if(el)el.classList.toggle('on',j===i)});
  if(fly)MAPI.fly(s[2],s[3],s[4]);else map.setView(ll(s[2],s[3]),s[4],{animate:false});
  var r=stepRange(i),dg=S.o.dg?FA.dungeons.filter(function(d){return d[1]<=r[1]+2&&d[2]>=r[0]}):[];
  $('mpanel').innerHTML='<div class="mpanel2"><img class="z" loading="lazy" src="'+IC(s[5])+'" alt=""><div><b class="t">Tappa '+(i+1)+' di '+steps.length+' · livelli '+s[1]+' · '+CN[s[8]]+'</b><div style="font:800 1.2rem Cinzel,serif;color:var(--ice)">'+s[0]+'</div><p style="margin:.35em 0">'+s[6]+'</p>'+
   (s[7]?'<p class="note">✈ Flight path da prendere: <b>'+s[7]+'</b></p>':'')+'<div>'+hubBtns(s).replace(new RegExp('📍 '+s[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),'📍 Centra')+npcLinks(s[6])+(dg.length?dg.map(function(d){return dgBtn(d[0])}).join(''):'')+'</div>'+
   '<div class="btns" style="margin-bottom:0">'+(i?'<button class="btn" data-go="'+(i-1)+'">‹ Tappa '+i+'</button>':'')+(i<steps.length-1?'<button class="btn pr" data-go="'+(i+1)+'">Tappa '+(i+2)+' ›</button>':'')+'</div></div></div>'}
 $('msteps').onclick=function(e){var b=e.target.closest('.mstep');if(b)go(+b.dataset.i,true)};
 $('mpanel').onclick=function(e){var b=e.target.closest('[data-go]');if(b)go(+b.dataset.go,true)};
 MAPI.sync=function(){var i=stepAt(S.L);if(i!==cur)go(i,false)};
 go(stepAt(S.L),false);
}

/* ---- mappe dei dungeon (immagini e boss da Twinmap, src/tools/dgmaps.js): una seconda mappa Leaflet in pixel dell'immagine ---- */
var DM={map:null,img:null,g:null,cur:-1};
function dgmList(){var L=D.dgmaps||[],lv=function(m){var d=FA.dungeons.filter(function(x){return EN(x[0].replace(/[★✔🟡]/g,'').trim()).replace(/^The /,'').toLowerCase()===m.k})[0];return d?[d[1],d[2]]:[99,99]};
 return L.map(function(m,i){return {i:i,m:m,lv:lv(m)}}).sort(function(a,b){return a.lv[0]-b.lv[0]||a.m.n.localeCompare(b.m.n)})}
// numero di ogni boss: la posizione nella lista «in ordine» della scheda Dungeon, se c'è; gli altri dopo
function dgmBoss(m){var o=((((D.dungeons||{}).dungeons||{})[m.k]||{}).b||[]).map(function(b){return EN(b.replace(/\s*\(.*$/,'')).toLowerCase()}),AK={'deathless guardians':'deathless marrow',"doom'rel":'the seven'},at=function(n){n=EN(n).toLowerCase();n=AK[n]||n;for(var i=0;i<o.length;i++)if(o[i]===n||o[i].indexOf(n)>-1||n.indexOf(o[i])>-1)return i;return 99};
 return m.b.map(function(b,i){return {n:b[0],x:b[1],y:b[2],d:b[3],o:at(b[0]),t:i}}).sort(function(a,b){return a.o-b.o||a.t-b.t})}
// ritratto del boss: miniatura del modello su Wowhead (displayID da OneForAll) o l'icona di riserva
function dgmPic(d){return typeof d==='number'&&d>0?'background-image:url(https://wow.zamimg.com/modelviewer/classic/webthumbs/npc/'+(d&255)+'/'+d+'.webp)':typeof d==='string'?'background-image:url('+IC(d)+');background-size:cover':''}
function dgmShow(i){var L=D.dgmaps||[],m=L[i];if(!m||!LF)return;DM.cur=i;$('dgsel').value=i;
 if(!DM.map){DM.map=LF.map($('dmap'),{crs:LF.CRS.Simple,minZoom:-3,maxZoom:2,zoomSnap:.25,zoomDelta:.5,attributionControl:false});DM.g=LF.layerGroup().addTo(DM.map)}
 var map=DM.map,P=function(x,y){return LF.latLng(-y,x)},bounds=LF.latLngBounds(P(0,m.h),P(m.w,0));
 if(DM.img)map.removeLayer(DM.img);DM.img=LF.imageOverlay(m.img,bounds,{alt:m.n}).addTo(map);DM.g.clearLayers();
 map.setMaxBounds(bounds.pad(.25));map.invalidateSize();map.fitBounds(bounds);
 var bs=dgmBoss(m);
 if(m.e)LF.marker(P(m.e[0],m.e[1]),{icon:LF.divIcon({className:'dpin in',html:'<b>➜</b>',iconSize:[26,26],iconAnchor:[13,13]})}).bindTooltip('Ingresso').addTo(DM.g);
 (m.x||[]).forEach(function(e){LF.marker(P(e[1],e[2]),{icon:LF.divIcon({className:'dpin in',html:'<b>➜</b>',iconSize:[26,26],iconAnchor:[13,13]})}).bindTooltip(e[0]).addTo(DM.g)});
 (m.t||[]).forEach(function(t){LF.marker(P(t[1],t[2]),{icon:LF.divIcon({className:'dpin pic',html:'<i style="'+dgmPic(t[3])+'"></i>',iconSize:[40,40],iconAnchor:[20,20]})}).bindTooltip('<b>'+t[0]+'</b><br>'+t[4]).addTo(DM.g)});
 bs.forEach(function(b,k){b.mk=LF.marker(P(b.x,b.y),{icon:LF.divIcon({className:'dpin pic',html:'<i style="'+dgmPic(b.d)+'"></i><b>'+(k+1)+'</b>',iconSize:[40,40],iconAnchor:[20,20]})}).bindTooltip(b.n).addTo(DM.g)});
 $('dbos').innerHTML=bs.map(function(b,k){return '<li><button type="button" data-k="'+k+'"><i style="'+dgmPic(b.d)+'"></i><b>'+(k+1)+'</b> '+b.n+'</button></li>'}).join('');
 $('dbos').onclick=function(e){var t=e.target.closest('button');if(!t)return;var b=bs[+t.dataset.k];map.setView(b.mk.getLatLng(),Math.max(map.getZoom(),0),{animate:!RM});b.mk.openTooltip()}}
function dgmInit(){var sel=$('dgsel');if(!sel||!(D.dgmaps||[]).length)return;var L=dgmList();
 sel.innerHTML=L.map(function(x){return '<option value="'+x.i+'">'+x.m.n+' · '+x.lv[0]+'–'+x.lv[1]+'</option>'}).join('');
 sel.onchange=function(){S.dgm=L.filter(function(x){return x.i===+sel.value})[0].m.n;save();dgmShow(+sel.value)};
 var pick=L.filter(function(x){return x.m.n===S.dgm})[0]||L.filter(function(x){return x.lv[0]<=S.L&&S.L<=x.lv[1]})[0]||L[0];sel.value=pick.i;DM.cur=-1;DM.want=pick.i}
// dalla scheda Dungeon: «🗺 Mappa del dungeon» apre la scheda Mappa su quel dungeon
function dgmBtn(k){var L=D.dgmaps||[],i=-1;for(var j=0;j<L.length;j++)if(L[j].k===k){i=j;break}return i<0?'':'<a class="go" href="#t-mappa" data-dgm="'+i+'">🗺 Mappa del dungeon</a>'}


/* ---- build: schede con barre rosso → verde (voti 1–5 dalle fonti, col perché) ---- */
var CRIT=[['speed','Velocità'],['ease','Facilità'],['versatility','Versatilità'],['survival','Sopravvivenza'],['aoe','AoE / pull multipli'],['gear','Indipendenza dall’equip']];
function bars(B){var R=B.ratings||{};return '<div class="bars">'+CRIT.map(function(c){var v=R[c[0]]&&R[c[0]][0];return '<div class="bar'+(v?'':' na')+'"><span>'+c[1]+'</span><span class="tr"><i style="width:'+(v?v*20:0)+'%;background:hsl('+(v?(v-1)*30:0)+',72%,46%)"></i></span><b>'+(v||'–')+'</b></div>'}).join('')+'</div>'+
 '<details class="bwhy"><summary>Perché questi voti</summary><ul>'+CRIT.filter(function(c){return R[c[0]]&&R[c[0]][0]}).map(function(c){var r=R[c[0]];return '<li><b>'+c[1]+' '+r[0]+'/5:</b> '+r[1]+(r[2]?' <span class="note">('+r[2]+')</span>':'')+'</li>'}).join('')+'</ul></details>'}
function bCards(){var bs=D.classes[S.c].builds||[],cur=CL.B&&CL.B.id;return bs.map(function(B){return '<div class="bcard'+(B.id===cur?' on':'')+'" data-bid="'+B.id+'"><button type="button" class="bh" aria-pressed="'+(B.id===cur)+'">'+img(B.icon||CL.specIcon)+'<span><b>'+B.name+'</b>'+(B.id===bs[0].id?' <span class="pill p-ok">più votata</span>':'')+'<br><span class="note">'+(B.when||'')+'</span></span></button>'+
 ((B.pros&&B.pros.length?'<ul>'+li(B.pros.map(function(p){return '✔ '+p}))+li((B.cons||[]).map(function(p){return '✖ '+p}))+'</ul>':''))+bars(B)+'</div>'}).join('')}
document.addEventListener('click',function(e){var b=e.target.closest('#bSel .bcard');if(!b||e.target.closest('details'))return;S.o.b[S.c]=b.dataset.bid;renderAll()});

/* ---- schede ---- */
// menu a schede accessibile: ruoli tab/tabpanel collegati, frecce ← → per passare da una scheda all'altra
[].forEach.call(document.querySelectorAll('nav button'),function(b){var p=$('t-'+b.dataset.tab);b.setAttribute('role','tab');b.id='tb-'+b.dataset.tab;if(p){b.setAttribute('aria-controls',p.id);p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id)}});
$('nav').addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;var a=[].slice.call(this.querySelectorAll('button')),i=(a.indexOf(document.activeElement)+d+a.length)%a.length;a[i].focus();a[i].click();e.preventDefault()});
function showTab(t){S.tab=t;save();[].forEach.call(document.querySelectorAll('nav button'),function(b){var on=b.dataset.tab===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on){var n=b.parentNode;n.scrollLeft=b.offsetLeft-n.clientWidth/2+b.offsetWidth/2}});
 [].forEach.call(document.querySelectorAll('.tab'),function(d){d.classList.toggle('on',d.id==='t-'+t)});
 var w=$('lwrap');if(t==='livello')$('miniHost').appendChild(w);else if(w.parentNode.id==='miniHost')$('mappa').insertBefore(w,$('lchips'));
 if(MAP)setTimeout(function(){MAP.invalidateSize()},30);
 if(t==='mappa'&&DM.want!==undefined&&DM.want!==DM.cur)setTimeout(function(){dgmShow(DM.want)},40);if(t==='talent'){wfFit();wfLoad()}bugLink();var n=$('nav');if(window.scrollY>n.offsetTop)window.scrollTo(0,n.offsetTop)}
$('nav').addEventListener('click',function(e){var b=e.target.closest('button');if(b)showTab(b.dataset.tab)});
/* ---- ricerca: nella guida (testi della pagina del personaggio attuale) e sulla mappa (dati di gioco) ---- */
// l'indice si rifà a ogni apertura: segue personaggio, lingua e filtri; si cercano tutte le parole, senza accenti né maiuscole
var SIX=null,NORM=function(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};
function sIndex(){var g=[],seen={},tabName=function(id){var b=document.querySelector('nav [data-tab="'+id.replace('t-','')+'"]');return b?b.textContent:''};
 // unità della guida: voci della checklist, titoli delle sezioni apribili, righe di tabelle e liste, schede senza altre sezioni dentro
 [].forEach.call(document.querySelectorAll('main .tab .task, main .tab details>summary, main .tab tr, main .tab li, main .tab .card'),function(e){
  if(e.matches('.card')&&e.querySelector('.task,details,tr,li,.card'))return;if(e.matches('li')&&e.closest('.task'))return;if(e.matches('tr')&&e.querySelector('th'))return;
  if(document.body.classList.contains('sure')&&e.closest('.unsure'))return;
  var c=e.cloneNode(true);[].forEach.call(c.querySelectorAll('button,.go,svg,.pct'),function(x){x.remove()});[].forEach.call(c.querySelectorAll('br,div,p,li,td,small,h3,h4,b.t,.lv,.pill,summary span'),function(x){x.before(' ');x.after(' ')});var tx=c.textContent.replace(/\s+/g,' ').trim(),tab=e.closest('.tab');
  if(tx.length<3||!tab||seen[tab.id+tx])return;seen[tab.id+tx]=1;g.push({t:tx,n:NORM(tx),tab:tab.id,where:tabName(tab.id),el:e})});
 var m=[],M=D.map,put=function(name,kind,x,y,z,extra){if(name&&x)m.push({t:name+(extra?' · '+extra:''),n:NORM(name+' '+(extra||'')+' '+kind),kind:kind,x:x,y:y,z:z})},T=SL;
 (M.zones||[]).forEach(function(p){put(p[0],T.zone,p[2],p[3],4.5,p[1])});(M.places||[]).forEach(function(p){put(p[0],T.place,p[1],p[2],5.5)});
 (M.dg||[]).forEach(function(p){put(p[0],'Dungeon',p[2],p[3],5.5,p[1])});(M.fp||[]).forEach(function(p){if(mine(p[1]))put(p[0],'Flight Master',p[2],p[3],6.25,p[4])});
 (M.inn||[]).forEach(function(p){if(mine(p[1]))put(p[0],'Inn',p[2],p[3],6.25)});
 Object.keys(M.trainers||{}).forEach(function(k){(M.trainers[k]||[]).forEach(function(p){if(mine(p[1]))put(p[0],(D.classes[k]?D.classes[k].name:k)+' Trainer',p[2],p[3],6.25)})});
 Object.keys(M.prof||{}).forEach(function(k){var nm=k.replace(/(^|-)\w/g,function(s){return s.toUpperCase()}).replace('-',' ');(M.prof[k]||[]).forEach(function(p){if(mine(p[1]))put(p[0],nm+' Trainer',p[2],p[3],6.25)})});
 (M.pets||[]).forEach(function(p){put(p[0],T.pet,p[3],p[4],6.25,p[1]+' '+p[2])});
 // NPC delle quest della guida: i pulsanti 📍 della pagina hanno già le coordinate
 var q={};[].forEach.call(document.querySelectorAll('main .go[data-x]'),function(b){var nm=b.textContent.replace('📍','').trim();if(!q[nm]&&!m.some(function(x){return x.t.indexOf(nm)===0})){q[nm]=1;put(nm,'NPC',+b.dataset.x,+b.dataset.y,+b.dataset.z||6.25)}});
 return {g:g,m:m}}
function sSnip(t,w){var n=NORM(t),i=n.indexOf(w[0]),a=Math.max(0,i-50),s=(a?'…':'')+t.slice(a,a+150)+(t.length>a+150?'…':''),h=esc(s);
 w.forEach(function(x){if(x.length<2)return;var ns=NORM(h),out='',j=0,k;while((k=ns.indexOf(x,j))>-1){out+=h.slice(j,k)+'<mark>'+h.slice(k,k+x.length)+'</mark>';j=k+x.length}h=out+h.slice(j)});return h}
function sRun(){var q=NORM($('sQ').value.trim()),w=q.split(/\s+/).filter(Boolean),r=$('sRes');
 if(q.length<2){r.innerHTML='<p class="hint">'+SL.hint+'</p>';return}
 var hit=function(x){return w.every(function(y){return x.n.indexOf(y)>-1})},G=SIX.g.filter(hit),Mm=SIX.m.filter(hit),h='';
 // nella guida prima le voci della checklist e i titoli, sulla mappa prima i nomi che iniziano con la parola cercata
 G.sort(function(a,b){var s=function(x){return x.el.matches('.task,summary')?0:1};return s(a)-s(b)});Mm.sort(function(a,b){return (b.n.indexOf(w[0])===0)-(a.n.indexOf(w[0])===0)});
 if(G.length)h+='<h4>'+SL.inGuide+' · '+G.length+'</h4>'+G.slice(0,30).map(function(x){return '<button type="button" class="sr" data-gi="'+SIX.g.indexOf(x)+'"><small>'+esc(x.where)+'</small><span>'+sSnip(x.t,w)+'</span></button>'}).join('')+(G.length>30?'<p class="more">'+SL.more.replace('N',G.length-30)+'</p>':'');
 if(Mm.length)h+='<h4>'+SL.onMap+' · '+Mm.length+'</h4>'+Mm.slice(0,30).map(function(x){return '<button type="button" class="sr" data-mi="'+SIX.m.indexOf(x)+'"><small>📍 '+esc(x.kind)+'</small><span>'+sSnip(x.t,w)+'</span></button>'}).join('')+(Mm.length>30?'<p class="more">'+SL.more.replace('N',Mm.length-30)+'</p>':'');
 r.innerHTML=h||'<p class="hint">'+SL.none.replace('Q',esc($('sQ').value.trim()))+'</p>'}
var SL={hint:'Scrivi almeno 2 lettere: cerco nella guida del tuo personaggio (checklist, tappe, talenti, spell, dungeon, alt) e sulla mappa (zone, città, Flight Master, Inn, trainer, dungeon, NPC, pet).',inGuide:'Nella guida',onMap:'Sulla mappa',more:'e altri N: aggiungi una parola per restringere',none:'Nessun risultato per «Q».',zone:'Zona',place:'Città o luogo',pet:'Pet da domare'};
function sOpen(){SIX=sIndex();$('sDlg').showModal();$('sQ').focus();$('sQ').select();sRun()}
$('bSearch').onclick=sOpen;$('sX').onclick=function(){$('sDlg').close()};$('sQ').addEventListener('input',sRun);
$('sDlg').addEventListener('click',function(e){if(e.target===this){this.close();return}var b=e.target.closest('.sr');if(!b)return;this.close();
 if(b.dataset.mi){var x=SIX.m[+b.dataset.mi];showTab('mappa');setTimeout(function(){MAPI.fly(x.x,x.y,x.z,'<b>'+esc(x.t)+'</b><br>'+esc(x.kind))},60);return}
 var g=SIX.g[+b.dataset.gi],el=g.el;showTab(g.tab.replace('t-',''));for(var d=el.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;
 setTimeout(function(){el.scrollIntoView({behavior:SM,block:'center'});el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')},40)});
// "/" o Ctrl+K aprono la ricerca (fuori dai campi di testo)
document.addEventListener('keydown',function(e){if((e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName))||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();sOpen()}});
// freccia "torna in alto": visibile dopo una schermata e mezza di scorrimento
window.addEventListener('scroll',function(){$('totop').classList.toggle('on',window.scrollY>innerHeight*1.5)},{passive:true});
$('totop').onclick=function(){window.scrollTo({top:0,behavior:SM})};
$('bAllChaps').onclick=function(){var c=$('chaps').classList.toggle('all');this.textContent=c?'Mostra solo il capitolo attuale':'Mostra tutto il percorso'};

/* ---- filtro "solo dati confermati": nasconde ogni voce che contiene 🟡 ---- */
function unsure(){[].forEach.call(document.querySelectorAll('main li, main .task, main tr, main .rc, main .card, main .box p, main details.chap .body>p'),function(e){e.classList.toggle('unsure',e.textContent.indexOf('🟡')>-1&&!e.querySelector('.task,.card,li'))})}
$('bSure').onchange=function(){P.sure=this.checked;save();document.body.classList.toggle('sure',P.sure)};

/* ---- passa i progressi a un altro dispositivo: link + QR ---- */
function shareUrl(){var j={r:S.r,c:S.c,n:P.list[P.cur].n||undefined,L:S.L,o:S.o,d:Object.keys(S.done[CK]||{})},b=btoa(unescape(encodeURIComponent(JSON.stringify(j)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return location.href.split('#')[0]+'#s='+b}
$('bShare').onclick=function(){var u=shareUrl();$('shareUrl').value=u;var q=$('qr');q.innerHTML='';$('shareCopy').textContent='Copia il link';
 if(window.qrcode){try{var g=qrcode(0,'L');g.addData(u);g.make();q.innerHTML=g.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){q.textContent='Link troppo lungo per il QR: copia il link.'}}else q.textContent='QR non disponibile offline: copia il link.';
 $('shareDlg').showModal()};
$('shareCopy').onclick=function(){var i=$('shareUrl');i.select();try{navigator.clipboard.writeText(i.value)}catch(e){document.execCommand('copy')}this.textContent='Copiato ✔'};

/* ---- segnala un errore: pagina report.html (Google Form, senza login) col contesto già scritto ---- */
function bugLink(){var c=RA.name+' '+CL.name+' · '+S.L+' · '+(S.tab||'livello')+' · '+(CL.B?CL.B.name:CL.spec)+' · '+RT.name+(PT?' + '+PT.title:'');
 $('bBug').href='report.html?c='+encodeURIComponent(c)}

/* ---- pagina iniziale: personaggi salvati + scelta razza/classe; barra compatta del personaggio sopra le schede ---- */
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function pSpec(s){var bs=D.classes[s.c].builds||[],B=bs.filter(function(b){return b.id===(s.o.b||{})[s.c]})[0]||bs[0];return B&&B.spec||D.classes[s.c].spec}
function preBtns(add){return P.list.map(function(p,i){var s=fix(p.s),rc=D.races[s.r].name+' '+D.classes[s.c].name;
  return '<button type="button" class="pre'+(i===P.cur?' on':'')+'" data-pi="'+i+'"><img loading="lazy" src="'+IC('classicon_'+s.c)+'" alt=""><span><b>'+esc(p.n||rc)+'</b><small>'+(p.n?rc+' ':'')+pSpec(s)+' · liv. '+s.L+'</small></span></button>'}).join('')+
 (add?'<button type="button" class="pre add" data-pi="new">＋ Nuovo personaggio</button>':'')}
// salvataggio su file: .txt con una riga di spiegazione e tutti i personaggi (P) in base64; lo rilegge solo "Carica salvataggio"
var SVH='Forever Pathfinder (WoW: Forever) - file di salvataggio. Per ripristinarlo: guida, 👥 Personaggi, Carica salvataggio. Non modificare la riga qui sotto.';
$('svSave').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([SVH+'\n'+btoa(unescape(encodeURIComponent(JSON.stringify(P))))+'\n'],{type:'text/plain'}));a.download='WoW-Forever-salvataggio-'+new Date().toISOString().slice(0,10)+'.txt';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)};
$('svLoad').onchange=function(){var f=this.files[0];this.value='';if(f)f.text().then(function(t){var p=null;try{p=JSON.parse(decodeURIComponent(escape(atob(t.trim().split('\n').pop().trim()))));p.list=p.list.filter(function(x){return x&&x.s})}catch(e){p=null}
 if(!p||!p.list||!p.list.length)return alert('Questo file non è un salvataggio della guida.');
 if(!confirm('Caricare '+p.list.length+(p.list.length>1?' personaggi':' personaggio')+' dal salvataggio? Sostituisce quelli su questo dispositivo.'))return;
 p.in=1;store('wfcP',JSON.stringify(p));location.href=location.pathname})};
function drawPresets(){$('pre').innerHTML=preBtns(true);$('cpre').innerHTML=preBtns(false);$('pDel').disabled=P.list.length<2}
function usePreset(i){P.cur=i;S=fix(P.list[i].s);save();setHash();renderAll(function(){if(!HOME)showTab(S.tab||'livello')})}
document.addEventListener('click',function(e){var b=e.target.closest('.pre[data-pi]');if(!b)return;
 if(b.dataset.pi==='new'){P.list.push({n:'',s:{}});usePreset(P.list.length-1);$('pg').scrollIntoView({behavior:SM})}else if(+b.dataset.pi!==P.cur)usePreset(+b.dataset.pi)});
$('pRen').onclick=function(){var p=P.list[P.cur],n=prompt('Nome del personaggio (vuoto = razza e classe)',p.n||'');if(n===null)return;p.n=n.trim().slice(0,30);save();drawPresets()};
$('pDel').onclick=function(){if(P.list.length<2||!confirm('Eliminare “'+(P.list[P.cur].n||RA.name+' '+CL.name)+'” con livello e checklist?'))return;P.list.splice(P.cur,1);usePreset(Math.max(0,P.cur-1))};
function goHome(on){HOME=on;if(!on&&!P.in){P.in=1;save()}document.body.classList.toggle('home',on);setHash();window.scrollTo(0,0);if(!on)showTab(S.tab||'livello')}
$('bWiz').onclick=function(){goHome(true)};
// menu della lingua: la bandierina della pagina in testata; la scelta resta salvata e porta con sé il personaggio aperto (#…)
(function(){var c=document.querySelector('#lang a[hreflang="'+document.documentElement.lang+'"]');$('lang').firstChild.innerHTML=c.querySelector('svg').outerHTML;c.setAttribute('aria-current','true');[].forEach.call(document.querySelectorAll('#lang a'),function(a){a.onclick=function(){store('wfcLang',this.hreflang);this.href=this.href.split('#')[0]+location.hash}})})();
$('bGo').onclick=function(){goHome(false)};
// pro e contro di razza, classe e combinazione (racial e altRaces/altClasses della guida alt, build più votata)
function pickInfo(){var A=D.alts||{},ar=(A.altRaces||[]).filter(function(x){return x.race===S.r})[0],ac=(A.altClasses||[]).filter(function(x){return x.class===S.c})[0],B=(D.classes[S.c].builds||[])[0]||{},
  nm=function(k){return D.classes[k]?D.classes[k].name:k},pro=function(a){return li(a.map(function(x){return '✔ '+x}))},con=function(a){return li(a.map(function(x){return '✖ '+x}))},
  best=(A.altRaces||[]).filter(function(x){return D.races[x.race]&&D.races[x.race].faction===RA.faction&&x.bestFor.indexOf(S.c)>-1}).map(function(x){return x.race}),
  no=Object.keys(D.classes).filter(function(k){return RA.classes.indexOf(k)<0}),cr=CL.races[S.r]||CL.races[S.r.replace(/_[ah]$/,'')];
 var box=function(icon,t,body){return '<div class="card"><h4>'+img(icon)+t+'</h4>'+body+'</div>'};
 return box(RA.icon,RA.name+' <small>'+FN[RA.faction]+'</small>','<ul>'+pro(RA.racials.map(function(r){return '<b>'+r[0]+'</b>'+(/★/.test(r[2])?' ★':'')}))+
   (ar&&ar.bestFor.length?pro(['Ideale per '+ar.bestFor.map(nm).join(', ')]):'')+(no.length?con(['Niente '+no.map(nm).join(', ')]):'')+'</ul><p class="note">Inizio: '+D.routes[RA.start].name+'</p>')+
  box('classicon_'+S.c,CL.name+(ac?' <small>'+ac.role+'</small>':''),'<ul>'+pro(B.pros||[])+con(B.cons||[])+'</ul>'+(CL.chips.length?'<p class="note">'+CL.chips.map(function(c){return img(c[0])+' '+c[1]}).join(' · ')+'</p>':''))+
  box('classicon_'+S.c,RA.name+' '+CL.name,'<ul>'+(cr?pro([cr]):'')+(best.indexOf(S.r)>-1?pro(['Tra le razze più consigliate per '+CL.name]):best.length?con(['Per '+CL.name+' sono più consigliate: '+best.map(function(k){return D.races[k].name}).join(', ')]):'')+'</ul>')}

// classe (con i talenti), rotte e nodi Ore/Herb sono file a parte (build.js, split): ognuno si scarica una volta, quando serve
var GOT={};
function part(f){if(GOT[f])return GOT[f];
 return GOT[f]=fetch((f==='nodes'?'data/':'data/'+document.documentElement.lang+'/')+f+'.json?'+D.parts[f]).then(function(r){if(!r.ok)throw Error(f+' '+r.status);return r.json()}).then(function(o){
  if(f==='nodes')D.map.nodes=o;else if(f.slice(0,2)==='r-')D.routes[f.slice(2)]=o;else{D.classes[f]=o.c;D.talents[f]=o.t}GOT[f]=true},function(e){delete GOT[f];throw e})}
function loadAll(){return Promise.all(Object.keys(D.parts).map(part))}
// file che servono al personaggio: classe, rotta di partenza e, col cambio di continente, la rotta d'arrivo
function needs(){var r=D.races[S.r],R=D.routes[r.start],to=R.trunk==='kalimdor'?'eastern-kingdoms':'kalimdor',t=S.o.x&&D.transfers&&D.transfers[r.faction+':'+R.trunk+'>'+to],a=[S.c,'r-'+r.start];
 if(t&&D.routes[t.joinRoute])a.push('r-'+t.joinRoute);return a.filter(function(f){return GOT[f]!==true})}
// then: cosa fare dopo il disegno (anche quando prima va scaricato un file)
function renderAll(then){var w=needs();
 if(w.length){Promise.all(w.map(part)).then(function(){renderAll(then)},function(e){console.error(e);$('plan').innerHTML='<p class="note">Non riesco a caricare i dati della guida: controlla la connessione e ricarica la pagina.</p>'});return}
 bind();drawPick();renderClass();$('bSel').innerHTML=bCards();renderPath();drawMap();renderLevel();bugLink();unsure();dgmInit();if(S.tab==='mappa')setTimeout(function(){dgmShow(DM.want)},40);if(then)then()}
initMap();renderAll(function(){$('bSure').checked=!!P.sure;document.body.classList.toggle('sure',!!P.sure);goHome(HOME)});
