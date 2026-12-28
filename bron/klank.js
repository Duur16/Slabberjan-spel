/* ---------- geluid: alles wordt ter plekke gemaakt, er zijn geen geluidsbestanden ---------- */
window.Klank=(()=>{
 let c=null,uit=null,aan=true,sfeer=null,sz='winter',ruis=null;
 const bouw=(x,dest)=>{ // x = AudioContext, dest = waar het heen gaat
  const n=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const env=(t,v,at,du)=>{const g=x.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+du);g.connect(dest);return g};
  const toon=(f,t,du,v,{type='sine',naar,at=.004,filter,q=4}={})=>{const o=x.createOscillator();o.type=type;t+=x.currentTime;o.frequency.setValueAtTime(f,t);if(naar)[].concat(naar).forEach((y,i,a)=>o.frequency.exponentialRampToValueAtTime(y,t+(at+du)*(i+1)/a.length));let k=o;if(filter){const b=x.createBiquadFilter();b.type='bandpass';b.Q.value=q;const F=[].concat(filter);b.frequency.setValueAtTime(F[0],t);F.slice(1).forEach((y,i,a)=>b.frequency.linearRampToValueAtTime(y,t+(at+du)*(i+1)/a.length));o.connect(b);k=b}k.connect(env(t,v,at,du));o.start(t);o.stop(t+at+du+.05)};
  const sis=(t,du,v,{f=1200,naar,q=1,type='bandpass',at=.004}={})=>{t+=x.currentTime;const s=x.createBufferSource();s.buffer=n;s.loop=true;const b=x.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(naar)b.frequency.exponentialRampToValueAtTime(naar,t+at+du);s.connect(b);b.connect(env(t,v,at,du));s.start(t,Math.random());s.stop(t+at+du+.05)};
  const hout=(t,v=.5,f=520)=>{toon(f,t,.07,v,{naar:f*.7});toon(f*2.3,t,.035,v*.4);sis(t,.03,v*.5,{f:2200})};
  const munt=(t,v=.16)=>{for(const[f,k,l]of[[3120,1,.5],[4710,.7,.36],[6230,.5,.28],[7950,.3,.2]])toon(f*(.98+Math.random()*.04),t,l,v*k)};
  const bel=(t,f,v=.12,l=.8)=>{toon(f,t,l,v);toon(f*2.76,t,l*.5,v*.4);toon(f*5.4,t,l*.25,v*.2)};
  const ha=(t,f,v)=>{sis(t,.05,v*.3,{f:1500});toon(f,t+.03,.12,v,{type:'sawtooth',naar:f*.8,filter:[850,700],q:3,at:.02})};
  return{ruis:n,
   tik:()=>hout(0,.3+Math.random()*.15,440+Math.random()*160),om:()=>{hout(0,.35,620);hout(.09,.25,420)},schuif:()=>{sis(0,.32,.16,{f:900,naar:2400,at:.08});hout(.42,.25,480)},
   zak:()=>{for(let i=0;i<5;i++)sis(i*.07,.09,.13,{f:1500+Math.random()*1500,q:.8,at:.02});hout(.45,.3)},
   munt:()=>{munt(0);munt(.07,.1);munt(.13,.06)},pak:()=>munt(0,.08),stok:()=>{hout(0,.3,300);sis(.17,.12,.05,{f:500,at:.04})},
   dreun:()=>{toon(130,0,.34,.95,{naar:42});sis(0,.12,.5,{f:300,q:.6});for(let i=0;i<4;i++)hout(.08+i*.045,.14,500+i*70);munt(.1,.05)},
   krab:()=>{for(let i=0;i<4;i++)sis(i*.12,.09,.6,{f:2600,naar:4200,q:2});toon(520,.5,.5,.8,{type:'sawtooth',naar:[820,430],filter:[1000,1900,800],at:.08})},
   poesje:()=>toon(430,0,.75,1.1,{type:'sawtooth',naar:[780,690,420],filter:[800,1900,1500,700],q:3.5,at:.12}),
   vogel:()=>{for(let i=0;i<7;i++)toon(2500+Math.random()*900,i*.14+(i>3?.25:0),.08,.22,{naar:3600+Math.random()*900,at:.015})},
   kapaf:()=>{for(let i=0;i<14;i++)hout(i*.13+(i%2)*-.035,.26-(Math.abs(i-6)*.018),i%2?760:600);toon(620,.2,.6,.16,{type:'sawtooth',naar:[1150,500],filter:[1400,2400,1200],q:2,at:.08})},
   herberg:()=>{bel(0,1320);bel(.22,1320,.1);bel(.44,1320,.07);sis(.6,.4,.05,{f:300,naar:700,q:6})},
   rit:()=>{for(let i=0;i<12;i++)bel(i*.11,2300+((i*7)%5)*260,.08,.25);[523,659,784,659,880].forEach((f,i)=>toon(f,i*.14,.12,.2,{type:'triangle'}))},
   smoel:()=>{const t=.05;for(let i=0;i<16;i++)toon(95+Math.random()*20,t+i*.042,.03,.4,{type:'sawtooth',filter:420,q:1});sis(.05,.65,.12,{f:700,q:.7,at:.05})},
   pispot:()=>{for(let i=0;i<8;i++)toon(500+Math.random()*500,i*.12,.07,.16,{naar:1200+Math.random()*700,at:.01});bel(.05,880,.08,.5)},
   slab:()=>{toon(150,0,.28,.9,{type:'sawtooth',naar:[190,110],filter:[500,800,400],q:2,at:.05});sis(0,.25,.1,{f:900,q:.8,at:.05})},
   beurt:()=>{bel(0,784,.14,.7);bel(.16,1047,.14,.9)},trom:()=>{for(let i=0;i<22;i++)sis(i*.04,.045,.35+i*.05,{f:240,q:1.2});},slot:()=>{toon(98,0,.7,.7,{naar:55});sis(0,.2,.25,{f:260})},
   lach:()=>{const f=190+Math.random()*130;for(let i=0;i<5;i++)ha(i*.15,f*(1-i*.03),.95)},mopper:()=>{const f=110+Math.random()*50;toon(f,0,.3,1,{type:'sawtooth',naar:f*1.25,filter:[380,520],q:3,at:.05});toon(f*1.15,.38,.45,1,{type:'sawtooth',naar:f*.75,filter:[500,300],q:3,at:.05})},
   win:()=>{const m=[[392,0],[523,.16],[659,.32],[784,.48],[659,.72],[784,.88],[1047,1.04]];m.forEach(([f,t],i)=>{const l=i===6?.9:.2;toon(f,t,l,.2,{type:'square',filter:f*2,q:.7,at:.02});toon(f/2,t,l,.16,{type:'triangle'})});for(let i=0;i<8;i++)munt(1.05+i*.09,.07)},
   prijs:()=>[880,1109,1319,1760].forEach((f,i)=>bel(i*.09,f,.1,.6)),knap:()=>sis(0,.012+Math.random()*.02,.02+Math.random()*.045,{f:1800+Math.random()*2500,q:1.5}),
   meeuw:()=>{for(let i=0;i<3;i++)toon(1150,i*.34,.24,.12,{type:'sawtooth',naar:[1500,980],filter:1700,q:3,at:.04})}}};
 const stil=()=>{sfeer?.forEach(o=>{try{o.stop?.()}catch{}try{o.disconnect?.()}catch{}});sfeer=null};
 const achter=()=>{stil();if(!c||!aan)return;const s=c.createBufferSource();s.buffer=kit.ruis;s.loop=true;const b=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain(),zo=sz==='zomer';
  b.type=zo?'lowpass':'bandpass';b.frequency.value=zo?520:420;b.Q.value=zo?.3:1.6;g.gain.value=zo?.03:.016;l.frequency.value=zo?.13:.07;lg.gain.value=zo?.02:.01;l.connect(lg);lg.connect(g.gain);s.connect(b);b.connect(g);g.connect(uit);s.start();l.start();sfeer=[s,l,g,b,lg]};
 let kit=null;
 const start=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!c){try{c=new A}catch{return}uit=c.createGain();uit.gain.value=aan?.55:0;const k=c.createDynamicsCompressor();uit.connect(k);k.connect(c.destination);kit=bouw(c,uit);achter()}if(c.state==='suspended'&&!document.hidden)c.resume().catch(()=>{})};
 for(const e of['pointerdown','keydown','touchend'])addEventListener(e,start,{passive:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(c)(document.hidden?c.suspend():c.resume()).catch(()=>{})});
 setInterval(()=>{if(c&&aan&&c.state==='running'){if(Math.random()<.5)kit.knap();if(sz==='zomer'&&Math.random()<.025)kit.meeuw()}},420);
 return{speel(n){if(c&&aan&&c.state==='running'&&kit[n])try{kit[n]()}catch{}},zet(v){aan=v;if(c){uit.gain.setTargetAtTime(v?.55:0,c.currentTime,.03);v?achter():stil()}},seizoen(s){sz=s;achter()},bouw}})();
