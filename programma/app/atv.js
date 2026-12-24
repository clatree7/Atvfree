const guide=Object.fromEntries(["Rai 1", "Rai 2", "Rai 3", "Rete 4", "Canale 5", "Italia 1", "La 7", "TV8", "Rai Movie", "Rai Premium", "Rai Storia", "Rai News 24", "Rai Sport", "Rai 4", "Rai 5", "Rai Gulp", "Rai Yoyo", "Rai Scuola"].map(k=>[k,[]]));
const $=s=>document.getElementById(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,''),fmt=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'}),time=t=>fmt.format(t*1000),day=t=>new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'numeric',month:'short'}).format(t*1000),num=n=>n.toLocaleString('it-IT'),demo=Math.floor(Date.now()/1000);
const magnify='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
let mode='all',page='home',slot=0,limit=15,query='',saved=[],timer;
try{saved=JSON.parse(localStorage.atv06||'[]')}catch{}
const vod=['Report','Kilimangiaro','Il paradiso delle signore','TV Talk','Unomattina in famiglia','Geo'].map(n=>({n,url:'https://www.raiplay.it/programmi/'+norm(n)}));
const schedule=Object.entries(guide).flatMap(([k,v])=>v.map(([a,b,n,g])=>({k,a,b,n:n.replace(/^Stag\. 2026 - /,''),g}))).sort((a,b)=>a.a-b.a);

const cid=k=>'net'+encodeURIComponent(k).replaceAll("'",'%27');
let all=[];
function add(prefix,rows,fn){rows.forEach((v,i)=>{let o=fn(v);o.id=prefix==='c'?cid(o.uid):prefix+i;o.kind=prefix;o.key=norm(o.n);all.push(o)})}
add('v',vod,x=>({...x}));add('p',schedule,x=>({...x}));add('c',catalog,([n,country,g,url,streams,uid,langs,height,hls,flags,names,net])=>({n,country,g,url,streams,uid,langs,height,hls,flags,names,net}));
add('d',[["Il treno dei bambini", "Film", "Netflix", "https://www.netflix.com/it/title/81685656"], ["Mare fuori", "Serie", "RaiPlay", "https://www.raiplay.it/programmi/marefuori"], ["Le Iene", "Trasmissione", "Mediaset Infinity", "https://mediasetinfinity.mediaset.it/programmi-tv/leiene_SE000000000061"], ["Air - La storia del grande salto", "Film", "Prime Video", "https://www.primevideo.com/-/it/detail/0HU8NSAWO6AEW0DH1RNPMTRGLP"], ["Mare fuori \u00b7 S1E1 \u00b7 Vite spezzate", "Puntata", "RaiPlay", "https://www.raiplay.it/video/2020/09/Mare-fuori-S1E1-Vite-spezzate-68f4e856-ad6a-4061-b5ea-63148b35bd55.html"], ["Mare fuori \u00b7 S1E2 \u00b7 Educazione criminale", "Puntata", "RaiPlay", "https://www.raiplay.it/video/2020/09/Mare-fuori-S1E2-Educazione-criminale-c73a59c1-d02e-48a0-b2df-64f767ab1cf8.html"], ["I Cesaroni \u00b7 Stagione 1", "Serie", "Mediaset Infinity", "https://mediasetinfinity.mediaset.it/fiction/icesaroni/stagione1_SE000000000304%2CST000000000713"], ["Il Gattopardo", "Serie", "Netflix", "https://www.netflix.com/it/title/81392676"], ["La legge di Lidia Po\u00ebt", "Serie", "Netflix", "https://www.netflix.com/it/title/81414644"], ["LOL \u00b7 Chi ride \u00e8 fuori \u00b7 Stagione 1", "Trasmissione", "Prime Video", "https://www.primevideo.com/-/it/detail/0PUCJC0J2GJKS10JKJU3ZAFR0O"], ["Tramite amicizia", "Film", "RaiPlay", "https://www.raiplay.it/programmi/tramiteamicizia"], ["\u00c8 stata la mano di Dio", "Film", "Netflix", "https://www.netflix.com/it/title/81156325"], ["La vita davanti a s\u00e9", "Film", "Netflix", "https://www.netflix.com/it/title/81046378"], ["Natale in casa Cupiello", "Film", "RaiPlay", "https://www.raiplay.it/programmi/nataleincasacupiellofilm"], ["Il sindaco del rione Sanit\u00e0", "Film", "RaiPlay", "https://www.raiplay.it/programmi/ilsindacodelrionesanita-ilfilm/il-film/il-film"], ["Otto e mezzo \u00b7 18 giugno 2026", "Puntata", "LA7", "https://www.la7.it/otto-e-mezzo/articolo/otto-e-mezzo-rivedi-la-puntata-del-18-giugno-649635"]],([n,type,source,url])=>({n,type,source,url}));
let section='Tutti',service='Tutte';
function classify(x){
 if(x.kind==='d')return x.type;
 if(x.kind==='v')return x.n.startsWith('Il paradiso')?'Serie':'Trasmissione';
 if(x.kind==='e')return x.type==='Programma'?'Trasmissione':x.type==='Video'?(/puntata/i.test(x.n)&&!/promo/i.test(x.n)?'Puntata':'Video'):'';
 if(x.kind==='p')return x.g==='Film'?'Film':/Stag[.] *[0-9]{1,2} Ep[.]|S[0-9]+E[0-9]+/i.test(x.n)?'Serie':'Guida';
 return ''
}
function where(x){return x.kind==='v'?'RaiPlay':x.kind==='p'?'Guida TV':x.source}
function checkIT(n){return link('https://www.justwatch.com/it/cerca?q='+encodeURIComponent(n.trim()),'Cerca su JustWatch Italia')}
const map=new Map(all.map(x=>[x.id,x])),programs=all.filter(x=>x.kind==='p'),onDemand=all.filter(x=>x.kind==='v');
const btn=(a,t,c='')=>'<button class="'+c+'" data-go="'+esc(a)+'">'+t+'</button>',link=(url,label)=>/^https:\/\//.test(url)?'<a class="primary" target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗︎</a>':'';
const statuses=x=>x.a<=demo&&x.b>demo?'In onda':x.b<=demo?'Già trasmesso':'In programma';
const when=x=>day(x.a)+' · '+time(x.a)+' – '+time(x.b);
let own=[];
try{own=JSON.parse(localStorage.atvCustom||'[]').filter(x=>/^m[0-9]+$/.test(x.id)&&x.kind==='m'&&typeof x.n==='string'&&typeof x.url==='string'&&x.url.startsWith('https://'))}catch{}
function register(x){x.key=norm(x.n);all.unshift(x);map.set(x.id,x)}
own.forEach(register);

const tags={news:'notizie informazione telegiornale',sports:'sport calcio',documentary:'documentari',kids:'bambini ragazzi',movies:'film cinema',music:'musica',culture:'cultura',entertainment:'intrattenimento'};
let countries;
try{countries=new Intl.DisplayNames(['it'],{type:'region'})}catch{}
const countryCache={};
function region(k){
 if(!countryCache[k]){try{countryCache[k]=countries.of(k)}catch{countryCache[k]=k}}
 return countryCache[k]
}
const localLang={ita:'italiano',eng:'inglese',spa:'spagnolo',fra:'francese',deu:'tedesco',por:'portoghese',ara:'arabo',rus:'russo',cat:'catalano',srd:'sardo',zho:'cinese',jpn:'giapponese'};
const filters={country:'',lang:'',genre:'',flow:''};
const labelMap={'Geo-blocked':'Limiti geografici segnalati','Not 24/7':'Orario limitato segnalato'};
function flowtext(x){
 return x.url?'Pagina web':'Solo scheda'
}
function filt(x){
 return (!filters.country||filters.country===x.country)&&(!filters.lang||x.langs.includes(filters.lang))&&(!filters.genre||x.g.split(' ').includes(filters.genre))&&(!filters.flow||({official:!!howOpens(x),personal:x.personal,any:x.streams,hls:x.hls,hd:x.height>=720,site:x.url})[filters.flow])
}
function options(id,title,rows){
 return '<label>'+title+'<select id="f'+id+'"><option value="">Tutti</option>'+rows.map(([k,n])=>'<option value="'+esc(k)+'" '+(filters[id]===k?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
}
const networks=all.filter(x=>x.kind==='c');
const ct=[...new Set(networks.map(x=>x.country))].map(k=>[k,region(k)||k]).sort((a,b)=>a[1].localeCompare(b[1]));
let opts=[['IT','Italia'],['ES','Spagna'],['FR','Francia'],...ct.filter(([k])=>!['IT','ES','FR'].includes(k))];
const ls=[...new Set(networks.flatMap(x=>x.langs))].map(k=>[k,localLang[k]||k]).sort((a,b)=>Number(b[0]==='ita')-Number(a[0]==='ita')||a[1].localeCompare(b[1],'it'));
const cats=[...new Set(networks.flatMap(x=>x.g.split(' ')))].filter(Boolean).sort().map(k=>[k,tags[k]?.split(' ')[0]||k]);
let personal=[],listNote='';
$('dialog').addEventListener('close',()=>{if(!$('dialog').open&&$('dialog').querySelector('.privateEntry'))$('dialog').replaceChildren()});
function loadList(rows){
 if($('dialog').querySelector('.privateEntry'))$('dialog').replaceChildren();
 for(let x of personal)map.delete(x.id);
 personal=rows;recent.clear();personalSources();
 try{rows.length?localStorage.atvLista=JSON.stringify(rows.map(x=>[x.n,x.group,x.privateURL])):localStorage.removeItem('atvLista')}catch{listNote='Lista troppo grande per restare salvata: vale solo per questa sessione.'}
 for(let x of personal)map.set(x.id,x);
 for(let k in filters)filters[k]='';
 if(rows.length)filters.flow='personal';
 query='';limit=15;if(page==='channels'){chFilter=rows.length?'La mia lista':'all';show('channels')}else if($('q')){$('q').value='';results()}
}
function parseList(raw){
 if(/^#EXT-X-/im.test(raw))throw Error('Seleziona un elenco di canali, non il manifest di una singola diretta.');
 let rows=[],seen=new Set(),n='',group='';
 for(let line of raw.split(/\r?\n/)){
  line=line.trim();
  if(/^#EXTINF:/i.test(line)){
   n=line.replace(/^#EXTINF:(?:"[^"]*"|[^",])*,/i,'').trim().slice(0,160);
   group=(line.match(/group-title="([^"]*)"/i)?.[1]||'').slice(0,80);continue
  }
  if(/^#EXTGRP:/i.test(line))group=line.slice(8,88);
  if(!line||line.startsWith('#'))continue;
  let title=n;n='';
  if(!title||title.startsWith('#')||!/^https?:\/\//i.test(line)||line.includes('|'))continue;
  let u;try{u=new URL(line)}catch{continue}
  if(u.username||u.password||seen.has(u.href))continue;
  seen.add(u.href);
  rows.push({id:'tmp'+rows.length,n:title,key:norm(title),words:norm(title+' '+group),aka:[],kind:'c',country:'M3U',langs:[],g:'',group,streams:1,hls:Number(/\.m3u8$/i.test(u.pathname)),personal:true,uid:'lista:'+u.href,names:[],flags:[],url:'',height:0,net:'',privateURL:u.href});
 }
 if(!rows.length)throw Error('Nessuna voce valida. Serve una lista M3U con nomi EXTINF e indirizzi HTTP o HTTPS.');
 return rows
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='m3u')return;
 let file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>5*1024*1024)throw Error('La lista supera 5 MB.');
  let rows=parseList(await file.text());
  loadList(rows)
 }catch(err){alert(err.message)}
});
function panelIP(){
 return '<div class="pickers">'+options('country','Paese',opts)+options('lang','Lingua',ls)+'</div><div class="pickers">'+options('genre','Genere',cats)+options('flow','Fonte',[...(personal.length?[['personal','La mia lista']]:[]),['official','Diretta ufficiale'],['site','Con sito']])+'</div><div class="tabs">'+btn('italy','Italia','chip')+btn('france','Francia · News','chip')+btn('reset','Azzera filtri','link')+btn('importList','＋ Lista M3U','chip')+(personal.length?btn('dropList','Rimuovi lista ('+personal.length+')','link'):'')+'</div><p style="font-size:13px">Liste M3U fino a 5 MB, salvate solo in questo browser. '+esc(listNote)+'<br>IPTV-org · '+esc(ipdate.slice(0,10))+' · Disponibilità variabile.</p>'
}
function meta(x){
 let out='<div class="block"><h3>'+esc(flowtext(x))+'</h3><p>'+esc([x.langs.map(k=>localLang[k]||k).join(', '),x.hls?x.hls+' indirizzi .m3u8':'',...x.flags.map(l=>labelMap[l]||l)].filter(Boolean).join(' · ')||'Nessun dato tecnico aggiuntivo')+'</p><small>IPTV-org · '+esc(x.uid)+' · '+esc(ipdate.slice(0,10))+'<br>Lingue riferite alla rete. Qualità massima dichiarata. Riproduzione non verificata.</small></div>';
 return out
}

for(const x of all){
 let a=x.kind==='c'?[...x.names,x.net].filter(Boolean):[];
 x.aka=a.map(norm);
 let ep=x.n.match(/S(\d+)E(\d+)/i);
 x.words=norm([x.n,...(x.langs||[]).map(k=>localLang[k]||k),x.hls?'hls m3u8':'',classify(x),ep?'stagione '+ep[1]+' episodio '+ep[2]+' puntata '+ep[2]+' s'+ep[1].padStart(2,'0')+'e'+ep[2].padStart(2,'0'):'',x.k,x.g,x.country,x.type,x.source,...a,...(x.g||'').split(' ').map(g=>tags[g]),x.country?region(x.country):'',x.kind==='v'?'RaiPlay':''].join(' '));
}
function near(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
 return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
}
const pairs=new Map(),recent=new Map();
function put(idx,k,x){let l=idx.get(k);if(!l)idx.set(k,l=[]);l.push(x)}
for(const x of all){
 if(x.kind==='m')continue;

 let grams=new Set();
 for(let i=1;i<x.words.length;i++)grams.add(x.words.slice(i-1,i+1));
 for(const k of grams)put(pairs,k,x)
}
function pool(parts,s){
 if(s.length<2)return all;
 let best=all;
 for(const part of [...parts,s]){
  let shortest=all;
  for(let i=1;i<part.length;i++){
   let l=pairs.get(part.slice(i-1,i+1))||[];
   if(l.length<shortest.length)shortest=l
  }
  if(part===s&&parts.length>1)continue;
  if(shortest.length<best.length)best=shortest
 }
 let set=new Set(best);
 if(parts.length>1)for(let x of pairs.get(s.slice(0,2))||[])if(x.key.includes(s)||x.aka.includes(s))set.add(x);
 if(s.length>=4){
  for(let pair of [s.slice(0,2),s.slice(-2)])for(let x of pairs.get(pair)||[])if(Math.abs(x.key.length-s.length)<=1)set.add(x)
 }
 for(let x of own)if(map.has(x.id))set.add(x);
 return set
}

function matches(q,mode){
 const token=JSON.stringify([q,mode,mode==='iptv'?filters:null,own.length]);
 if(recent.has(token))return recent.get(token).slice();
 const parts=q.split(/\s+/).map(norm).filter(Boolean),s=norm(q),out=[];
 let candidates=pool(parts,s);if(mode==='iptv'&&personal.length)candidates=[...candidates,...personal];
 for(const x of candidates){
 if(mode==='iptv'&&(x.kind!=='c'||!filt(x)))continue;
 let chan='cmr'.includes(x.kind)||x.type==='Canale',v=x.kind==='d'||x.kind==='v'||['Video','Programma'].includes(x.type);
 if(mode==='film'&&classify(x)!=='Film'||mode==='serie'&&classify(x)!=='Serie'&&!(x.kind==='d'&&/S[0-9]+E[0-9]+/i.test(x.n))||mode==='channels'&&!chan||mode==='shows'&&!(x.kind==='p'||classify(x)==='Trasmissione'||classify(x)==='Puntata')||mode==='vod'&&!v||mode==='web'&&x.kind!=='e')continue;
 let score=!s?1:x.key===s?100:x.aka?.includes(s)?94:x.key.startsWith(s)?85:x.key.includes(s)?74:parts.every(w=>(x.words||x.key).includes(w))?58:near(x.key,s)?42:0;
 if(score)out.push([x,score+(mode==="iptv"&&x.streams&&x.aka?.includes(s)?7:0)+(x.type==="Video"?3:0)+(x.kind==='v'?4:x.kind==='c'?2:0)-(x.b<=demo?1:0)])
 }
 if(s||mode==='iptv')out.sort((a,b)=>b[1]-a[1]||Number(!!b[0].streams)-Number(!!a[0].streams)||Number(!!b[0].url)-Number(!!a[0].url)||a[0].n.localeCompare(b[0].n));
 const result=out.map(r=>r[0]);
 if(recent.size>=24)recent.delete(recent.keys().next().value);
 recent.set(token,result);return result.slice()
}
function web(q){
 let term=encodeURIComponent(q.trim().slice(0,120));
 return '<div class="block"><h3>Estendi la ricerca</h3><p>Apri la ricerca su un altro sito. Il testo viene inviato solo al sito che scegli.</p><div class="tabs">'+link('https://www.google.com/search?q='+term+'%20diretta%20streaming','Web · dirette')+link('https://www.youtube.com/results?search_query='+term,'YouTube')+link('https://www.dailymotion.com/search/'+term+'/videos','Dailymotion')+link('https://www.google.com/search?q='+term+'%20puntate%20on%20demand','Web · puntate')+'</div></div>'
}

let watches=[];try{watches=JSON.parse(localStorage.atvWatches||'[]')}catch{}
function signature(x){return x.kind==='p'?[x.k,x.a,x.n].join('|'):x.kind==='c'?x.country+'|'+x.n:x.kind==='r'?x.n:x.id}
function watchFilter(w,x){return (!w.section||w.section==='Tutti'||classify(x)===w.section)&&(!w.service||w.service==='Tutte'||where(x)===w.service)}
function stats(w){let ids=new Set(w.ids);return matches(w.q,w.mode).filter(x=>watchFilter(w,x)&&!ids.has(signature(x))).length}
function watchList(){return watches.length?'<div class="sub">Ricerche seguite · confronto all’apertura</div>'+watches.map((w,i)=>btn('watchOpen:'+i,esc(w.q)+'　·　'+stats(w)+' nuovi','hit')).join(''):''}
let gView='country',gCountry='IT',gLimit=20,gHistory=[];
try{gHistory=JSON.parse(localStorage.atvHistory||'[]').filter(id=>map.has(id))}catch{}
const gKeys=Object.keys(guide);
const gChannels=gKeys.map(k=>networks.find(x=>x.country==='IT'&&x.key===norm(k)));
gKeys.forEach((k,i)=>{
 if(gChannels[i])return;
 const x={n:k,key:norm(k),country:'IT',id:'guide'+i,kind:'c',uid:k,g:'',langs:['ita'],flags:[],names:[],aka:[],streams:0,hls:0,height:0,url:'',net:''};
 gChannels[i]=x;map.set(x.id,x)
});
const isNetwork=x=>x&&!x.personal&&('cmr'.includes(x.kind)||x.type==='Canale');
function recordGuide(x){
 let c=x.kind==='p'?gChannels[gKeys.indexOf(x.k)]:x;
 if(!isNetwork(c))return;
 gHistory=[c.id,...gHistory.filter(id=>id!==c.id)].slice(0,30);
 try{localStorage.atvHistory=JSON.stringify(gHistory)}catch{}
}
function station(){
 return '<div class="guideSwitch" role="group" aria-label="Elenco canali">'+[['recent','Visti di recente'],['country','Per nazione'],['fav','Preferiti']].map(([key,title])=>'<button data-go="gv:'+key+'" aria-pressed="'+(gView===key)+'">'+title+'</button>').join('')+'</div>';
}
const realGuide=window.GUIDA_TV||{}; // dati/guida.js, scritto da palinsesti.py
function guideMoment(){
 const now=new Date();
 if(!slot)return Math.floor(now/1000);
 // La guida è sempre espressa in ora italiana.
 const parts=Object.fromEntries(new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now).map(p=>[p.type,+p.value]));
 const noon=Date.UTC(parts.year,parts.month-1,parts.day+(slot===2?1:0),12);
 const offset=Number(new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'numeric',hourCycle:'h23'}).format(noon))-12;
 const target=noon/1000+3600*((slot===1?21:8)-12-offset);
 return slot===1?Math.max(target,Math.floor(now/1000)):target;
}
function guidePair(x,t){
 const rows=realGuide[x.uid]?.rows||[];
 const active=rows.filter(([a,b])=>a<=t&&t<b);
 const after=rows.find(([a])=>a>t&&a-t<86400&&(slot!==1||day(a)===day(t)));
 const following=after?rows.filter(([a,b])=>a===after[0]||(a<after[0]&&b>after[0])):[];
 return [active,following].map((group,i)=>{
  if(group.length!==1)return '<span>'+(group.length?'Orari sovrapposti':i?'Vedi giornata':'Orario non pubblicato')+'</span>';
  const [a,b,n]=group[0];
  const progress=i===0&&slot===0?'<progress style="width:100%;height:4px" max="'+(b-a)+'" value="'+(t-a)+'"></progress>':'';
  return '<span>'+esc(n)+'</span><small>'+(day(a)!==day(t)?day(a)+' · ':'')+time(a)+(b?' – '+time(b):'')+'</small>'+progress;
 });
}
const regions={abruzzo:'Abruzzo',basilicata:'Basilicata',bolzano:'Bolzano',calabria:'Calabria',campania:'Campania',emiliaromagna:'Emilia-Romagna',fvg:'Friuli Venezia Giulia',lazio:'Lazio',liguria:'Liguria',lombardia:'Lombardia',marche:'Marche',molise:'Molise',piemonte:'Piemonte',puglia:'Puglia',sardegna:'Sardegna',sicilia:'Sicilia',toscana:'Toscana',trento:'Trento',umbria:'Umbria',vda:'Valle d’Aosta',veneto:'Veneto'};
let myRegion='';try{myRegion=regions[localStorage.atvRegione]?localStorage.atvRegione:''}catch{}
const regionalNews=()=>'https://www.rainews.it/tgr'+(myRegion?'/'+myRegion+'/notiziari':'');
function regionalLabel(){return myRegion?'TGR '+regions[myRegion]:'TGR della tua regione'}
document.addEventListener('change',e=>{if(e.target.id==='region'){myRegion=e.target.value;try{localStorage.atvRegione=myRegion}catch{}}});
function refreshTimes(){
 for(const button of document.querySelectorAll('[data-go="regionalTV"]'))button.textContent=regionalLabel();
 if(!['home','channels'].includes(page))return;
 const t=page==='home'?guideMoment():Math.floor(Date.now()/1000);
 const stamp=$('epgStamp');
 if(stamp)stamp.textContent=day(t)+' · '+time(t);
 for(const el of document.querySelectorAll('[data-epg]')){
  const x=map.get(el.dataset.epg);
  if(x)el.innerHTML=guidePair(x,t)[Number(el.dataset.side)];
 }
}
setInterval(refreshTimes,30000);
document.addEventListener('visibilitychange',refreshTimes);
// Numeri del digitale terrestre per i soli canali della guida nazionale.
const chNumbers={'Rai 1':1,'Rai 2':2,'Rai 3':3,'Rete 4':4,'Canale 5':5,'Italia 1':6,'La 7':7,'TV8':8,'Rai 4':21,'Rai 5':23,'Rai Movie':24,'Rai Premium':25,'Rai Gulp':42,'Rai Yoyo':43,'Rai News 24':48,'Rai Storia':54,'Rai Scuola':57,'Rai Sport':58};
const numberOf=x=>chNumbers[gKeys[gChannels.indexOf(x)]]||chUid[x.uid];
const byNumber=n=>watchable().find(x=>numberOf(x)===n);
const numberTag=x=>numberOf(x)?'<span class="chNum">'+numberOf(x)+'</span>':'';
function nowGrid(){
 const t=Math.floor(Date.now()/1000);
 const onAir=x=>realGuide[x.uid]?.rows.some(([a,b])=>a<=t&&t<b);
 const favs=saved.map(id=>map.get(id)).filter(isNetwork);
 const list=[...new Set([...favs,...gChannels.filter(onAir).sort((a,b)=>numberOf(a)-numberOf(b)),...networks.filter(x=>x.country==='IT'&&onAir(x))])].slice(0,8);
 if(!list.length)return '';
 return '<h2>In onda ora</h2><div class="nowGrid">'+list.map(x=>btn('open:'+x.id,'<strong>'+numberTag(x)+esc(x.n)+(saved.includes(x.id)?' ★':'')+'</strong><div data-epg="'+esc(x.id)+'" data-side="0">'+guidePair(x,t)[0]+'</div>','nowTile')).join('')+'</div>';
}
function resumeButton(){
 const x=map.get(gHistory[0]);
 return isNetwork(x)?btn('open:'+x.id,'Riprendi '+esc(x.n)):'';
}
function guideRows(t,head){
 let rows=gView==='country'?[...(gCountry==='IT'?gChannels.filter(Boolean):[]),...networks.filter(x=>x.country===gCountry&&!gChannels.includes(x))]:(gView==='recent'?gHistory:saved).map(id=>map.get(id)).filter(isNetwork);
 let out=gView==='country'?'<label class="gPick"><select aria-label="Nazione" id="gPick">'+opts.map(([k,n])=>'<option value="'+esc(k)+'" '+(k===gCountry?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select><small>'+num(rows.length)+' canali</small></label>':'';
 if(!rows.length)return out+'<div class="block"><p>'+(gView==='fav'?'Tocca la stella accanto a un canale per aggiungerlo ai preferiti.':'Qui troverai gli ultimi canali di cui hai aperto la scheda o un programma.')+'</p>'+btn('gv:country','Sfoglia per nazione','primary')+'</div>';
 const covered=x=>realGuide[x.uid]?.rows.some(([a,b])=>(a<=t&&t<b)||(t<a&&a<t+86400));
 const place=x=>gChannels.includes(x)?numberOf(x)||99:999;
 if(gView==='country')rows.sort((a,b)=>place(a)-place(b)||Number(!!covered(b))-Number(!!covered(a))||(covered(a)?0:Number(direct(b))-Number(direct(a))));
 if(!Object.keys(realGuide).length)out+='<p>Per vedere gli orari dei programmi avvia A tv con il suo programma di avvio, collegato a Internet.</p>';
 else if(!Object.values(realGuide).some(g=>g.rows.some(([a,b])=>b>t)))out+='<p>Orari da aggiornare. Chiudi e riavvia A tv.</p>';
 const visible=rows.slice(0,gLimit);
 out+=head;
 for(const x of visible){
  const pair=guidePair(x,t);
  let on=saved.includes(x.id);
  let star='<button class="gStar" aria-label="Preferito '+esc(x.n)+'" aria-pressed="'+on+'" data-go="save:'+esc(x.id)+'">'+(on?'★':'☆')+'</button>';
  const open='open:'+x.id;
  const title=btn(open,numberTag(x)+esc(x.n));
  const command=direct(x)?(raiStation(x)?'▶ RaiPlay':'▶ Guarda in A tv'):(x.country==='IT'&&x.n.startsWith('Rai ')?'Diretta su RaiPlay ↗':howOpens(x)?'Diretta ufficiale ↗':'Apri scheda');
  const cells=covered(x)?pair.map((body,side)=>btn(side?'dayList:'+x.id:open,'<div style="min-width:0;width:100%" data-epg="'+esc(x.id)+'" data-side="'+side+'">'+body+'</div>')).join(''):
    btn(open,command,'gWide noTime');
  out+='<div class="line gRow">'+title+cells+star+'</div>';
 }
 return out+(rows.length>gLimit?btn('gMore','Mostra altri canali','link'):'')
}
function dayList(x,when){
 const t=when||guideMoment(), data=realGuide[x.uid];
 if(!data)return;
 const d=$('dialog');
 const entries=data.rows.filter(([a,b])=>day(a)===day(t)||(a<=t&&t<b));
 d.innerHTML='<div class="row"><h2>'+esc(x.n)+' · '+day(t)+'</h2>'+btn('close','Chiudi')+'</div><div class="tabs">'+btn('open:'+x.id,'Apri canale','primary')+(data.rows.some(([a])=>day(a)===day(t+86400))?btn('dayList:'+x.id+':'+(t+86400),'Giorno dopo ›'):'')+(day(t)!==day(adesso())?btn('dayList:'+x.id+':'+adesso(),'‹ Oggi'):'')+link(data.source,'Palinsesto ufficiale')+'</div>'+
 entries.map(([a,b,n])=>{const passato=(b||a+1800)<=adesso(),c='epgEntry '+(a<=adesso()&&adesso()<b?'nowEntry':''),h='<small>'+time(a)+(b?' – '+time(b):'')+'</small><strong>'+segno(x.uid,a)+esc(n)+'</strong>';return passato?'<div class="'+c+'" style="opacity:.55">'+h+'</div>':btn('pr:'+x.uid+'|'+a,h,c)}).join('');
 if(!d.open)d.showModal();
 d.scrollTop=0;(d.querySelector('.nowEntry')||d.querySelector('button.epgEntry'))?.focus();
}
function refreshGuide(){if(page!=='home')return;const go=document.activeElement?.dataset?.go;$('view').innerHTML=home();if(go&&viaKeys)focusGo(go)}
document.addEventListener('change',e=>{if(e.target.id==='gPick'){gCountry=e.target.value;gLimit=20;refreshGuide();$('gPick').focus({preventScroll:true})}});
function hit(x){
 if(x.kind==='c'&&mode==='iptv')return btn('open:'+x.id,'<b>'+esc(x.country)+'</b><span>'+esc(x.n)+'<small>'+(raiStation(x)?'▶ RaiPlay':direct(x)?'Guarda in A tv':howOpens(x)?'Diretta ufficiale':'Scheda')+' · '+esc(x.group||x.langs.slice(0,2).map(k=>localLang[k]||k).join(', '))+'</small></span><em>›</em>','hit');
 if(x.kind==='d')return btn('open:'+x.id,'<b class="vod">▶︎</b><span>'+esc(x.n)+'<small>'+esc(x.source)+' · On demand</small></span><em>'+esc(x.type)+' ›</em>','hit');
 let [code,info,label,css]=x.kind==='m'?['＋',new URL(x.url).hostname,'Personale','']:x.kind==='v'?['▶︎','RaiPlay · Puntate e video','On demand','vod']:x.kind==='p'?['TV',x.k+' · '+when(x),statuses(x),'']:x.kind==='c'?[x.country,raiStation(x)?'▶ RaiPlay':direct(x)?'Guarda in A tv':howOpens(x)?'Diretta ufficiale':'Scheda canale','Canale','']:['＋','','Canale',''];
 return btn('open:'+x.id,'<b class="'+css+'">'+esc(code)+'</b><span>'+esc(x.n)+'<small>'+esc(info)+'</small></span><em>'+label+' ›</em>','hit')
}
function home(){
 let t=guideMoment();
 let out='<div class="hero"><div class="tag">A tv</div><h1>Dirette TV</h1><p>Seleziona un canale per avviare la diretta.</p><div class="tabs">'+btn('channels','Lista canali','primary')+btn('regionalTV',regionalLabel(),'primary')+btn('go:vod','On demand')+btn('cc','CC · Sottotitoli')+resumeButton()+'</div></div>'+(slot===0?nowGrid():'')+btn('go:all',magnify+'Cerca un canale, un programma o un film','bar')+'<div class="row band"><h2>Guida TV</h2><div class="tabs">'+['Adesso','Stasera','Domani'].map((l,i)=>btn('slot:'+i,l,'chip '+(slot===i?'on':''))).join('')+'</div></div><div class="line head"><small>Canale</small><small id="epgStamp">'+day(t)+' · '+time(t)+'</small><small>A seguire · Apri giornata</small></div>';
 out=out.replace('<div class="row band">',station()+'<div class="row band">');
 let cut=out.indexOf('<div class="line head">');
 out=out.slice(0,cut)+guideRows(t,out.slice(cut));
 return out
}
const icons11=['M3 5h18v13H3z M8 21h8 M12 18v3','M3 4h7v7H3z M14 4h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6','M5 3h14v18l-7-5-7 5z','M3 6h5m5 0h8M3 18h9m5 0h4 M13 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'];
function askExit(){
 $('dialog').innerHTML='<h2>Vuoi uscire da A tv?</h2><p>La diretta si ferma. Preferiti e liste restano salvati in questo browser.</p><div class="row">'+btn('close','Resta')+btn('exitNow','Esci','primary')+'</div>';
 if(!$('dialog').open)$('dialog').showModal();$('dialog').querySelector('button').focus()
}
function exitNow(){
 if(outside)closeOutside();
 window.close();
 // Se siamo ancora qui il browser non lascia chiudere la pagina: lo si dice.
 setTimeout(()=>{$('dialog').innerHTML='<h2>A tv non può chiudersi da sola</h2><p>Il browser non lo permette. Chiudi la scheda o la finestra del browser.</p>'+btn('close','Ho capito');
  if(!$('dialog').open)$('dialog').showModal();$('dialog').querySelector('button').focus()},900)
}
function navbar(p){return ['home','channels','search','list','prefs'].map((k,i)=>btn(k,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons11[i]+'"/></svg><span>'+['Guida TV','Canali','Cerca','La mia TV','Impostazioni'][i]+'</span>',p===k||k==='search'&&p==='browse'?'on':'')).join('')}
const switch11=b=>'<div class="tabs switch">'+btn('search','Ricerca libera',b?'':'on')+btn('browse','Esplora',b?'on':'')+'</div>';
function explore11(){return '<div class="panel">'+switch11(true)+'<h1>Esplora</h1><div class="grid11">'+[['go:iptv','IPTV nel mondo','Paese, lingua e genere'],['it11','Reti italiane','Tutte quelle del catalogo'],['go:vod','On demand','Film, serie e trasmissioni'],['channels','Canali','Tutti quelli con una diretta']].map(([a,l,d])=>btn(a,'<strong>'+l+'　›</strong><small>'+d+'</small>','tile11')).join('')+'</div></div>'}
let big11=false;
big11=localStorage.atvGrande==='1';
function persist11(){try{localStorage.atvGrande=big11?'1':'0'}catch{} document.body.classList.toggle('big11',big11)}
function parseCC(raw){
 const seconds=s=>s.replace(',','.').split(':').reduce((n,k)=>n*60+Number(k),0);
 return raw.replace(/\r/g,'').split(/\n[ \t]*\n/).flatMap(b=>{
 const lines=b.split('\n'),i=lines.findIndex(s=>s.includes('-->'));
 if(i<0)return [];
 let [a,z]=lines[i].trim().split(/\s*-->\s*/);
 let start=seconds(a),end=seconds(z.split(/\s/)[0]);
 return end>start?[{start,end,text:lines.slice(i+1).join('\n').replace(/<[^>]*>/g,'')}]:[]
 }).sort((a,b)=>a.start-b.start)
}
let ccURL='';
function playerCC(){stopLive();
 page='cc';$('view').innerHTML=`<section class="panel"><div class="row"><div class="tag">Lettore locale</div>${btn('prefs','Impostazioni')}</div><h1>Sottotitoli</h1>
 <div id="ccstage" style="position:relative;background:black;border-radius:16px;overflow:hidden"><video playsinline controls loop id="ccv" style="width:100%;display:block;max-height:62vh"></video><div style="pointer-events:none;position:absolute;bottom:22%;text-align:center;left:5%;right:5%;white-space:pre-line;font-size:clamp(16px,2.1vw,36px);line-height:1.55"><span id="ccout" style="background:#000c;color:white;box-decoration-break:clone;-webkit-box-decoration-break:clone"></span></div></div>
 <p id="ccmsg">Scegli un video e il suo file di sottotitoli.</p>
 <div class="tabs"><select aria-label="Lingua sottotitoli" id="ccsel"><option value="-1">Disattivati</option></select>
 <select id="ccsize" aria-label="Dimensione testo"><option value="100%">Normale</option><option value="130%">Grande</option><option value="80%">Piccolo</option></select>
 <button id="ccfull">Schermo intero</button></div>
 <div class="tabs" style="margin-top:14px"><button id="ccminus">− 0,5 s</button><span id="ccdelay">Ritardo 0 s</span><button id="ccplus">+ 0,5 s</button><button id="ccreset">Azzera</button></div>
 <div class="block"><h3>I tuoi file</h3><p>Seleziona prima il video e poi il testo sincronizzato. I file restano sul dispositivo.</p><label>Video <input id="ccfile" type="file" accept="video/*" style="width:100%"></label><br><br><label>Sottotitoli SRT o VTT <input id="cctext" type="file" accept=".srt,.vtt" style="width:100%"></label></div></section>`;
 let v=$('ccv'),sel=$('ccsel'),out=$('ccout'),tracks=[],delay=0;
 function paint(){
 let t=v.currentTime-delay;
 out.textContent=tracks.filter((_,i)=>+sel.value===i||sel.value==='2'&&i<2).flatMap(group=>group.filter(c=>c.start<=t&&t<c.end).map(c=>c.text)).join('\n')
 }
 function shift(n){delay=n;$('ccdelay').textContent='Ritardo '+delay.toLocaleString('it')+' s';paint()}
 v.ontimeupdate=paint;v.onseeked=paint;sel.onchange=paint;
 v.textTracks.onaddtrack=e=>{if(e.track)e.track.mode='disabled'};
 v.onerror=()=>{$('ccmsg').textContent='Formato non riproducibile nel browser. Prova un MP4 H.264.'};
 $('ccplus').onclick=()=>shift(delay+.5);$('ccminus').onclick=()=>shift(delay-.5);$('ccreset').onclick=()=>shift(0);
 $('ccsize').onchange=e=>out.style.fontSize=e.target.value;
 $('ccfull').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('ccstage').requestFullscreen()}catch{$('ccmsg').textContent='Schermo intero non disponibile in questo browser.'}};
 $('ccfile').onchange=e=>{
 let f=e.target.files[0];if(!f)return;
 if(ccURL)URL.revokeObjectURL(ccURL);ccURL=URL.createObjectURL(f);v.src=ccURL;v.loop=false;tracks=[];sel.innerHTML='<option value="-1">Disattivati</option>';$('cctext').value='';shift(0);$('ccmsg').textContent='Seleziona il file SRT o VTT corrispondente.'
 };
 $('cctext').onchange=async e=>{
 let f=e.target.files[0],source=v.src;if(!f)return;
 if(f.size>5000000){$('ccmsg').textContent='Limite di 5 MB per il testo.';return}
 let cues=parseCC(await f.text());if(v.src!==source||!v.isConnected)return;
 if(!cues.length){$('ccmsg').textContent='Nessun testo sincronizzato valido.';return}
 tracks=[cues];sel.innerHTML='<option value="0">Traccia locale</option><option value="-1">Disattivati</option>';$('ccmsg').textContent=cues.length+' battute caricate.';shift(0)
 };
 paint();scrollTo(0,0)
}

function prefs11(){return '<div class="panel"><div class="tag">A tv free</div><h1>Impostazioni</h1>'+btn('refreshApp','Ricarica A tv')+btn('diagnosis','Diagnostica')+
 '<div class="block"><h3>La tua regione</h3><p>Serve al tasto del TGR nella pagina iniziale.</p><select id="region" aria-label="Regione"><option value="">Scegli…</option>'+Object.entries(regions).map(([k,n])=>'<option value="'+k+'" '+(k===myRegion?'selected':'')+'>'+n+'</option>').join('')+'</select></div>'+
 '<div class="block"><h3>I tuoi canali</h3><p>Apri una lista M3U o aggiungi un indirizzo che hai il diritto di usare. Resta tutto in questo browser.</p>'+btn('importList','＋ Apri lista M3U','primary')+btn('add','＋ Aggiungi un canale')+(personal.length?btn('dropList','Rimuovi lista ('+personal.length+')'):'')+'</div>'+
 '<div class="block"><h3>Video e sottotitoli</h3>'+btn('cc','Apri il lettore di sottotitoli')+'</div><div class="block"><h3>Schermo</h3>'+btn('big11',big11?'✓ Testo grande · Disattiva':'Attiva testo grande')+'</div><div class="block"><h3>Tasti</h3><p>T: telecomando sullo schermo · P: i miei avvisi · Frecce: spostati, o cambia canale durante la diretta · Invio: apri · Numeri: vai al canale · Backspace: indietro · G: guida · L: lista canali · C: cerca</p></div>'+
 '<div class="block"><h3>Informazioni</h3><p>Progetto libero e non ufficiale. Nomi e marchi sono delle rispettive emittenti, con cui A tv non è affiliata. A tv apre le loro pagine ufficiali e non trasmette né conserva video. Catalogo: iptv-org, '+esc(ipdate.slice(0,10))+'. Lettore video: hls.js.</p></div></div>'}

let viaKeys=false,trail=[];
const lastGo={};
document.addEventListener('pointerdown',()=>viaKeys=false,true);
document.addEventListener('focusin',e=>{const go=e.target.dataset?.go;if(go&&$('view').contains(e.target)&&page!=='live')lastGo[page]=go});
function focusGo(go){
 const b=[...$('view').querySelectorAll('[data-go]')].find(x=>x.dataset.go===go);
 if(b)b.focus();
 return !!b;
}
function landFocus(){
 if(focusGo(lastGo[page]))return;
 ($('view').querySelector('#q,.nowTile')||$('view').querySelector('button,a,input'))?.focus({preventScroll:true});
}
function goBack(){
 if($('dialog').open)return $('dialog').close();
 if(outside)return run('endTV');
 if(page===trail.at(-1)&&trail.length>1)trail.pop();
 show(trail.at(-1)||'home');
}
let typed='',typedTimer;
function typeNumber(d){
 typed=(typed+d).slice(-3);
 let box=$('typed');
 if(!box){box=document.createElement('div');box.id='typed';box.setAttribute('role','status');document.body.appendChild(box)}
 const k=byNumber(+typed)?.n;
 box.textContent=typed+(k?' · '+k:'');
 clearTimeout(typedTimer);typedTimer=setTimeout(confirmNumber,1300);
}
function confirmNumber(){
 clearTimeout(typedTimer);
 const found=byNumber(+typed),n=typed;typed='';
 if(!found){$('typed').textContent=n+' · nessun canale';typedTimer=setTimeout(()=>{if(!typed)$('typed')?.remove()},1500);return}
 $('typed')?.remove();
 if(page==='search')show('home');
 run('open:'+found.id);
}
function show(p){stopLive();if(trail.at(-1)!==p)trail=[...trail,p].slice(-20);if(ccURL){URL.revokeObjectURL(ccURL);ccURL=""}
 page=p;$('nav').innerHTML=navbar(p);
 if(p==='browse')$('view').innerHTML=explore11();
 if(p==='prefs')$('view').innerHTML=prefs11();
 if(p==='home')$('view').innerHTML=home();
 if(p==='search'){
 $('view').innerHTML='<div class="panel">'+switch11(false)+'<h1>Cosa vuoi guardare?</h1><div class="field">'+magnify+'<input autocomplete="off" aria-label="Cerca per nome" placeholder="Scrivi un titolo o un canale" id="q" value="'+esc(query)+'">'+btn('clear','×')+'</div><div id="tabs" class="tabs"></div><section id="results"></section></div>';
 $('q').oninput=e=>{query=e.target.value;limit=15;results()};results()
 }
 if(p==='channels')$('view').innerHTML=channelsView();
 if(p==='list')$('view').innerHTML='<div class="panel"><h1>La mia TV</h1>'+agenda()+watchList()+'<p>Salvati in questo browser.</p>'+(saved.map(k=>map.get(k)).filter(Boolean).map(hit).join('')||btn('go:all','Cerca un titolo o un canale','primary'))+'</div>';
 scrollTo(0,0);if(viaKeys)landFocus()
}
function raiStation(x){
 return x?.kind==='c'&&x.country==='IT'&&x.uid.startsWith('Rai')&&gKeys.some(k=>norm(k)===x.key);
}
function stationSources(x){
 if(raiStation(x)){
  const site='https://www.raiplay.it/dirette/'+x.key;
  return [{url:site+'?autoplay',external:true,label:'RaiPlay · Avvio automatico ↗'},
          {url:site,external:true,label:'RaiPlay · Apri in una nuova scheda ↗'}];
 }
 if(officialSites[x.uid]&&!liveSources[x.uid])return [{url:officialSites[x.uid],external:true,label:'Diretta sul sito ufficiale ↗'}];
 const [site,...urls]=liveSources[x.uid]||[];
 const rai=x.country==='IT'&&gKeys.some(k=>k.startsWith('Rai ')&&norm(k)===x.key);
 const result=urls.map((url,i)=>({url,i,label:
   'Diretta in A tv'}));
 const web=site||(rai?'https://www.raiplay.it/dirette/'+x.key:x.url);
 if(/^https:\/\//.test(web||''))result.push({url:web,external:true,label:rai?'Apri su RaiPlay ↗':site?'Sito dell’emittente ↗':'Sito segnalato ↗'});
 return result;
}
function preferred(x,options){
 let savedUrl;
 try{savedUrl=localStorage.getItem('atv.pref.'+x.uid)}catch{}
 return options.find(o=>o.url===savedUrl);
}
function pickSource(x){
 const options=stationSources(x),current=preferred(x,options);
 const d=$('dialog');
 d.innerHTML='<div class="row"><h2>'+esc(x.n)+'</h2>'+btn('close','Chiudi')+'</div><div class="sub">Fonti disponibili</div>'+
 (options.map((o,i)=>'<div class="row block">'+btn('watchSource:'+i,esc(o.label),o===current?'primary':'')+
 btn('preferSource:'+i,o===current?'★ Predefinita':'Imposta predefinita','chip')+'</div>').join('')||'<p>Nessuna fonte disponibile.</p>')+
 '<p id="prefMessage">La guida usa la fonte predefinita di questo profilo.</p>'+btn('sourceInfo','Scheda canale')+btn('diagnosis:'+x.uid,'Diagnostica','link');
 d.dataset.station=x.id;
 if(!d.open)d.showModal();
 d.scrollTop=0;
}
function selectSource(a,v){
 const x=map.get($('dialog').dataset.station);
 if(!x)return;
 if(a==='sourceInfo')return detail(x);
 const option=stationSources(x)[Number(v)];
 if(!option)return;
 if(a==='preferSource'){
  try{
   localStorage.setItem('atv.pref.'+x.uid,option.url);
   pickSource(x);
  }catch{$('prefMessage').textContent='Preferenza non salvata. Archiviazione non disponibile.'}
  return;
 }
 openSource(x,option);
}
let outside=null,outsideTimer,externalUid='';
function closeOutside(){
 clearInterval(outsideTimer);
 const win=outside;
 outside=null;
 if(win&&!win.closed)win.close();
 document.getElementById('remoteBar')?.remove();
}
function externalTV(url,channel){
 if(!/^https:\/\//.test(url))return;
 closeOutside();
 if(page==='live')show('home');else stopLive();
 $('dialog').close();
 const h=Math.max(210,Math.min(innerHeight,screen.availHeight)-(innerWidth<700?220:innerWidth<960?165:120));
 const w=Math.max(320,Math.min(innerWidth,screen.availWidth)-spazioTelecomando());
 const opt='popup=yes,width='+w+',height='+h+',left='+window.screenX+',top='+window.screenY;
 const win=window.open('about:blank','_blank',opt);
 if(!win){$('dialog').innerHTML=btn('close','Chiudi')+'<p>Finestra bloccata dal browser.</p>'+link(url,'Apri il sito').replace('<a ','<a data-fallback ');$('dialog').showModal();return}
 win.opener=null;
 outside=win;
 externalUid=channel?.uid||'';
 const bar=document.createElement('div');
 bar.id='remoteBar';
 bar.innerHTML=btn('returnTV','‹ Guida TV','primary')+(channel?.uid==='Rai3.it'?(url===regionalNews()?btn('nationalTV','Rai 3'):btn('regionalTV',regionalLabel(),'primary')):'')+(channel&&howOpens(channel)&&!direct(channel)?btn('raiBack','Canale −')+btn('raiNext','Canale +'):'')+btn('reloadTV','Ricarica')+btn('endTV','Chiudi');
 document.body.appendChild(bar);
 bar.dataset.url=url;
 win.location.replace(url);
 outsideTimer=setInterval(()=>{if(win.closed)closeOutside()},500);
}
window.addEventListener('pagehide',closeOutside);
function remoteCommand(a){
 const c=externalUid?liveChannelById(externalUid):null;
 if(a==='returnTV'||a==='endTV'){
  closeOutside();
  if(a==='returnTV'||page==='live')show('home');
  return;
 }
 if(a==='reloadTV')return externalTV($('remoteBar').dataset.url,c);
 const stations=watchable().filter(x=>!direct(x));
 const next=stations[(stations.indexOf(c)+(a==='raiNext'?1:-1)+stations.length)%stations.length];
 if(next)openSource(next,stationSources(next)[0]);
}
function openSource(x,option){
 recordGuide(x);
 $('dialog').close();
 if(option.external)return externalTV(option.url,x);
 playStation(x.uid,option.i);
}
function groupedSearch(items,q){
 const tokens=query.toLowerCase().split(/\s+/).map(norm).filter(Boolean);
 const primary=[],related=[],vod=[];
 const exactNet=items.find(x=>x.kind==='c'&&x.key===q);
 const titles={'Rai1.it':['unomattinainfamiglia','ilparadisodellesignore'],'Rai3.it':['report','kilimangiaro','geo','tvtalk']};
 const root=tokens[0]?.replace(/\d+$/,'');
 const sibling=x=>!!root&&root.length>=2&&x.key.startsWith(root);
 for(const x of items){
  const words=x.n.toLowerCase().split(/[^\p{L}\p{N}]+/u).map(norm);
  if(x.kind==='c'&&(x.key===q||x.aka?.includes(q)||tokens.every(t=>/^\d+$/.test(t)?words.includes(t):words.some(w=>w.startsWith(t)))))primary.push(x);
  else if(x.kind==='c'||x.type==='Canale'||x.kind==='r'||x.kind==='m'){
   if(!exactNet||sibling(x))related.push(x);
  }
  else if(!exactNet||x.key.includes(q))vod.push(x);
 }
 if(exactNet&&root&&tokens.some(t=>/\d/.test(t))&&mode!=='iptv'){
  for(const x of networks)if(x.kind==='c'&&x.country===exactNet.country&&sibling(x)&&!primary.includes(x)&&!related.includes(x))related.push(x);
 }
 if(mode==='all'&&exactNet){
  for(const x of onDemand)if(titles[exactNet.uid]?.includes(x.key)&&!vod.includes(x))vod.push(x);
 }
 primary.sort((a,b)=>Number(b.key===q)-Number(a.key===q));
 return [['Canali',primary],['Canali e nomi simili',related.sort((a,b)=>a.n.localeCompare(b.n,'it',{numeric:true}))],['Programmi e on demand',vod]];
}

function guideSearch(q){
 if(!q||!['all','shows','vod','web','channels'].includes(mode))return '';
 const regional=/^(?:rai3|tg3|tgtre)?(?:tgr|tgregione|tgregionale|telegiornaleregionale|buongiornoregione)/.test(q)||!!q&&norm(regions[myRegion]||'')===q;
 let html=regional?'<div class="block"><h3>'+regionalLabel()+'</h3><p>Rai 3 · Telegiornale regionale e Buongiorno Regione</p>'+link(regionalNews(),'Guarda le edizioni su RaiNews')+'</div>':'';
 if(!['all','shows'].includes(mode)||q.length<2)return html;
 const now=Date.now()/1000, rows=[], words=query.split(/\s+/).map(norm).filter(Boolean);
 for(const [uid,data] of Object.entries(realGuide)){
  const x=liveChannelById(uid);
  if(!x)continue;
  for(const [a,b,n] of data.rows){
   if(!(b>now||(!b&&a>now)))continue;
   const title=norm(n);
   if(!title.includes(q)&&!words.every(w=>title.includes(w)||x.key===w))continue;
   rows.push({a,b,n,x});
  }
 }
 if(rows.length){
  html+='<div class="sub">In onda e in programma · '+rows.length+'</div>';
  for(const {a,b,n,x} of rows.sort((u,v)=>u.a-v.a).slice(0,limit)){
   const active=a<=now;
   html+=btn((active?'open:':'dayList:')+x.id+(active?'':':'+a),'<b>TV</b><span>'+esc(n)+'<small>'+esc(x.n)+' · '+(active?'Ora':day(a))+' · '+time(a)+(b?' – '+time(b):'')+'</small></span><em>'+(active?'Apri canale':'Guida')+' ›</em>','hit');
  }
  if(rows.length>limit)html+=btn('more','Altri programmi','link');
 }
 return html;
}
function results(){
 $('tabs').innerHTML=[['all','Tutto'],['iptv','IPTV'],['vod','On demand'],['film','Film'],['serie','Serie TV'],['shows','Programmi'],['channels','Canali']].map(([i,v])=>btn('filter:'+i,v,'chip '+(mode===i?'on':''))).join('');
 let q=norm(query),items=matches(query,mode);
 const broadcast=guideSearch(q);
 let html='';
 let media=['vod','film','serie','shows'].includes(mode);
 let w=watches.find(w=>norm(w.q)===q&&w.mode===mode&&(w.section||'Tutti')===section&&(w.service||'Tutte')===service);
 if(w){let seen=new Set(w.ids);items.sort((a,b)=>Number(seen.has(signature(a)))-Number(seen.has(signature(b))));if(stats(w))html+='<p>Prima i nuovi risultati rispetto al salvataggio · '+stats(w)+'</p>'}
 if(mode==='iptv')html=panelIP();
 if(!q&&!media&&mode!=='iptv'){html='<div class="sub">Prova una ricerca</div><div class="tabs">'+(mode==='channels'?['Rai 3','La 7','France 24']:['TGR','Report','Kilimangiaro','TV Talk',...(mode==='all'?['Arte']:[])]).map(v=>btn('term:'+v,v,'chip')).join('')+'</div>';
 if(mode==='all'){html+='<div class="block"><h3>Il catalogo</h3><p>'+num(catalog.length)+' canali · '+(programs.length?num(programs.length)+' passaggi TV':'Programmazione non disponibile')+'</p>'+'</div>';items=onDemand}
 if(mode==='shows')items=items.filter(x=>x.b>demo);
 }
 if(media){
 const types=mode==='vod'?['Tutti','Film','Serie','Trasmissione','Puntata','Video']:['Tutti'];
 if(!types.includes(section))section='Tutti';
 let base=items.filter(x=>section==='Tutti'||classify(x)===section);
 let services=['Tutte',...new Set(base.map(where).filter(Boolean))];
 if(!services.includes(service))service='Tutte';
 items=base.filter(x=>service==='Tutte'||where(x)===service);
 const select=(name,lst,cur,lab)=>'<label>'+lab+'<select id="'+name+'">'+lst.map(k=>'<option '+(cur===k?'selected':'')+' value="'+esc(k)+'">'+esc(k)+'</option>').join('')+'</select></label>';
 html+='<div class="pickers">'+(types.length>1?select('section',types,section,'Contenuto'):'')+select('service',services,service,'Piattaforma')+'</div>';
 if(!q)html+='<p>Selezione locale. Apri la scheda per controllare disponibilità e condizioni.</p>';
 }
 if(q&&mode!=='iptv')html+='<div class="tabs" style="margin-top:14px">'+btn('watch',watches.some(w=>norm(w.q)===q&&w.mode===mode&&(w.section||'Tutti')===section&&(w.service||'Tutte')===service)?'✓ Seguita · Rimuovi':'+ Segui ricerca','chip')+btn('external','Cerca sul web ↗︎','chip')+'</div>';
 if(q&&(media||mode==='all'))html+='<div class="outside">'+checkIT(query)+'</div>';
 if(q&&['all','channels','iptv'].includes(mode)){
  const groups=groupedSearch(items,q);
  const controls=html;
  html='';
  for(const [label,rows] of groups){
   if(!rows.length)continue;
   html+='<div class="sub">'+label+' · '+num(rows.length)+'</div>'+rows.slice(0,label==='Canali e nomi simili'&&limit===15?5:limit).map(hit).join('');
  }
  if(groups.some(([label,rows])=>rows.length>(label==='Canali e nomi simili'&&limit===15?5:limit)))html+=btn('more','Altri risultati','link');
  html=mode==='iptv'?controls+html:html+controls;
 }else{
 if(!broadcast||items.length)html+='<div class="sub">'+(!q&&mode==='all'?'Da rivedere su RaiPlay':num(items.length)+(items.length===1?' risultato':' risultati'))+'</div>'+items.slice(0,limit).map(hit).join('');
 if(items.length>limit)html+=btn('more','Altri risultati','link');
 }
 if(q&&!media&&!broadcast)html+=btn('expand','Cerca in altre fonti','primary')+btn('add','＋ Aggiungi canale','link')+'';
 if(q&&!items.length&&media&&!broadcast)html+='<p>Nessun titolo nella selezione attuale. Prova a cambiare filtro o cerca su JustWatch.</p>';
 $('results').innerHTML=broadcast+html;
 if(mode==='iptv')for(let k in filters)$('f'+k).onchange=e=>{filters[k]=e.target.value;limit=15;results()};
 if($('section'))$('section').onchange=e=>{section=e.target.value;service='Tutte';limit=15;results()};
 if($('service'))$('service').onchange=e=>{service=e.target.value;limit=15;results()}
}
function deep(expand=false){
 let q=norm(query),owned=[],external=[];
 let html='<div class="panel"><div class="tag">Scopri　 /　 Ricerca per nome</div><h1>Trova una rete</h1><form id="lookup"><div class="field">'+magnify+'<input autocomplete="off" id="network" placeholder="Nome della rete" value="'+esc(query)+'" required></div></form><div id="found"></div></div>';
 $('view').innerHTML=html;
 function update(more){
 query=$('network').value.trim();q=norm(query);
 let l=matches(query,'channels'),included=x=>['m','c'].includes(x.kind)||saved.includes(x.id);
 owned=l.filter(included);external=l.filter(x=>!included(x));
 $('found').innerHTML=!q?'<p>Prova con il nome di una rete locale.</p>'+btn('example','Telelombardia','chip'):'<div class="sub">Elenco principale · '+owned.length+'</div>'+(!owned.length?'<p>Nessun canale trovato in elenco.</p>':owned.slice(0,4).map(hit).join(''))+(more?'<div class="sub">Altre fonti · '+external.length+'</div>'+external.slice(0,12).map(hit).join('')+'<p>Verifica la fonte prima di aggiungere il canale.</p>'+btn('external','Cerca sul web ↗︎','primary')+' '+btn('add','＋ Inserisci link')+' '+btn('tracknet','Segui ricerca','link'):btn('expand','Cerca in altre fonti','primary')+'')
 }
 $('network').oninput=()=>update(false);$('lookup').onsubmit=e=>{e.preventDefault();update(true)};update(expand);scrollTo(0,0)
}
function detail(x){
 recordGuide(x);if(page==="home"&&gView==="recent")refreshGuide();
 if(x.personal){
 $('dialog').innerHTML=btn('close','Chiudi')+'<h2 class="privateEntry">'+esc(x.n)+'</h2><p>Lista personale · '+esc(x.group)+'</p>'+btn('station:'+x.uid,'▶ Guarda in A tv','primary')+(x.privateURL.startsWith('http:')?'<p>Indirizzo senza cifratura (HTTP).</p>':'');
 if(!$('dialog').open)$('dialog').showModal();return
 }
 let html='',label='',title=x.n;
 if(x.kind==='d'){
 label=x.type+' · '+x.source;
 html=link(x.url,'Apri su '+x.source)+'<p>Controlla sulla piattaforma se è incluso, a pagamento o richiede un account.</p>'+checkIT(x.n.split(' · ')[0]);
 let same=all.filter(o=>o.kind==='d'&&o.id!==x.id&&o.n.split(' · ')[0]===x.n.split(' · ')[0]);
 if(same.length)html+='<h3>Serie e puntate</h3>'+same.map(hit).join('');
 let tv=programs.filter(o=>o.key===x.key);
 if(tv.length)html+='<div class="sub">Titolo corrispondente in guida</div>'+tv.map(hit).join('');
 }else if(x.kind==='m'){
 label=x.typ==='stream'?'Flusso personale':'Sito personale';
 html=(direct(x)?btn('station:'+x.uid,'▶ Guarda in A tv','primary'):'')+'<p>'+esc(x.url)+'</p>'+link(x.url,'Apri collegamento')+'<p>Indirizzo salvato in questo browser. Riproduzione non verificata.</p>'+btn('delete:'+x.id,'Elimina canale personale');
 }else if(x.kind==='c'){
 label='Canale · '+x.country;
 let k=x.country==='IT'?Object.keys(guide).find(k=>norm(k)===x.key):null,shows=programs.filter(p=>p.k===k&&p.b>demo);
 if(raiStation(x))html+=btn('open:'+x.id,'▶ Avvia su RaiPlay','primary');
 else if(k&&k.startsWith('Rai '))html+=link('https://www.raiplay.it/dirette/'+norm(k),'Diretta su RaiPlay');
 else html+=link(x.url,'Apri sito segnalato');
 
 if(realGuide[x.uid])html+='<h3>In palinsesto</h3>'+guidePair(x,Math.floor(Date.now()/1000)).map(t=>'<div class="block">'+t+'</div>').join('');
 else if(shows.length)html+='<h3>In palinsesto</h3>'+shows.slice(0,3).map(hit).join('');
 else html+='<p>Orari dei programmi non disponibili per questo canale.</p>';
 }else if(x.kind==='p'){
 label=x.k+' · '+statuses(x);
 let v=onDemand.find(o=>x.key.startsWith(o.key));
 html='<p>'+when(x)+' · '+esc(x.g)+'</p>';
 let other=all.filter(o=>o.kind==='d'&&o.key===x.key);if(other.length)html+='<div class="sub">Stesso titolo on demand</div>'+other.map(hit).join('');
 if(!v&&!other.length)html+=checkIT(x.n);
 if(v)html+=link(v.url,'Cerca le puntate su RaiPlay')+'<p>La pagina raccoglie più puntate. Verifica la data dell’episodio.</p>';
 if(x.k.startsWith('Rai ')&&statuses(x)==='In onda')html+=link('https://www.raiplay.it/dirette/'+norm(x.k),'Apri la diretta attuale');
 html+=btn('term:'+encodeURIComponent(x.n),'Cerca altri passaggi');
 }else if(x.kind==='v'){
 label='On demand · RaiPlay';
 html='<p>Apri la pagina del programma per scegliere la puntata. Disponibilità e accesso dipendono da RaiPlay.</p>'+link(x.url,'Apri su RaiPlay');
 let next=programs.filter(p=>p.key.startsWith(x.key)&&p.b>demo);
 html+=next.length?'<div class="sub">In guida</div>'+next.map(hit).join(''):'<p>Programmazione non disponibile.</p>'
 }
 if(x.kind==='c')html+=btn('diagnosis:'+x.uid,'Diagnostica','link');
 const liveChannel=x.kind==='p'?gChannels[gKeys.indexOf(x.k)]:x;
 if(liveChannel&&liveSources[liveChannel.uid]?.length>1)
  html=btn('station:'+liveChannel.uid,'▶ Guarda in A tv','primary')+html;
 $('dialog').innerHTML='<div class="row"><div class="tag">'+esc(label)+'</div>'+btn('close','Chiudi')+'</div><h2>'+esc(title)+'</h2>'+html+btn('save:'+x.id,saved.includes(x.id)?'✓ Rimuovi dalla mia TV':x.kind==='r'||x.type==='Canale'?'+ Aggiungi ai miei canali':'+ Salva nella mia TV');
 if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0;$('dialog').querySelector('button').focus()
}
function form(){
 $('dialog').innerHTML='<div class="row"><div class="tag">I miei canali</div>'+btn('close','Chiudi')+'</div><h2>Aggiungi canale</h2><form id="entry"><label>Nome del canale<input required maxlength="90" id="name" placeholder="Nome emittente" value="'+esc(query)+'"></label><label>Tipo di collegamento<select id="type"><option value="site">Sito o pagina della diretta</option><option value="stream">Flusso HLS (.m3u8)</option></select></label><label>Indirizzo HTTPS<input type="url" required id="address" placeholder="https://…" maxlength="1500"></label><small>Usa un link pubblico senza credenziali. Il canale sarà salvato in questo browser.</small><div id="warning" role="status"></div><button type="submit" class="primary">Salva canale</button></form>';
 $('dialog').showModal();$('name').focus();
 $('entry').onsubmit=e=>{
 e.preventDefault();let n=$('name').value.trim(),typ=$('type').value,w=$('warning'),u;
 try{u=new URL($('address').value.trim());if(!norm(n)||u.protocol!=='https:'||u.username||u.password||typ==='stream'&&!u.pathname.toLowerCase().endsWith('.m3u8'))throw Error()}catch{w.textContent='Controlla nome, indirizzo HTTPS e tipo del link.';return}
 let dup=all.find(x=>['m','c'].includes(x.kind)&&(x.key===norm(n)||x.url===u.href));
 if(dup){w.innerHTML='Già in catalogo. '+btn('open:'+dup.id,'Apri '+esc(dup.n));return}
 let x={n,typ,url:u.href,id:'m'+Date.now(),kind:'m'};
 try{localStorage.atvCustom=JSON.stringify([...own,x]);localStorage.atv06=JSON.stringify([x.id,...saved])}catch{w.textContent='Questo browser non permette il salvataggio.';return}
 register(x);own.push(x);personalSources();saved.unshift(x.id);$('dialog').close();show('list')
 }
}
document.addEventListener('fullscreenchange',()=>{
 const b=document.querySelector('#atvCinema [data-go="screenToggle"]');
 if(b)b.textContent=document.fullscreenElement?'Esci da schermo intero':'Schermo intero';
});
function run(action){
 if(action==='regionalTV')return externalTV(regionalNews(),liveChannelById('Rai3.it'));
 if(action==='nationalTV'){const c=liveChannelById('Rai3.it');return openSource(c,stationSources(c)[0])}
 if(action==='refreshApp'){location.reload();return}
 if(action==='exit')return askExit();
 if(action==='exitNow')return exitNow();
 if(['returnTV','endTV','reloadTV','raiBack','raiNext'].includes(action))return remoteCommand(action);
 {const i=action.indexOf(':');if(azioneProgrammi(i<0?action:action.slice(0,i),i<0?'':action.slice(i+1)))return}
 if(outside)closeOutside();
 if(action==='retryLive')return playStation(tuned);
 if(action==='screenToggle')return (document.fullscreenElement?document.exitFullscreen():$('atvCinema').requestFullscreen()).catch(()=>{});
 if(action==='pauseLive'||action==='soundLive'){
  const v=document.querySelector('#screenLive video');if(!v)return;
  if(action==='pauseLive')v.paused?v.play().catch(()=>{}):v.pause();
  else v.muted=!v.muted;
  return;
 }
 if(action==='liveList'){return show('channels')}
 let i=action.indexOf(':'),a=i<0?action:action.slice(0,i),v=action.slice(i+1);
 if(['browse','prefs','channels'].includes(a))return show(a);
 if(a==='chf'){chFilter=v;show('channels');focusGo('chf:'+v);return}
 if(a==='it11'){run('go:iptv');return run('italy')}
 if(a==='big11'){big11=!big11;persist11();return show('prefs')}
 if(['go','filter','term','watchOpen','search','clear'].includes(a)){section='Tutti';service='Tutte'}
 if(a==='network'||a==='expand'||a==='example'){page='deep';if(a==='network')query='';if(a==='example')query='Telelombardia';return deep(a==='expand')}
 if(a==='tracknet'){mode='channels';service='Tutte';section='Tutti';show('search');if(!watches.some(w=>norm(w.q)===norm(query)&&w.mode===mode))run('watch');return}
 if(a==='importList'){$('dialog').close();return $('m3u').click()}
 if(a==='dropList')return loadList([]);
 if(['italy','france','reset'].includes(a)){for(let k in filters)filters[k]='';if(a==='italy'){filters.country='IT';filters.flow=''}if(a==='france'){filters.country='FR';filters.genre='news'}query='';$('q').value='';limit=15;return results()}
 if(a==='station')return playStation(v);
 if(a==='cc')return playerCC();
 if(['preferSource','watchSource','sourceInfo'].includes(a))return selectSource(a,v);
 if(a==='dayList')return dayList(map.get(v.split(':')[0]),Number(v.split(':')[1]));
 if(a==='open'){
 const item=map.get(v);
 if(item?.kind==='c'){
  if(page==='search')return pickSource(item);
  const choice=preferred(item,stationSources(item));
  if(choice)return openSource(item,choice);
 }
 
 if(howOpens(item)&&!direct(item)){
  const official=stationSources(item).find(o=>o.external);
  if(official)return openSource(item,official);
 }
 if(direct(item)){recordGuide(item);return playStation(item.uid)}
 return detail(item);
 }
 if(a==='nextLive'||a==='prevLive')return tune(a==='nextLive'?1:-1);
 if(a==='liveInfo')return detail(liveChannelById(tuned));
 if(a==='diagnosis'){$('dialog').close();return diagnosis(i<0?'':v)}
 if($('dialog').open)$('dialog').close();
 if(a==='close')return;
 if(a==='external'){$('dialog').innerHTML=btn('close','Chiudi')+'<h2>'+esc(query)+'</h2>'+web(query);$('dialog').showModal();return}
 if(a==='watchOpen'){let w=watches[+v];mode=w.mode;query=w.q;section=w.section||'Tutti';service=w.service||'Tutte';limit=15;return show('search')}
 if(a==='watch'){
 let prev=watches.find(w=>norm(w.q)===norm(query)&&w.mode===mode&&(w.section||'Tutti')===section&&(w.service||'Tutte')===service);
 watches=prev?watches.filter(w=>w!==prev):[...watches,{q:query,mode,section,service,ids:matches(query,mode).filter(x=>watchFilter({section,service},x)).map(signature)}];
 try{localStorage.atvWatches=JSON.stringify(watches)}catch{alert('Salvataggio valido solo in questa scheda.')}
 return results()}

 if(a==='add')return form();
 if(a==='delete'&&map.get(v)?.kind==='m'){
 if(!confirm('Eliminare il canale personale?'))return;
 own=own.filter(x=>x.id!==v);saved=saved.filter(x=>x!==v);all=all.filter(x=>x.id!==v);map.delete(v);personalSources();
 localStorage.atvCustom=JSON.stringify(own);localStorage.atv06=JSON.stringify(saved);show('list');return}

 if(a==='save'){
 let remove=saved.includes(v);saved=remove?saved.filter(k=>k!==v):[v,...saved];let msg=remove?'Rimosso dalla mia TV':'Salvato in La mia TV';
 try{localStorage.atv06=JSON.stringify(saved)}catch{msg='Modifica valida solo per questa sessione'}
 if(page==='home')refreshGuide();if(page==='channels'){const y=scrollY,k=viaKeys;viaKeys=false;show(page);viaKeys=k;scrollTo(0,y);[...$('view').querySelectorAll('.gStar')].find(b=>b.dataset.go==='save:'+v)?.focus({preventScroll:true})}if(page==='deep')deep(true);if(page==='list')show(page);if(page==='search')results();
 $('notice').textContent=msg;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,1800);return}
 if(a==='gv'||a==='gMore'){
 if(a==='gv'){gView=v;gLimit=20}else gLimit+=30;
 refreshGuide();document.querySelector('.guideSwitch [aria-pressed=true]')?.focus({preventScroll:true});return}
 if(a==='slot'){slot=+v;refreshGuide();return}
 if(a==='go'||a==='search'){mode=a==='go'?v:'all';query='';limit=15;show('search');return}
 if(a==='term'||a==='channel'){query=a==='term'?decodeURIComponent(v):v;mode=a==='channel'?'channels':mode==='channels'||mode==='vod'||mode==='shows'?mode:'all';limit=15;show('search');return}
 if(a==='clear'){query='';$('q').value='';$('q').focus();limit=15;return results()}
 if(a==='filter'){mode=v;limit=15;return results()}
 if(a==='more'){limit+=25;return results()}
 if(a==='home'||a==='list')show(a)
}
document.onclick=e=>{
 const a=e.target.closest('a[target="_blank"]');
 if(a&&!a.hasAttribute('data-fallback')&&a.protocol==='https:'&&!e.defaultPrevented){e.preventDefault();return externalTV(a.href,null)}
 let b=e.target.closest('button');if(b&&b.dataset.go)run(b.dataset.go)};
document.onkeydown=e=>{
 viaKeys=true;
 const typing=e.target.closest?.('input,select,textarea,form');
 if(tastiProgrammi(e,typing))return;
 if(!typing&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  if(['Backspace','BrowserBack','GoBack'].includes(e.key)){e.preventDefault();return goBack()}
  if(!$('dialog').open){
   if(/^[0-9]$/.test(e.key)){e.preventDefault();return typeNumber(e.key)}
   if(e.key==='Enter'&&typed){e.preventDefault();return confirmNumber()}
   if(page==='live'&&['ChannelUp','PageUp','ChannelDown','PageDown'].includes(e.key)){e.preventDefault();return tune(/Up$/.test(e.key)?1:-1)}
   if(['g','G','Guide'].includes(e.key)){e.preventDefault();if(outside)closeOutside();return show('home')}
   if(['l','L'].includes(e.key)){e.preventDefault();if(outside)closeOutside();return show('channels')}
   if(['c','C'].includes(e.key)){e.preventDefault();return run('go:all')}
  }
 }
 if(page==='live'&&!$('dialog').open&&!tele.contains(e.target)&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();return tune(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)
 }
 let t=e.target;if(e.key==='Escape'&&!$('dialog').open){if(page==='search'&&query)run('clear');else run('home');return}
 if(e.key==='Enter'&&t.id==='q'){e.preventDefault();let h=$('results').querySelector('.hit');if(h)h.click();return}
 if(t.closest('form')||t.tagName==='SELECT')return; if(!e.key.startsWith('Arrow')||t.id==='q'&&['ArrowLeft','ArrowRight'].includes(e.key))return;
 let r=t.getBoundingClientRect(),vertical=['ArrowDown','ArrowUp'].includes(e.key),sign=['ArrowDown','ArrowRight'].includes(e.key)?1:-1,score=Infinity,choice;
 for(let b of ($('dialog').open?$('dialog'):document.querySelector('main')).querySelectorAll('button,a,input')){
 let s=b.getBoundingClientRect(),x=s.x+s.width/2-r.x-r.width/2,y=s.y+s.height/2-r.y-r.height/2,d=sign*(vertical?y:x),other=Math.abs(vertical?x:y);
 if(!s.width||!s.height)continue;
 const far=vertical&&b.closest('header')&&!t.closest?.('header')?1e6:0;
 if(d>3&&d+other*1.6+far<score){choice=b;score=d+other*1.6+far}}
 if(choice){e.preventDefault();choice.focus()}
};
const liveSources={}; // solo i flussi aggiunti da chi usa A tv;
const tunedList=()=>Object.keys(liveSources);
let tuned='',hideLive=0;
function tune(step){
 const tunedIds=tunedList();if(!tunedIds.length)return;
 const i=tunedIds.indexOf(tuned);
 playStation(tunedIds[i<0?0:(i+step+tunedIds.length)%tunedIds.length]);
}
// Pagine della diretta pubblicate dalle emittenti.
const worldLang={"DWEnglish.de": "inglese", "SkyNews.uk": "inglese", "CBSNews247.us": "inglese", "EuronewsEnglish.fr": "inglese", "France24English.fr": "inglese", "AlJazeeraEnglish.qa": "inglese", "NHKWorldJapan.jp": "inglese", "CGTN.cn": "inglese", "ArirangTV.kr": "inglese", "CNA.sg": "inglese", "ABCNewsLive.us": "inglese", "NASATV.us": "inglese", "UNWebTV.us": "inglese", "AfricanewsEnglish.fr": "inglese", "TRTWorld.tr": "inglese", "TVKoperCapodistria.si": "italiano", "EuronewsItalian.fr": "italiano", "DWEspanol.de": "spagnolo", "France24Espanol.fr": "spagnolo", "24Horas.es": "spagnolo", "La1.es": "spagnolo", "EuronewsFrench.fr": "francese", "France24.fr": "francese", "arte.fr": "francese", "arteDeutsch.de": "tedesco", "tagesschau24.de": "tedesco", "RTPNoticias.pt": "portoghese", "ERTNews.gr": "greco", "AlJazeera.qa": "arabo", "AlJazeera2.qa": "arabo", "AlJazeeraMubasher.qa": "arabo", "TRTArabi.tr": "arabo"};
const officialSites={
 "TVKoperCapodistria.si": "https://www.rtvslo.si/tv-capodistria/tv-in-diretta",
 "EuronewsItalian.fr": "https://it.euronews.com/live",
 "EuronewsEnglish.fr": "https://www.euronews.com/live",
 "EuronewsFrench.fr": "https://fr.euronews.com/live",
 "France24English.fr": "https://www.france24.com/en/live",
 "France24.fr": "https://www.france24.com/fr/direct",
 "France24Espanol.fr": "https://www.france24.com/es/en-vivo",
 "AlJazeeraEnglish.qa": "https://www.aljazeera.com/video/live",
 "NHKWorldJapan.jp": "https://www3.nhk.or.jp/nhkworld/en/live_tv/",
 "CGTN.cn": "https://www.cgtn.com/live",
 "ArirangTV.kr": "https://www.arirang.com/live/tv",
 "CNA.sg": "https://www.channelnewsasia.com/watch",
 "ABCNewsLive.us": "https://abcnews.com/live",
 "NASATV.us": "https://www.nasa.gov/live/",
 "UNWebTV.us": "https://webtv.un.org/en",
 "AfricanewsEnglish.fr": "https://www.africanews.com/live/",
 "RTPNoticias.pt": "https://www.rtp.pt/play/direto/rtp3",
 "arte.fr": "https://www.arte.tv/fr/direct/",
 "arteDeutsch.de": "https://www.arte.tv/de/live/",
 "tagesschau24.de": "https://www.tagesschau.de/multimedia/livestreams/livestream1",
 "24Horas.es": "https://www.rtve.es/play/videos/directo/canales-lineales/24h/",
 "La1.es": "https://www.rtve.es/play/videos/directo/la-1/",
 "ERTNews.gr": "https://www.ertflix.gr/en/epg/channel/ert-news",
 "Rete4.it": "https://mediasetinfinity.mediaset.it/diretta/rete4_cR4",
 "Canale5.it": "https://mediasetinfinity.mediaset.it/diretta/canale5_cC5",
 "Italia1.it": "https://mediasetinfinity.mediaset.it/diretta/italia1_cI1",
 "20.it": "https://mediasetinfinity.mediaset.it/diretta/20mediaset_cLB",
 "Iris.it": "https://mediasetinfinity.mediaset.it/diretta/iris_cKI",
 "La5.it": "https://mediasetinfinity.mediaset.it/diretta/la5_cKA",
 "Cine34.it": "https://mediasetinfinity.mediaset.it/diretta/cine34_cB6",
 "Focus.it": "https://mediasetinfinity.mediaset.it/diretta/focus_cFU",
 "TopCrime.it": "https://mediasetinfinity.mediaset.it/diretta/topcrime_cLT",
 "Italia2.it": "https://mediasetinfinity.mediaset.it/diretta/italia2_cI2",
 "TGCom24.it": "https://mediasetinfinity.mediaset.it/diretta/video_cKF",
 "Boing.it": "https://mediasetinfinity.mediaset.it/diretta/kids_cKB",
 "Cartoonito.it": "https://mediasetinfinity.mediaset.it/diretta/kids_cLA",
 "K2.it": "https://mediasetinfinity.mediaset.it/diretta/kids_c2K",
 "Frisbee.it": "https://mediasetinfinity.mediaset.it/diretta/kids_cFK",
 "R101TV.it": "https://mediasetinfinity.mediaset.it/diretta/r101_b7871969_cER",
 "RadioNorbaTV.it": "https://mediasetinfinity.mediaset.it/diretta/radio-norba-tv_cU4",
 "LA7.it": "https://www.la7.it/dirette-tv",
 "TV8.it": "https://www.tv8.it/streaming",
 "Nove.it": "https://nove.tv/live-streaming-nove",
 "DMAX.it": "https://dmax.it/live-streaming-dmax",
 "RealTime.it": "https://realtime.it/live-streaming-real-time",
 "SuperTennis.it": "https://www.supertennis.tv/live-streaming",
 "RTL1025TV.it": "https://play.rtl.it/live/1/radiovisione/",
 "Sardegna1.it": "https://sardegna1.it/live/diretta-live/",
 "MediasetExtra.it": "https://mediasetinfinity.mediaset.it/diretta/mediasetextra_cKQ",
 "Twentyseven.it": "https://mediasetinfinity.mediaset.it/diretta/twentyseven_cTS",
 "12TVParma.it": "https://www.12tvparma.it/diretta-live/",
 "DWEnglish.de": "https://www.dw.com/en/live-tv/channel-english",
 "DWEspanol.de": "https://www.dw.com/es/live-tv/channel-spanish",
 "SkyNews.uk": "https://news.sky.com/watch-live",
 "CBSNews247.us": "https://www.cbsnews.com/live/",
 "AlJazeera.qa": "https://www.aljazeera.net/live",
 "AlJazeera2.qa": "https://www.aljazeera.net/live",
 "AlJazeeraMubasher.qa": "https://www.aljazeera.net/live",
 "TV2000.it": "https://www.tv2000.it/",
 "RadioItaliaTV.it": "https://www.radioitalia.it/info/radio-italia-tv",
 "Teleromagna.it": "https://www.teleromagna.it/it/live/teleromagna",
 "AntennaSud.it": "https://www.antennasud.com/streaming/",
 "Canale7.it": "https://www.canale7.tv/",
 "CasaItalia53.it": "https://casaitalia.tv/canale53/streaming-tv/",
 "IcaroTV.it": "https://www.icaroplay.it/icarotv/",
 "LaCTV.it": "https://www.lactv.it/",
 "ReiTV.it": "https://www.reitv.it/live_tv.html",
 "Telemantova.it": "https://www.telemantova.it/",
 "TRSport.it": "https://www.teleromagna.it/it/live/tr-sport",
 "VideoMediterraneo.it": "https://www.videomediterraneo.it/live/",
 "RDSSocialTV.it": "https://www.rds.it/rds-social-tv",
 "CanaleDieci.it": "https://canaledieci.tv/diretta/",
 "Teleacras.it": "https://www.teleacras.it/la-tv-in-diretta/",
 "UmbriaTV.it": "https://www.umbriatv.com/diretta-tv/",
 "BergamoTV.it": "https://bergamotv.ecodibergamo.it/",
 "TeleArena.it": "https://www.telearena.it/la-diretta/segui-la-diretta-di-telearena-1.9145626",
 "TVPrato.it": "https://www.tvprato.it/",
 "Telenord.it": "https://telenord.it/",
 "Rete8.it": "https://www.rete8.it/",
 "LiraTV.it": "https://www.liratv.it/streaming/",
 "OttoChannel.it": "https://www.ottochannel.tv/diretta-live/",
 "TVAVicenza.it": "https://tvavicenza.gruppovideomedia.it/it/live/",
 "TeleChiara.it": "https://telechiara.gruppovideomedia.it/it/live/",
 "TRTWorld.tr": "https://www.trtworld.com/live",
 "TRTArabi.tr": "https://www.trtworld.com/live",
 "TelepaceTrento.it": "https://www.telepacetrento.it/diretta/",
 "LunaTV.it": "https://www.teleliguriasud.it/diretta-lunatv/",
 "Teleuniverso.it": "https://www.teleuniverso.it/diretta-streaming/",
 "TeleReggio.it": "https://www.reggionline.com/telereggio-streaming-diretta/",
 "TenTV.it": "https://www.tenonline.tv/diretta-tv/",
 "Videolina.it": "https://www.videolina.it/articolo/live/2017/04/12/live-104-588926.html",
 "RadioRomaTelevision.it": "https://www.radioroma.it/diretta-radio-roma-television/",
 "SporTVL.it": "https://www.tvl.it/it/diretta-sportvl"
};
const chUid={'Nove.it':9,'20.it':20,'Iris.it':22,'Twentyseven.it':27,'TV2000.it':28,'La5.it':30,'RealTime.it':31,'Cine34.it':34,'Focus.it':35,'TopCrime.it':39,'Boing.it':40,'K2.it':41,'Frisbee.it':44,'Cartoonito.it':46,'TGCom24.it':51,'DMAX.it':52};
const musicTV=['RadioItaliaTV.it','RDSSocialTV.it','RTL1025TV.it','R101TV.it','RadioNorbaTV.it'];
let chFilter='all';
function howOpens(x){return direct(x)?'In A tv':raiStation(x)||x.n.startsWith('Rai ')&&gChannels.includes(x)?'RaiPlay':officialSites[x.uid]?'Sito ufficiale':''}
function watchable(){
 const ids=[...Object.keys(officialSites)].map(liveChannelById);
 return [...new Set([...gChannels,...ids,...own.filter(direct),...personal])].filter(x=>x&&howOpens(x)).sort((a,b)=>(numberOf(a)||999)-(numberOf(b)||999)||a.n.localeCompare(b.n,'it'));
}
function groupOf(x){return x.personal||x.kind==='m'?'La mia lista':musicTV.includes(x.uid)?'Musica e radio':worldLang[x.uid]==='italiano'?'In italiano dall’estero':worldLang[x.uid]==='inglese'?'Mondo in inglese':x.country!=='IT'?'Mondo in altre lingue':numberOf(x)||['Italia2.it','SuperTennis.it','MediasetExtra.it'].includes(x.uid)?'Nazionali':'TV locali'}
function channelTile(x){
 const on=saved.includes(x.id),rows=realGuide[x.uid]?.rows,t=Math.floor(Date.now()/1000),now=rows?.some(([a,b])=>a<=t&&t<b);
 return '<div class="chCell">'+btn('open:'+x.id,'<span class="chName">'+numberTag(x)+esc(x.n)+'</span>'+(now?'<div data-epg="'+esc(x.id)+'" data-side="0">'+guidePair(x,t)[0]+'</div>':'')+'<em class="'+(direct(x)?'inside':'')+'">'+howOpens(x)+(direct(x)?'':' ↗')+(worldLang[x.uid]?' · '+x.country+' · '+worldLang[x.uid]:'')+'</em>','chTile')+
 '<button class="gStar" aria-label="Preferito '+esc(x.n)+'" aria-pressed="'+on+'" data-go="save:'+esc(x.id)+'">'+(on?'★':'☆')+'</button></div>';
}
function channelsView(){
 const list=watchable(),names=['La mia lista','Nazionali','TV locali','Musica e radio','In italiano dall’estero','Mondo in inglese','Mondo in altre lingue'];
 const groups=new Map(names.map(n=>[n,list.filter(x=>groupOf(x)===n)]));
 const favs=saved.map(id=>map.get(id)).filter(x=>list.includes(x));
 const chips=[['all','Tutti '+list.length],['in','In A tv '+list.filter(direct).length],['fav','Preferiti '+favs.length],...names.map(n=>[n,n+' '+groups.get(n).length])];
 const shown=chFilter==='all'?[...groups].filter(g=>g[1].length):chFilter==='in'?[['Si vedono dentro A tv',list.filter(direct)]]:chFilter==='fav'?[['Preferiti',favs]]:[[chFilter,groups.get(chFilter)]];
 return '<div class="panel"><h1>Canali</h1><div class="tabs">'+chips.map(([k,l])=>btn('chf:'+k,l,'chip '+(k===chFilter?'on':''))).join('')+'</div>'+
 shown.map(([n,l])=>'<h2>'+n+'</h2>'+(l.length?'<div class="chGrid">'+l.slice(0,200).map(channelTile).join('')+'</div>'+(l.length>200?'<p>Primi 200 di '+num(l.length)+'. Gli altri si trovano con Cerca → IPTV.</p>':''):'<p>Tocca la stella accanto a un canale per aggiungerlo.</p>')).join('')+
 '<p>I canali della tua lista partono nel lettore interno. «RaiPlay» e «Sito ufficiale» aprono la pagina dell’emittente, che può chiedere un accesso o il consenso ai cookie.</p>'+btn('importList','＋ Apri la mia lista M3U','primary')+btn('add','＋ Aggiungi un canale')+btn('it11','Catalogo completo delle reti italiane')+'</div>';
}
function direct(x){return (x?.kind==='c'||x?.kind==='m')&&liveSources[x.uid]?.length>1}
function diagnosis(uid){
 stopLive();
 page='diagnosis';
 const list=uid?[uid]:Object.keys(liveSources);
 $('view').innerHTML='<section class="panel">'+btn('prefs','Impostazioni')+'<h1>Diagnostica</h1><p>Schermo '+screen.width+' × '+screen.height+' · '+(window.Hls?.isSupported()?'HLS tramite hls.js disponibile':'Supporto hls.js non rilevato')+'</p>'+
 list.map(id=>{
 const c=liveChannelById(id);
 if(!c)return '';
 const schedule=realGuide[id];
 return '<h2>'+esc(c.n)+'</h2>'+(schedule?link(schedule.source,'Palinsesto ufficiale')+'<p>Verificato il '+new Date(schedule.checked).toLocaleString('it-IT')+'</p>':'')+meta(c)+(liveSources[id]||[]).slice(1).map(url=>{
 let d={};try{d=JSON.parse(localStorage.getItem('atv.live.'+url))||{}}catch{}
 return '<div class="block"><p>'+esc(new URL(url).hostname)+' · '+(isHls(url)?'HLS':'Altro formato')+'</p><p>'+esc(d.disponibilita||'Non provato in questo profilo')+' · '+(d.data?new Date(d.data).toLocaleString('it-IT'):'')+'</p><p>'+esc(d.risoluzione||'Risoluzione ignota')+' · '+esc(d.codec||'Codec ignoti')+' · Audio '+(d.audio?'rilevato':'non verificato')+' · Sottotitoli '+(d.sottotitoli?'rilevati':'non verificati')+'</p>'+esc(d.errore||'')+'</div>';
 }).join('');
 }).join('')+'</section>';scrollTo(0,0);
}
function liveChannelById(uid){return personal.find(x=>x.uid===uid)||all.find(x=>(x.kind==='c'||x.kind==='m')&&x.uid===uid)}
function personalSources(){
 for(const k of Object.keys(liveSources))delete liveSources[k];
 for(const x of own)if(x.typ==='stream'){x.uid='mio:'+x.id;x.country='';liveSources[x.uid]=['',x.url]}
 for(const x of personal)liveSources[x.uid]=['',x.privateURL];
}
const isHls=url=>/\.m3u8$/i.test(new URL(url).pathname);
let stopLive=()=>{};
const personalUrl=url=>Object.values(liveSources).some(s=>s[1]===url);
function playStation(uid,first=0){
 const [site,...urls]=liveSources[uid],channel=liveChannelById(uid);
 if(!channel||!urls.length)return;
 if(first>0&&first<urls.length)urls.unshift(...urls.splice(first,1));
 stopLive();
 $('dialog').close();
 page='live';
 const view=$('view');
 tuned=uid;
 view.innerHTML='<section id="atvCinema"><div id="screenLive"></div><div class="liveMenu">'+btn('home','Guida TV')+btn('prevLive','Canale −')+'<strong>'+esc(channel.n)+'</strong>'+btn('nextLive','Canale +')+btn('pauseLive','Play / Pausa')+btn('soundLive','Audio')+btn('tele','Telecomando')+btn('retryLive','Ricarica')+btn('screenToggle','Schermo intero')+btn('liveInfo','Informazioni')+link(site,'Sito ufficiale')+'<p></p></div></section>';
 const stage=$('atvCinema');
 stage.tabIndex=-1;
 stage.focus({preventScroll:true});
 function reveal(){
  clearTimeout(hideLive);stage.classList.remove('quiet');
  hideLive=setTimeout(()=>{if(stage.querySelector('video')?.paused===false||stage.querySelector('iframe'))stage.classList.add('quiet')},3600);
 }
 stage.onpointermove=stage.onpointerdown=stage.onfocusin=reveal;
 stage.onpointerenter=reveal;
 reveal();
 const box=$('screenLive'),note=view.querySelector('p');
 let cleanup=()=>{},index=0;
 stopLive=()=>{clearTimeout(hideLive);cleanup();stage.remove();stopLive=()=>{}};
 function next(){
  cleanup();
  if(index===urls.length){
   reveal();note.textContent='Diretta non disponibile. Riprova o apri il sito ufficiale.';
   box.innerHTML=btn('station:'+uid,'Riprova');
   return;
  }
  const url=urls[index++],hls=personalUrl(url)||isHls(url);
  let active=true,engine,timer;
  const el=document.createElement(hls?'video':'iframe');
  el.onplaying=reveal;
  el.title='Diretta '+channel.n;
  box.replaceChildren(el);
  for(const a of ['pauseLive','soundLive'])stage.querySelector('[data-go="'+a+'"]').style.display=hls?'':'none';
  el.onvolumechange=()=>{stage.querySelector('[data-go=soundLive]').textContent=el.muted?'Attiva audio':'Silenzia'};
  const state={uid,formato:hls?'HLS':'iframe',risoluzione:null,audio:null,sottotitoli:null,errore:null};
  function save(disponibilita,errore=null){
   if(!active)return;
   Object.assign(state,{data:new Date().toISOString(),disponibilita,errore});
   try{localStorage.setItem('atv.live.'+url,JSON.stringify(state))}catch{}
  }
  cleanup=()=>{
   active=false;clearTimeout(timer);
   if(engine)engine.destroy();
   if(hls){el.pause();el.removeAttribute('src');el.load()}
   el.remove();
  };
  function fail(reason){
   if(!active)return;
   save('tentativo fallito',reason);
   next();
  }
  function watch(){
   clearTimeout(timer);
   timer=setTimeout(()=>fail('Nessun avanzamento per 30 s'),30000);
  }
  save('in apertura');
  note.textContent='Caricamento della diretta…';
  el.onerror=()=>fail(el.error?.message||'Errore lettore');
  if(!hls){
   el.allow='fullscreen; autoplay';el.allowFullscreen=true;
   el.onload=()=>{if(active){clearTimeout(timer);save('frame caricato, riproduzione ignota');note.textContent='Premi Play nel lettore. Se la diretta non parte, prova il sito ufficiale.'}};
   watch();el.src=url;return;
  }
  el.controls=true;el.playsInline=true;
  let last=0,previous="";
  el.onpause=()=>{if(active){reveal();clearTimeout(timer);note.textContent='Premi Play per continuare.'}};
  el.onplay=()=>{if(active)watch()};
  el.onended=()=>fail('Diretta terminata');
  el.ontimeupdate=()=>{
   if(!active||el.paused||el.currentTime<=last)return;
   last=el.currentTime;watch();
   if(el.videoWidth)state.risoluzione=el.videoWidth+'x'+el.videoHeight;
   if(el.mozHasAudio||el.audioTracks?.length)state.audio=true;
   if(Array.from(el.textTracks).some(t=>['captions','subtitles'].includes(t.kind)))state.sottotitoli=true;
   const current=[state.risoluzione,state.audio,state.sottotitoli].join();
   if(note.textContent!=='In riproduzione'||current!==previous){
    note.textContent='In riproduzione';save('tempo in avanzamento');previous=current;
   }
  };
  function start(){
   if(!active)return;
   el.play().catch(e=>{
    if(!active)return;
    if(e.name==='NotAllowedError'){clearTimeout(timer);note.textContent='Premi Play per avviare la diretta.';save('attende Play')}
    else if(e.name!=='AbortError')fail(e.name);
   });
  }
  watch();
  if(!isHls(url)||el.canPlayType('application/vnd.apple.mpegurl')){el.src=url;start()}
  else if(window.Hls&&Hls.isSupported()){
   engine=new Hls({enableWorker:false,backBufferLength:30});
   engine.on(Hls.Events.ERROR,(_,e)=>{if(e.fatal)fail(e.details+' '+(e.response?.code||''))});
   engine.on(Hls.Events.BUFFER_CODECS,(_,tracks)=>{if(tracks.audio)state.audio=true;state.codec=Object.values(tracks).map(t=>t.codec).filter(Boolean).join(' / ')});
   engine.on(Hls.Events.MANIFEST_PARSED,(_,d)=>{if(d.subtitleTracks?.length)state.sottotitoli=true;start()});
   engine.attachMedia(el);engine.loadSource(url);
  }else fail('HLS non supportato');
 }
 next();scrollTo(0,0);
}
try{personal=JSON.parse(localStorage.atvLista||'[]').flatMap(([n,group,url],i)=>/^https?:\/\//i.test(url)?[{id:'tmp'+i,n,key:norm(n),words:norm(n+' '+group),aka:[],kind:'c',country:'M3U',langs:[],g:'',group,streams:1,hls:Number(isHls(url)),personal:true,uid:'lista:'+url,names:[],flags:[],url:'',height:0,net:'',privateURL:url}]:[]);for(const x of personal)map.set(x.id,x)}catch{personal=[]}
// ---- Telecomando e avvisi ----
const adesso=()=>Math.floor(Date.now()/1000);
function avvisa(testo,ms=2600){$('notice').textContent=testo;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,ms)}
// ---- Avvisi ----
let avvisi=[];
try{avvisi=JSON.parse(localStorage.atvAvvisi||'[]').filter(v=>typeof v.uid==='string'&&Number.isFinite(v.a)&&typeof v.n==='string')}catch{}
const fineAvviso=v=>v.b||v.a+1800;
const trovaAvviso=(uid,a)=>avvisi.find(v=>v.uid===uid&&v.a===a);
function salvaAvvisi(){try{localStorage.atvAvvisi=JSON.stringify(avvisi)}catch{}}
function mostraAvviso(v){
 const x=liveChannelById(v.uid),d=$('avviso');
 if(!x)return;
 const manca=Math.ceil((v.a-Date.now()/1000)/60),k=v.uid+'|'+v.a;
 d.innerHTML='<h2>'+(manca>0?'Tra '+manca+(manca===1?' minuto':' minuti'):'Adesso')+' su '+esc(x.n)+': '+esc(v.n)+'</h2><div class="row">'+btn('avvisoOk:'+k,'Resta qui')+(manca>0?btn('avvisoDopo:'+k,v.modo==='cambia'?'Cambia all’inizio':'Ricordamelo all’inizio'):'')+btn('avvisoVai:'+k,'▶ Guarda '+esc(x.n),'primary')+'</div>';
 if(!d.open)d.showModal();
 d.querySelector('button').focus();
}
// Sotto un sito aperto c'è posto solo per una riga: i prossimi tre programmi.
function scegliAvviso(uid){
 const l=realGuide[uid].rows.filter(([a])=>a>adesso()).slice(0,3),d=$('avviso');
 d.innerHTML='<h2>Avvisami di:</h2><div class="row">'+l.map(([a,,n])=>btn('avvisaRapido:'+uid+'|'+a,(trovaAvviso(uid,a)?'✓ ':'')+time(a)+' '+esc(n.length>18?n.slice(0,17)+'…':n))).join('')+btn('avvisoChiudi','Chiudi')+'</div>';
 if(!d.open)d.showModal();
 d.querySelector('button').focus();
}
function controllaAvvisi(){
 const t=Date.now()/1000,prima=avvisi.length;
 avvisi=avvisi.filter(v=>fineAvviso(v)>t);
 let cambiato=prima!==avvisi.length;
 if($('avviso').open){if(cambiato)salvaAvvisi();return}
 for(const v of avvisi){
  const x=liveChannelById(v.uid);
  if(v.modo==='cambia'&&t>=v.a&&direct(x)){
   avvisi=avvisi.filter(w=>w!==v);salvaAvvisi();
   if(page!=='live'||tuned!==v.uid){run('open:'+x.id);avvisa('Cambio canale: '+v.n,5000)}
   return;
  }
  if(t>=v.a-300&&!v.detto||t>=v.a&&v.ancora){
   v.detto=1;delete v.ancora;salvaAvvisi();mostraAvviso(v);return;
  }
 }
 if(cambiato)salvaAvvisi();
}

// ---- Scheda del programma ----
const programmaDi=(uid,a)=>realGuide[uid]?.rows.find(r=>r[0]===a);
function segno(uid,a){return trovaAvviso(uid,a)?'🔔 ':''}
function apriDialogo(html){const d=$('dialog');d.innerHTML=html;if(!d.open)d.showModal();d.scrollTop=0;(d.querySelector('.primary')||d.querySelector('button')).focus()}
function schedaProgramma(uid,a){
 const x=liveChannelById(uid),r=programmaDi(uid,a);
 if(!x||!r)return;
 const [,b,n]=r,t=adesso(),k=uid+'|'+a,v=trovaAvviso(uid,a),futuro=a>t;
 apriDialogo('<div class="row"><div class="tag">'+esc(x.n)+' · '+day(a)+' · '+time(a)+(b?' – '+time(b):'')+'</div>'+btn('dayList:'+x.id+':'+a,'Indietro')+'</div><h2>'+esc(n)+'</h2>'+
  (futuro?'':btn('open:'+x.id,'▶ Guarda adesso','primary'))+
  (futuro?(v?btn('avvisaNo:'+k,'✓ Avviso attivo · Togli'):btn('avvisaSi:'+k,'🔔 Avvisami 5 minuti prima','primary')+(direct(x)?btn('cambiaSi:'+k,'Cambia canale da solo all’inizio'):'')):'')+
  btn('close','Chiudi'));
}
const canaleAttuale=()=>page==='live'?tuned:outside?externalUid:'';
function agenda(){
 let out='<section class="agenda" id="agenda"><h2>Avvisi dei programmi</h2>';
 for(const v of [...avvisi].sort((a,b)=>a.a-b.a))out+='<div class="voce"><div>🔔 '+esc(v.n)+'<small>'+esc(liveChannelById(v.uid)?.n||v.uid)+' · '+day(v.a)+' · '+time(v.a)+(v.modo==='cambia'?' · Cambia canale da solo':'')+'</small></div>'+btn('avvisaVia:'+v.uid+'|'+v.a,'Togli')+'</div>';
 if(!avvisi.length)out+='<p>Apri la giornata di un canale nella Guida TV e scegli un programma: A tv ti avviserà cinque minuti prima, se resta aperta.</p>';
 return out+'</section>';
}
// ---- Adesso e dopo, sopra la diretta e nella barra dei siti ----
function testoGuida(uid){
 const r=realGuide[uid]?.rows||[],t=adesso(),o=r.find(([a,b])=>a<=t&&t<b),p=r.find(([a])=>a>t&&a-t<86400);
 return (o?'<b>Adesso</b> '+esc(o[2])+' · fino alle '+time(o[1]):'')+(o&&p?' &nbsp;·&nbsp; ':'')+(p?'<b>Dopo</b> '+time(p[0])+' '+esc(p[2]):'');
}
function miniGuida(){
 const casa=page==='live'?document.querySelector('.liveMenu'):$('remoteBar');
 if(!casa)return;
 let g=$('miniGuida');
 if(!g||g.parentNode!==casa){g?.remove();g=document.createElement('div');g.id='miniGuida';casa.append(g)}
 const s=testoGuida(canaleAttuale());if(g.dataset.s!==s){g.dataset.s=s;g.innerHTML=s}
}

// ---- Telecomando ----
let ultimoFuoco=null;
const tele=$('telecomando');
const tasto=(a,t,c='')=>btn('tl:'+a,t,c);
tele.innerHTML=[tasto('indietro','‹ Indietro'),tasto('esc','Guida'),tasto('chiudi','Nascondi'),
 tasto('canali','Canali'),tasto('ArrowUp','▲','freccia'),tasto('cerca','Cerca'),
 tasto('ArrowLeft','◀','freccia'),tasto('ok','OK','ok'),tasto('ArrowRight','▶','freccia'),
 tasto('chm','CH −'),tasto('ArrowDown','▼','freccia'),tasto('chp','CH +'),
 ...[1,2,3,4,5,6,7,8,9].map(n=>tasto('n'+n,n,'cifra')),
 tasto('ultimo','Ultimo'),tasto('n0',0,'cifra'),tasto('audio','Audio'),
 tasto('pausa','Pausa'),tasto('schermo','Schermo intero'),tasto('agenda','I miei avvisi'),
 tasto('avvisa','🔔 Avvisami di un programma','largo'),'<div class="stato"></div>'].join('');
// Toccare il telecomando non sposta la selezione che c'è nella pagina.
tele.addEventListener('mousedown',e=>e.preventDefault());
document.addEventListener('focusin',e=>{if(!tele.contains(e.target))ultimoFuoco=e.target});
function ospitaTelecomando(){
 // Con una finestra di dialogo o a schermo intero il resto della pagina non riceve clic.
 const casa=$('avviso').open?$('avviso'):$('dialog').open?$('dialog'):document.fullscreenElement&&document.fullscreenElement!==document.documentElement?document.fullscreenElement:document.querySelector('main');
 if(tele.parentNode!==casa)casa.append(tele);
}
for(const d of ['dialog','avviso'])new MutationObserver(ospitaTelecomando).observe($(d),{attributes:true,attributeFilter:['open'],childList:true});
document.addEventListener('fullscreenchange',ospitaTelecomando);
function mostraTelecomando(si){
 tele.hidden=!si;document.body.classList.toggle('tele',si);
 try{localStorage.atvTele=si?'1':'0'}catch{}
 ospitaTelecomando();statoTelecomando();
 // La finestra del sito va rifatta della larghezza giusta.
 if(outside&&$('remoteBar'))externalTV($('remoteBar').dataset.url,externalUid?liveChannelById(externalUid):null);
}
const spazioTelecomando=()=>!tele.hidden&&innerWidth>900?272:0;
function statoTelecomando(){
 const uid=canaleAttuale(),x=uid?liveChannelById(uid):null;
 const s=x?esc(x.n)+(testoGuida(uid)?' · '+testoGuida(uid):''):'Scrivi un numero o scegli un canale';
 const p=tele.querySelector('.stato');if(p.innerHTML!==s)p.innerHTML=s;
}
function premi(chiave){
 let el=document.activeElement;
 if(!el||el===document.body||tele.contains(el))el=ultimoFuoco?.isConnected?ultimoFuoco:document.body;
 if($('dialog').open&&!$('dialog').contains(el))el=$('dialog').querySelector('button');
 if($('avviso').open&&!$('avviso').contains(el))el=$('avviso').querySelector('button');
 if(el===document.body){viaKeys=true;landFocus();return}
 el.focus();
 if(chiave==='Enter'&&el.matches('button,a,summary')){el.click();return}
 el.dispatchEvent(new KeyboardEvent('keydown',{key:chiave,bubbles:true,cancelable:true}));
}
function telecomando(a){
 const uid=canaleAttuale(),video=document.querySelector('#screenLive video');
 if(/^n\d$/.test(a)){if($('avviso').open)return;$('dialog').close();return typeNumber(a[1])}
 if(a.startsWith('Arrow')){
  return premi(a);
 }
 if(a==='ok')return typed?confirmNumber():video&&!$('dialog').open&&!$('avviso').open?telecomando('pausa'):premi('Enter');
 if(a==='indietro')return $('avviso').open?$('avviso').close():goBack();
 if(a==='chiudi')return mostraTelecomando(false);
 if($('avviso').open)$('avviso').close();
 if(a==='avvisa'){
  const x=uid?liveChannelById(uid):null;
  if(outside&&testoGuida(uid))return scegliAvviso(uid);
  if(x&&realGuide[uid])return dayList(x,adesso());
  $('dialog').close();if(outside)closeOutside();show('home');return avvisa('Apri «A seguire» di un canale e scegli il programma',4500);
 }
 $('dialog').close();
 if(a==='chp'||a==='chm'){
  if(page==='live')return tune(a==='chp'?1:-1);
  if(outside)return remoteCommand(a==='chp'?'raiNext':'raiBack');
  a='ultimo';
 }
 if(a==='ultimo'){
  const ids=gHistory.filter(id=>isNetwork(map.get(id))&&howOpens(map.get(id))),x=ids.find(id=>map.get(id).uid!==uid);
  return x?run('open:'+x):avvisa('Nessun altro canale visto di recente');
 }
 if(a==='esc'||a==='canali'||a==='cerca'||a==='agenda'){
  if(outside)closeOutside();
  return a==='cerca'?run('go:all'):show({esc:'home',canali:'channels',agenda:'list'}[a]);
 }
 if(!video)return avvisa(outside?'Su questo canale usa i comandi del sito':'Prima apri un canale');
 if(a==='pausa')return video.paused?video.play():video.pause();
 if(a==='audio'){video.muted=!video.muted;return avvisa(video.muted?'Audio spento':'Audio acceso')}
 if(a==='schermo')return run('screenToggle');
}

// Vero se l'azione è di questo gruppo.
function azioneProgrammi(a,v){
 const [uid,q]=v.split('|'),t=+q;
 if(a==='tl')telecomando(v);
 else if(a==='tele')mostraTelecomando(tele.hidden);
 else if(a==='pr')schedaProgramma(uid,t);
 else if(a==='avvisaSi'||a==='cambiaSi'){
  const r=programmaDi(uid,t);if(!r)return true;
  avvisi=[...avvisi.filter(w=>w.uid!==uid||w.a!==t),{uid,a:t,b:r[1],n:r[2],modo:a==='cambiaSi'?'cambia':'avvisa'}];
  salvaAvvisi();schedaProgramma(uid,t);avvisa(a==='cambiaSi'?'A tv cambierà canale alle '+time(t):'Ti avviso alle '+time(Math.max(adesso(),t-300)));
 }
 else if(a==='avvisoChiudi')$('avviso').close();
 else if(a==='avvisaRapido'){
  const r=programmaDi(uid,t);if(!r)return true;
  const gia=trovaAvviso(uid,t);
  avvisi=avvisi.filter(w=>w!==gia);if(!gia)avvisi.push({uid,a:t,b:r[1],n:r[2],modo:'avvisa'});
  salvaAvvisi();$('avviso').close();avvisa(gia?'Avviso tolto':'Ti avviso alle '+time(Math.max(adesso(),t-300)));
 }
 else if(a==='avvisaNo'||a==='avvisaVia'){avvisi=avvisi.filter(w=>w.uid!==uid||w.a!==t);salvaAvvisi();a==='avvisaNo'?schedaProgramma(uid,t):show('list')}
 else if(a==='avvisoOk'||a==='avvisoVai'||a==='avvisoDopo'){
  $('avviso').close();
  if(a==='avvisoDopo'){const w=trovaAvviso(uid,t);if(w)w.ancora=1}
  else avvisi=avvisi.filter(w=>w.uid!==uid||w.a!==t);
  salvaAvvisi();
  if(a==='avvisoVai'){const x=liveChannelById(uid);if(x)run('open:'+x.id)}
 }
 else return false;
 return true;
}
function focusDialogo(go){[...$('dialog').querySelectorAll('[data-go]')].find(b=>b.dataset.go===go)?.focus()}
// Vero se il tasto è già stato usato.
function tastiProgrammi(e,scrive){
 const d=$('avviso');
 if(d.open){
  const l=[...d.querySelectorAll('.row button')],i=l.indexOf(document.activeElement);
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();l[(i+(e.key==='ArrowRight'?1:-1)+l.length)%l.length].focus()}
  else if(e.key==='Backspace'){e.preventDefault();d.close()}
  return true;
 }
 if(scrive||e.ctrlKey||e.altKey||e.metaKey||$('dialog').open)return false;
 const s=e.key.toLowerCase();
 if(s==='t'){e.preventDefault();mostraTelecomando(tele.hidden);return true}
 if(s==='p'){e.preventDefault();telecomando('agenda');return true}
 return false;
}
try{if(localStorage.atvTele==='1')mostraTelecomando(true)}catch{}
setInterval(controllaAvvisi,5000);
setInterval(()=>{miniGuida();statoTelecomando()},1000);
controllaAvvisi();
personalSources();persist11();show('home');landFocus();if(location.hash==='#cc')playerCC()
