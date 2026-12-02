(()=>{
// Global hero barks used by the engine
const HB={h_low:['hero','Батарея садится…'],h_dead:['hero','Всё, сел. Темно-то как.'],h_seen:['hero','О, там что-то блестит.'],h_wisp:['hero','Он что, зарядил мне телефон?'],h_block:['hero','Туда не пройти.'],h_stones:['hero','Камни? Их тут только что не было…'],h_caught:['hero','Не-не-не! Назад!']};
const L=V=>k=>[V[k][0],k,V[k][1]];
const voices=V=>[...Object.keys(V),...Object.keys(HB)];

// ======================= 1. FOREST MAZE =======================
const VF={
 l_intro:['leshy','Ого-го! Гость из чужого мира. Ну-ка, поплутай по моему лесу…'],
 h_f_start:['hero','Что это было? Кто тут?.. Ладно. Надо выбираться.'],
 l_maze:['leshy','Это мой лабиринт. Сыщешь три оберега — выпущу. Да только деревья у меня с норовом: на месте не стоят!'],
 h_mush:['hero','Грибы светятся… будто дорожку показывают.'],
 h_charm:['hero','Оберег! Ещё бы найти остальные.'],
 l_shift:['leshy','Ха-ха! А я деревья-то переставил!'],
 l_shift2:['leshy','Хо-хо! Опять заплутаешь!'],
 l_done:['leshy','Ишь, все три нашёл. Ладно, открываю дорогу. Иди ко мне, на поляну.'],
 l_win:['leshy','Добро. Тропа за моей спиной ведёт к болоту. Водяному кланяйся.']};
const f=L(VF);
const MC=120,MN=21,OY=2,MX=9;   // cell size, maze size, top glade rows, entrance/exit column
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function makeMaze(){const R=rng(20261202),H=MN+OY+1,g=Array.from({length:H},()=>Array(MN).fill(1));
  for(let y=0;y<OY;y++)g[y].fill(0);g[H-1].fill(0);
  const set=(x,y,v)=>{g[y+OY][x]=v},get=(x,y)=>g[y+OY][x];
  const st=[[MX,MN-2]];set(MX,MN-2,0);
  while(st.length){const[cx,cy]=st[st.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[cx+dx,cy+dy,dx,dy]).filter(([x,y])=>x>0&&y>0&&x<MN-1&&y<MN-1&&get(x,y)===1);
    if(!nb.length){st.pop();continue}const[nx,ny,dx,dy]=nb[Math.floor(R()*nb.length)];set(cx+dx/2,cy+dy/2,0);set(nx,ny,0);st.push([nx,ny])}
  for(let i=0;i<14;i++){const x=1+Math.floor(R()*(MN-2)),y=1+Math.floor(R()*(MN-2));if((x%2)!==(y%2)&&get(x,y)===1)set(x,y,0)}
  set(MX,MN-1,0);set(MX,0,1);return g}
function bfs(g,sx,sy){const H=g.length,W=g[0].length,d=Array.from({length:H},()=>Array(W).fill(-1)),pr={};const q=[[sx,sy]];d[sy][sx]=0;
  while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||g[ny][nx]||d[ny][nx]>=0)continue;d[ny][nx]=d[y][x]+1;pr[nx+','+ny]=[x,y];q.push([nx,ny])}}return{d,pr}}
const forest={id:'forest',title:'Лабиринт Лешего',sub:'Деревья, что не стоят на месте',bg:'forestfloor',W:MN*MC,H:(MN+OY+1)*MC,k:1,dark:0.66,drain:1.8,voices:voices(VF),
 preload:['tree1','tree2','tree3','tree4','bush','rock','stump','charm','mush'],
 goal:'Найди три оберега. Свети фонариком: грибы покажут путь',start:[MX*MC+60,(MN+OY)*MC+70],walk:[],
 itemDefs:{charm:{name:'оберег',img:'charm'}},
 npcs:[{id:'leshy',img:'leshy',x:MX*MC+60+170,y:OY*MC-20,h:250,flip:true,at:[MX*MC+60+40,OY*MC-30],glow:160}],
 wisps:[],
 walkFn(p,G){const M=G.maze;if(!M)return false;const cx=Math.floor(p[0]/MC),cy=Math.floor(p[1]/MC);if(cy<0||cy>=M.length||cx<0||cx>=MN||M[cy][cx])return false;
   const lx=p[0]-cx*MC,ly=p[1]-cy*MC,P=24,w=(x,y)=>y<0||y>=M.length||x<0||x>=MN?1:M[y][x];
   if(lx<P&&w(cx-1,cy))return false;if(lx>MC-P&&w(cx+1,cy))return false;if(ly<P&&w(cx,cy-1))return false;if(ly>MC-P&&w(cx,cy+1))return false;return true},
 init(A){const G=A.G;G.maze=makeMaze();G.anim={};G.got=0;A.buildGrid();
   // charms in far dead ends
   const sx=MX,sy=MN+OY,{d}=bfs(G.maze,sx,sy),ends=[];
   for(let y=OY+1;y<OY+MN-1;y++)for(let x=1;x<MN-1;x++){if(G.maze[y][x])continue;const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!G.maze[y+dy][x+dx]).length;if(n===1&&d[y][x]>8)ends.push([x,y,d[y][x]])}
   ends.sort((a,b)=>b[2]-a[2]);const pick=[];for(const e of ends){if(pick.every(q=>Math.abs(q[0]-e[0])+Math.abs(q[1]-e[1])>9))pick.push(e);if(pick.length===3)break}
   pick.forEach((e,i)=>G.items.push({id:'charm'+i,img:'charm',x:e[0]*MC+60,y:e[1]*MC+70,h:46,seen:true,got:false,cell:[e[0],e[1]]}));
   const rest=ends.filter(e=>!pick.includes(e));for(let i=0;i<7&&i*2<rest.length;i++){const e=rest[i*2+1]||rest[i];G.wisps.push({x:e[0]*MC+60,y:e[1]*MC+80,cd:0})}
   A.LV.itemDefs.charm0=A.LV.itemDefs.charm1=A.LV.itemDefs.charm2=A.LV.itemDefs.charm;
   G.hintT=0;G.lastCell='';A.say([f('l_intro'),f('h_f_start'),f('l_maze')])},
 target(A){const G=A.G;const left=G.items.filter(i=>!i.got);if(left.length){const hc=[Math.floor(A.hero.x/MC),Math.floor(A.hero.y/MC)],{d}=bfs(G.maze,hc[0],hc[1]);left.sort((a,b)=>(d[a.cell[1]][a.cell[0]]+1e3*(d[a.cell[1]][a.cell[0]]<0))-(d[b.cell[1]][b.cell[0]]+1e3*(d[b.cell[1]][b.cell[0]]<0)));return left[0].cell}return[MX,OY-1]},
 hints(A){const G=A.G,hc=[Math.floor(A.hero.x/MC),Math.floor(A.hero.y/MC)],t=this.target(A),{pr}=bfs(G.maze,hc[0],hc[1]);const path=[];let c=t;
   while(c&&!(c[0]===hc[0]&&c[1]===hc[1])&&path.length<200){path.unshift(c);c=pr[c[0]+','+c[1]]}
   G.mush=path.slice(1,14).filter((_,i)=>i%2===0).map(([x,y],i)=>({x:x*MC+60+((x*7+y*3)%3-1)*14,y:y*MC+60+((x*5+y)%3-1)*12,i}))},
 shift(A){const G=A.G,M=G.maze,hc=[Math.floor(A.hero.x/MC),Math.floor(A.hero.y/MC)],R=Math.random;
   for(let tries=0;tries<40;tries++){const close=[],open=[];
     for(let y=OY+1;y<OY+MN-1;y++)for(let x=1;x<MN-1;x++){const conn=((x%2)!==((y-OY)%2));if(!conn)continue;if(Math.abs(x-hc[0])+Math.abs(y-hc[1])<4)continue;if(G.items.some(i=>!i.got&&i.cell[0]===x&&i.cell[1]===y))continue;(M[y][x]?open:close).push([x,y])}
     const pc=close.sort(()=>R()-.5).slice(0,7),po=open.sort(()=>R()-.5).slice(0,7);pc.forEach(([x,y])=>M[y][x]=1);po.forEach(([x,y])=>M[y][x]=0);
     const{d}=bfs(M,hc[0],hc[1]);const ok=G.items.filter(i=>!i.got).every(i=>d[i.cell[1]][i.cell[0]]>=0)&&d[OY+1][MX]>=0;
     if(ok){pc.forEach(([x,y])=>G.anim[x+','+y]={from:0,t:0});po.forEach(([x,y])=>G.anim[x+','+y]={from:1,t:0});A.buildGrid();A.sfx('rise',.9);return}
     pc.forEach(([x,y])=>M[y][x]=0);po.forEach(([x,y])=>M[y][x]=1)}},
 pickup(A,id){if(!id.startsWith('charm'))return;const G=A.G;G.got++;A.goal(G.got<3?`Обереги: ${G.got} из 3`:'Леший открыл выход. Иди на поляну наверху');
   if(G.got<3){A.bark('h_charm',VF.h_charm[1]);setTimeout(()=>{if(G.done)return;this.shift(A);A.say([f(G.got===1?'l_shift':'l_shift2')]);this.hints(A)},1400)}
   else{G.maze[OY][MX]=0;G.anim[MX+','+OY]={from:1,t:0};A.buildGrid();A.say([f('l_done')]);this.hints(A)}},
 update(A,dt){const G=A.G;for(const k in G.anim){const a=G.anim[k];a.t+=dt/1.1;if(a.t>=1)delete G.anim[k]}
   const c=Math.floor(A.hero.x/MC)+','+Math.floor(A.hero.y/MC);G.hintT-=dt;if(c!==G.lastCell||G.hintT<=0){G.lastCell=c;G.hintT=1.5;this.hints(A)}
   if(!G.saidMush&&G.mush&&G.mush.some(m=>A.coneLight(m.x,m.y)>0.4)){G.saidMush=true;A.bark('h_mush',VF.h_mush[1])}
   if(!G.done&&G.got>=3&&A.hero.y<OY*MC+10&&!G.talked){G.talked=true}},
 talk(A,id){if(A.G.got>=3)A.say([f('l_win')],()=>A.complete('Лес отпустил','Леший отвёл ветви, и за его спиной открылась тропа. Пахнет болотной водой и тиной.'));else A.say([f('l_maze')])},
 sprites(list,A,t,ctx){const G=A.G,M=G.maze;if(!M)return;const[cx,cy]=[A.hero.x,A.hero.y],x0=Math.max(0,Math.floor((cx-700)/MC)),x1=Math.min(MN-1,Math.floor((cx+700)/MC)),y0=Math.max(0,Math.floor((cy-1000)/MC)),y1=Math.min(M.length-1,Math.floor((cy+700)/MC));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const an=G.anim[x+','+y];if(!M[y][x]&&!an)continue;
     let a=1;if(an){const e=an.t*an.t*(3-2*an.t);a=an.from?1-e:e}
     const hsh=(x*73856093^y*19349663)>>>0,interior=x>0&&x<MN-1&&y>OY&&y<OY+MN-1;
     const parts=[[-30,-8,'tree'+(1+hsh%4),270+((hsh>>12)%60)],[28,22,'tree'+(1+(hsh>>3)%4),240+((hsh>>14)%60)]];
     if(interior&&hsh%3===0)parts.push([((hsh>>6)%41)-20,52,['bush','rock','stump','bush'][(hsh>>8)%4],0]);else parts.push([((hsh>>6)%31)-15,50,'bush',0]);
     for(const[ox,oy,kind,hh]of parts){const h=hh||(kind==='rock'?90:kind==='stump'?85:kind==='bush'?105:0),bx=x*MC+60+ox,by=y*MC+60+oy;
     list.push({y:by,f:()=>{if(a<=0.01)return;let al=1;if(by>A.hero.y+10&&by<A.hero.y+h*0.85&&Math.abs(bx-A.hero.x)<100)al=0.4;
       ctx.save();ctx.globalAlpha=al;A.shadow(bx,by-4,h*(kind.startsWith('tree')?0.2:0.4),h*0.05,.35*a);ctx.translate(bx,by);const sh=an?Math.sin(t*40)*3*(1-Math.abs(a-0.5)*2):0;ctx.translate(sh,0);ctx.scale(0.6+0.4*a,a);const im=A.img(kind);if(A.ready(im)){const w=im.naturalWidth/im.naturalHeight*h;ctx.drawImage(im,-w/2,-h,w,h)}ctx.restore()}})}}
   for(const m of G.mush||[])list.push({y:m.y,f:()=>{const L=A.coneLight(m.x,m.y);if(L<=0.02)return;ctx.save();ctx.globalAlpha=Math.min(1,L*1.6);const im=A.img('mush');if(A.ready(im))ctx.drawImage(im,m.x-16,m.y-28,32,30);ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(m.x,m.y-12,0,m.x,m.y-12,40);g.addColorStop(0,`rgba(140,255,210,${0.55*L})`);g.addColorStop(1,'rgba(100,255,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(m.x,m.y-12,40,0,7);ctx.fill();ctx.restore()}})},
 drawUnder(ctx,A){const G=A.G,M=G.maze;if(!M)return;const cx=A.hero.x,cy=A.hero.y,x0=Math.max(0,Math.floor((cx-800)/MC)),x1=Math.min(MN-1,Math.floor((cx+800)/MC)),y0=Math.max(0,Math.floor((cy-1100)/MC)),y1=Math.min(M.length-1,Math.floor((cy+800)/MC));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const an=G.anim[x+','+y];let w=M[y][x]?1:0;if(an){const e=an.t*an.t*(3-2*an.t);w=an.from?1-e:e}
     if(w>0){const g=ctx.createRadialGradient(x*MC+60,y*MC+60,20,x*MC+60,y*MC+60,92);g.addColorStop(0,`rgba(6,16,10,${0.7*w})`);g.addColorStop(1,'rgba(6,16,10,0)');ctx.fillStyle=g;ctx.fillRect(x*MC-40,y*MC-40,MC+80,MC+80)}
     if(w<1){ctx.fillStyle=`rgba(150,118,78,${0.30*(1-w)})`;ctx.beginPath();ctx.arc(x*MC+60,y*MC+60,50,0,7);ctx.fill();
       for(const[dx,dy]of[[1,0],[0,1]]){const nx=x+dx,ny=y+dy;if(ny<M.length&&nx<MN&&!M[ny][nx])ctx.fillRect(x*MC+60-(dy?50:0),y*MC+60-(dx?50:0),dx?MC:100,dy?MC:100)}}}},
 holes(hole,A){const G=A.G;if(G.got>=3)hole(MX*MC+60,OY*MC-40,260,.45);for(const i of G.items)if(!i.got)hole(i.x,i.y,90,.35)}};

// ======================= 2. SWAMP =======================
const VS={
 h_s_start:['hero','Болото… Ну и запах. Хорошо хоть фонарик работает.'],
 v1:['vod','Кто это шлёпает по моим мосткам? Чудной ты, и светишься коробочкой.'],
 h_lost:['hero','Я… я просто заблудился. Мне бы домой.'],
 v2:['vod','Домой, говоришь… К мельнице тебе надо. Да мост-то я давно разобрал. Потерял я три вещицы: перстень, ключ да ложку.'],
 v3:['vod','Найдёшь — наведу мост. Только в темноте их не видать. А перстень у пня на островке, да тропка туда лишь в свете видна.'],
 v4:['vod','Не все ещё вещицы принёс. Ищи, свети по углам.'],
 v5:['vod','Ох, уважил! И перстень, и ключ, и ложка моя расписная…'],
 v6:['vod','Слово Водяного крепкое: будет тебе мост.'],
 v7:['vod','Ступай, ступай к мельнице. Да не оглядывайся на воду.'],
 h_ring:['hero','Перстень. Тяжёлый какой.'],h_key:['hero','Ржавый ключ… Интересно, от чего?'],h_spoon:['hero','Ложка? Расписная… красивая.'],
 h_all:['hero','Всё, три штуки. Несу деду.'],h_bridge:['hero','Мост сам из воды поднялся!'],h_win:['hero','Ну, посмотрим, что там за калиткой.']};
const s=L(VS);
const swamp={id:'swamp',title:'Болото Водяного',sub:'Свет находит потерянное',bg:'swamp',W:1116,H:2000,k:1,dark:0.8,voices:voices(VS),
 goal:'Найди Водяного: он сидит в воде у мостков',start:[520,1700],
 walk:[{poly:[[170,1450],[340,1425],[620,1440],[760,1475],[900,1510],[1010,1600],[1116,1690],[1116,2000],[0,2000],[0,1560],[90,1490]]},
  {poly:[[370,450],[440,380],[560,330],[700,380],[800,430],[880,500],[820,560],[640,545],[470,520]]},
  {cap:{pts:[[470,1450],[500,1330],[580,1240],[700,1150],[800,1070],[850,980],[850,880],[790,790],[700,725]],r:52}},
  {cap:{pts:[[510,700],[450,620],[430,550],[470,480]],r:46}},{ell:{c:[285,1065],rx:195,ry:140}}],
 extra:[{flag:'bridge',shapes:[{cap:{pts:[[690,722],[600,712],[515,700]],r:44}}]}],
 stones:[{x:525,y:1225},{x:470,y:1205},{x:415,y:1190}],
 itemDefs:{ring:{name:'перстень',img:'ring'},key:{name:'ключ',img:'key'},spoon:{name:'ложка',img:'spoon'}},
 items:[{id:'ring',img:'ring',x:330,y:1150,h:34,hidden:true,line:['h_ring',VS.h_ring[1]]},{id:'key',img:'key',x:900,y:1820,h:46,rot:.9,hidden:true,line:['h_key',VS.h_key[1]]},{id:'spoon',img:'spoon',x:880,y:960,h:46,rot:.9,hidden:true,line:['h_spoon',VS.h_spoon[1]]}],
 wisps:[[120,1640],[160,1020]],
 npcs:[{id:'vod',img:'vod',x:610,y:850,h:170,at:[760,810],glow:120}],
 zones:[{id:'gate',x:580,y:430,r:70,when:'bridge',once:true}],
 lights:[{x:650,y:190,r:150,a:.55}],
 init(A){A.say([s('h_s_start')])},
 pickup(A){if(['ring','key','spoon'].every(A.has))setTimeout(()=>A.bark('h_all',VS.h_all[1]+' (неси вещи Водяному)',3400),2200)},
 talk(A){const n=['ring','key','spoon'].filter(A.has).length;
   if(A.flag('gave'))return A.say([s('v7')]);
   if(n===3)return A.say([s('v5'),s('v6')],()=>{A.set('gave');['ring','key','spoon'].forEach(A.take);A.G.bridgeT=0;A.goal('Иди к мельнице по новым мосткам');setTimeout(()=>A.bark('h_bridge',VS.h_bridge[1]),900)});
   if(!A.flag('talked')){A.set('talked');A.goal('Найди перстень, ключ и ложку');return A.say([s('v1'),s('h_lost'),s('v2'),s('v3')])}
   A.say([[ 'vod','v4',`Не все ещё вещицы принёс (${n} из трёх). Ищи, свети по углам.`]])},
 update(A,dt){const G=A.G;if(G.flags.gave&&!G.flags.bridge){G.bridgeT=(G.bridgeT||0)+dt*0.7;if(G.bridgeT>=1){A.set('bridge');A.buildGrid()}}},
 zone(A,id){if(id==='gate'){A.play('h_win');A.complete('Мельница открыта','Скрипнула калитка. За мельницей тропа уходит в тёмный лес, к огонькам на черепах.')}},
 drawUnder(ctx,A){const b=A.flag('bridge')?1:(A.G.bridgeT||0);if(b<=0)return;const ps=[[690,722],[600,712],[515,700]],n=12;for(let i=0;i<n;i++){if((i+1)/n>b+0.02)break;const u=i/(n-1)*(ps.length-1),k=Math.min(ps.length-2,Math.floor(u)),r=u-k;const x=ps[k][0]+(ps[k+1][0]-ps[k][0])*r,y=ps[k][1]+(ps[k+1][1]-ps[k][1])*r,a=Math.atan2(ps[k+1][1]-ps[k][1],ps[k+1][0]-ps[k][0]);ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-46,-4,92,16);ctx.fillStyle=i%2?'#5b5146':'#675c4f';ctx.fillRect(-48,-8,96,13);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(-48,-8,96,2);ctx.restore()}},
 holes(hole,A){const b=A.flag('bridge')?1:(A.G.bridgeT||0);if(b>0)hole(600,710,140*b,.4)}};

// ======================= 3. HUT =======================
const VH={
 h_h_start:['hero','Черепа на заборе… Мне сюда точно надо?'],
 h_hut1:['hero','Избушка на курьих ножках… Серьёзно? И стоит ко мне задом.'],
 h_hut_no:['hero','Не слушается. Тут, наверное, особые слова нужны.'],
 h_spell:['hero','Избушка, избушка! Стань к лесу задом, ко мне передом!'],
 y1:['yaga','Фу-фу, русским духом пахнет! Кто таков, чего пришёл?'],
 h_y1:['hero','Я домой хочу. Мне сказали, вы знаете дорогу.'],
 y2:['yaga','Знаю, да даром не скажу. Принеси воды из колодца, дров с поленницы, да кота моего, Баюна, сыщи — в березняке шастает.'],
 y_part:['yaga','Не всё ещё. Вода, дрова да кот — три дела.'],
 y_done:['yaga','Ишь, управился. Держи клубочек: куда покатится — туда и ступай.'],
 y_after:['yaga','Ступай за клубком, не задерживай.'],
 cat1:['cat','Мур-р… Нашёл-таки. Ладно, провожу тебя к хозяйке.'],
 h_bucket:['hero','Ведро воды есть.'],h_wood:['hero','Дрова — есть.'],h_ball:['hero','Клубок покатился! За ним!']};
const h=L(VH);
const hut={id:'hut',title:'Избушка Бабы Яги',sub:'Три поручения ведьмы',bg:'hut',W:1000,H:1000,k:2.4,dark:0.82,voices:voices(VH),preload:['hut_turn','cat_walk','cat'],
 goal:'Подойди к избушке',start:[492,960],
 walk:[{poly:[[20,320],[90,292],[250,300],[420,240],[470,120],[560,110],[600,240],[700,300],[780,330],[900,330],[950,520],[995,600],[1000,1000],[600,1000],[575,800],[560,705],[440,705],[425,800],[440,1000],[420,1000],[400,800],[330,700],[150,620],[40,580]]},
  {cap:{pts:[[495,1000],[500,800],[505,660]],r:48}},{cap:{pts:[[500,240],[505,60]],r:44}},
  {poly:[[275,400],[340,325],[440,290],[560,285],[660,325],[725,385],[738,462],[695,560],[590,612],[430,612],[315,585],[268,490]]}],
 block:[{shapes:[{poly:[[120,170],[400,150],[405,250],[330,292],[200,297],[115,282]]},{poly:[[780,350],[890,330],[965,380],[965,500],[880,535],[800,505],[778,430]]},{ell:{c:[140,425],rx:58,ry:52}},{ell:{c:[500,505],rx:100,ry:48}},
   {cap:{pts:[[430,640],[310,600],[255,480],[265,370],[340,310],[440,268],[560,262],[660,312],[740,372],[756,462],[700,572],[585,625]],r:13}}]},
  {flag:'!ball',shapes:[{cap:{pts:[[500,235],[505,40]],r:48}}]}],
 itemDefs:{bucket:{name:'ведро воды',img:'bucket'},wood:{name:'дрова',img:'wood'},cat:{name:'кот Баюн',img:'cat'},ball:{name:'клубок',img:'ball'}},
 items:[{id:'bucket',img:'bucket',x:205,y:475,h:46,when:'task',line:['h_bucket',VH.h_bucket[1]]},{id:'wood',img:'wood',x:775,y:545,h:50,rot:1.2,when:'task',line:['h_wood',VH.h_wood[1]]},{id:'cat',img:'cat',x:810,y:790,h:90,hidden:true,when:'task'}],
 props:[{id:'hut',img:'hutb',x:500,y:540,h:620,tap:true,at:[500,650],alpha:0,shadow:false},{id:'catf',img:'cat',x:0,y:0,h:92,when:'catf',alpha:0,shadow:false},{id:'ballp',img:'ball',x:0,y:0,h:40,when:'ballp',shadow:false}],
 npcs:[{id:'yaga',img:'yaga',x:385,y:560,h:230,when:'turned',ax:110,ay:30,glow:120}],
 wisps:[[650,215],[690,735]],
 zones:[{id:'exit',x:505,y:95,r:50,when:'ball',once:true}],
 lights:[[440,250],[558,250],[262,365],[243,475],[425,600],[585,600],[737,360],[757,465]].map(([x,y])=>({x,y,r:120,a:.6,warm:true,flick:true})).concat([{x:500,y:420,r:250,a:.38,sy:1.3},{x:500,y:430,r:170,a:.4,warm:true,flick:true,when:'turned'}]),
 init(A){A.say([h('h_h_start')])},
 tap(A,id){if(id!=='hut'||A.flag('turned'))return;if(!A.flag('saw')){A.set('saw');A.say([h('h_hut1'),{q:'Как заставить избушку повернуться?',choices:[['«Избушка, избушка! Стань к лесу задом, ко мне передом!»',spell],['Постучать по ноге',()=>A.say([h('h_hut_no')])]]}])}
   else A.say([{q:'Что сказать избушке?',choices:[['«Избушка, избушка! Стань к лесу задом, ко мне передом!»',spell],['Не сейчас',()=>{}]]}]);
   function spell(){A.say([h('h_spell')],()=>{A.G.turnT=0;A.goal('')})}},
 talk(A,id){
   if(id!=='yaga')return;
   if(A.flag('ball'))return A.say([h('y_after')]);
   if(!A.flag('task')){A.set('task');A.goal('Вода из колодца, дрова, кот Баюн в березняке');return A.say([h('y1'),h('h_y1'),h('y2')])}
   if(['bucket','wood','cat'].every(A.has)){return A.say([h('y_done')],()=>{['bucket','wood','cat'].forEach(A.take);A.set('catf',false);A.give('ball');A.set('ball');A.set('ballp');A.buildGrid();A.G.ballT=0;A.goal('Иди за клубком на север');A.bark('h_ball',VH.h_ball[1])})}
   A.say([h('y_part')])},
 pickup(A,id){if(id==='cat'){A.say([h('cat1')]);A.set('catf');const c=A.prop('catf');c.x=A.hero.x+60;c.y=A.hero.y}},
 update(A,dt){const G=A.G,hut=A.prop('hut');
   if(G.turnT!=null&&!A.flag('turned')){G.turnT+=dt/2.9;const t=Math.min(1,G.turnT),st=Math.floor(t*8);
     if(st!==G.lastStomp){G.lastStomp=st;A.sfx('rise',.55);for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2,v=50+Math.random()*90;G.parts.push({x:hut.x+(Math.random()-.5)*140,y:hut.y-6,vx:Math.cos(a)*v,vy:-20-Math.random()*40,g:-15,life:0.9,max:0.9,kind:'dust',s:8+Math.random()*12})}}
     if(t>=1){A.set('turned');A.goal('Поговори с Бабой Ягой');A.sfx('rise',.8)}}
   if(A.flag('catf')){const c=A.prop('catf'),tx=A.hero.x+A.hero.face*-70,ty=A.hero.y+10,d=Math.hypot(tx-c.x,ty-c.y);c.moving=d>14;if(c.moving){const sp=Math.min(d*3,260)*dt;c.x+=(tx-c.x)/d*sp;c.y+=(ty-c.y)/d*sp;c.dist=(c.dist||0)+sp;c.flip=tx<c.x}}
   if(A.flag('ballp')){const b=A.prop('ballp');G.ballT=(G.ballT||0)+dt*0.18;const pts=[A.P(420,600),A.P(470,680),A.P(600,690),A.P(640,560),A.P(720,330),A.P(560,250),A.P(505,120)];const u=Math.min(0.999,G.ballT)*(pts.length-1),k=Math.floor(u),r=u-k;b.x=pts[k][0]+(pts[k+1][0]-pts[k][0])*r;b.y=pts[k][1]+(pts[k+1][1]-pts[k][1])*r}},
 sprites(list,A,t,ctx){const G=A.G,hut=A.prop('hut'),HM=__HUT_TURN__;
   list.push({y:hut.y,f:()=>{const im=A.img('hut_turn');if(!A.ready(im))return;let fi=0;if(A.flag('turned'))fi=HM.n-1;else if(G.turnT!=null){const tt=Math.min(1,G.turnT),e=tt<.5?2*tt*tt:1-Math.pow(-2*tt+2,2)/2;fi=Math.min(HM.n-1,Math.floor(e*HM.n))}
     const H=hut.h/HM.h0,W=HM.w/HM.h*H,foot=(337+(369-337)*fi/(HM.n-1))/HM.h,drop=(1-foot)*H,bob=G.turnT!=null&&!A.flag('turned')?Math.abs(Math.sin(G.turnT*Math.PI*8))*14:Math.sin(t*1.3)*2;A.shadow(hut.x,hut.y-4,hut.h*0.26,hut.h*0.06,.4);
     ctx.drawImage(im,(fi%HM.cols)*HM.w,Math.floor(fi/HM.cols)*HM.h,HM.w,HM.h,hut.x-HM.ax*W,hut.y-H+drop-bob,W,H)}});
   if(A.flag('catf')){const c=A.prop('catf'),CM=__CAT_WALK__;list.push({y:c.y,f:()=>{A.shadow(c.x,c.y-2,30,8,.35);if(c.moving){const im=A.img('cat_walk');if(!A.ready(im))return;const fi=1+Math.floor((c.dist||0)/70*(CM.n-1))%(CM.n-1),h=86,w=CM.w/CM.h*h;ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.flip?-1:1,1);ctx.drawImage(im,fi*CM.w,0,CM.w,CM.h,-CM.ax*w,-h,w,h);ctx.restore()}else A.sprite('cat',c.x,c.y,92,c.flip)}})}},
 zone(A,id){if(id==='exit')A.complete('Клубок привёл к людям','Красная нить петляет между ёлками и выводит к деревне, где пахнет хлебом и дымом.')}};

// ======================= 4. VILLAGE =======================
const VV={
 h_v_start:['hero','Деревня! Люди… наконец-то.'],
 b1:['baker','Беда у меня: печь остыла, а огниво я в колодец уронил. Без огня хлеба не испечь.'],
 h_b:['hero','У меня есть зажигалка. Смотрите: щёлк — и огонь.'],
 b2:['baker','Чудеса! Огонь из коробочки! На, держи калач, горяченький.'],
 b_after:['baker','Заходи ещё, угощу.'],
 g1:['granny','Ох, внучек, третий день крошки во рту не было…'],
 g2:['granny','Спасибо, родной. Слушай: смерть Кощея в игле, игла в яйце, яйцо в утке, утка в зайце, заяц в сундуке, а сундук на дубу висит.'],
 g3:['granny','Возьми подкову, от деда осталась. Кузнецу снеси, он подсобит.'],
 g_after:['granny','Ступай к кузнецу, родной.'],
 s1:['smith','Ворота на ночь заперты: Кощеевы тени по лесу бродят. Без дела не открою.'],
 s2:['smith','Подкова доброго железа! Скую тебе крюк — сундук с дуба достать. И ворота отопру.'],
 s_after:['smith','Ступай. И фонарь свой береги.'],
 h_gate:['hero','Ну всё. Дальше — к Кощею.']};
const v=L(VV);
const village={id:'village',title:'Деревня у леса',sub:'Обмен вещами из двух миров',bg:'village',W:1000,H:1000,k:2.4,dark:0.3,drain:2,voices:voices(VV),
 goal:'Расспроси жителей',start:[500,960],
 walk:[{poly:[[420,1000],[600,1000],[592,780],[590,560],[572,470],[562,125],[448,125],[440,300],[430,470],[420,560],[410,780]]},
  {poly:[[0,392],[440,388],[445,492],[380,484],[130,482],[0,472]]},{poly:[[560,402],[1000,410],[1000,446],[560,472]]},{ell:{c:[495,440],rx:115,ry:72}},
  {poly:[[190,398],[200,345],[330,352],[420,322],[442,392]]},{poly:[[225,652],[330,622],[420,560],[432,700],[380,732],[225,722]]}],
 block:[{shapes:[{ell:{c:[500,428],rx:40,ry:30}}]},{flag:'!gate',shapes:[{poly:[[440,100],[570,100],[570,150],[440,150]]}]}],
 itemDefs:{lighter:{name:'зажигалка',img:'lighter'},kalach:{name:'калач',img:'kalach'},horseshoe:{name:'подкова',img:'horseshoe'},hook:{name:'крюк',img:'hook'}},
 npcs:[{id:'baker',img:'baker',x:300,y:665,h:220,ax:100,ay:20},{id:'granny',img:'granny',x:585,y:485,h:180,ax:-90,ay:25},{id:'smith',img:'smith',x:385,y:385,h:230,ax:90,ay:30}],
 wisps:[[200,440]],
 zones:[{id:'gate',x:505,y:170,r:50,when:'gate',once:true}],
 lights:[{x:170,y:630,r:150,a:.6,warm:true,flick:true,when:'oven'},{x:255,y:320,r:150,a:.6,warm:true,flick:true,when:'forge'},{x:720,y:690,r:90,a:.35,warm:true},{x:330,y:560,r:80,a:.3,warm:true}],
 init(A){A.give('lighter');A.say([v('h_v_start')])},
 talk(A,id){
  if(id==='baker'){if(A.flag('oven'))return A.say([v('b_after')]);return A.say([v('b1'),v('h_b'),v('b2')],()=>{A.set('oven');A.give('kalach');A.goal('Кому бы пригодился калач?')})}
  if(id==='granny'){if(A.flag('told'))return A.say([v('g_after')]);if(!A.has('kalach'))return A.say([v('g1')]);return A.say([v('g1'),v('g2'),v('g3')],()=>{A.set('told');A.take('kalach');A.give('horseshoe');A.goal('Отнеси подкову кузнецу')})}
  if(id==='smith'){if(A.flag('gate'))return A.say([v('s_after')]);if(!A.has('horseshoe'))return A.say([v('s1')]);return A.say([v('s1'),v('s2')],()=>{A.set('forge');A.take('horseshoe');A.give('hook');A.set('gate');A.buildGrid();A.goal('Ворота открыты: иди на север')})}},
 zone(A,id){if(id==='gate'){A.play('h_gate');A.complete('Ворота открыты','За воротами дорога ведёт мимо старого погоста. Бабушка шепнула вслед: курочка Ряба там, и нечисть её боится.')}},
 drawOver(ctx,A){if(A.flag('gate'))return;}};


// ======================= 5. GRAVEYARD =======================
const VG={
 g_start:['hero','Бабушка говорила: Курочка Ряба прячется на старом погосте. Её золотые яйца нечисть на дух не переносит.'],
 g_found:['hero','Курочка Ряба! Иди сюда, хорошая…'],
 g_rise:['hero','Что это?! Из могил лезут!'],
 g_shoot:['hero','Курочка, выручай! Неси яйца!'],
 g_wave:['hero','Ещё идут!'],g_hit:['hero','Ай!'],g_dead:['hero','Не-не, ещё раз!'],
 g_win:['hero','Всё… кажется, всё. Спасибо, Ряба. Теперь — к Кощею.']};
const gy=L(VG);
const grave={id:'grave',title:'Старый погост',sub:'Курочка Ряба против упырей',bg:'grave',W:1000,H:1000,k:2.4,dark:0.78,voices:voices(VG),
 goal:'Найди Курочку Рябу. Посвети среди могил',start:[525,930],arena:[500,560],
 walk:[{poly:[[130,372],[400,252],[620,242],[980,420],[975,640],[600,842],[565,1000],[470,1000],[458,872],[22,622],[42,560]]}],
 block:[{shapes:[{poly:[[385,362],[398,200],[500,128],[622,150],[632,282],[562,372],[450,382]]},{circ:{c:[290,352],r:18}},{circ:{c:[722,300],r:18}},{circ:{c:[912,445],r:16}}]}],
 itemDefs:{hen:{name:'Курочка Ряба',img:'hen'}},
 items:[{id:'hen',img:'hen',x:868,y:478,h:70,hidden:true,noInv:true}],
 graves:[[240,425],[175,500],[225,640],[300,720],[395,745],[655,400],[720,432],[805,500],[760,600],[705,660],[850,570],[160,560]],
 waves:[6,9,12],music:'explore',drain:2,
 wisps:[[200,470],[790,640]],
 lights:[{x:585,y:785,r:120,a:.6,warm:true,flick:true},{x:552,y:288,r:70,a:.5,warm:true,flick:true},{x:583,y:352,r:60,a:.45,warm:true,flick:true}],
 init(A){A.say([gy('g_start')])},
 pickup(A,id){if(id!=='hen')return;A.G.hen=true;A.sfx('cluck');A.goal('');A.say([gy('g_found')],()=>{A.sfx('rise');A.bark('g_rise',VG.g_rise[1],2200);setTimeout(()=>{A.bark('g_shoot',VG.g_shoot[1]+' (курочка стреляет сама, ты уворачивайся)',3600);A.arm()},1600)})},
 cleared(A){A.goal('');A.say([gy('g_win')],()=>A.complete('Погост затих','Последний упырь рассыпался землёй. Курочка довольно кудахчет у тебя на руках, а за церковью чернеет тропа к замку Кощея.'))}};

// ======================= 6. LAIR =======================
const VL={
 h_l_start:['hero','Вот оно, Кощеево логово… Только тихо.'],
 h_wraith:['hero','Эти тени… боятся света!'],
 k1:['koschei','Явился, червяк из чужого мира? Уходи, пока тени тебя не утащили.'],
 h_chain:['hero','Сундук на цепи. Крюком достану.'],
 h_nohook:['hero','Высоко. Без крюка не достать.'],
 h_chest:['hero','Сундук открылся… Заяц выскочил! А из зайца — утка! Улетела к склепу!'],
 h_egg:['hero','Яйцо! А в нём… игла.'],
 k2:['koschei','Отдай иглу, мальчишка. Отдашь — отпущу домой, и делу конец.'],
 k_break:['koschei','Не-е-ет!..'],
 h_end_a:['hero','Всё кончено. Лес свободен… и дорога домой открыта.'],
 k_give:['koschei','Умный мальчик. Ступай, дверь домой открыта… а лес останется моим.'],
 h_end_b:['hero','Я дома… Но этот лес я не забуду.']};
const l=L(VL);
const lair={id:'lair',title:'Логово Кощея',sub:'Тени боятся света',bg:'lair',W:1000,H:1000,k:2.4,dark:0.82,music:'dark',drain:2.6,voices:voices(VL),
 goal:'Найди сундук на дубу',start:[505,935],
 walk:[{poly:[[385,1000],[620,1000],[622,770],[388,770]]},{poly:[[40,795],[960,795],[960,610],[850,612],[760,560],[730,520],[700,430],[620,440],[575,440],[425,440],[300,430],[200,330],[90,330],[60,450],[45,600]]},
  {poly:[[95,330],[110,150],[280,150],[300,330],[200,330]]},{poly:[[428,325],[572,325],[578,445],[422,445]]},{poly:[[300,140],[700,140],[700,320],[300,320]]},{poly:[[700,140],[930,140],[930,280],[800,250],[720,320]]}],
 block:[{shapes:[{ell:{c:[230,470],rx:72,ry:48}},{circ:{c:[620,478],r:22}},{circ:{c:[722,705],r:26}},{circ:{c:[272,705],r:26}},{ell:{c:[500,170],rx:65,ry:42}},{poly:[[720,320],[800,252],[940,300],[940,560],[860,562],[730,520]]}]}],
 itemDefs:{hook:{name:'крюк',img:'hook'},chest:{name:'сундук',img:'chest'},egg:{name:'яйцо',img:'egg'},needle:{name:'игла',img:'needle'}},
 props:[{id:'chain',img:'chest',x:325,y:505,h:70,lift:0,tap:true,at:[360,560],when:'!down',shadow:false}],
 items:[{id:'chest',img:'chest',x:330,y:560,h:64,when:'down',noInv:true},{id:'egg',img:'egg',x:790,y:585,h:40,hidden:true,when:'duck',line:['h_egg',VL.h_egg[1]]}],
 npcs:[{id:'koschei',img:'koschei',x:500,y:245,h:320,ax:0,ay:80,at:[500,330],glow:130}],
 enemies:[{x:470,y:640,h:180},{x:690,y:640,h:180},{x:210,y:650,h:180}],
 wisps:[[130,250],[870,200]],
 lights:[{x:725,y:490,r:110,a:.55,warm:true,flick:true},{x:830,y:520,r:110,a:.55,warm:true,flick:true},{x:420,y:300,r:100,a:.5,warm:true,flick:true},{x:350,y:400,r:110,a:.3},{x:675,y:420,r:110,a:.3},{x:160,y:740,r:120,a:.3},{x:890,y:570,r:110,a:.3}],
 init(A){A.give('hook');A.say([l('h_l_start')])},
 tap(A,id){if(id!=='chain')return;if(!A.has('hook'))return A.say([l('h_nohook')]);A.say([l('h_chain')],()=>{A.take('hook');A.set('down');A.G.checkpoint=A.P(360,580)})},
 pickup(A,id){if(id==='chest'){A.say([l('h_chest')],()=>{A.set('duck');A.goal('Утка улетела к склепу. Посвети там')})}
   if(id==='egg'){A.take('egg');A.give('needle');A.goal('Отнеси иглу Кощею… или сломай её');A.G.checkpoint=A.P(790,620)}},
 talk(A,id){if(!A.has('needle'))return A.say([l('k1')]);
   A.say([l('k2'),{q:'Что сделать с иглой?',choices:[['Сломать иглу',()=>A.say([l('k_break'),l('h_end_a')],()=>{A.set('broken');A.complete('Кощей повержен','Игла хрустнула, и замок осыпался чёрным песком. Тени растаяли, а среди руин засветилась дверь — та самая, через которую ты попал в лес. Конец.')})],['Отдать иглу Кощею',()=>A.say([l('k_give'),l('h_end_b')],()=>A.complete('Сделка с Кощеем','Кощей сдержал слово: дверь домой открылась. Ты вернулся, а лес так и остался тёмным. Может, когда-нибудь ты вернёшься и всё исправишь. Конец.'))]]}])},
 update(A){const G=A.G;if(!G.flags.wsaid&&G.enemies.some(e=>e.frz>0.6)){A.set('wsaid');A.bark('h_wraith',VL.h_wraith[1])}
   if(A.flag('broken'))G.enemies.forEach(e=>e.when='never')}};

return [forest,swamp,hut,village,grave,lair];
})()
