{
// ================= basics =================
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d'),lc=document.createElement('canvas'),lx=lc.getContext('2d');
let W=0,H=0,DPR=1,S=1,S0=1,camX=0,camY=0;const LR=0.5;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;lc.width=Math.ceil(W*LR);lc.height=Math.ceil(H*LR);S0=Math.min(W/680,H/1100);S=S0}
addEventListener('resize',resize);resize();
const tg=window.Telegram&&window.Telegram.WebApp;if(tg){try{tg.ready();tg.expand()}catch(e){}}
let buzzT=0;function buzz(k){const n=performance.now();if(k!=='win'&&k!=='lose'&&n-buzzT<70)return;buzzT=n;try{const h=tg&&tg.HapticFeedback;if(h&&(!tg.isVersionAtLeast||tg.isVersionAtLeast('6.1'))){if(k==='win')h.notificationOccurred('success');else if(k==='lose')h.notificationOccurred('error');else h.impactOccurred(k==='hurt'?'heavy':k==='hit'?'rigid':k==='light'?'light':'medium')}else if(navigator.vibrate){navigator.vibrate(k==='win'?[30,60,30,60,60]:k==='lose'?[120,60,120]:k==='hurt'?60:k==='hit'?18:k==='light'?10:28)}}catch(e){}}
const WM=__WALKMETA__;
const store={get(k,d){try{const v=localStorage.getItem('skazka_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('skazka_'+k,JSON.stringify(v))}catch(e){}}};

// ================= assets =================
const IMG={};
function img(n){if(!IMG[n]){const im=new Image();im.decoding='async';im.src='assets/'+n+'.webp';IMG[n]=im}return IMG[n]}
function ready(im){return im&&im.complete&&im.naturalWidth>0}
function loadImgs(list,prog){let done=0;return Promise.all(list.map(n=>{const im=img(n);const fin=()=>{done++;prog&&prog(done,list.length)};if(ready(im)){fin();return 1}return new Promise(r=>{im.addEventListener('load',()=>{fin();r()},{once:true});im.addEventListener('error',()=>{fin();r()},{once:true})})}))}

// ================= audio =================
let AC=null,cur=null,muted=store.get('muted',false);const BUF={};
let MASTER=null,MUSG=null,SFXG=null;
function initAudio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();MASTER=AC.createGain();MASTER.gain.value=muted?0:1;MASTER.connect(AC.destination);MUSG=AC.createGain();MUSG.gain.value=0.42;MUSG.connect(MASTER);SFXG=AC.createGain();SFXG.gain.value=0.55;SFXG.connect(MASTER)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();if(AC&&wantMusic&&!musSrc)music(wantMusic,true)}
// ---- music: looping with crossfade, ducking under dialog ----
const MUS={};let musName=null,musSrc=null,musEnv=null,musTimer=0,wantMusic=null,musTok=0;
function loadMusic(n){if(!AC||MUS[n])return Promise.resolve(MUS[n]);MUS[n]=fetch('music/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).then(b=>{MUS[n]=b;return b}).catch(()=>{delete MUS[n]});return MUS[n]}
function music(n,force){wantMusic=n;if(!AC)return;if(n===musName&&!force)return;musName=n;clearTimeout(musTimer);
  if(musSrc){const old=musSrc,env=musEnv;try{env.gain.cancelScheduledValues(AC.currentTime);env.gain.setValueAtTime(env.gain.value,AC.currentTime);env.gain.linearRampToValueAtTime(0,AC.currentTime+2)}catch(e){}setTimeout(()=>{try{old.stop()}catch(e){}},2200);musSrc=null}
  if(!n)return;const tok=++musTok;Promise.resolve(MUS[n]||loadMusic(n)).then(b=>{if(tok!==musTok||!(b instanceof AudioBuffer)||musName!==n)return;startLoop(n,b,2.5)})}
function startLoop(n,b,fadeIn){if(musName!==n)return;const src=AC.createBufferSource(),env=AC.createGain();src.buffer=b;src.connect(env).connect(MUSG);const t=AC.currentTime;env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(1,t+fadeIn);
  const XF=4,dur=b.duration;env.gain.setValueAtTime(1,t+dur-XF);env.gain.linearRampToValueAtTime(0,t+dur);src.start(t);musSrc=src;musEnv=env;
  musTimer=setTimeout(()=>{if(musName===n&&musSrc===src)startLoop(n,b,XF)},Math.max(1000,(dur-XF)*1000))}
function duck(on){if(!MUSG)return;MUSG.gain.cancelScheduledValues(AC.currentTime);MUSG.gain.setTargetAtTime(on?0.16:0.42,AC.currentTime,0.25)}
// ---- synthesized sfx ----
let NOISE=null;function noise(){if(NOISE)return NOISE;const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NOISE=b}
function sfx(kind,vol=1){const bz={hurt:'hurt',splat:'hit',die:'hit',pick:'pick'}[kind];if(bz)buzz(bz);if(!AC||muted)return;const t=AC.currentTime,g=AC.createGain();g.connect(SFXG);
  const osc=(type,f0,f1,dur,v)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);const gg=AC.createGain();gg.gain.setValueAtTime(v*vol,t);gg.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(gg).connect(g);o.start(t);o.stop(t+dur+0.02)};
  const nz=(f,q,dur,v,type='bandpass',f1)=>{const s=AC.createBufferSource();s.buffer=noise();const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);fl.Q.value=q;const gg=AC.createGain();gg.gain.setValueAtTime(v*vol,t);gg.gain.exponentialRampToValueAtTime(0.001,t+dur);s.connect(fl).connect(gg).connect(g);s.start(t,Math.random()*0.5);s.stop(t+dur+0.02)};
  if(kind==='shot'){osc('sine',900,260,0.09,0.35);nz(2500,1.2,0.05,0.25)}
  else if(kind==='cluck'){osc('triangle',700,520,0.06,0.25);setTimeout(()=>sfx('cluck2',vol),70)}
  else if(kind==='cluck2'){osc('triangle',620,430,0.07,0.2)}
  else if(kind==='splat'){nz(900,0.8,0.16,0.6,'bandpass',300);osc('sine',220,90,0.12,0.3)}
  else if(kind==='groan'){const f=70+Math.random()*30;osc('sawtooth',f*1.3,f,0.9,0.12);nz(400,3,0.9,0.18,'bandpass',220)}
  else if(kind==='die'){osc('sawtooth',140,40,0.7,0.18);nz(600,1,0.6,0.35,'lowpass',120)}
  else if(kind==='rise'){nz(160,0.7,1.1,0.7,'lowpass',60);osc('sine',55,35,1.1,0.4)}
  else if(kind==='hurt'){osc('square',180,70,0.22,0.22);nz(1200,1,0.12,0.3)}
  else if(kind==='pick'){osc('sine',660,990,0.12,0.25);setTimeout(()=>sfx('pick2',vol),110)}
  else if(kind==='pick2'){osc('sine',990,1320,0.14,0.22)}}
function loadVoice(keys){if(!AC)return;for(const k of keys){if(BUF[k])continue;BUF[k]='l';fetch('voice/'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).then(b=>{BUF[k]=b}).catch(()=>{delete BUF[k]})}}
function stopVoice(){if(cur){try{cur.stop()}catch(e){}cur=null;duck(false)}}
function play(k,onEnd){const b=BUF[k];if(muted||!AC||!(b instanceof AudioBuffer)){onEnd&&setTimeout(onEnd,1400);return false}if(AC.state==='suspended')AC.resume();stopVoice();
  const src=AC.createBufferSource();src.buffer=b;src.connect(MASTER);duck(true);src.onended=()=>{if(cur===src){cur=null;duck(false);onEnd&&onEnd()}};src.start();cur=src;return true}
$('snd').classList.toggle('off',muted);
$('snd').addEventListener('click',e=>{e.stopPropagation();muted=!muted;store.set('muted',muted);$('snd').classList.toggle('off',muted);if(muted)stopVoice();initAudio();if(MASTER)MASTER.gain.setTargetAtTime(muted?0:1,AC.currentTime,0.05)});

// ================= geometry =================
function inPoly(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function segD(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1);t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function hit(p,s){if(s.poly)return inPoly(p,s.poly);if(s.cap){const c=s.cap;for(let i=0;i<c.pts.length-1;i++)if(segD(p,c.pts[i],c.pts[i+1])<c.r)return true;return c.pts.length===1&&Math.hypot(p[0]-c.pts[0][0],p[1]-c.pts[0][1])<c.r}
  if(s.ell){const e=s.ell,x=(p[0]-e.c[0])/e.rx,y=(p[1]-e.c[1])/e.ry;return x*x+y*y<1}if(s.circ){return Math.hypot(p[0]-s.circ.c[0],p[1]-s.circ.c[1])<s.circ.r}return false}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// ================= state =================
let LV=null,G=null,hero=null,motes=[],paused=true,running=false,CELL=16,GW=0,GH=0,GRID=null;
const flag=f=>!f||(f[0]==='!'?!G.flags[f.slice(1)]:!!G.flags[f]);
function walkable(p){
  if(!LV||p[0]<0||p[1]<0||p[0]>LV.W||p[1]>LV.H)return false;
  if(LV.walkFn)return LV.walkFn(p,G);
  for(const b of LV.block||[])if(flag(b.flag)&&b.shapes.some(s=>hit(p,s)))return false;
  for(const s of LV.walk)if(hit(p,s))return true;
  for(const x of LV.extra||[])if(flag(x.flag)&&x.shapes.some(s=>hit(p,s)))return true;
  for(const s of G.stones)if(s.seen&&Math.hypot(p[0]-s.x,p[1]-s.y)<(s.r||34))return true;
  return false}
function buildGrid(){GW=Math.ceil(LV.W/CELL);GH=Math.ceil(LV.H/CELL);GRID=new Uint8Array(GW*GH);for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)GRID[y*GW+x]=walkable([x*CELL+CELL/2,y*CELL+CELL/2])?1:0}
function cellOf(p){return[Math.min(GW-1,Math.max(0,Math.floor(p[0]/CELL))),Math.min(GH-1,Math.max(0,Math.floor(p[1]/CELL)))]}
function nearestFree(p,maxR=14){const[cx,cy]=cellOf(p);for(let r=0;r<maxR;r++){let best=null,bd=1e9;for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||y<0||x>=GW||y>=GH||!GRID[y*GW+x])continue;const d=(x-cx)**2+(y-cy)**2;if(d<bd){bd=d;best=[x,y]}}if(best)return best}return null}
function los(a,b){const d=dist(a,b),n=Math.ceil(d/6);for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const[x,y]=cellOf(q);if(!GRID[y*GW+x])return false}return true}
function findPath(from,to){
  const s=nearestFree(from),g=nearestFree(to);if(!s||!g)return null;
  const N=GW*GH,gs=new Float32Array(N).fill(1e9),par=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
  const si=s[1]*GW+s[0],gi=g[1]*GW+g[0];gs[si]=0;
  const hp=[],hv=[];const push=(f,i)=>{hp.push(f);hv.push(i);let k=hp.length-1;while(k){const q=(k-1)>>1;if(hp[q]<=hp[k])break;[hp[q],hp[k]]=[hp[k],hp[q]];[hv[q],hv[k]]=[hv[k],hv[q]];k=q}};
  const pop=()=>{const v=hv[0],lf=hp.pop(),lv=hv.pop();if(hp.length){hp[0]=lf;hv[0]=lv;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<hp.length&&hp[l]<hp[m])m=l;if(r<hp.length&&hp[r]<hp[m])m=r;if(m===k)break;[hp[m],hp[k]]=[hp[k],hp[m]];[hv[m],hv[k]]=[hv[k],hv[m]];k=m}}return v};
  const h=i=>Math.hypot(i%GW-g[0],(i/GW|0)-g[1]);push(h(si),si);let found=false;
  while(hp.length){const cur=pop();if(closed[cur])continue;closed[cur]=1;if(cur===gi){found=true;break}const cx=cur%GW,cy=cur/GW|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const ni=ny*GW+nx;if(!GRID[ni]||closed[ni])continue;if(dx&&dy&&(!GRID[cy*GW+nx]||!GRID[ny*GW+cx]))continue;const ng=gs[cur]+(dx&&dy?1.414:1);if(ng<gs[ni]){gs[ni]=ng;par[ni]=cur;push(ng+h(ni),ni)}}}
  if(!found)return null;
  const pts=[];for(let i=gi;i!==-1;i=par[i])pts.unshift([(i%GW)*CELL+CELL/2,(i/GW|0)*CELL+CELL/2]);
  if(walkable(to))pts[pts.length-1]=to;
  const out=[];let a=[hero.x,hero.y],k=0;
  while(k<pts.length-1){let j=pts.length-1;while(j>k+1&&!los(a,pts[j]))j--;out.push(pts[j]);a=pts[j];k=j}
  if(!out.length)out.push(pts[pts.length-1]);return out}
function goTo(p,then){const path=findPath([hero.x,hero.y],p);if(path){hero.path=path;hero.then=then||null;return true}return false}

// ================= UI helpers =================
let toastT=0;function toast(t,ms=2600){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),ms)}
const barkT={};
function joke(k,delay=0,tries=0){const g=G;if(!g||g.done||!window.JK||!JK[k])return;g.jk=g.jk||{};if(!tries){if(g.jk[k])return;g.jk[k]=1}setTimeout(()=>{if(G!==g||g.done)return;const busy=(paused&&!document.body.classList.contains('cardmode'))||cur||$('dlg').classList.contains('show');if(busy){if(tries<20)joke(k,1500,tries+1);return}const t=JK[k];(window.__jokes=window.__jokes||[]).push(k);bark(k,t,Math.max(3400,t.length*68))},delay)}
function bark(k,text,ms){toast(text,ms);if(barkT[k]&&performance.now()-barkT[k]<5000)return;barkT[k]=performance.now();if(!$('dlg').classList.contains('show'))play(k)}
function goal(t){$('goal').textContent=t||''}
function hud(){const b=G?G.bat:100;$('batI').style.width=b+'%';$('batI').className=b<25?'low':'';$('batT').textContent=Math.round(b)+'%'}
function renderInv(){$('slots').innerHTML=G.inv.map(id=>{const it=ITEMDEF(id);return `<div class="slot" title="${it.name}"><img src="assets/${it.img}.webp" alt="${it.name}"></div>`}).join('')}
function ITEMDEF(id){return (LV.itemDefs&&LV.itemDefs[id])||{name:id,img:id}}
function setLamp(v){if(v&&G.bat<=0){bark('h_dead','Телефон сел. Нужен блуждающий огонёк');v=false}G.lamp=v;$('lamp').classList.toggle('on',v)}
$('lamp').addEventListener('click',e=>{e.stopPropagation();if(!paused)setLamp(!G.lamp)});
const fadeEl=$('fade');
function fadeOut(cb,hold=250){fadeEl.style.opacity=1;setTimeout(()=>{cb&&cb();setTimeout(()=>{fadeEl.style.opacity=0},hold)},480)}

// ================= dialog =================
let dq=[],dDone=null,heroFace='';
function portrait(){if(heroFace)return heroFace;try{const m=WM.f,c=document.createElement('canvas');c.width=m.w;c.height=Math.round(m.h*0.62);c.getContext('2d').drawImage(img('walk_front'),0,0,m.w,c.height,0,0,m.w,c.height);heroFace=c.toDataURL()}catch(e){heroFace='assets/hero.webp'}return heroFace}
function say(lines,done){dq=lines.slice();dDone=done||null;paused=true;hero.path=[];$('dlg').classList.add('show');next()}
function next(){stopVoice();$('dlgC').innerHTML='';
  if(!dq.length){$('dlg').classList.remove('show');paused=false;const f=dDone;dDone=null;f&&f();return}
  const ln=dq.shift(),d=$('dlg'),im=$('dlgI');
  if(ln.choices){d.classList.add('hero');$('dlgN').textContent='Ты';im.src=portrait();$('dlgT').textContent=ln.q||'';
    ln.choices.forEach(([label,fn],i)=>{const b=document.createElement('button');b.className='btn'+(i?' alt':'');b.textContent=label;b.onclick=e=>{e.stopPropagation();dq=[];$('dlg').classList.remove('show');paused=false;dDone=null;fn()};$('dlgC').appendChild(b)});return}
  const[who,key,text]=ln,sp=SPK[who]||{name:who,img:who};d.classList.toggle('hero',who==='hero');$('dlgN').textContent=sp.name;im.src=who==='hero'?portrait():'assets/'+(sp.img)+'.webp';
  $('dlgT').textContent=text;const b=document.createElement('button');b.className='btn';b.textContent=dq.length?'Дальше':'Понятно';b.onclick=e=>{e.stopPropagation();next()};$('dlgC').appendChild(b);
  im.classList.add('talk');play(key,()=>im.classList.remove('talk'))}
const SPK={hero:{name:'Ты'},vod:{name:'Водяной',img:'vod'},leshy:{name:'Леший',img:'leshy'},yaga:{name:'Баба Яга',img:'yaga'},cat:{name:'Кот Баюн',img:'cat'},baker:{name:'Пекарь',img:'baker'},granny:{name:'Бабушка',img:'granny'},smith:{name:'Кузнец',img:'smith'},koschei:{name:'Кощей',img:'koschei'},dunya:{name:'Русалка',img:'dunya'},miller:{name:'Пётр',img:'miller'}};

// ================= light =================
const STRIDE=150,RANGE=470,HALF=0.46;
function phonePos(){const k=(LV&&LV.heroScale)||1;return[hero.x+hero.face*(hero.back?22:26)*k,hero.y-(hero.back?116:110)*k]}
function beamAng(){return hero.lang+(hero.path.length?Math.sin(hero.dist*0.045)*0.035:Math.sin(performance.now()/900)*0.012)}
function coneLight(x,y){if(hero.inten<=0.05)return 0;const[ox,oy]=phonePos(),d=Math.hypot(x-ox,y-oy);if(d>RANGE)return 0;let a=Math.atan2(y-oy,x-ox)-beamAng();a=Math.atan2(Math.sin(a),Math.cos(a));const e=1-Math.max(0,(Math.abs(a)-HALF*0.55)/(HALF*0.45));if(e<=0)return d<60?0.5:0;return Math.min(1,(1-d/(RANGE+30))*1.7)*Math.min(1,e)*hero.inten}
function updLight(dt){
  let da=hero.ang-hero.lang;da=Math.atan2(Math.sin(da),Math.cos(da));hero.lang+=da*Math.min(1,dt*9);
  if(G.lamp){hero.lampT+=dt;const on=hero.lampT;let k=on<0.32?([0,.9,.15,1,.55,1][Math.floor(on/0.055)]??1):1;if(G.bat<15)k*=0.72+0.28*(Math.random()<0.08?Math.random():1);hero.inten+=(k-hero.inten)*Math.min(1,dt*30)}
  else{hero.lampT=0;hero.inten=Math.max(0,hero.inten-dt*7)}
  if(hero.inten>0.2&&motes.length<46){const[ox,oy]=phonePos(),r=Math.sqrt(Math.random())*RANGE*0.9,a=beamAng()+(Math.random()*2-1)*HALF*0.85;motes.push({x:ox+Math.cos(a)*r,y:oy+Math.sin(a)*r,vx:(Math.random()-.5)*8,vy:(Math.random()-.6)*6,life:0,max:2+Math.random()*3,s:0.8+Math.random()*1.8,ph:Math.random()*6})}
  for(const m of motes){m.life+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx+=(Math.random()-.5)*10*dt}motes=motes.filter(m=>m.life<m.max)}

// ================= level lifecycle =================
const API={P:(x,y)=>[x*(LV.k||1),y*(LV.k||1)],get G(){return G},get hero(){return hero},get LV(){return LV},buzz,joke,say,bark,toast,goal,goTo,play,buildGrid,fadeOut,renderInv,setLamp,
  give(id){if(!G.inv.includes(id)){G.inv.push(id);renderInv()}},take(id){G.inv=G.inv.filter(x=>x!==id);renderInv()},has:id=>G.inv.includes(id),
  set(f,v=true){G.flags[f]=v},flag:f=>!!G.flags[f],warp(x,y){hero.x=x;hero.y=y;hero.path=[];camX=x;camY=y-80},
  arm,music,sfx,hpHud,complete,coneLight:(x,y)=>coneLight(x,y),sprite:(...a)=>sprite(...a),shadow:(...a)=>shadow(...a),img:n=>img(n),ready:im=>ready(im),npc:id=>G.npcs.find(n=>n.id===id),item:id=>G.items.find(n=>n.id===id),prop:id=>G.props.find(n=>n.id===id)};
let LEVELS=[];
function startLevel(i){
  paused=true;G=null;LV=LEVELS[i];LV.index=i;initAudio();{const o=document.getElementById('susp');if(o)o.remove();document.querySelectorAll('.lvui').forEach(e=>e.remove());document.body.classList.remove('cardmode')}
  $('menu').classList.remove('show');$('win').classList.remove('show');$('loadT').textContent=LV.title;$('load').textContent='Загрузка…';$('loading').classList.add('show');
  const imgs=new Set([LV.bg,'walk_front','walk_back',...(LV.preload||[])]);(LV.npcs||[]).forEach(n=>imgs.add(n.img));(LV.items||[]).forEach(n=>imgs.add(n.img));(LV.props||[]).forEach(n=>imgs.add(n.img));(LV.enemies||[]).forEach(n=>imgs.add(n.img||'wraith'));if(LV.waves){imgs.add('ghoul_walk');imgs.add('hen');imgs.add('egg_gold')}Object.values(LV.itemDefs||{}).forEach(d=>imgs.add(d.img));
  loadVoice(LV.voices||[]);if(window.JK)loadVoice(Object.keys(JK).filter(k=>k.startsWith('j'+(i+1)+'_')));
  loadImgs([...imgs],(d,n)=>{$('load').textContent=`Загрузка ${Math.round(d/n*100)}%`}).then(()=>{
    G={flags:{},inv:[],bat:100,lamp:false,t0:performance.now(),
      items:(LV.items||[]).map(o=>({...o,seen:!o.hidden,got:false})),
      npcs:(LV.npcs||[]).map(o=>({...o})),props:(LV.props||[]).map(o=>({...o})),
      stones:(LV.stones||[]).map(o=>({...o,seen:false})),marks:(LV.marks||[]).map(o=>({...o})),
      wisps:(LV.wisps||[]).map(p=>({x:p[0],y:p[1],cd:0})),enemies:(LV.enemies||[]).map(o=>({...o,hx:o.x,hy:o.y,frz:0,t:Math.random()*9})),
      zones:(LV.zones||[]).map(o=>({...o,inside:false,done:false})),checkpoint:LV.start.slice()};
    hero={x:LV.start[0],y:LV.start[1],ang:-Math.PI/2,lang:-Math.PI/2,path:[],dist:0,face:1,back:true,inten:0,lampT:0,then:null};
    motes=[];buildGrid();renderInv();setLamp(false);hud();camX=hero.x;camY=hero.y-80;
    $('loading').classList.remove('show');paused=false;goal(LV.goal||'');
    G.ghouls=[];G.eggs=[];G.parts=[];hpHud();music(LV.music||'explore');
    LV.init&&LV.init(API);if(!running){running=true;requestAnimationFrame(step)}})}
function complete(title,text){if(G.done)return;G.done=true;buzz('win');paused=true;music('theme');const p=store.get('progress',0);if(LV.index+1>p)store.set('progress',LV.index+1);
  setTimeout(()=>{$('winH').textContent=title;$('winT').textContent=text;$('nextB').style.display=LV.index+1<LEVELS.length?'':'none';$('win').classList.add('show')},900)}
function menu(){stopVoice();paused=true;music('theme');$('dlg').classList.remove('show');$('win').classList.remove('show');const p=store.get('progress',0);
  $('lvls').innerHTML=LEVELS.map((l,i)=>`<li><button data-i="${i}" ${i>p?'disabled':''} class="${i<p?'done':''}"><span class="n">${i<p?'✓':i+1}</span><span><b>${l.title}</b><small>${i>p?'Откроется после прошлого места':l.sub}</small></span></button></li>`).join('');
  $('lvls').querySelectorAll('button').forEach(b=>b.onclick=()=>startLevel(+b.dataset.i));$('menu').classList.add('show')}
function playIntro(then){const w=$('introW'),v=$('introV'),cap=$('introCap');initAudio();music(null);$('menu').classList.remove('show');w.classList.add('show');cap.classList.remove('show');cap.textContent='';
  let done=false;const fin=()=>{if(done)return;done=true;v.pause();w.classList.remove('show');store.set('introSeen',true);then&&then()};
  v.src='assets/intro.mp4';v.muted=muted;v.currentTime=0;const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;v.play().catch(fin)});
  v.ontimeupdate=()=>{if(v.duration&&v.currentTime>v.duration-2.2&&!cap.textContent){cap.textContent='Сказочный лес';cap.classList.add('show')}};
  v.onended=()=>setTimeout(fin,900);v.onerror=fin;$('skipB').onclick=e=>{e.stopPropagation();fin()}}
$('menuB').addEventListener('click',e=>{e.stopPropagation();menu()});$('toMenu').onclick=menu;$('nextB').onclick=()=>startLevel(LV.index+1);

// ================= input =================
function toWorld(cx,cy){return[(cx-W/2)/S+camX,(cy-H/2)/S+camY]}
cv.addEventListener('pointerdown',e=>{
  if(paused||!G)return;initAudio();const p=toWorld(e.clientX,e.clientY);if(LV.onTap&&LV.onTap(API,p))return;const tapAt=(x,y,ok)=>{(G.taps=G.taps||[]).push({x,y,ok,t0:performance.now()});if(G.taps.length>6)G.taps.shift()},dest=()=>hero.path.length?hero.path[hero.path.length-1]:p;
  if(G.armed){for(const z of G.ghouls){if(z.st==='walk'&&Math.abs(p[0]-z.x)<70&&p[1]>z.y-190&&p[1]<z.y+20){G.prefer=z;return}}}
  hero.ang=Math.atan2(p[1]-(hero.y-110),p[0]-hero.x);
  for(const n of G.npcs){if(!flag(n.when))continue;const top=n.y-n.h;if(Math.abs(p[0]-n.x)<Math.max(60,n.h*0.35)&&p[1]>top-10&&p[1]<n.y+20){const ap=n.at||[n.x+(n.ax||110),n.y+(n.ay||20)];tapAt(n.x,n.y,true);if(!goTo(ap,()=>talkTo(n)))talkTo(n);return}}
  for(const pr of G.props){if(!pr.tap||!flag(pr.when))continue;if(Math.abs(p[0]-pr.x)<Math.max(70,pr.h*0.45)&&p[1]>pr.y-pr.h-60&&p[1]<pr.y+40){const ap=pr.at||[pr.x,pr.y+60];tapAt(pr.x,pr.y,true);if(!goTo(ap,()=>LV.tap&&LV.tap(API,pr.id)))LV.tap&&LV.tap(API,pr.id);return}}
  if(goTo(p)){const d=dest();tapAt(d[0],d[1],true)}else{tapAt(p[0],p[1],false);bark('h_block','Туда не пройти.',1800)}});
function talkTo(n){hero.ang=Math.atan2(n.y-60-(hero.y-110),n.x-hero.x);hero.face=n.x<hero.x?-1:1;LV.talk&&LV.talk(API,n.id)}

// ================= update =================
let last=performance.now();
function step(now){
  const rdt=(now-last)/1000,dt=Math.min(.05,rdt);last=now;lifeGov(rdt);
  if(G&&LV){
  if(!paused){
    if(hero.path.length){const t=hero.path[0],dx=t[0]-hero.x,dy=t[1]-hero.y,d=Math.hypot(dx,dy),sp=240*dt*((LV&&LV.heroScale)||1);
      if(d<=sp){hero.x=t[0];hero.y=t[1];hero.path.shift();hero.dist+=d;if(!hero.path.length&&hero.then){const f=hero.then;hero.then=null;f()}}else{hero.x+=dx/d*sp;hero.y+=dy/d*sp;hero.ang=Math.atan2(dy,dx);hero.dist+=sp}}
    if(Math.cos(hero.ang)<-0.15)hero.face=-1;else if(Math.cos(hero.ang)>0.15)hero.face=1;
    if(Math.sin(hero.ang)<-0.2)hero.back=true;else if(Math.sin(hero.ang)>0.2)hero.back=false;
    if(G.lamp){G.bat=Math.max(0,G.bat-dt*(LV.drain||3.2));if(G.bat<20&&!G.lowSaid){G.lowSaid=true;bark('h_low','Батарея садится…')}if(!G.bat){setLamp(false);bark('h_dead','Всё, сел. Темно-то как. Нужен блуждающий огонёк',3200)}}
    let rb=false;
    for(const s of G.stones)if(!s.seen&&coneLight(s.x,s.y)>0.3){s.seen=true;rb=true;if(!G.saidStones){G.saidStones=true;bark('h_stones','Камни? Их тут только что не было… По ним можно пройти',3200)}}
    if(rb)buildGrid();
    for(const i of G.items){if(i.got||!flag(i.when))continue;if(!i.seen&&coneLight(i.x,i.y)>0.3){i.seen=true;bark('h_seen','О, там что-то блестит.')}
      if(i.seen&&dist([hero.x,hero.y],[i.x,i.y])<55){i.got=true;buzz('pick');if(LV.pickFx){G.pickFx=G.pickFx||[];G.pickFx.push({x:i.x,y:i.y,t:0});sfx('pick',.7)}if(!i.noInv)API.give(i.id);if(i.line)bark(i.line[0],i.line[1]);LV.pickup&&LV.pickup(API,i.id)}}
    for(const m of G.marks)if(!m.seen&&flag(m.when)&&coneLight(m.x,m.y)>0.35){m.seen=true;LV.mark&&LV.mark(API,m)}
    for(const w of G.wisps){if(w.cd>0)w.cd-=dt;else if(dist([hero.x,hero.y],[w.x,w.y])<62){w.cd=12;G.bat=100;G.lowSaid=false;bark('h_wisp','Он что, зарядил мне телефон?')}}
    for(const z of G.zones){if(!flag(z.when)){z.inside=false;continue}const inn=dist([hero.x,hero.y],[z.x,z.y])<z.r;if(inn&&!z.inside&&!(z.once&&z.done)){z.done=true;LV.zone&&LV.zone(API,z.id)}z.inside=inn}
    updEnemies(dt);if(G.armed)updCombat(dt);updParts(dt);
    LV.update&&LV.update(API,dt);hud()}
  updLight(dt);draw(now)}
  requestAnimationFrame(step)}
function updEnemies(dt){
  for(const e of G.enemies){if(!flag(e.when)){e.gone=true;continue}e.gone=false;e.t+=dt;const lit=coneLight(e.x,e.y-50);
    const dh=dist([hero.x,hero.y],[e.x,e.y]);
    if(lit>0.2){e.frz=Math.min(1,e.frz+dt*4);const a=Math.atan2(e.y-hero.y,e.x-hero.x),nx=e.x+Math.cos(a)*32*dt*lit,ny=e.y+Math.sin(a)*32*dt*lit;if(walkable([nx,ny])||!walkable([e.x,e.y])){e.x=nx;e.y=ny}}
    else{e.frz=Math.max(0,e.frz-dt*1.5);let tx,ty,sp;if(dh<(e.sense||430)){tx=hero.x;ty=hero.y;sp=e.speed||78}else{tx=e.hx+Math.cos(e.t*0.4)*120;ty=e.hy+Math.sin(e.t*0.55)*70;sp=40}
      const d=Math.hypot(tx-e.x,ty-e.y);if(d>2&&e.frz<0.5){e.x+=(tx-e.x)/d*sp*dt;e.y+=(ty-e.y)/d*sp*dt}}
    if(dh<46&&e.frz<0.5&&!G.hurt){G.hurt=true;buzz('lose');paused=true;stopVoice();bark('h_caught','Не-не-не! Назад!',2200);
      fadeOut(()=>{API.warp(...G.checkpoint);for(const q of G.enemies){q.x=q.hx;q.y=q.hy;q.frz=0}paused=false;G.hurt=false})}}}

// ================= combat =================
const GM=__GHOULMETA__,GMS=__GHOULMETAS__;
const gType=t=>t||{img:'ghoul_walk',h:175};const gMeta=z=>GMS[gType(z.ty).img]||GM;const gH=z=>gType(z.ty).h||175;
function hpHud(){const e=$('hp');if(!G||!(G.armed||G.showHp)){e.innerHTML='';e.style.display='none';return}e.style.display='flex';e.innerHTML=Array.from({length:G.maxHp},(_,i)=>`<i class="${i<G.hp?'':'off'}">♥</i>`).join('')+(G.waveTxt?`<span>${G.waveTxt}</span>`:'')}
function henPos(){return[hero.x+hero.face*(hero.back?16:30),hero.y-88+(G.recoil||0)*3]}
function burst(x,y,n,kind){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(kind==='dust'?60:140)+Math.random()*(kind==='dust'?90:220);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(kind==='dust'?40:120),g:kind==='dust'?-20:520,life:kind==='dust'?0.9:0.5+Math.random()*0.3,max:0.8,kind,s:kind==='dust'?6+Math.random()*10:2+Math.random()*4})}}
function arm(){G.armed=true;G.hp=G.maxHp=5;G.ghouls=[];G.eggs=[];G.parts=G.parts||[];G.wave=-1;G.cool=0;G.hurtT=0;G.toSpawn=0;music('battle');nextWave()}
function nextWave(){G.wave++;const Wv=LV.waves;if(G.wave>=Wv.length){G.armed=false;G.waveTxt='';hpHud();music(LV.music||'explore');LV.cleared&&LV.cleared(API);return}
  G.toSpawn=Wv[G.wave];G.spawnT=0.6;G.bossT=(LV.boss&&G.wave===Wv.length-1)?2.5:null;G.waveTxt=`Волна ${G.wave+1} из ${Wv.length}`;hpHud();goal(`Отбейся от упырей: волна ${G.wave+1} из ${Wv.length}`)}
function spawnGhoul(ty){const gs=LV.graves;let c=gs.filter(g=>dist(g,[hero.x,hero.y])>380);if(!c.length)c=gs;const g=c[Math.random()*c.length|0];const W2=Math.min(G.wave,2);
  if(!ty){const T=LV.ghoulTypes||[{img:'ghoul_walk',h:175}];ty=T[Math.random()*T.length|0]}
  const z={x:g[0]+(Math.random()-.5)*30,y:g[1]+(Math.random()-.5)*16,ty,hp:ty.boss?ty.hp:Math.round((3+W2)*(ty.hp||1)),st:'rise',t:0,face:1,dist:Math.random()*400,flash:0,kx:0,ky:0,sp:ty.boss?ty.sp:(92+Math.random()*36+W2*16)*(ty.sp||1)};z.max=z.hp;
  G.ghouls.push(z);sfx('rise',ty.boss?1:.7);burst(z.x,z.y-6,ty.boss?30:14,'dust');if(ty.boss){G.shake=18;bark('g_boss',ty.name||'Хозяин погоста!',2600)}}
function defeat(){paused=true;buzz('lose');stopVoice();bark('g_dead','Не-не, ещё раз!',2000);fadeOut(()=>{API.warp(...(LV.arena||LV.start));G.ghouls=[];G.eggs=[];G.hp=G.maxHp;G.hurtT=1;G.wave--;G.waitWave=false;nextWave();paused=false})}
function updCombat(dt){
  if(G.toSpawn>0){G.spawnT-=dt;if(G.spawnT<=0){spawnGhoul();G.toSpawn--;if(G.toSpawn>0&&Math.random()<0.5+Math.min(G.wave,2)*0.2){spawnGhoul();G.toSpawn--}G.spawnT=Math.max(0.3,0.85-Math.min(G.wave,2)*0.2)}}
  if(G.bossT!=null){G.bossT-=dt;if(G.bossT<=0){G.bossT=null;spawnGhoul(LV.boss)}}
  for(const z of G.ghouls){z.t+=dt;z.flash=Math.max(0,z.flash-dt*5);
    if(z.st==='rise'){if(z.t>1.5){z.st='walk';z.t=0}continue}
    if(z.st==='die'){if(z.t>0.9)z.gone=true;continue}
    const dx=hero.x-z.x,dy=hero.y-z.y,d=Math.hypot(dx,dy)||1;let sx=0,sy=0;
    for(const o of G.ghouls){if(o===z||o.st!=='walk')continue;const ox=z.x-o.x,oy=z.y-o.y,od=Math.hypot(ox,oy);if(od<64&&od>0){sx+=ox/od*(64-od);sy+=oy/od*(64-od)}}
    const vx=dx/d*z.sp+sx*2.2+z.kx,vy=dy/d*z.sp+sy*2.2+z.ky;z.kx*=Math.pow(0.02,dt);z.ky*=Math.pow(0.02,dt);
    const nx=z.x+vx*dt,ny=z.y+vy*dt;if(walkable([nx,ny])){z.x=nx;z.y=ny}else if(walkable([nx,z.y]))z.x=nx;else if(walkable([z.x,ny]))z.y=ny;
    z.dist+=Math.hypot(vx,vy)*dt;z.face=dx<0?-1:1;if(Math.random()<dt*0.12)sfx('groan',.5);
    if(d<(z.ty&&z.ty.boss?82:54)&&G.hurtT<=0&&!paused){G.hp--;G.hurtT=1.3;sfx('hurt');hpHud();const bx=hero.x+dx/d*60,by=hero.y+dy/d*60;if(walkable([bx,by])){hero.x=bx;hero.y=by}hero.path=[];if(G.hp<=0){defeat();return}bark('g_hit','Ай!',900)}}
  G.ghouls=G.ghouls.filter(z=>!z.gone);G.hurtT=Math.max(0,G.hurtT-dt);
  G.cool-=dt;let tgt=null,bd=470;if(G.prefer&&G.prefer.st==='walk'&&dist([G.prefer.x,G.prefer.y],[hero.x,hero.y])<720)tgt=G.prefer;else for(const z of G.ghouls){if(z.st!=='walk')continue;const d=dist([z.x,z.y],[hero.x,hero.y]);if(d<bd){bd=d;tgt=z}}
  if(tgt&&G.cool<=0){G.cool=0.21;const[hx,hy]=henPos(),a=Math.atan2(tgt.y-72-hy,tgt.x-hx);G.eggs.push({x:hx,y:hy,vx:Math.cos(a)*980,vy:Math.sin(a)*980,life:0.8,rot:Math.random()*6});sfx('shot',.6);if(Math.random()<.2)sfx('cluck',.45);G.recoil=1;if(!hero.path.length){hero.face=tgt.x<hero.x?-1:1;hero.back=tgt.y<hero.y-30}}
  G.recoil=Math.max(0,(G.recoil||0)-dt*8);
  for(const e of G.eggs){e.life-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.rot+=dt*16;
    for(const z of G.ghouls){if(z.st!=='walk')continue;if(Math.hypot(e.x-z.x,e.y-(z.y-gH(z)*0.43))<gH(z)*0.29){e.life=0;z.hp--;z.flash=1;const k=Math.hypot(e.vx,e.vy);const kb=z.ty&&z.ty.boss?25:170;z.kx=e.vx/k*kb;z.ky=e.vy/k*kb;sfx('splat',.55);burst(e.x,e.y,9,'gold');if(z.hp<=0){z.st='die';z.t=0;sfx('die',.7);burst(z.x,z.y-60,18,'dust');if(G.prefer===z)G.prefer=null}break}}}
  G.eggs=G.eggs.filter(e=>e.life>0);
  if(G.toSpawn<=0&&G.bossT==null&&G.ghouls.length===0&&!G.waitWave){G.waitWave=true;setTimeout(()=>{if(!G||!G.armed||G.done)return;G.waitWave=false;if(G.wave+1<LV.waves.length){bark('g_wave','Ещё идут!');G.hp=Math.min(G.maxHp,G.hp+2);sfx('pick')}nextWave()},2200)}}
function updParts(dt){if(!G.parts)return;for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=Math.pow(0.3,dt);p.life-=dt}G.parts=G.parts.filter(p=>p.life>0)}

// ================= draw =================
function wedge(c,x,y,ang,half,r,stops){const g=c.createRadialGradient(x,y,0,x,y,r);for(const[o,col]of stops)g.addColorStop(o,col);c.fillStyle=g;c.beginPath();c.moveTo(x-Math.cos(ang)*6,y-Math.sin(ang)*6);c.arc(x,y,r,ang-half,ang+half);c.closePath();c.fill()}
let HT=null,HTk='';function ambient(){if(LV._ambK===LV.bg)return LV._amb;const im=img(LV.bg);if(!ready(im))return null;try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}const n=d.length/4;LV._amb=[r/n,g/n,b/n]}catch(e){LV._amb=null}LV._ambK=LV.bg;return LV._amb}
const HTC=new Map();function heroTint(im,fi,m){const a=ambient();if(!a)return(HT=null,im);const key=im.src+'|'+fi+'|'+LV.bg;let cc=HTC.get(key);if(cc)return cc;if(HTC.size>80)HTC.clear();HT=null;if(!HT){HT=document.createElement('canvas')}if(HT.width!==m.w||HT.height!==m.h){HT.width=m.w;HT.height=m.h}const x=HT.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,m.w,m.h);x.drawImage(im,fi*m.w,0,m.w,m.h,0,0,m.w,m.h);
  const mx=Math.max(a[0],a[1],a[2],1),k=0.85/mx;x.globalCompositeOperation='multiply';x.fillStyle=`rgb(${Math.min(255,a[0]*k*255)|0},${Math.min(255,a[1]*k*255)|0},${Math.min(255,a[2]*k*255)|0})`;x.globalAlpha=0.35;x.fillRect(0,0,m.w,m.h);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(im,fi*m.w,0,m.w,m.h,0,0,m.w,m.h);HTC.set(key,HT);return HT}
function sprite(name,x,y,h,flip,alpha=1,sx=1){const im=img(name);if(!ready(im))return;const w=im.naturalWidth/im.naturalHeight*h;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale((flip?-1:1)*sx,1);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore()}
function shadow(x,y,rx,ry,a=.4){ctx.fillStyle=`rgba(0,0,0,${a})`;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill()}
function drawGlyph(m,a){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.rot||0);ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(150,255,190,${a})`;ctx.shadowColor='rgba(120,255,170,.9)';ctx.shadowBlur=14;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();
  const g=m.glyph||'arrow';if(g==='arrow'){ctx.moveTo(0,22);ctx.lineTo(0,-22);ctx.moveTo(-13,-8);ctx.lineTo(0,-22);ctx.lineTo(13,-8)}else if(g==='cross'){ctx.moveTo(-16,-16);ctx.lineTo(16,16);ctx.moveTo(16,-16);ctx.lineTo(-16,16)}else if(g==='eye'){ctx.ellipse(0,0,20,11,0,0,7);ctx.moveTo(5,0);ctx.arc(0,0,5,0,7)}else{ctx.arc(0,0,16,0,7)}
  ctx.stroke();ctx.restore()}
// ================= ambient life (wind, fireflies, leaves) =================
const LIFE={key:'',fol:null,tiles:[],T:128,sc:1,ff:[],lv:[],nextFF:0,nextLeaf:0,q:2,avg:0.016,slow:0,spr:null};
let FX=store.get('fx',true);function fxBtn(){const b=document.getElementById('fxB');if(b)b.textContent='Эффекты: '+(FX?'вкл':'выкл')}
function lifeCfg(){if(!FX)return{sway:0,ff:0,leaves:0,breathe:0};const D=LV.dark??0.8,id=LV.id,inn=LV.bg==='mill_in';return Object.assign({sway:1,ff:inn?0:id==='village'?0:id==='zmey'?3:D>0.5?6:2,leaves:['forest','swamp','hut','grave','lair','mill'].includes(id)&&!inn,breathe:1},LV.life||{})}
function lifeGov(dt){if(dt<=0||dt>0.25)return;LIFE.avg=LIFE.avg*0.95+dt*0.05;if(LIFE.avg>0.024){if(++LIFE.slow>90&&LIFE.q>0){LIFE.q--;LIFE.slow=0;LIFE.avg=0.016}}else LIFE.slow=Math.max(0,LIFE.slow-2)}
function lifeBuild(){const im=img(LV.bg);if(!ready(im))return false;LIFE.key=LV.bg;LIFE.tiles=[];LIFE.fol=null;LIFE.ff=[];LIFE.lv=[];
  try{const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h),a=d.data,T=LIFE.T,gw=Math.ceil(w/T),cnt=new Uint32Array(gw*Math.ceil(h/T));
    for(let y=0;y<h;y++){const ty=Math.floor(y/T)*gw;for(let i=y*w*4,e=i+w*4,px=0;i<e;i+=4,px++){const r=a[i],g=a[i+1],b=a[i+2];let v=(g-(r>b?r:b)-4)*18;if(g<38)v=0;v=v<0?0:v>255?255:v;a[i+3]=v;if(v>110)cnt[ty+((px/T)|0)]++}}
    x.putImageData(d,0,0);{const g=document.createElement('canvas');g.width=w;g.height=h;g.getContext('2d').drawImage(c,0,0);LIFE.fol=g;c.width=c.height=1;const k=LIFE.key;if(window.createImageBitmap)createImageBitmap(g).then(b=>{if(LIFE.key===k)LIFE.fol=b}).catch(()=>{})}LIFE.sc=LV.W/w;const need=T*T*0.07;for(let k=0;k<cnt.length;k++)if(cnt[k]>need)LIFE.tiles.push([(k%gw)*T,Math.floor(k/gw)*T])}catch(e){LIFE.fol=null}return true}
function lifeSway(t,vw,vh){const C=lifeCfg();if(!C.sway||LIFE.q<2)return;if(LIFE.key!==LV.bg&&!lifeBuild())return;const F=LIFE.fol;if(!F)return;const sc=LIFE.sc,T=LIFE.T,SH=16,x0=camX-vw/2-60,x1=camX+vw/2+60,y0=camY-vh/2-60,y1=camY+vh/2+60;
  for(const[tx,ty]of LIFE.tiles){const wx=tx*sc,wy=ty*sc;if(wx>x1||wx+T*sc<x0||wy>y1||wy+T*sc<y0)continue;const gust=0.55+0.9*Math.pow(0.5+0.5*Math.sin(t*0.37-wx*0.0016),3);
    for(let sy=0;sy<T;sy+=SH){const yy=wy+sy*sc,dx=C.sway*1.9*gust*Math.sin(wx*0.011+yy*0.019-t*1.7)+0.5*Math.sin(t*3.1+yy*0.05+wx*0.03);ctx.drawImage(F,tx,ty+sy,T,SH,wx+dx,yy,T*sc,SH*sc+0.5)}}}
function lifeUpdate(dt,t,vw,vh){const C=lifeCfg();if(LIFE.q<1){LIFE.ff.length=0;LIFE.lv.length=0;return}
  if(C.ff&&LIFE.tiles.length){LIFE.nextFF-=dt;if(LIFE.nextFF<=0&&LIFE.ff.length<C.ff){LIFE.nextFF=0.8+Math.random()*2.2;let q=null;for(let k=0;k<12&&!q;k++){const c=LIFE.tiles[Math.random()*LIFE.tiles.length|0],x=c[0]*LIFE.sc,y=c[1]*LIFE.sc;if(Math.abs(x-camX)<vw*0.6&&Math.abs(y-camY)<vh*0.6)q=c}
      if(q)LIFE.ff.push({x:(q[0]+Math.random()*LIFE.T)*LIFE.sc,y:(q[1]+Math.random()*LIFE.T)*LIFE.sc-20,vx:(Math.random()-.5)*30,vy:-8-Math.random()*14,life:0,max:5+Math.random()*5,ph:Math.random()*6})}
    for(const f of LIFE.ff){f.life+=dt;f.vx+=(Math.random()-.5)*60*dt;f.vy+=(Math.random()-.55)*40*dt;f.vx*=0.985;f.vy*=0.985;f.x+=f.vx*dt;f.y+=f.vy*dt}LIFE.ff=LIFE.ff.filter(f=>f.life<f.max)}
  if(C.leaves){LIFE.nextLeaf-=dt;if(LIFE.nextLeaf<=0&&LIFE.lv.length<3){LIFE.nextLeaf=3+Math.random()*4;LIFE.lv.push({x:camX+(Math.random()-.3)*vw,y:camY-vh/2-30,vx:20+Math.random()*30,vy:35+Math.random()*25,r:Math.random()*6,vr:(Math.random()-.5)*4,ph:Math.random()*6,s:5+Math.random()*4,c:Math.random()<0.5?'rgba(150,110,50,.85)':'rgba(110,120,50,.85)'})}
    for(const l of LIFE.lv){l.ph+=dt*2.2;l.x+=(l.vx+Math.sin(l.ph)*40)*dt;l.y+=l.vy*dt*(0.7+0.3*Math.cos(l.ph));l.r+=l.vr*dt}LIFE.lv=LIFE.lv.filter(l=>l.y<camY+vh/2+40)}}
function lifeDrawWorld(t){for(const l of LIFE.lv){ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.r);ctx.scale(Math.sin(l.ph*1.3),1);ctx.fillStyle=l.c;ctx.beginPath();ctx.ellipse(0,0,l.s,l.s*0.45,0,0,7);ctx.fill();ctx.restore()}}
function lifeGlow(t){if(!LIFE.ff.length)return;if(!LIFE.spr){const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'rgba(240,255,180,1)');g.addColorStop(.3,'rgba(190,255,120,.45)');g.addColorStop(1,'rgba(150,255,90,0)');x.fillStyle=g;x.fillRect(0,0,48,48);LIFE.spr=c}
  for(const f of LIFE.ff){const fade=Math.min(1,f.life*1.5,(f.max-f.life)*1.2),bl=Math.max(0,Math.sin(t*2.4+f.ph))**2,a=fade*(0.25+0.75*bl);if(a<0.03)continue;ctx.globalAlpha=a;ctx.drawImage(LIFE.spr,f.x-20,f.y-20,40,40)}ctx.globalAlpha=1}
function draw(now){
  const t=now/1000;
  S=S0*(LV.camZoom||1);const vw=W/S,vh=H/S;let tx=hero.x,ty=hero.y-80;if(LV.camBias){const b=LV.camBias(API,vw,vh);if(b){tx=b[0];ty=b[1]}}if(G.camFocus){tx=G.camFocus[0];ty=G.camFocus[1]}
  tx=vw>=LV.W?LV.W/2:Math.max(vw/2,Math.min(LV.W-vw/2,tx));ty=vh>=LV.H?LV.H/2:Math.max(vh/2,Math.min(LV.H-vh/2,ty));
  const ck=G.camFocus?0.06:0.12;camX+=(tx-camX)*ck;camY+=(ty-camY)*ck;if(G.shake>0.3){camX+=(Math.random()-.5)*G.shake;camY+=(Math.random()-.5)*G.shake;G.shake*=0.86}
  const WT=()=>ctx.setTransform(DPR*S,0,0,DPR*S,DPR*(W/2-camX*S),DPR*(H/2-camY*S));
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#050b12';ctx.fillRect(0,0,W,H);WT();
  const bg=img(LV.bg);if(ready(bg))ctx.drawImage(bg,0,0,LV.W,LV.H);
  lifeSway(t,vw,vh);if(!paused)lifeUpdate(Math.min(.05,t-(LIFE.lt||t)),t,vw,vh);LIFE.lt=t;
  LV.drawUnder&&LV.drawUnder(ctx,API,t);
  for(const s of G.stones){const a=s.seen?1:coneLight(s.x,s.y);if(a<=0)continue;ctx.globalAlpha=Math.min(1,a*1.5);shadow(s.x+3,s.y+6,30,17);const g=ctx.createRadialGradient(s.x-8,s.y-8,2,s.x,s.y,32);g.addColorStop(0,'#8d9690');g.addColorStop(1,'#3b4442');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(s.x,s.y,30,18,0,0,7);ctx.fill();ctx.fillStyle='#5f8a3c';ctx.beginPath();ctx.ellipse(s.x-6,s.y-6,12,6,0,0,7);ctx.fill();ctx.globalAlpha=1}
  const list=[];
  for(const i of G.items){if(i.got||!flag(i.when))continue;list.push({y:i.y,f:()=>{const a=i.seen?1:coneLight(i.x,i.y)*1.4;if(a<=0)return;ctx.save();ctx.globalAlpha=Math.min(1,a);ctx.translate(i.x,i.y);ctx.rotate(i.rot||0);const im=img(i.img);if(ready(im)){const h=i.h||44,w=im.naturalWidth/im.naturalHeight*h;ctx.drawImage(im,-w/2,-h/2,w,h)}ctx.restore()}})}
  for(const p of G.props){if(!flag(p.when))continue;list.push({y:p.y+(p.dy||0),f:()=>{if(p.shadow!==false)shadow(p.x,p.y-3,p.h*0.28,p.h*0.07,.35);sprite(p.img,p.x,p.y-(p.lift||0),p.h,p.flip,p.alpha??1,p.sx??1)}})}
  for(const n of G.npcs){if(!flag(n.when))continue;list.push({y:n.y,f:()=>{shadow(n.x,n.y-3,n.h*0.2,n.h*0.06);const br=Math.sin(t*1.7+n.x)*0.012;ctx.save();ctx.translate(n.x,n.y);ctx.scale(1,1+br);ctx.translate(-n.x,-n.y);sprite(n.img,n.x,n.y,n.h,n.flip);ctx.restore()}})}
  for(const e of G.enemies){if(e.gone)continue;list.push({y:e.y,f:()=>{const a=0.75+0.2*Math.sin(t*3+e.t)-e.frz*0.15,sh=e.frz>0.3?Math.sin(t*60)*3:0;sprite(e.img||'wraith',e.x+sh,e.y-8-Math.sin(t*2+e.t)*8,e.h||170,e.x>hero.x,Math.max(0.15,a))}})}
  for(const z of G.ghouls||[])list.push({y:z.y,f:()=>{const m=gMeta(z),im=img(gType(z.ty).img),h=gH(z),w=m.w/m.h*h;if(!ready(im))return;let fi=z.st==='walk'?1+Math.floor(z.dist/(110*h/175)*(m.n-1))%(m.n-1):0;z._fi=fi;
    ctx.save();let sink=0,al=1;if(z.st==='rise'){const pr=Math.min(1,z.t/1.4);sink=(1-pr)*h;ctx.beginPath();ctx.rect(z.x-200,z.y-500,400,500);ctx.clip()}if(z.st==='die'){al=Math.max(0,1-z.t/0.9);sink=z.t*60}
    z._sink=sink;z._al=al;if(z.st!=='rise')shadow(z.x,z.y-2,26*h/175,8*h/175,.4*al);ctx.globalAlpha=al;const fy=(m.fg?m.fg[fi]:0)/m.h*h+3;z._fy=fy;ctx.translate(z.x,z.y+sink+fy);ctx.scale(z.face<0?1:-1,1);ctx.drawImage(im,fi*m.w,0,m.w,m.h,-m.ax*w,-h,w,h);
    if(z.flash>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=z.flash*0.5;ctx.drawImage(im,fi*m.w,0,m.w,m.h,-m.ax*w,-h,w,h)}ctx.restore();
    if(z.ty&&z.ty.boss&&z.st==='walk'){const bw=150,bx=z.x-bw/2,by=z.y-h-34;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(bx-3,by-3,bw+6,16);ctx.fillStyle='#b8261c';ctx.fillRect(bx,by,bw*Math.max(0,z.hp/z.max),10)}}});
  const drawHen=()=>{if(!G.hen)return;const[hx,hy]=henPos();sprite('hen',hx,hy+40,80,hero.face<0)};
  list.push({y:hero.y,f:()=>{if(hero.back)drawHen();const hs=LV.heroScale||1,mv=hero.path.length>0,k=hero.back?'b':'f',sk=G.skin,m=sk?sk[k]:WM[k],im=img(sk?sk[k+'i']:(k==='b'?'walk_back':'walk_front')),h=158*hs*(sk&&sk.hs||1),w=m.w/m.h*h;let fi=0;if(mv)fi=1+Math.floor((hero.dist/(STRIDE*hs))*(m.n-1))%(m.n-1);const br=mv?0:Math.sin(t*2.2)*0.012;
    shadow(hero.x,hero.y+2*hs,24*hs,7*hs,.48);if(ready(im)){ctx.save();ctx.translate(hero.x,hero.y);ctx.scale(hero.face,1+br);ctx.globalAlpha=G.hurtT>0&&Math.sin(t*40)>0?0.45:1;const fy=(m.fg?m.fg[fi]:0)/m.h*h+7*hs;ctx.drawImage(heroTint(im,fi,m),0,0,m.w,m.h,-m.ax*w,-h+fy,w,h);ctx.restore()}if(!hero.back)drawHen()}});
  LV.sprites&&LV.sprites(list,API,t,ctx);
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  for(const e of G.eggs||[]){ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.rot);const im=img('egg_gold');if(ready(im))ctx.drawImage(im,-11,-14,22,28);ctx.restore()}
  for(const p of G.parts||[]){const a=Math.max(0,p.life/p.max);if(p.kind==='dust'){ctx.fillStyle=`rgba(70,60,50,${a*0.55})`}else{ctx.fillStyle=`rgba(255,${190+Math.random()*40|0},60,${a})`}ctx.beginPath();ctx.arc(p.x,p.y,p.s*(p.kind==='dust'?(1.5-a):1),0,7);ctx.fill()}
  LV.drawOver&&LV.drawOver(ctx,API,t);
  lifeDrawWorld(t);
  // darkness
  const I=hero.inten,[ox,oy]=phonePos(),ba=beamAng(),D=Math.min(0.97,(LV.dark??0.8)*(lifeCfg().breathe?1+0.035*Math.sin(t*0.23)+0.02*Math.sin(t*0.71+1):1));
  lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,lc.width,lc.height);lx.fillStyle=`rgba(2,7,16,${D})`;lx.fillRect(0,0,lc.width,lc.height);
  lx.setTransform(LR*S,0,0,LR*S,LR*(W/2-camX*S),LR*(H/2-camY*S));lx.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a,sy=1)=>{if(a<=0)return;lx.save();lx.translate(x,y);lx.scale(1,sy);const g=lx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.beginPath();lx.arc(0,0,r,0,7);lx.fill();lx.restore()};
  hole(hero.x,hero.y-50,150,.66);hole(hero.x,hero.y-40,300,.22,0.8);
  for(const w of G.wisps)if(w.cd<=0)hole(w.x,w.y-25,120,.78);
  for(const L of LV.lights||[])if(flag(L.when))hole(L.x,L.y,L.r,L.a*(L.flick?0.85+0.15*Math.sin(t*9+L.x):1),L.sy||1);
  for(const n of G.npcs)if(flag(n.when)&&n.glow)hole(n.x,n.y-n.h*0.5,n.glow,.4);
  for(const e of G.enemies)if(!e.gone)hole(e.x,e.y-90,120,.32);
  for(const z of G.ghouls||[])hole(z.x,z.y-80,110,.3);for(const e of G.eggs||[])hole(e.x,e.y,95,.55);if(G.hen){const[hx,hy]=henPos();hole(hx,hy,110,.35)}
  if(LV.holes)LV.holes(hole,API,t);
  if(I>0){for(let k=0;k<6;k++){const a=0.3*I;wedge(lx,ox,oy,ba,HALF*(0.42+0.12*k),RANGE*(1.04-k*0.03),[[0,`rgba(0,0,0,${a})`],[0.55,`rgba(0,0,0,${a*0.9})`],[0.85,`rgba(0,0,0,${a*0.45})`],[1,'rgba(0,0,0,0)']])}
    hole(ox+Math.cos(ba)*RANGE*0.55,oy+Math.sin(ba)*RANGE*0.55+20,150,.55*I,.62);hole(hero.x,hero.y-60,175,.28*I)}
  ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(lc,0,0,W*DPR,H*DPR);
  // glows
  WT();ctx.globalCompositeOperation='lighter';
  {const nw=performance.now();G.taps=(G.taps||[]).filter(q=>nw-q.t0<650);
   for(const q of G.taps){const u=(nw-q.t0)/650,a=(1-u)*(1-u);ctx.save();ctx.translate(q.x,q.y);ctx.scale(1,0.5);ctx.lineWidth=4;
     if(q.ok){ctx.strokeStyle=`rgba(255,226,160,${0.75*a})`;ctx.beginPath();ctx.arc(0,0,14+34*u,0,7);ctx.stroke();ctx.fillStyle=`rgba(255,226,160,${0.35*a})`;ctx.beginPath();ctx.arc(0,0,7*(1-u)+2,0,7);ctx.fill()}
     else{ctx.strokeStyle=`rgba(255,120,100,${0.7*a})`;const r=12+6*u;ctx.beginPath();ctx.moveTo(-r,-r);ctx.lineTo(r,r);ctx.moveTo(r,-r);ctx.lineTo(-r,r);ctx.stroke()}ctx.restore()}
   if(hero.path.length>1){const d=hero.path[hero.path.length-1],pu=0.5+0.5*Math.sin(nw/220);ctx.save();ctx.translate(d[0],d[1]);ctx.scale(1,0.5);ctx.fillStyle=`rgba(255,220,150,${0.14+0.1*pu})`;ctx.beginPath();ctx.arc(0,0,16,0,7);ctx.fill();ctx.strokeStyle=`rgba(255,226,160,${0.25+0.15*pu})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,16+3*pu,0,7);ctx.stroke();ctx.restore()}}
  for(const L of LV.lights||[])if(L.warm&&flag(L.when)){const g=ctx.createRadialGradient(L.x,L.y,0,L.x,L.y,L.r*0.5);g.addColorStop(0,`rgba(255,170,80,${0.18*(0.85+0.15*Math.sin(t*9+L.x))})`);g.addColorStop(1,'rgba(255,150,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(L.x,L.y,L.r*0.5,0,7);ctx.fill()}
  for(const w of G.wisps){if(w.cd>0)continue;const y=w.y-30+Math.sin(t*2+w.x)*8,g=ctx.createRadialGradient(w.x,y,0,w.x,y,46);g.addColorStop(0,'rgba(190,240,255,.95)');g.addColorStop(.25,'rgba(90,190,255,.5)');g.addColorStop(1,'rgba(40,120,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(w.x,y,46,0,7);ctx.fill()}
  for(const e of G.enemies){if(e.gone)continue;const by=e.y-8-Math.sin(t*2+e.t)*8,hh=e.h||170,ex=e.x+(e.x>hero.x?1:-1)*hh*0.094,ey=by-hh*0.89,g=ctx.createRadialGradient(e.x,by-hh*0.5,0,e.x,by-hh*0.5,hh*0.7);g.addColorStop(0,`rgba(90,255,170,${0.10-e.frz*0.05})`);g.addColorStop(1,'rgba(60,200,140,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,by-hh*0.5,hh*0.7,0,7);ctx.fill();
    const ea=0.85-e.frz*0.5;for(const dx of[-4,4]){const q=ctx.createRadialGradient(ex+dx,ey,0,ex+dx,ey,9);q.addColorStop(0,`rgba(210,255,230,${ea})`);q.addColorStop(1,'rgba(150,255,200,0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(ex+dx,ey,9,0,7);ctx.fill()}}
  for(const z of G.ghouls||[]){if(z.st==='rise'&&z.t<0.6)continue;const m=gMeta(z),h=gH(z),w=m.w/m.h*h,fi=z._fi||0,al=z._al??1,sg=z.face<0?1:-1,E=m.eyes&&m.eyes[fi],boss=z.ty&&z.ty.boss,er=boss?8:5.5;if(!E)continue;
    for(const[fx,fy]of E){const ex=z.x+sg*(fx-m.ax)*w,ey=z.y+(z._sink||0)+(z._fy||0)-h+fy*h,q=ctx.createRadialGradient(ex,ey,0,ex,ey,er);q.addColorStop(0,boss?`rgba(255,120,80,${0.9*al})`:`rgba(230,255,170,${0.8*al})`);q.addColorStop(1,boss?'rgba(255,60,30,0)':'rgba(200,255,120,0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(ex,ey,er,0,7);ctx.fill()}}
  for(const e of G.eggs||[]){const q=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,34);q.addColorStop(0,'rgba(255,215,90,.55)');q.addColorStop(1,'rgba(255,180,40,0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(e.x,e.y,34,0,7);ctx.fill()}
  if(G.hen){const[hx,hy]=henPos(),q=ctx.createRadialGradient(hx,hy+10,0,hx,hy+10,60);q.addColorStop(0,`rgba(255,210,100,${0.12+(G.recoil||0)*0.2})`);q.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(hx,hy+10,60,0,7);ctx.fill()}
  LV.drawGlow&&LV.drawGlow(ctx,API,t);lifeGlow(t);
  for(const i of G.items)if(i.seen&&!i.got&&flag(i.when)){const s=(Math.sin(t*5+i.x)+1)/2,g=ctx.createRadialGradient(i.x,i.y,0,i.x,i.y,36);g.addColorStop(0,`rgba(255,230,160,${.3+s*.35})`);g.addColorStop(1,'rgba(255,200,100,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(i.x,i.y,36,0,7);ctx.fill()}
  ctx.globalCompositeOperation='source-over';
  for(const m of G.marks){if(!flag(m.when))continue;const a=Math.max(m.seen?0.35:0,coneLight(m.x,m.y)*1.3);if(a>0)drawGlyph(m,Math.min(1,a))}
  ctx.globalCompositeOperation='lighter';
  if(I>0){for(let k=0;k<4;k++)wedge(ctx,ox,oy,ba,HALF*(0.35+0.17*k),RANGE,[[0,`rgba(255,238,200,${0.07*I})`],[0.5,`rgba(255,230,185,${0.035*I})`],[1,'rgba(255,220,170,0)']]);
    wedge(ctx,ox,oy,ba,HALF*0.3,170,[[0,`rgba(255,250,235,${0.22*I})`],[1,'rgba(255,245,220,0)']]);
    const hx=ox+Math.cos(ba)*RANGE*0.55,hy=oy+Math.sin(ba)*RANGE*0.55+20;ctx.save();ctx.translate(hx,hy);ctx.scale(1,.62);let g=ctx.createRadialGradient(0,0,0,0,0,140);g.addColorStop(0,`rgba(255,236,196,${0.13*I})`);g.addColorStop(1,'rgba(255,236,196,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,140,0,7);ctx.fill();ctx.restore();
    for(const m of motes){const f=Math.min(1,m.life*2,(m.max-m.life)*1.5),c=coneLight(m.x,m.y);if(c<=0)continue;const a=f*c*(0.55+0.45*Math.sin(t*6+m.ph));ctx.fillStyle=`rgba(255,244,220,${a*0.85})`;ctx.beginPath();ctx.arc(m.x,m.y,m.s,0,7);ctx.fill()}
    const gl=hero.back?0.35:1;g=ctx.createRadialGradient(ox,oy,0,ox,oy,16);g.addColorStop(0,`rgba(255,255,255,${0.9*I*gl})`);g.addColorStop(.35,`rgba(255,245,215,${0.35*I*gl})`);g.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(ox,oy,16,0,7);ctx.fill()}
  ctx.globalCompositeOperation='source-over'}

// ================= boot =================
LEVELS=__LEVELS__;
for(const L of LEVELS){const k=L.k||1;L.W*=k;L.H*=k;if(k===1)continue;const P=p=>[p[0]*k,p[1]*k];
  const shp=s=>{if(s.poly)s.poly=s.poly.map(P);if(s.cap){s.cap.pts=s.cap.pts.map(P);s.cap.r*=k}if(s.ell){s.ell.c=P(s.ell.c);s.ell.rx*=k;s.ell.ry*=k}if(s.circ){s.circ.c=P(s.circ.c);s.circ.r*=k}};
  L.walk.forEach(shp);(L.extra||[]).forEach(x=>x.shapes.forEach(shp));(L.block||[]).forEach(x=>x.shapes.forEach(shp));L.start=P(L.start);
  const xy=o=>{o.x*=k;o.y*=k;if(o.at)o.at=P(o.at);if(o.r)o.r*=k};
  ['npcs','items','props','stones','marks','enemies','zones','lights'].forEach(f=>(L[f]||[]).forEach(xy));L.wisps=(L.wisps||[]).map(P);L.graves=(L.graves||[]).map(P);if(L.arena)L.arena=P(L.arena)}
menu();fxBtn();$('fxB').onclick=e=>{e.stopPropagation();FX=!FX;store.set('fx',FX);fxBtn();LIFE.q=2;LIFE.slow=0};
document.addEventListener('pointerdown',()=>{initAudio();if(!musName&&wantMusic)music(wantMusic,true)},{once:false,capture:true});
window.__game={get cam(){return[camX,camY,S,W,H]},get G(){return G},get hero(){return hero},get LV(){return LV},get paused(){return paused},startLevel,findPath,walkable,API,
  go(x,y){return goTo([x,y])},next(){next()},choose(i){const b=$('dlgC').querySelectorAll('button')[i];b&&b.click()},talk(id){const n=G.npcs.find(q=>q.id===id);talkTo(n)}};
}
