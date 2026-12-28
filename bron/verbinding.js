{
/* Samen spelen zonder account.
   Route 1: rechtstreeks van telefoon naar telefoon (WebRTC, via PeerJS).
   Route 2: via openbare doorgeefservers (MQTT), versleuteld met de code uit de uitnodiging. Werkt ook als een netwerk route 1 blokkeert.
   Beide routes lopen tegelijk; volgnummers zorgen dat een oud bericht nooit een nieuwer overschrijft. */
const PRE='slabberjanspel-',$=i=>document.getElementById(i),OPT={},SERVERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://public.cloud.shiftr.io/'];
const NS=window.SJ_NS=((new URLSearchParams(location.search).get('speler')||'').match(/^[a-z0-9]{1,8}$/)||[''])[0]; // ?speler=2: tweede speler in dezelfde browser, om te testen
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}},ALF='abcdefghijkmnpqrstuvwxyz23456789',willek=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>ALF[x%32]).join('');
const hash=(location.hash.match(/^#tafel-([a-z0-9]{8,16})$/)||[])[1];
let code=ls('slabberjan-code'+NS);if(!code){code=willek(10);ls('slabberjan-code'+NS,code)}
const guest=!!hash&&hash!==code;window.GUEST=guest;const tafel=guest?hash:code;
if(guest){document.documentElement.classList.add('guest');try{if(sessionStorage.getItem('sj-tafel')!==hash){sessionStorage.removeItem('sj-want');sessionStorage.setItem('sj-tafel',hash)}}catch{}}
/* een gast die de uitnodiging opnieuw opent, krijgt in een nieuw tabblad zijn eigen plek terug */
const ZIT='slabberjan-zit'+NS;let plek={};
if(guest)try{const p=JSON.parse(ls(ZIT)||'{}');if(p?.tafel===hash&&/^[a-z0-9]{4,12}$/.test(p.cid)){plek=p;if(!sessionStorage.getItem('sj-want')){sessionStorage.setItem('sj-cid',p.cid);if(p.want&&Date.now()-p.t<432e5)sessionStorage.setItem('sj-want',p.want)}}}catch{}
const onthoud=w=>{if(!guest||!w&&!plek.cid)return;plek={tafel:hash,cid:w?w.cid:plek.cid,want:w?w.t:'',t:Date.now()};ls(ZIT,JSON.stringify(plek))};
/* dezelfde tafel in twee tabbladen geeft twee spelen door elkaar: het nieuwste tabblad neemt het over, het oude stopt */
const TAB='slabberjan-tab'+NS+(guest?'-'+hash:''),TIK=willek(8);ls(TAB,TIK);
const elders=()=>{const t=ls(TAB);if(!t||t===TIK||window.SJ_ELDERS)return;window.SJ_ELDERS=true;location.replace('elders.html'+location.search+(guest?location.hash:''))};
addEventListener('storage',e=>{if(e.key===TAB)elders()});addEventListener('pageshow',elders);
const GID=willek(12),hs=[],far=new Map,boss={peer:'baas',presence:{}},geboren=Date.now();
let me={},nr=0,gehoord=0,gehoordRtc=0,bossNr=0,gezien='';
const fire=()=>hs.forEach(h=>h({})),net=t=>{const e=$('net');if(e.textContent!==t)e.textContent=t},volg=()=>nr=Math.max(nr+1,Date.now());
const mask=cid=>{const h=me.host;if(!h?.v)return h||null;const v=h.v; // een gast krijgt alleen de doppen die hij mag zien
 return{...h,v:{...v,P:v.P.map(p=>[p[0],p[1],p[2],p[3],p[4]===cid?cid:p[4]?'x':'',p[5]]),hand:v.hand.map((s,i)=>!s?'':v.open||v.shown.includes(i)||(cid&&v.P[i][4]===cid)?s:'?')}}};

/* ---------- scores uitwisselen: ieder bericht draagt een kenmerk van de eigen lijst; verschilt dat, dan gaat de hele lijst over ---------- */
const R=()=>window.SJ_RUIL,baasRuil={};
function ruil(f,hun,zend){const r=R();if(!r||typeof hun!=='string')return;const mijn=r.merk(),nu=Date.now();if(hun===mijn||nu-(f.ruilT||0)<4000)return;const k=mijn+'/'+hun;if(f.ruilK!==k){f.ruilK=k;f.ruilN=0}if(++f.ruilN>3)return;f.ruilT=nu;const l=r.lijst();for(let i=0;i<l.length;i+=80)zend({rl:l.slice(i,i+80)})}

/* ---------- ontvangen ---------- */
const obj=x=>x&&typeof x==='object'?x:null;
function vanGast(m,c){if(guest||!obj(m)||typeof m.g!=='string'||!/^[a-z0-9]{12}$/.test(m.g))return;if(m.rl){if(far.get(m.g)?.presence.want)R()?.neem(m.rl);return}let f=far.get(m.g);if(!f){if(far.size>30)return;f={peer:m.g,presence:{},n:0,rtc:null,rtcT:0};far.set(m.g,f)}
 f.t=Date.now();if(c){f.rtc=c;f.rtcT=f.t}if(m.weg){far.delete(m.g);fire();return}
 if(Number(m.n)>f.n){f.n=Number(m.n);const d=obj(m.d)||{},n={want:obj(d.want),ans:obj(d.ans),re:obj(d.re),ch:Array.isArray(d.ch)?d.ch:null},ch=JSON.stringify(n)!==JSON.stringify(f.presence);f.presence=n;if(ch)fire();stuurGast(f)} // een bericht komt via meer servers binnen: één antwoord is genoeg
 if(f.presence.want)ruil(f,m.r,x=>naarGast(f,x))}
function vanBaas(m,rtc){if(!guest||!obj(m))return;gehoord=Date.now();if(rtc)gehoordRtc=gehoord;if(m.rl){if(me.want)R()?.neem(m.rl);return}if(me.want)ruil(baasRuil,m.r,x=>naarBaas({g:GID,...x}));if(Number(m.n)<=bossNr)return;bossNr=Number(m.n);const h=obj(m.h),j=JSON.stringify(h);if(j!==gezien||!boss.presence.contact){gezien=j;boss.presence={host:h,contact:true};fire()}status()}

/* ---------- versturen ---------- */
const rtcGoed=f=>f.rtc?.open&&Date.now()-f.rtcT<8000;
function stuurGast(f){if(me.host===undefined)return; // het spel is nog aan het laden
 naarGast(f,{n:volg(),h:mask(f.presence.want?.cid),r:R()?.merk()})}
function naarGast(f,m){if(rtcGoed(f)){try{f.rtc.send(m);return}catch{}}relais('g/'+f.peer,m)}
function stuurBaas(extra){const m={g:GID,n:volg(),d:{want:me.want||null,ans:me.ans||null,re:me.re||null,ch:me.ch||null},r:R()?.merk(),...extra};naarBaas(m)}
function naarBaas(m){let ok=false;if(up?.open)try{up.send(m);ok=Date.now()-gehoordRtc<8000}catch{}if(!ok)relais('h',m)}
let wacht=0;const push=()=>{if(wacht)return;wacht=setTimeout(()=>{wacht=0;if(guest)stuurBaas();else far.forEach(stuurGast)},guest?0:45)};

/* ---------- route 1: PeerJS ---------- */
let peer=null,up=null,belde=0;
function bel(){if(!peer||peer.destroyed||peer.disconnected||!peer.id)return;belde=Date.now();try{up?.close()}catch{}
 const c=up=peer.connect(PRE+hash,{reliable:true});if(!c)return;c.on('open',()=>{if(c===up)stuurBaas()});c.on('data',d=>{if(c===up)vanBaas(d,true)});c.on('error',()=>{})}
function start(){if(!window.Peer)return;try{peer=guest?new Peer(OPT):new Peer(PRE+code,OPT)}catch{return}
 peer.on('open',()=>{if(guest)bel()});
 peer.on('connection',c=>{if(guest){c.close();return}c.on('data',d=>vanGast(d,c));c.on('close',()=>far.forEach(f=>{if(f.rtc===c)f.rtc=null}));c.on('error',()=>{})});
 const p=peer;p.on('disconnected',()=>setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500));
 p.on('error',()=>{if(p===peer&&(p.destroyed||!p.id))setTimeout(()=>{if(p!==peer)return;try{p.destroy()}catch{}start()},5000)})}

/* ---------- route 2: MQTT over WebSocket, alleen het hoognodige van het protocol ---------- */
const enc=new TextEncoder,dec=new TextDecoder;let sleutel=null,onder='',lijnen=[];
const klaar=(async()=>{const h=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t+tafel)));onder='slabberjan/'+[...await h('kanaal:')].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('')+'/';sleutel=await crypto.subtle.importKey('raw',await h('sleutel:'),'AES-GCM',false,['encrypt','decrypt'])})();
const tekst=t=>{const b=enc.encode(t);return[b.length>>8,b.length&255,...b]};
const pakket=(kop,...delen)=>{let n=0;delen.forEach(d=>n+=d.length);const l=[];let x=n;do{let b=x%128;x=Math.floor(x/128);l.push(x?b|128:b)}while(x);const o=new Uint8Array(1+l.length+n);o[0]=kop;o.set(l,1);let i=1+l.length;for(const d of delen){o.set(d,i);i+=d.length}return o};
class Lijn{constructor(url){this.url=url;this.op=false;this.pauze=1500;this.open()}
 open(){let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch{return}w.binaryType='arraybuffer';let buf=new Uint8Array(0);this.t=Date.now();
  const open=this.url.includes('shiftr'); // openbare proefserver, vraagt de voor iedereen gelijke naam 'public'
  w.onopen=()=>w.send(pakket(0x10,tekst('MQTT'),[4,open?0xC2:2,0,40],tekst('sj'+willek(14)),...(open?[tekst('public'),tekst('public')]:[])));
  w.onmessage=e=>{this.t=Date.now();const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
   for(;;){if(buf.length<2)return;let n=0,m=1,i=1,q;do{if(i>=buf.length)return;q=buf[i++];n+=(q&127)*m;m*=128}while(q&128&&i<5);if(buf.length<i+n)return;const kop=buf[0],lijf=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(kop>>4===2){if(lijf[1])return w.close();w.send(pakket(0x82,[0,1],tekst(onder+(guest?'g/'+GID:'h')),[0]))}
    else if(kop>>4===9){this.op=true;this.pauze=1500;if(guest)stuurBaas()}
    else if(kop>>4===3){const tl=lijf[0]*256+lijf[1];open_(lijf.slice(2+tl))}}};
  w.onclose=()=>{if(w!==this.ws)return;this.op=false;setTimeout(()=>{if(w===this.ws)this.open()},this.pauze);this.pauze=Math.min(20000,this.pauze*1.7)};w.onerror=()=>{try{w.close()}catch{}}}
 hart(){if(this.ws?.readyState===1&&this.op){if(Date.now()-this.t>50000)this.opnieuw();else this.ws.send(new Uint8Array([0xC0,0]))}else if(this.ws?.readyState===0&&Date.now()-this.t>12000)this.opnieuw()}
 opnieuw(){const o=this.ws;this.op=false;this.ws=null;try{o?.close()}catch{}this.open()}
 pub(onderwerp,b){if(this.op&&this.ws.readyState===1)this.ws.send(pakket(0x30,tekst(onderwerp),b))}}
async function relais(waar,m){try{await klaar;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},sleutel,enc.encode(JSON.stringify(m)))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);lijnen.forEach(l=>l.pub(onder+waar,b))}catch{}}
async function open_(b){try{const m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},sleutel,b.slice(12))));guest?vanBaas(m,false):vanGast(m,null)}catch{}}
klaar.then(()=>{lijnen=SERVERS.map(u=>new Lijn(u))}).catch(()=>{});

/* ---------- hartslag en melding ---------- */
const stand=()=>'Verbindingscode: '+(peer?.open?'A':'a')+((guest?up?.open:[...far.values()].some(rtcGoed))?'B':'b')+lijnen.map(l=>l.op?1:0).join('')+(guest?'':' G'+far.size),TOON=/[?&]net\b/.test(location.search);
function status(){const nu=Date.now();
 if(guest)net(nu-gehoord<11000?'':nu-geboren<9000?'Verbinden met de tafel…':'Nog geen contact. Vraag of degene die je uitnodigde het spel op zijn scherm open heeft staan. We blijven proberen. '+stand());
 else net(lijnen.some(l=>l.op)||peer?.open?'':nu-geboren<9000?'':'Geen verbinding met internet. We blijven proberen. '+stand());if(TOON)net(stand())}
let tikT=Date.now();setInterval(()=>{elders();const nu=Date.now(),sliep=nu-tikT>7000;tikT=nu;if(sliep)far.forEach(f=>f.t=nu); // de telefoon van de tafelbaas stond stil, niet die van de gasten
 if(guest){stuurBaas();if(boss.presence.contact&&nu-gehoord>11000){boss.presence={};gezien='';fire()}if(nu-gehoordRtc>10000&&nu-belde>15000)bel()}
 else for(const[k,f]of far)if(nu-f.t>12000){try{f.rtc?.close()}catch{}far.delete(k);fire()}status()},2500);
setInterval(()=>lijnen.forEach(l=>l.hart()),15000);
/* terug van bijvoorbeeld WhatsApp: verbindingen meteen verversen, want de telefoon kan ze stil hebben verbroken */
const ververs=()=>{lijnen.forEach(l=>l.opnieuw());if(peer&&!peer.destroyed)try{if(!peer.disconnected)peer.disconnect();else peer.reconnect()}catch{}if(guest)stuurBaas()};
let weg=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){weg=Date.now();return}elders();if(Date.now()-weg>=4000)ververs()});
addEventListener('online',ververs); // van wifi naar mobiel internet, of terug
addEventListener('pagehide',()=>{if(guest)try{up?.send({g:GID,n:volg(),weg:1})}catch{}});
const room={peers:()=>guest?[boss,{peer:'ik',presence:me}]:[{peer:'ik',presence:me},...far.values()],presence:async p=>{if('want'in p)onthoud(p.want);me={...me,...p};push();setTimeout(fire)},onPeers:h=>{hs.push(h);setTimeout(fire)}};
window.claude={use:async n=>n==='room'?room:null};
window.SJ_NET=()=>({guest,rtc:guest?!!up?.open&&Date.now()-gehoordRtc<8000:[...far.values()].map(f=>!!rtcGoed(f)),relais:lijnen.map(l=>l.op),gasten:far.size,contact:guest?Date.now()-gehoord<11000:undefined});
const url=location.href.split('#')[0].split('?')[0]+'#tafel-'+code;$('link').value=url;$('link').onfocus=e=>e.target.select();
if(navigator.share)$('share').onclick=()=>navigator.share({title:'Slabberjanspel',text:'Schuif aan voor een potje Slabberjan',url}).catch(()=>{});
else{$('share').textContent='Kopieer de uitnodiging';if($('inv1'))$('inv1').textContent='Tik op de gele knop en plak de link in WhatsApp of een mailtje.';$('share').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('share').textContent='Gekopieerd'}catch{$('link').focus()}}}
addEventListener('hashchange',()=>location.reload());
if(location.protocol==='file:'){$('link').value='Zet dit bestand eerst op een website.';$('share').disabled=true}
start();status();
}
