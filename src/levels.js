(()=>{
// Global hero barks used by the engine
const HB={h_low:['hero','Батарея садится…'],h_dead:['hero','Всё, сел. Темно-то как.'],h_seen:['hero','О, там что-то блестит.'],h_wisp:['hero','Он что, зарядил мне телефон?'],h_block:['hero','Туда не пройти.'],h_stones:['hero','Камни? Их тут только что не было…'],h_caught:['hero','Не-не-не! Назад!']};
window.JK={"j1_1": "Обучение: «Свети на грибы». Отлично, теперь я официально грибник.", "j1_2": "Если долго смотреть на гриб, гриб начинает смотреть в ответ. И, кажется, осуждает.", "j1_3": "Деревья перестраиваются. Разработчики, вы слышали что-нибудь про мини-карту?", "j2_1": "Болото. Локация, где у всех персонажей мокрая причёска.", "j2_2": "Водяной вынырнул из-за пня. В воде. Из-за пня. Ладно, приму как есть.", "j2_3": "Квест «принеси три предмета». Где-то тихо плачет один сценарист.", "j3_1": "У избушки курьи ножки. А где тогда сама курица? Я теперь не усну.", "j3_2": "Получено достижение: «Поговорил с домом».", "j3_3": "Кот Баюн. Если он начнёт рассказывать сказку, я пропущу катсцену.", "j4_1": "Каждый житель тут чего-то хочет. И ни один не хочет помочь просто так.", "j4_2": "Кузница. Вот она, лавка апгрейдов.", "j4_3": "Калач. Восстанавливает тридцать процентов душевного равновесия.", "j5_1": "Сохранений тут нет. Ладно. Будем как в девяностые.", "j5_2": "Упыри идут волнами. Кажется, они тоже читали дизайн-документ.", "j5_3": "У босса есть полоска здоровья. А где моя? А, вот она. Маленькая.", "j6_1": "Кувшинка плывёт сама. Надеюсь, она хотя бы знает куда.", "j6_2": "Семь бусин. Почему в играх всегда именно семь? Кто-то однажды потерял восьмую?", "j6_3": "Мельница у воды. Обязательный элемент каждого второго уровня.", "j7_1": "Мини-игра «Дурак». Теперь это официально русская игра.", "j7_2": "Чёрт играет честно. Самый порядочный персонаж в этой игре — чёрт. Задумайтесь.", "j7_3": "Если я проиграю, это будет самый странный экран «Конец игры» в истории.", "j8_1": "Надел маску. Стелс-миссия. Ненавижу стелс-миссии.", "j8_2": "Если я начну танцевать, меня примут за своего? Проверять не буду.", "j8_3": "Цветок прячется от меня. Тут даже растения играют в стелс.", "j9_1": "Три головы. Значит, у босса три фазы. Ну конечно.", "j9_2": "Легендарное оружие валялось в траве. Как и все легендарные вещи.", "j9_3": "Если у Змея три головы, кто решает, куда лететь? Наверное, голосуют.", "j10_1": "Финальный босс. Музыка стала громче — значит, всё серьёзно.", "j10_2": "Смерть в игле, игла в яйце, яйцо в утке. Это не сказка, это вложенные папки.", "j10_3": "Утка унесла смерть. Кто бы мог подумать, что главный злодей этой игры — утка."};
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
// Полупрозрачный слой (изгородь, деревья) поверх героя, когда он за ним. m: {W,T,tw,th,kb}
function occlude(A,ctx,fg,m,G){const H=A.hero,T=m.T,s=fg.width/m.W,x0=Math.max(0,Math.floor((H.x-60)/T)),x1=Math.min(m.tw-1,Math.floor((H.x+60)/T)),y0=Math.max(0,Math.floor((H.y-175)/T)),y1=Math.min(m.th-1,Math.floor((H.y+8)/T));
  const tiles=[];for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const k=m.kb[ty*m.tw+tx]*8;if(k&&k>H.y+6)tiles.push([tx,ty])}
  G.occA=(G.occA||0)+((tiles.length?0.55:0)-(G.occA||0))*0.12;if(G.occA<0.02)return;ctx.save();ctx.globalAlpha=G.occA;
  for(const[tx,ty]of tiles)ctx.drawImage(fg,tx*T*s,ty*T*s,T*s,T*s,tx*T,ty*T,T,T);ctx.restore()}
function maskLayer(A,bg,mk){const im=A.img(bg),m=A.img(mk);if(!A.ready(im)||!A.ready(m))return null;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0,c.width,c.height);return c}
const unb=m=>{const k=atob(m.keys),v=new Uint8Array(k.length);for(let i=0;i<k.length;i++)v[i]=k.charCodeAt(i);m.kb=v;return m};
// Три нарисованные карты лабиринта (Nano Banana) + маски коллизии, извлечённые из них
const MZ=[__MAZE0__,__MAZE1__,__MAZE2__];
MZ.forEach(m=>{const b=atob(m.walk),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);m.bits=u;
  const k=atob(m.keys),v=new Uint8Array(k.length);for(let i=0;i<k.length;i++)v[i]=k.charCodeAt(i);m.kb=v});
const M0=MZ[0];
const wk=(m,x,y)=>{if(x<0||y<0||x>=m.gw||y>=m.gh)return false;const i=y*m.gw+x;return (m.bits[i>>3]>>(7-(i&7)))&1};
function mbfs(m,sx,sy){const N=m.gw*m.gh,d=new Int32Array(N).fill(-1),pr=new Int32Array(N).fill(-1),q=new Int32Array(N);let h=0,t=0;
  if(!wk(m,sx,sy))return{d,pr};d[sy*m.gw+sx]=0;q[t++]=sy*m.gw+sx;
  while(h<t){const c=q[h++],x=c%m.gw,y=(c/m.gw)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(!wk(m,nx,ny))continue;const n=ny*m.gw+nx;if(d[n]>=0)continue;d[n]=d[c]+1;pr[n]=c;q[t++]=n}}return{d,pr}}
const cellM=(m,h)=>[Math.floor(h.x/m.C),Math.floor(h.y/m.C)];
function nearestWalk(m,x,y){const cx=Math.floor(x/m.C),cy=Math.floor(y/m.C);for(let r=0;r<40;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(wk(m,cx+dx,cy+dy))return[(cx+dx)*m.C+m.C/2,(cy+dy)*m.C+m.C/2]}return[x,y]}
const forest={id:'forest',title:'Лабиринт Лешего',sub:'Деревья, что не стоят на месте',bg:'maze0',W:M0.W,H:M0.H,k:1,dark:0.6,drain:1.0,voices:voices(VF),
 preload:['maze0','maze1','maze2','maze0_m','maze1_m','maze2_m','charm','mush'],
 goal:'Найди три оберега. Свети фонариком: грибы покажут путь',start:M0.entr.slice(),walk:[],
 itemDefs:{charm:{name:'оберег',img:'charm'}},
 npcs:[{id:'leshy',img:'leshy',x:M0.exitX+150,y:M0.top-70,h:250,flip:true,at:[M0.exitX+40,M0.top-60],glow:160}],
 wisps:[],
 mz(A){return MZ[A.G.stage||0]},
 walkFn(p,G){const m=MZ[G.stage||0];if(!G.open&&p[1]<m.topEnd+8)return false;return !!wk(m,Math.floor(p[0]/m.C),Math.floor(p[1]/m.C))},
 init(A){const G=A.G;A.joke('j1_1',6000);G.stage=0;G.got=0;G.open=false;G.exitFog=1;G.fog=null;G.occA=0;G.mush=[];A.buildGrid();
   this.placeCharm(A);this.placeWisps(A);G.hintT=0;G.lastCell='';A.say([f('l_intro'),f('h_f_start'),f('l_maze')])},
 // слой изгороди поверх героя (для прозрачности), собирается из картинки и её маски
 fgFor(A){const G=A.G,st=G.stage||0;if(G.fgStage===st&&G.fg)return G.fg;const im=A.img('maze'+st),mk=A.img('maze'+st+'_m');if(!A.ready(im)||!A.ready(mk))return null;
   const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='destination-in';x.drawImage(mk,0,0,c.width,c.height);
   G.fg=c;G.fgStage=st;return c},
 placeCharm(A){const G=A.G,m=this.mz(A),[hx,hy]=cellM(m,A.hero),{d}=mbfs(m,hx,hy);let mx=0;for(let i=0;i<d.length;i++)if(d[i]>mx)mx=d[i];
   const c=[];for(let i=0;i<d.length;i++){if(d[i]<mx*0.7)continue;const y=(i/m.gw|0)*m.C;if(y<m.topEnd+60||y>m.bot-60)continue;c.push(i)}
   const i=c.length?c[Math.floor(Math.random()*c.length)]:hy*m.gw+hx,x=(i%m.gw)*m.C+m.C/2,y=(i/m.gw|0)*m.C+m.C/2;
   G.items.push({id:'charm'+G.got,img:'charm',x,y,h:46,seen:true,got:false,cell:[i%m.gw,i/m.gw|0]});A.LV.itemDefs['charm'+G.got]={name:'оберег',img:'charm'}},
 placeWisps(A){const G=A.G,m=this.mz(A),[hx,hy]=cellM(m,A.hero),{d}=mbfs(m,hx,hy);let mx=0;for(let i=0;i<d.length;i++)if(d[i]>mx)mx=d[i];
   const c=[];for(let i=0;i<d.length;i+=7)if(d[i]>mx*0.3&&d[i]<mx*0.8)c.push(i);G.wisps.length=0;
   for(let k=0;k<3&&c.length;k++){const i=c.splice(Math.floor(Math.random()*c.length),1)[0];G.wisps.push({x:(i%m.gw)*m.C+m.C/2,y:(i/m.gw|0)*m.C+m.C/2+20,cd:0})}},
 hints(A){const G=A.G,m=this.mz(A),it=G.items.find(i=>!i.got);let tx,ty;if(it){tx=it.cell[0];ty=it.cell[1]}else{tx=Math.floor(m.exitX/m.C);ty=Math.floor(m.top/m.C)-2}
   const[hx,hy]=cellM(m,A.hero),{pr}=mbfs(m,tx,ty);const path=[];let c=hy*m.gw+hx;while(c>=0&&path.length<400){path.push(c);c=pr[c]}
   const old=new Map((G.mush||[]).map(q=>[q.x+','+q.y,q]));G.mush=path.filter((_,i)=>i>2&&i%6===0).slice(0,14).map((c,i)=>{const x=(c%m.gw)*m.C+m.C/2+((c*7)%3-1)*10,y=(c/m.gw|0)*m.C+m.C/2+((c*5)%3-1)*8,o=old.get(x+','+y);if(o)old.delete(x+','+y);return{x,y,i,g:o?o.g:0}});
   G.mushFade=(G.mushFade||[]).concat([...old.values()].filter(q=>(q.g||0)>0.02))},
 // смена ландшафта: туман наплывает, за ним меняется карта, туман рассеивается
 startFog(A){const G=A.G;G.fog={t:0,swapped:false};A.sfx('rise',.8)},
 swap(A){const G=A.G;G.stage=Math.min(2,G.got);A.LV.bg='maze'+G.stage;G.fg=null;const m=this.mz(A);
   A.hero.path=[];const c=cellM(m,A.hero);if(!wk(m,c[0],c[1])){const[nx,ny]=nearestWalk(m,A.hero.x,A.hero.y);A.hero.x=nx;A.hero.y=ny}
   A.buildGrid();this.placeCharm(A);this.placeWisps(A);this.hints(A)},
 pickup(A,id){if(!id.startsWith('charm'))return;const G=A.G;G.got++;A.goal(G.got<3?`Обереги: ${G.got} из 3`:'Леший открыл выход. Иди на поляну наверху');
   if(G.got<3){A.bark('h_charm',VF.h_charm[1]);setTimeout(()=>{if(!G.done)this.startFog(A)},900)}
   else{G.open=true;A.buildGrid();A.sfx('rise',.7);A.say([f('l_done')]);this.hints(A)}},
 update(A,dt){const G=A.G;
   if(G.fog){G.fog.t+=dt;if(!G.fog.swapped&&G.fog.t>=1.4){G.fog.swapped=true;this.swap(A)}if(G.fog.t>=3.4){G.fog=null;A.say([f(G.got===1?'l_shift':'l_shift2')],()=>A.joke('j1_3',500))}}
   if(G.open)G.exitFog=Math.max(0,G.exitFog-dt*0.5);
   const m=this.mz(A),c=cellM(m,A.hero).join(',');G.hintT-=dt;if(c!==G.lastCell||G.hintT<=0){G.lastCell=c;G.hintT=1.2;this.hints(A)}
   for(const q of G.mush||[]){const L=A.coneLight(q.x,q.y),g=q.g||0;if(L>0.5&&!G.jm){G.jm=1;A.joke('j1_2',400)}q.g=L>g?Math.min(L,g+dt*3):Math.max(L,g-dt*0.7)}
   if(G.mushFade){for(const q of G.mushFade)q.g-=dt*0.7;G.mushFade=G.mushFade.filter(q=>q.g>0)}
   if(!G.saidMush&&G.mush&&G.mush.some(q=>A.coneLight(q.x,q.y)>0.4)){G.saidMush=true;A.bark('h_mush',VF.h_mush[1])}},
 talk(A,id){if(A.G.got>=3)A.say([f('l_win')],()=>A.complete('Лес отпустил','Леший отвёл ветви, и за его спиной открылась тропа. Пахнет болотной водой и тиной.'));else A.say([f('l_maze')])},
 fogA(A){const F=A.G.fog;if(!F)return 0;const t=F.t;return t<1.4?t/1.4:t<1.8?1:Math.max(0,1-(t-1.8)/1.6)},
 sprites(list,A,t,ctx){const G=A.G,m=this.mz(A),H=A.hero;
   list.push({y:H.y+0.5,f:()=>{const fg=this.fgFor(A);if(fg)occlude(A,ctx,fg,m,G)}});
   for(const q of [...(G.mush||[]),...(G.mushFade||[])])list.push({y:q.y,f:()=>{const L0=q.g||0,L=L0*L0*(3-2*L0);if(L<=0.01)return;ctx.save();ctx.globalAlpha=Math.min(1,L*1.6);const im=A.img('mush');if(A.ready(im))ctx.drawImage(im,q.x-16,q.y-28,32,30);ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(q.x,q.y-12,0,q.x,q.y-12,40);g.addColorStop(0,`rgba(140,255,210,${0.55*L})`);g.addColorStop(1,'rgba(100,255,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(q.x,q.y-12,40,0,7);ctx.fill();ctx.restore()}})},
 drawOver(ctx,A,t){const G=A.G,m=this.mz(A),H=A.hero;
   const puff=(x,y,r,a)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(214,226,238,${a})`);g.addColorStop(.6,`rgba(190,205,222,${a*0.5})`);g.addColorStop(1,'rgba(180,195,215,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
   if(G.exitFog>0.01){const cy=(m.top+m.topEnd)/2;for(let i=0;i<7;i++){const a=i*0.9+t*0.4;puff(m.exitX+Math.cos(a)*70,cy+Math.sin(a*1.3)*50,120+30*Math.sin(t+i),0.5*G.exitFog)}}
   const fa=this.fogA(A);if(fa>0){ctx.save();ctx.fillStyle=`rgba(190,205,222,${0.5*fa})`;ctx.fillRect(H.x-1600,H.y-1800,3200,3600);
     for(let i=0;i<26;i++){const ang=i*2.399,rr=180+(i*97)%900,dr=t*(14+i%5*6);puff(H.x+Math.cos(ang)*rr+Math.sin(t*0.3+i)*dr,H.y-80+Math.sin(ang)*rr*0.8,240+(i*53)%220,0.75*fa)}ctx.restore()}},
 holes(hole,A){const G=A.G,m=this.mz(A);if(G.open)hole(m.exitX+100,m.top-80,260,.45);for(const i of G.items)if(!i.got)hole(i.x,i.y,90,.35);
   hole(A.hero.x,A.hero.y-40,300,.3);const fa=this.fogA(A);if(fa>0)hole(A.hero.x,A.hero.y-60,1100,0.75*fa);if(G.exitFog>0.01)hole(m.exitX,(m.top+m.topEnd)/2,220,0.35*G.exitFog)}};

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
const s=L(VS);const VRM=__VOD_RISE__,VR_T=2.6;
const swamp={id:'swamp',title:'Болото Водяного',sub:'Свет находит потерянное',bg:'swamp',W:1116,H:2000,k:1,dark:0.8,voices:voices(VS),
 goal:'Пройди по мосткам: в этом болоте кто-то живёт',start:[520,1700],pickFx:true,preload:['vod_rise'],
 walk:[{poly:[[170,1450],[340,1425],[620,1440],[760,1475],[900,1510],[1010,1600],[1116,1690],[1116,2000],[0,2000],[0,1560],[90,1490]]},
  {poly:[[370,450],[440,380],[560,330],[700,380],[800,430],[880,500],[820,560],[640,545],[470,520]]},
  {cap:{pts:[[470,1450],[500,1330],[580,1240],[700,1150],[800,1070],[850,980],[850,880],[790,790],[700,725]],r:52}},
  {cap:{pts:[[510,700],[450,620],[430,550],[470,480]],r:46}},{ell:{c:[285,1065],rx:195,ry:140}}],
 extra:[{flag:'bridge',shapes:[{cap:{pts:[[690,722],[600,712],[515,700]],r:44}}]}],
 stones:[{x:525,y:1225},{x:470,y:1205},{x:415,y:1190}],
 itemDefs:{ring:{name:'перстень',img:'ring'},key:{name:'ключ',img:'key'},spoon:{name:'ложка',img:'spoon'}},
 items:[{id:'ring',img:'ring',x:330,y:1150,h:34,hidden:true,when:'talked',line:['h_ring',VS.h_ring[1]]},{id:'key',img:'key',x:900,y:1820,h:46,rot:.9,hidden:true,when:'talked',line:['h_key',VS.h_key[1]]},{id:'spoon',img:'spoon',x:880,y:960,h:46,rot:.9,hidden:true,when:'talked',line:['h_spoon',VS.h_spoon[1]]}],
 wisps:[[120,1640],[160,1020]],
 npcs:[{id:'vod',img:'vod',x:610,y:850,h:170,at:[760,810],glow:120,when:'vodup'}],
 zones:[{id:'gate',x:580,y:430,r:70,when:'bridge',once:true},{id:'rise',x:760,y:830,r:130,once:true}],
 lights:[{x:650,y:190,r:150,a:.55}],
 init(A){A.say([s('h_s_start')],()=>A.joke('j2_1',2500))},
 pickup(A){A.joke('j2_3',1800);if(['ring','key','spoon'].every(A.has))setTimeout(()=>A.bark('h_all',VS.h_all[1]+' (неси вещи Водяному)',3400),2200)},
 talk(A){const n=['ring','key','spoon'].filter(A.has).length;
   if(A.flag('gave'))return A.say([s('v7')]);
   if(n===3)return A.say([s('v5'),s('v6')],()=>{A.set('gave');['ring','key','spoon'].forEach(A.take);A.G.bridgeT=0;A.goal('Иди к мельнице по новым мосткам');setTimeout(()=>A.bark('h_bridge',VS.h_bridge[1]),900)});
   if(!A.flag('talked')){A.set('talked');A.goal('Найди перстень, ключ и ложку');return A.say([s('v1'),s('h_lost'),s('v2'),s('v3')],()=>A.joke('j2_2',400))}
   A.say([[ 'vod','v4',`Не все ещё вещицы принёс (${n} из трёх). Ищи, свети по углам.`]])},
 update(A,dt){const G=A.G;
   if(G.rise){const R=G.rise;R.t+=dt;if(!R.spl&&R.t>0.12){R.spl=1;A.sfx('rise',.9);this.splash(A,26)}if(!R.sp2&&R.t>1.6){R.sp2=1;this.splash(A,12)}if(R.t>=VR_T&&!R.done){R.done=1;A.set('vodup');G.rise=null;this.talk(A)}}
   if(G.pickFx){for(const f of G.pickFx)f.t+=dt;G.pickFx=G.pickFx.filter(f=>f.t<1.4)}
   if(G.rip){for(const r of G.rip)r.t+=dt;G.rip=G.rip.filter(r=>r.t<2.2)}
   if(G.drops){for(const d of G.drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=900*dt;d.l-=dt}G.drops=G.drops.filter(d=>d.l>0&&d.y<d.gy)}
   if(G.flags.gave&&!G.flags.bridge){G.bridgeT=(G.bridgeT||0)+dt*0.7;if(G.bridgeT>=1){A.set('bridge');A.buildGrid()}}},
 zone(A,id){if(id==='rise'){if(A.flag('vodup')||A.G.rise)return;const G=A.G;A.hero.path=[];G.rise={t:0};G.camFocus=[640,760];G.rip=[];G.drops=[];A.goal('');setTimeout(()=>{if(A.G===G)G.camFocus=null},VR_T*1000+400);return}
   if(id==='gate'){A.play('h_win');A.complete('Мельница открыта','Скрипнула калитка. За мельницей тропа уходит в тёмный лес, к огонькам на черепах.')}},
 splash(A,n){const G=A.G;for(let i=0;i<3;i++)G.rip.push({x:610+(Math.random()-.5)*40,y:846+(Math.random()-.5)*10,t:-i*0.25});for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,v=160+Math.random()*260;G.drops.push({x:610+(Math.random()-.5)*90,y:840,vx:Math.cos(a)*v*0.6,vy:Math.sin(a)*v,l:1.2,gy:852+Math.random()*20})}},
 sprites(list,A,t,ctx){const G=A.G;if(A.flag('vodup'))return;const im=A.img('vod_rise');if(!A.ready(im))return;const R=G.rise;
   list.push({y:850,f:()=>{const u=R?Math.min(1,R.t/VR_T):0,fi=R?Math.min(VRM.n-1,Math.floor(u*(VRM.n-1))+1):0,h=170*VRM.bh,w=170*VRM.bw;if(!R||fi<VRM.n-3)A.shadow(610,847,48,12,.3);
     ctx.drawImage(im,(fi%VRM.cols)*VRM.w,Math.floor(fi/VRM.cols)*VRM.h,VRM.w,VRM.h,610-w/2,850-h,w,h)}})},
 drawOver(ctx,A,t){const G=A.G;
   if(G.rip&&G.rip.length){ctx.save();for(const r of G.rip){if(r.t<0)continue;const k=r.t/2.2;ctx.strokeStyle=`rgba(200,235,230,${0.55*(1-k)})`;ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.ellipse(r.x,r.y,30+k*150,(30+k*150)*0.32,0,0,7);ctx.stroke()}ctx.restore()}
   if(G.drops&&G.drops.length){ctx.save();ctx.fillStyle='rgba(215,240,235,.8)';for(const d of G.drops){ctx.beginPath();ctx.arc(d.x,d.y,3,0,7);ctx.fill()}ctx.restore()}
   if(G.pickFx&&G.pickFx.length){ctx.save();ctx.globalCompositeOperation='lighter';for(const f of G.pickFx){const k=f.t/1.4,a=k<0.15?k/0.15:1-(k-0.15)/0.85,r=40+k*150;
     const g=ctx.createRadialGradient(f.x,f.y-20,0,f.x,f.y-20,r);g.addColorStop(0,`rgba(255,250,210,${0.9*a})`);g.addColorStop(.35,`rgba(190,255,220,${0.45*a})`);g.addColorStop(1,'rgba(120,255,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y-20,r,0,7);ctx.fill();
     ctx.strokeStyle=`rgba(255,255,230,${0.7*a})`;ctx.lineWidth=3;for(let i=0;i<8;i++){const an=i*Math.PI/4+k*1.5,r0=20+k*60,r1=r0+30+40*(1-k);ctx.beginPath();ctx.moveTo(f.x+Math.cos(an)*r0,f.y-20+Math.sin(an)*r0);ctx.lineTo(f.x+Math.cos(an)*r1,f.y-20+Math.sin(an)*r1);ctx.stroke()}
     for(let i=0;i<10;i++){const an=i*2.4+f.x,rr=k*110*(0.5+(i%3)*0.25);ctx.fillStyle=`rgba(255,255,220,${a})`;ctx.beginPath();ctx.arc(f.x+Math.cos(an)*rr,f.y-20+Math.sin(an)*rr-k*40,2.5,0,7);ctx.fill()}}ctx.restore()}},
 drawUnder(ctx,A){const b=A.flag('bridge')?1:(A.G.bridgeT||0);if(b<=0)return;const ps=[[690,722],[600,712],[515,700]],n=12;for(let i=0;i<n;i++){if((i+1)/n>b+0.02)break;const u=i/(n-1)*(ps.length-1),k=Math.min(ps.length-2,Math.floor(u)),r=u-k;const x=ps[k][0]+(ps[k+1][0]-ps[k][0])*r,y=ps[k][1]+(ps[k+1][1]-ps[k][1])*r,a=Math.atan2(ps[k+1][1]-ps[k][1],ps[k+1][0]-ps[k][0]);ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-46,-4,92,16);ctx.fillStyle=i%2?'#5b5146':'#675c4f';ctx.fillRect(-48,-8,96,13);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(-48,-8,96,2);ctx.restore()}},
 holes(hole,A){const G=A.G,b=A.flag('bridge')?1:(G.bridgeT||0);if(b>0)hole(600,710,140*b,.4);if(G.pickFx)for(const f of G.pickFx){const k=f.t/1.4;hole(f.x,f.y-20,120+k*120,0.6*(1-k))}if(G.rise)hole(610,780,200,0.35*Math.min(1,G.rise.t))}};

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
const HB_T=__HUT_BIRCH__;const HF_T=__HUT_FENCE__;
const hut={id:'hut',title:'Избушка Бабы Яги',sub:'Три поручения ведьмы',bg:'hut',W:1000,H:1000,k:2.4,dark:0.82,voices:voices(VH),preload:['hut_turn','cat_walk','cat','hut_birch','hut_fence'],
 goal:'Подойди к избушке',start:[492,960],
 walk:[{poly:[[20,320],[90,292],[250,300],[420,240],[470,120],[560,110],[600,240],[700,300],[780,330],[900,330],[950,520],[995,600],[1000,1000],[600,1000],[575,800],[560,705],[440,705],[425,800],[440,1000],[420,1000],[400,800],[330,700],[150,620],[40,580]]},
  {cap:{pts:[[495,1000],[500,800],[505,660]],r:48}},{cap:{pts:[[500,240],[505,60]],r:44}},
  {poly:[[275,400],[340,325],[440,290],[560,285],[660,325],[725,385],[738,462],[695,560],[590,612],[430,612],[315,585],[268,490]]},{poly:[[395,690],[610,690],[605,790],[400,790]]}],
 block:[{shapes:[{poly:[[120,170],[400,150],[405,250],[330,292],[200,297],[115,282]]},{poly:[[780,350],[890,330],[965,380],[965,500],[880,535],[800,505],[778,430]]},{ell:{c:[140,425],rx:58,ry:52}},{ell:{c:[500,505],rx:100,ry:48}},
   {cap:{pts:[[426,690],[308,631],[247,523],[262,421],[341,349],[443,312],[558,312],[661,350],[736,410],[759,526],[698,625],[585,688]],r:11}},{cap:{pts:[[433,690],[488,722]],r:6}},{cap:{pts:[[581,688],[531,729]],r:6}}]},
  {flag:'!ball',shapes:[{cap:{pts:[[500,235],[505,40]],r:48}}]}],
 itemDefs:{bucket:{name:'ведро воды',img:'bucket'},wood:{name:'дрова',img:'wood'},cat:{name:'кот Баюн',img:'cat'},ball:{name:'клубок',img:'ball'}},
 items:[{id:'bucket',img:'bucket',x:205,y:475,h:46,when:'task',line:['h_bucket',VH.h_bucket[1]]},{id:'wood',img:'wood',x:775,y:545,h:50,rot:1.2,when:'task',line:['h_wood',VH.h_wood[1]]},{id:'cat',img:'cat',x:810,y:790,h:90,hidden:true,when:'task'}],
 props:[{id:'hut',img:'hutb',x:500,y:540,h:620,tap:true,at:[500,650],alpha:0,shadow:false},{id:'catf',img:'cat',x:0,y:0,h:92,when:'catf',alpha:0,shadow:false},{id:'ballp',img:'ball',x:0,y:0,h:40,when:'ballp',shadow:false}],
 npcs:[{id:'yaga',img:'yaga',x:385,y:560,h:230,when:'turned',ax:110,ay:30,glow:120}],
 wisps:[[650,215],[690,735]],
 zones:[{id:'exit',x:505,y:95,r:50,when:'ball',once:true}],
 lights:[[440,250],[558,250],[262,365],[243,475],[425,600],[585,600],[737,360],[757,465]].map(([x,y])=>({x,y,r:120,a:.6,warm:true,flick:true})).concat([{x:500,y:420,r:250,a:.38,sy:1.3},{x:500,y:430,r:170,a:.4,warm:true,flick:true,when:'turned'}]),
 init(A){if(!A.LV.birchB){A.LV.birchB=1;for(const d of HB_T)A.LV.block[0].shapes.push({circ:{c:[d.bx,d.base-8],r:20}})}A.buildGrid();A.say([h('h_h_start')],()=>A.joke('j3_1',3500))},
 tap(A,id){if(id!=='hut'||A.flag('turned'))return;if(!A.flag('saw')){A.set('saw');A.say([h('h_hut1'),{q:'Как заставить избушку повернуться?',choices:[['«Избушка, избушка! Стань к лесу задом, ко мне передом!»',spell],['Постучать по ноге',()=>A.say([h('h_hut_no')])]]}])}
   else A.say([{q:'Что сказать избушке?',choices:[['«Избушка, избушка! Стань к лесу задом, ко мне передом!»',spell],['Не сейчас',()=>{}]]}]);
   function spell(){A.say([h('h_spell')],()=>{A.G.turnT=0;A.goal('')})}},
 talk(A,id){
   if(id!=='yaga')return;
   if(A.flag('ball'))return A.say([h('y_after')]);
   if(!A.flag('task')){A.set('task');A.goal('Вода из колодца, дрова, кот Баюн в березняке');return A.say([h('y1'),h('h_y1'),h('y2')])}
   if(['bucket','wood','cat'].every(A.has)){return A.say([h('y_done')],()=>{['bucket','wood','cat'].forEach(A.take);A.set('catf',false);A.give('ball');A.set('ball');A.set('ballp');A.buildGrid();A.G.ballT=0;A.goal('Иди за клубком на север');A.bark('h_ball',VH.h_ball[1])})}
   A.say([h('y_part')])},
 pickup(A,id){if(id==='cat'){A.say([h('cat1')],()=>A.joke('j3_3',300));A.set('catf');const c=A.prop('catf');c.x=A.hero.x+60;c.y=A.hero.y}},
 update(A,dt){const G=A.G,hut=A.prop('hut');
   if(G.turnT!=null&&!A.flag('turned')){G.turnT+=dt/2.9;const t=Math.min(1,G.turnT),st=Math.floor(t*8);
     if(st!==G.lastStomp){G.lastStomp=st;A.sfx('rise',.55);for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2,v=50+Math.random()*90;G.parts.push({x:hut.x+(Math.random()-.5)*140,y:hut.y-6,vx:Math.cos(a)*v,vy:-20-Math.random()*40,g:-15,life:0.9,max:0.9,kind:'dust',s:8+Math.random()*12})}}
     if(t>=1){A.set('turned');A.joke('j3_2',300);A.goal('Поговори с Бабой Ягой');A.sfx('rise',.8)}}
   if(A.flag('catf')){const c=A.prop('catf'),tx=A.hero.x+A.hero.face*-70,ty=A.hero.y+10,d=Math.hypot(tx-c.x,ty-c.y);c.moving=d>14;if(c.moving){const sp=Math.min(d*3,260)*dt;c.x+=(tx-c.x)/d*sp;c.y+=(ty-c.y)/d*sp;c.dist=(c.dist||0)+sp;c.flip=tx<c.x}}
   if(A.flag('ballp')){const b=A.prop('ballp');G.ballT=(G.ballT||0)+dt*0.18;const pts=[A.P(420,600),A.P(470,680),A.P(600,690),A.P(640,560),A.P(720,330),A.P(560,250),A.P(505,120)];const u=Math.min(0.999,G.ballT)*(pts.length-1),k=Math.floor(u),r=u-k;b.x=pts[k][0]+(pts[k+1][0]-pts[k][0])*r;b.y=pts[k][1]+(pts[k+1][1]-pts[k][1])*r}},
 sprites(list,A,t,ctx){const G=A.G,hut=A.prop('hut'),HM=__HUT_TURN__;{const bi=A.img('hut_birch');if(A.ready(bi))for(const d of HB_T)list.push({y:d.base,f:()=>ctx.drawImage(bi,d.sx,0,d.w,d.h,d.x,d.y,d.w,d.h)})}{const fi=A.img('hut_fence'),H=A.hero;if(A.ready(fi))for(const d of HF_T){const[ax,ay]=d.a,[bx,by]=d.b,dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((H.x-ax)*dx+(H.y-ay)*dy)/(dx*dx+dy*dy)));list.push({y:ay+dy*u,f:()=>ctx.drawImage(fi,d.sx,0,d.w,d.h,d.x,d.y,d.w,d.h)})}}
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
 init(A){A.give('lighter');A.say([v('h_v_start')],()=>A.joke('j4_1',3000))},
 talk(A,id){
  if(id==='baker'){if(A.flag('oven'))return A.say([v('b_after')]);return A.say([v('b1'),v('h_b'),v('b2')],()=>{A.set('oven');A.give('kalach');A.joke('j4_3',400);A.goal('Кому бы пригодился калач?')})}
  if(id==='granny'){if(A.flag('told'))return A.say([v('g_after')]);if(!A.has('kalach'))return A.say([v('g1')]);return A.say([v('g1'),v('g2'),v('g3')],()=>{A.set('told');A.take('kalach');A.give('horseshoe');A.goal('Отнеси подкову кузнецу')})}
  if(id==='smith'){if(A.flag('gate'))return A.say([v('s_after')]);if(!A.has('horseshoe'))return A.say([v('s1')],()=>A.joke('j4_2',300));return A.say([v('s1'),v('s2')],()=>{A.joke('j4_2',300);A.set('forge');A.take('horseshoe');A.give('hook');A.set('gate');A.buildGrid();A.goal('Ворота открыты: иди на север')})}},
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
const GRM=__GRAVE_MARKS__;
const grave={id:'grave',title:'Старый погост',sub:'Курочка Ряба против упырей',bg:'grave',W:1000,H:1000,k:2.4,dark:0.78,voices:voices(VG),
 goal:'Найди Курочку Рябу. Посвети среди могил',start:[525,930],arena:[500,560],
 walk:[{poly:[[130,372],[400,252],[620,242],[980,420],[975,640],[600,842],[565,1000],[470,1000],[458,872],[22,622],[42,560]]}],
 block:[{shapes:[{poly:[[385,362],[398,200],[500,128],[622,150],[632,282],[562,372],[450,382]]},{circ:{c:[290,352],r:18}},{circ:{c:[722,300],r:18}},{circ:{c:[912,445],r:16}}]}],
 itemDefs:{hen:{name:'Курочка Ряба',img:'hen'}},
 items:[{id:'hen',img:'hen',x:868,y:478,h:70,hidden:true,noInv:true}],
 graves:[[240,425],[175,500],[225,640],[300,720],[395,745],[655,400],[720,432],[805,500],[760,600],[705,660],[850,570],[160,560]],
 waves:[6,8,10,10,10,8],music:'explore',drain:2,preload:['ghoul_walk','ghoul2_walk','ghoul3_walk','ghoulboss_walk','grave_marks'],
 ghoulTypes:[{img:'ghoul_walk',h:175},{img:'ghoul2_walk',h:188,hp:1.3,sp:0.82},{img:'ghoul3_walk',h:172,hp:0.8,sp:1.18}],boss:{img:'ghoulboss_walk',h:300,hp:45,sp:64,boss:true,name:'Хозяин погоста вылез из склепа!'},
 wisps:[[200,470],[790,640]],
 lights:[{x:585,y:785,r:120,a:.6,warm:true,flick:true},{x:552,y:288,r:70,a:.5,warm:true,flick:true},{x:583,y:352,r:60,a:.45,warm:true,flick:true}],
 init(A){A.say([gy('g_start')],()=>A.joke('j5_1',2500))},
 update(A){const G=A.G;if(!G.armed)return;if(G.wave===1)A.joke('j5_2',2500);if(G.ghouls&&G.ghouls.some(z=>z.ty&&z.ty.boss))A.joke('j5_3',1500)},
 sprites(list,A,t,ctx){const im=A.img('grave_marks');if(A.ready(im))for(const d of GRM)list.push({y:d.base,f:()=>ctx.drawImage(im,d.sx,0,d.w,d.h,d.x,d.y,d.w,d.h)})},
 pickup(A,id){if(id!=='hen')return;A.G.hen=true;A.sfx('cluck');A.goal('');A.say([gy('g_found')],()=>{A.sfx('rise');A.bark('g_rise',VG.g_rise[1],2200);setTimeout(()=>{A.bark('g_shoot',VG.g_shoot[1]+' (курочка стреляет сама, ты уворачивайся)',3600);A.arm()},1600)})},
 cleared(A){A.goal('');A.say([gy('g_win')],()=>A.complete('Погост затих','Последний упырь рассыпался землёй. Курочка довольно кудахчет у тебя на руках, а за церковью чернеет тропа к замку Кощея.'))}};

// ======================= 6. МЕЛЬНИЦА: ДУНЯ =======================
const VM={
 h_m_start:['hero','Мельница… И кто-то поёт. Тихо так, грустно.'],
 d1:['dunya','Не пугайся… Я тебя не трону. Я не помню, кто я. Не помню, как оказалась в воде.'],
 d2:['dunya','Здесь мои вещи, я их чувствую… А на берег мне не выйти. Найди их, пожалуйста. Может, я вспомню.'],
 d_lily:['dunya','Иди за кувшинкой. Свети ей, а то она заблудится в темноте.'],
 d_rib:['dunya','Меня звали… Дуней. Мама вплетала мне эту ленту по праздникам. А на мельнице работал Петя, подмастерье. Он всегда смеялся, когда я приходила за мукой.'],
 d_wheel:['dunya','Колесо мутит воду… А там, на дне, что-то блестит. Если бы его остановить.'],
 h_bar:['hero','Оглобля. Ею колесо и застопорю.'],
 d_ring:['dunya','Петю забрали в солдаты. На прощанье он надел мне это колечко и сказал: дождись, вернусь — сыграем свадьбу.'],
 d_beads:['dunya','Мои бусы… рассыпались по берегу. Посвети — они блестят, если свет на них упадёт.'],
 d_song:['dunya','Я ждала. Каждый вечер выходила на плотину с фонарём и пела эту песню… чтобы он нашёл дорогу домой.'],
 d_lamp:['dunya','Фонарь в окне… Зажги его. Пожалуйста.'],
 h_oil:['hero','Масло есть. Теперь бы огня.'],
 d_last:['dunya','В ту ночь была буря. Мне показалось, по дороге кто-то идёт… Я побежала по плотине. Доска треснула… Я так и не узнала, вернулся ли он.'],
 p1:['miller','Кто это фонарь зажёг?.. Дуняша?.. Дуняша… Я ведь вернулся. Я всё это время ждал.'],
 d_end:['dunya','Я вспомнила. Петя… Спасибо тебе.'],
 p2:['miller','Колечко… Ей оно больше не нужно. А тебе в дороге пригодится. Ступай, плотина теперь сухая.'],
 h_end:['hero','Прощай, Дуня.']};
const m=L(VM);
const MO=unbits(__MILL_OUT__),MI=unbits(__MILL_IN__),DI=__DUNYA_IDLE__,MW=__MILLER_WALK__;
function unbits(d){const b=atob(d.walk),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);d.bits=u;return d}
const wkG=(g,x,y)=>{const cx=Math.floor(x/g.C),cy=Math.floor(y/g.C);if(cx<0||cy<0||cx>=g.gw||cy>=g.gh)return false;const i=cy*g.gw+cx;return (g.bits[i>>3]>>(7-(i&7)))&1};
const DF=2400/2048,MDOOR=[[1350,1312],[1597,1162],[1607,1258],[1672,1330],[1676,1588],[1640,1602],[1545,1562],[1410,1652],[1352,1660]].map(q=>[q[0]*DF,q[1]*DF]),MOPEN=[[1406,1352],[1530,1280],[1524,1578],[1406,1642]].map(q=>[q[0]*DF,q[1]*DF]);
const pip=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if(((yi>p[1])!==(yj>p[1]))&&(p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi))c=!c}return c};
const doorBase=x=>{const x0=1380*DF,y0=1655*DF,x1=1660*DF,y1=1598*DF,u=Math.max(0,Math.min(1,(x-x0)/(x1-x0)));return y0+(y1-y0)*u};
function doorLayer(A){const im=A.img('mill_in');if(!A.ready(im))return null;const c=document.createElement('canvas');c.width=c.height=2400;const x=c.getContext('2d');x.beginPath();MDOOR.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.clip();x.drawImage(im,0,0,2400,2400);
  x.globalCompositeOperation='destination-out';x.beginPath();MOPEN.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill();return c}
function doorDark(ctx){ctx.save();ctx.fillStyle='rgba(4,6,10,0.97)';ctx.beginPath();MOPEN.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fill();ctx.restore()}
const LILY=[[730,460],[800,485],[808,525],[806,565],[787,603],[745,642],[705,680],[650,712],[540,720],[470,757],[420,797],[383,835],[352,862]];
const BRIDGE=[[842,578],[765,535],[685,485],[605,425],[545,355],[505,290],[488,248]];
function memShow(i){let w=document.getElementById('memW');if(!w){const st=document.createElement('style');st.textContent=`#memW{position:fixed;left:50%;top:8%;width:min(92vw,560px);transform:translateX(-50%);z-index:30;opacity:0;transition:opacity .9s;pointer-events:none;border-radius:6px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.7)}#memW.show{opacity:1}#memW img{display:block;width:100%;filter:sepia(.35) contrast(1.05) brightness(.95);animation:memKB 14s ease-out forwards}#memW .gr{position:absolute;inset:0;background-image:var(--grain);mix-blend-mode:overlay;opacity:.35;animation:memFl .18s steps(2) infinite}#memW .vg{position:absolute;inset:0;box-shadow:inset 0 0 70px 25px rgba(20,12,4,.8)}@keyframes memKB{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.12) translate(-2%,-1.5%)}}@keyframes memFl{0%{opacity:.28}50%{opacity:.4}}`;document.head.appendChild(st);
   w=document.createElement('div');w.id='memW';w.innerHTML='<img><div class="gr"></div><div class="vg"></div>';document.body.appendChild(w);
   const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),d=x.createImageData(160,160);for(let k=0;k<d.data.length;k+=4){const v=Math.random()*255;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}x.putImageData(d,0,0);w.style.setProperty('--grain',`url(${c.toDataURL()})`)}
  const im=w.querySelector('img');im.style.animation='none';im.offsetWidth;im.style.animation='';im.src='assets/mem'+i+'.webp';requestAnimationFrame(()=>w.classList.add('show'))}
function memHide(){const w=document.getElementById('memW');if(w)w.classList.remove('show')}
function note(f,v=.32){if(!AC||muted)return;const t=AC.currentTime,g=AC.createGain();g.connect(SFXG);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+1.6);
  for(const[ty,mul,a]of[['sine',1,1],['triangle',2,.25],['sine',3,.08]]){const o=AC.createOscillator(),q=AC.createGain();o.type=ty;o.frequency.value=f*mul;q.gain.value=a;o.connect(q).connect(g);o.start(t);o.stop(t+1.7)}}
const NOTES=[440,523.25,587.33,659.25,587.33,523.25,440];
const mill={id:'mill',title:'Мельничный омут',sub:'Песня, которую не допели',bg:'mill_out',W:1000,H:1000,k:2.4,dark:0.6,music:'explore',drain:0.55,heroScale:1.3,camZoom:0.8,
 camBias(A,vw){const G=A.G,H=A.hero;if(G.inside)return null;const px=1500;if(H.x<=px||H.y<700||H.y>2050)return null;return[H.x-Math.min(vw*0.32,H.x-px),H.y-80]},voices:voices(VM),
 preload:['mill_reeds','mill_in','mill_dry','dunya','dunya_idle','miller','miller_walk','lily','ribbon','ring','bead','oiljug','beam','petal','mem1','mem2','mem3','mem4'],
 goal:'Кто-то поёт у омута. Подойди ближе',start:[403,983],walk:[],
 itemDefs:{ribbon:{name:'лента',img:'ribbon'},ring:{name:'колечко',img:'ring'},beam:{name:'оглобля',img:'beam'},oil:{name:'масло',img:'oiljug'},bead:{name:'бусина',img:'bead'}},
 props:[{id:'dunya',img:'petal',alpha:0,x:705,y:445,h:260,tap:true,at:[803,423],when:'dshow',shadow:false},
   {id:'wheel',img:'petal',alpha:0,x:586,y:330,h:220,tap:true,at:[817,383],when:'out',shadow:false},
   {id:'lantern',img:'petal',alpha:0,x:275,y:420,h:120,tap:true,at:[300,520],when:'inside',shadow:false}],
 items:[{id:'ribbon',img:'ribbon',x:363,y:883,h:50,when:'ribok',noInv:true},
   {id:'ring',img:'ring',x:798,y:436,h:30,when:'ringok',noInv:true},
   {id:'beam',img:'beam',x:330,y:640,h:80,when:'beamin'},
   {id:'oil',img:'oiljug',x:763,y:575,h:55,when:'oilin'},
   ...[[497,830],[690,770],[963,570],[830,410],[863,643],[570,937],[970,357]].map((b,i)=>({id:'bead'+i,img:'bead',x:b[0],y:b[1],h:18,hidden:true,when:'beads',noInv:true}))],
 wisps:[[560,930],[930,520]],
 zones:[{id:'door',x:885,y:365,r:55,when:'out'},{id:'doorin',x:716,y:788,r:26,when:'inside'},{id:'exit',x:165,y:200,r:45,when:'bridge'},{id:'meet',x:760,y:470,r:120,when:'out',once:true}],
 lights:[],
 init(A){const G=A.G;SPK.dunya.name='Русалка';G.parts=G.parts||[];G.inside=false;A.set('out');A.set('dshow');G.spin=1;G.murk=1;G.beads=0;G.lit=0;G.dry=0;G.occA=0;
   A.say([m('h_m_start')])},
 walkFn(p,G){const g=G.inside?MI:MO;if(wkG(g,p[0],p[1]))return true;if(G.inside&&pip(p,MDOOR))return true;if(G.inside&&segD(p,[700*2.4,680*2.4],[735*2.4,800*2.4])<60)return true;if(!G.inside&&segD(p,[860*2.4,420*2.4],[886*2.4,350*2.4])<50)return true;
   if(!G.inside&&A_flag(G,'bridge')){for(let i=0;i<BRIDGE.length-1;i++){const a=[BRIDGE[i][0]*2.4,BRIDGE[i][1]*2.4],b=[BRIDGE[i+1][0]*2.4,BRIDGE[i+1][1]*2.4];if(segD(p,a,b)<70)return true}}return false},
 go(A,inside){const G=A.G;A.fadeOut(()=>{G.inside=inside;if(inside)A.joke('j6_3',1500);A.set('inside',inside);A.set('out',!inside);A.set('beamin',inside&&A.flag('wheelq'));A.set('oilin',inside&&A.flag('oilok'));A.LV.bg=inside?'mill_in':(G.dry>0.5?'mill_dry':'mill_out');
   const q=inside?A.P(700,690):A.P(860,420);A.warp(q[0],q[1]);A.buildGrid();if(!inside&&A.flag('finale')&&!G.fin)this.finale(A)})},
 zone(A,id){const G=A.G;if(id==='door'&&!G.fin)this.go(A,true);if(id==='doorin')this.go(A,false);
   if(id==='meet'&&!A.flag('met'))this.tap(A,'dunya');if(id==='exit')A.say([m('h_end')],()=>A.complete('Дуня свободна','Песня допета. Кувшинки довели тебя до сухой плотины, а за спиной над омутом ещё долго кружились белые лепестки.'))},
 tap(A,id){const G=A.G;
   if(id==='dunya'){const startLily=()=>{if(A.flag('lily')||A.flag('ribok'))return;A.joke('j6_1',2500);A.set('lily');G.lily={u:0};A.goal('Включи фонарь и иди рядом с кувшинкой вдоль берега')};
     const pr=A.prop('dunya');G.camFocus=[(pr.x+A.hero.x)/2,pr.y-120];const fin=f=>()=>{G.camFocus=null;f&&f()};
     if(!A.flag('met')){A.set('met');A.say([m('d1'),m('d2'),m('d_lily')],fin(startLily));return}
     const hint=A.flag('lampq')?'d_lamp':A.flag('beads')?'d_beads':A.flag('wheelq')?'d_wheel':'d_lily';A.say([m(hint)],fin(hint==='d_lily'?startLily:null));return}
   if(id==='wheel'){if(!A.flag('wheelq'))return A.toast('Старое колесо. Скрипит, мутит воду.');if(G.spin<1)return;
     if(!A.has('beam'))return A.toast('Голыми руками не остановить. Нужно чем-то застопорить.');
     A.say([m('h_bar')],()=>{A.take('beam');G.stop=true;A.sfx('groan',.7);const[wx,wy]=A.P(640,330);G.camFocus=[wx,wy];setTimeout(()=>{G.camFocus=null},4500)});return}
   if(id==='lantern'){if(!A.flag('lampq'))return A.toast('Старый фонарь. Пустой и холодный.');if(G.lit)return;
     if(!A.has('oil'))return A.toast('Фонарь пустой. Нужно масло.');
     A.say([m('h_oil')],()=>{A.take('oil');G.lit=0.01;A.sfx('pick',.8);setTimeout(()=>this.memory(A,4,[m('d_last')],()=>{A.set('finale');A.goal('Выйди к омуту')}),1500)})}},
 memory(A,i,lines,cb){memShow(i);A.say(lines,()=>{memHide();cb&&cb()})},
 pickup(A,id){const G=A.G;
   if(id==='ribbon'){G.lily=null;this.memory(A,1,[m('d_rib')],()=>{SPK.dunya.name='Дуня';A.set('wheelq');{const[wx,wy]=A.P(640,320);G.camFocus=[wx,wy]}A.say([m('d_wheel')],()=>{G.camFocus=null});A.goal('Останови колесо: найди в мельнице, чем его застопорить')})}
   if(id==='beam')A.toast('Тяжёлая оглобля. Пригодится для колеса.');
   if(id==='ring')this.memory(A,2,[m('d_ring')],()=>{A.set('beads');A.say([m('d_beads')]);A.goal('Собери бусы: прочёсывай берег фонарём (0 из 7)')});
   if(id.startsWith('bead')){A.joke('j6_2',1500);note(NOTES[G.beads]);G.beads++;A.goal(`Собери бусы: прочёсывай берег фонарём (${G.beads} из 7)`);
     if(G.beads===7){setTimeout(()=>{NOTES.forEach((f,k)=>setTimeout(()=>note(f,.25),k*380));setTimeout(()=>{A.music('dunya');this.memory(A,3,[m('d_song')],()=>{A.set('lampq');A.set('oilok');A.say([m('d_lamp')]);A.goal('Зажги фонарь в окне мельницы')})},2900)},500)}}},
 finale(A){const G=A.G;G.fin={t:0,ph:0};const d=A.P(883,372),t=A.P(820,430);G.mil={x:d[0],y:d[1],tx:t[0],ty:t[1],dist:0,moving:true};A.hero.path=[];G.camFocus=[(d[0]+A.P(640,0)[0])/2,d[1]];A.goal('')},
 update(A,dt){const G=A.G,H=A.hero;
   if(G.lily){const L=G.lily,n=LILY.length-1,u=Math.min(n,L.u),k=Math.floor(Math.min(n-1,u)),f=u-k,p=A.P(LILY[k][0]+(LILY[k+1][0]-LILY[k][0])*f,LILY[k][1]+(LILY[k+1][1]-LILY[k][1])*f);L.x=p[0];L.y=p[1];
     const dh=Math.hypot(H.x-p[0],H.y-p[1]),lit=G.lamp&&dh<340?1:Math.max(0,A.coneLight(p[0],p[1])*1.5);L.lit=lit;if(L.u<n&&lit>0.2)L.u+=dt*0.55;if(!G.lamp&&dh<340&&!G.saidLily){G.saidLily=true;A.toast('Включи фонарик — кувшинка поплывёт за светом',3000)}else if(!A.flag('ribok')){A.set('ribok');A.sfx('pick',.6);A.goal('Лента в камышах у берега')}}
   if(G.stop){G.spin=Math.max(0,G.spin-dt*0.6);if(G.spin===0){G.murk=Math.max(0,G.murk-dt*0.5);if(G.murk===0&&!A.flag('ringok')){A.set('ringok');A.goal('Что-то блестит на дне у берега');A.sfx('pick',.5)}}}
   G.wang=(G.wang||0)-dt*1.1*G.spin;
   if(G.lit&&G.lit<1)G.lit=Math.min(1,G.lit+dt*0.8);
   if(G.fin){const F=G.fin;F.t+=dt;const M=G.mil;
     if(M.moving){const dx=M.tx-M.x,dy=M.ty-M.y,dd=Math.hypot(dx,dy);if(dd<4){M.moving=false}else{const sp=55*dt;M.x+=dx/dd*sp;M.y+=dy/dd*sp;M.dist+=sp}}
     if(!M.moving&&F.ph===0){F.ph=1;A.say([m('p1'),m('d_end')],()=>{F.ph=2;F.t2=0;A.sfx('rise',.6)})}
     if(F.ph===2){F.t2+=dt;const pr=A.prop('dunya'),[x,y]=[pr.x,pr.y];if(F.t2<3.2&&Math.random()<dt*30)(G.petals=G.petals||[]).push({x:x+(Math.random()-.5)*120,y:y-60-Math.random()*200,vx:(Math.random()-.5)*40,vy:-40-Math.random()*60,g:-15,life:2.5,max:2.5,kind:'petal',s:1,rot:Math.random()*6});
       G.dry=Math.min(1,F.t2/3);if(F.t2>3.4&&F.ph===2){F.ph=3;A.set('dshow',false);A.LV.bg='mill_dry';A.LV.dark=0.55;A.say([m('p2')],()=>{A.give('ring');A.set('bridge');G.bridgeT=0;A.buildGrid();G.camFocus=null;A.goal('Иди по кувшинкам к плотине')})}}}
   if(A.flag('bridge'))G.bridgeT=Math.min(1,(G.bridgeT||0)+dt*0.6);
   if(G.petals){for(const p of G.petals){p.rot+=dt*2;p.vx+=Math.sin(p.rot)*8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}G.petals=G.petals.filter(p=>p.life>0)}},
 drawUnder(ctx,A,t){const G=A.G;
   if(G.inside){if(!G.roomDark){const c=document.createElement('canvas');c.width=c.height=600;const x=c.getContext('2d');x.filter='blur(14px)';x.fillStyle='rgba(3,5,9,0.93)';x.beginPath();x.rect(-40,-40,680,680);
       const R=[[150,300],[520,145],[955,340],[950,600],[820,640],[810,800],[660,800],[580,875],[200,575],[150,565]];x.moveTo(R[0][0]*0.6,R[0][1]*0.6);for(const q of R.slice(1))x.lineTo(q[0]*0.6,q[1]*0.6);x.closePath();x.fill('evenodd');G.roomDark=c}
     ctx.drawImage(G.roomDark,0,0,A.LV.W,A.LV.H);doorDark(ctx);return}
   if(G.dry>0&&G.dry<1){const im=A.img('mill_dry');if(A.ready(im)){ctx.globalAlpha=G.dry;ctx.drawImage(im,0,0,A.LV.W,A.LV.H);ctx.globalAlpha=1}}
   const[cx,cy]=A.P(592,275),rx=132,ry=200;
   {const sp=G.spin;ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);ctx.beginPath();ctx.arc(0,0,1.02,0,7);ctx.clip();
     ctx.fillStyle='rgba(14,11,9,0.45)';ctx.fillRect(-1.1,-1.1,2.2,2.2);ctx.rotate(G.wang||0);
     ctx.strokeStyle='rgba(70,52,36,0.95)';ctx.lineWidth=0.09;for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*0.12,Math.sin(a)*0.12);ctx.lineTo(Math.cos(a)*0.86,Math.sin(a)*0.86);ctx.stroke()}
     ctx.lineWidth=0.08;ctx.strokeStyle='rgba(84,64,44,0.95)';ctx.beginPath();ctx.arc(0,0,0.9,0,7);ctx.stroke();
     for(let i=0;i<14;i++){const a=i*Math.PI*2/14;ctx.save();ctx.rotate(a);ctx.fillStyle='rgba(58,42,28,0.95)';ctx.fillRect(0.8,-0.05,0.22,0.1);ctx.fillStyle='rgba(150,125,95,0.35)';ctx.fillRect(0.8,-0.05,0.22,0.025);ctx.restore()}
     ctx.fillStyle='rgba(60,45,30,1)';ctx.beginPath();ctx.arc(0,0,0.13,0,7);ctx.fill();ctx.restore();
     if(sp>0.02){for(let i=0;i<8;i++){const a=t*5+i*0.9,x=cx-rx*0.2+Math.sin(a)*rx*0.6,y=cy+ry*0.92-Math.abs(Math.cos(a))*30;ctx.fillStyle=`rgba(220,235,255,${0.5*sp})`;ctx.beginPath();ctx.arc(x,y,2.5+i%3,0,7);ctx.fill()}
}}
   if(G.murk>0.01){const[mx,my]=A.P(760,440),g=ctx.createRadialGradient(mx,my,10,mx,my,260);g.addColorStop(0,`rgba(62,52,34,${0.75*G.murk})`);g.addColorStop(1,'rgba(62,52,34,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(mx+Math.sin(t)*10,my,300,170,0,0,7);ctx.fill()}
   // окно мельницы: фонарь тёмный, пока его не зажгли
   const[wx,wy]=A.P(737,285);if(G.lit<0.5){const g=ctx.createRadialGradient(wx,wy,0,wx,wy,85);g.addColorStop(0,'rgba(8,10,14,.97)');g.addColorStop(.6,'rgba(8,10,14,.85)');g.addColorStop(1,'rgba(8,10,14,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(wx,wy,70,85,0,0,7);ctx.fill()}
   // мост из кувшинок
   if(A.flag('bridge')){const n=12;for(let i=0;i<n;i++){if(i/n>G.bridgeT)break;const u=i/(n-1)*(BRIDGE.length-1),k=Math.min(BRIDGE.length-2,Math.floor(u)),f=u-k,p=A.P(BRIDGE[k][0]+(BRIDGE[k+1][0]-BRIDGE[k][0])*f,BRIDGE[k][1]+(BRIDGE[k+1][1]-BRIDGE[k][1])*f);
     const im=A.img('lily');if(A.ready(im)){ctx.save();ctx.translate(p[0],p[1]+Math.sin(t*1.5+i)*3);ctx.rotate(i*0.7);const w=150;ctx.drawImage(im,-w/2,-w*0.38,w,w*0.76);ctx.restore()}
     ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],90);g.addColorStop(0,'rgba(200,255,230,.25)');g.addColorStop(1,'rgba(200,255,230,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],90,0,7);ctx.fill();ctx.restore()}}},
 sprites(list,A,t,ctx){const G=A.G;
   if(G.inside){if(!G.doorC)G.doorC=doorLayer(A);const H=A.hero;list.push({y:doorBase(H.x),f:()=>{if(G.doorC)ctx.drawImage(G.doorC,0,0,A.LV.W,A.LV.H)}});
     if(G.lit<0.5){const[lx,ly]=A.P(275,395);list.push({y:0,f:()=>{ctx.save();ctx.translate(lx,ly);ctx.scale(1,1.7);const g=ctx.createRadialGradient(0,0,0,0,0,90);g.addColorStop(0,'rgba(10,8,8,.75)');g.addColorStop(.7,'rgba(10,8,8,.45)');g.addColorStop(1,'rgba(10,8,8,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,90,0,7);ctx.fill();ctx.restore()}})}return}
   if(A.flag('dshow')){const pr=A.prop('dunya'),x=pr.x,y=pr.y+Math.sin(t*1.1)*3;let al=1;const F=G.fin;if(F&&F.ph===2)al=Math.max(0,1-F.t2/3);
     list.push({y:pr.y,f:()=>{const im=A.img('dunya_idle');if(!A.ready(im))return;const fi=Math.floor(t*6)%DI.n,sx=(fi%DI.cols)*DI.w,sy=Math.floor(fi/DI.cols)*DI.h,h=240,w=DI.w/DI.h*h,WL=0.66,top=y-WL*h;
       // над водой
       ctx.save();ctx.beginPath();ctx.rect(x-200,y-400,400,400);ctx.clip();ctx.globalAlpha=0.95*al;ctx.drawImage(im,sx,sy,DI.w,DI.h,x-w/2,top,w,h);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.1*al;ctx.drawImage(im,sx,sy,DI.w,DI.h,x-w/2,top,w,h);ctx.restore();
       // под водой: подол колышется, тает в глубине
       const sub=(1-WL)*h,st=3;for(let k=0;k<sub;k+=st){const u=k/sub,dx=Math.sin(t*2.6+k*0.14)*(2+u*5),srcY=sy+(WL*h+k)/h*DI.h;ctx.globalAlpha=al*0.5*(1-u)*(1-u);ctx.drawImage(im,sx,srcY,DI.w,st/h*DI.h,x-w/2+dx,y+k,w*(1+u*0.06),st+0.6)}
       ctx.globalAlpha=al;const g=ctx.createRadialGradient(x,y+sub*0.5,5,x,y+sub*0.5,w*0.7);g.addColorStop(0,'rgba(20,48,72,.45)');g.addColorStop(1,'rgba(20,48,72,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y+sub*0.45,w*0.7,sub*0.8,0,0,7);ctx.fill();
       // линия воды: блик и бегущие круги
       ctx.strokeStyle=`rgba(210,232,255,${0.55*al})`;ctx.lineWidth=2.2;ctx.beginPath();for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,rx=w*0.34+Math.sin(t*3+a*3)*2,ry=rx*0.28;const px=x+Math.cos(a)*rx,py=y+Math.sin(a)*ry;k?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke();
       for(let i=0;i<3;i++){const r=((t*0.45+i/3)%1),R=w*0.36+r*80;ctx.strokeStyle=`rgba(190,220,255,${0.32*(1-r)*al})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,R,R*0.28,0,0,7);ctx.stroke()}
       ctx.globalAlpha=1}})}
   if(G.lily&&G.lily.x){const L=G.lily;list.push({y:L.y,f:()=>{const im=A.img('lily');if(!A.ready(im))return;ctx.save();ctx.translate(L.x,L.y+Math.sin(t*2)*4);ctx.rotate(Math.sin(t*0.8)*0.2);const w=160;ctx.drawImage(im,-w/2,-w*0.5,w,w*0.76);ctx.restore();{const rd=A.img('mill_reeds');if(A.ready(rd))ctx.drawImage(rd,586*DF,813*DF,1162*DF,1061*DF)}if(L.lit<=0.2){const pu=0.5+0.5*Math.sin(t*4);ctx.save();ctx.strokeStyle=`rgba(255,240,190,${0.25+0.35*pu})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(L.x,L.y-8,95+pu*10,34+pu*4,0,0,7);ctx.stroke();ctx.restore()}
     if(L.lit>0.3){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(L.x,L.y,0,L.x,L.y,80);g.addColorStop(0,'rgba(255,250,210,.3)');g.addColorStop(1,'rgba(255,250,210,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(L.x,L.y,80,0,7);ctx.fill();ctx.restore()}}})}
   if(G.mil){const M=G.mil;list.push({y:M.y,f:()=>{A.shadow(M.x,M.y-3,34,10,.4);if(M.moving){const im=A.img('miller_walk');if(!A.ready(im))return;const fi=Math.floor(M.dist/9)%MW.n,sx=(fi%MW.cols)*MW.w,sy=Math.floor(fi/MW.cols)*MW.h,h=225,w=MW.w/MW.h*h;ctx.drawImage(im,sx,sy,MW.w,MW.h,M.x-MW.ax*w,M.y-h,w,h)}else A.sprite('miller',M.x,M.y,225,false)}})}
   for(const p of G.petals||[])list.push({y:p.y+400,f:()=>{const im=A.img('petal');if(!A.ready(im))return;ctx.save();ctx.globalAlpha=Math.min(1,p.life/p.max*1.5);ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.drawImage(im,-10,-7,20,14);ctx.restore()}})},
 holes(hole,A,t){const G=A.G;
   if(G.inside){if(G.lit>0){const[lx,ly]=A.P(275,410);hole(lx,ly,420*G.lit,0.8*G.lit)}return}
   if(A.flag('dshow')){const pr=A.prop('dunya');hole(pr.x,pr.y-120,220,.45)}
   if(G.lily&&G.lily.x)hole(G.lily.x,G.lily.y,110,.35);
   if(G.lit>0.5){const[wx,wy]=A.P(737,287);hole(wx,wy,260,.6)}
   if(G.mil)hole(G.mil.x,G.mil.y-120,200,.5);
   if(A.flag('bridge'))for(const b of BRIDGE){const p=A.P(b[0],b[1]);hole(p[0],p[1],130,.4*G.bridgeT)}},
 drawOver(ctx,A,t){const G=A.G;const lit=G.lit>0.5&&!G.inside?[A.P(737,287)]:G.inside&&G.lit>0?[A.P(275,410)]:[];
   for(const[x,y]of lit){ctx.save();ctx.globalCompositeOperation='lighter';const f=0.85+0.15*Math.sin(t*9),g=ctx.createRadialGradient(x,y,0,x,y,120);g.addColorStop(0,`rgba(255,200,110,${0.55*f})`);g.addColorStop(1,'rgba(255,170,70,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,120,0,7);ctx.fill();ctx.restore()}}};
const A_flag=(G,f)=>!!G.flags[f];

// ======================= 7. КАЛИНОВ МОСТ: ЗМЕЙ ГОРЫНЫЧ =======================
const ZM=unbits(__ZMAP__),ZB=__ZBODY__;
(()=>{const b=atob(ZM.hide),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ZM.hbits=u})();
const zbit=(bits,x,y)=>{const cx=Math.floor(x/ZM.C),cy=Math.floor(y/ZM.C);if(cx<0||cy<0||cx>=ZM.gw||cy>=ZM.gh)return 0;const i=cy*ZM.gw+cx;return (bits[i>>3]>>(7-(i&7)))&1};
let NOISE=null;
function noiseBuf(){if(NOISE||!AC)return NOISE;const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISE=b}
function zs(kind,v=1){const bz={clang:'hit',boom:'hit'}[kind];if(bz)buzz(bz);if(!AC||muted)return;const t=AC.currentTime,out=AC.createGain();out.connect(SFXG);out.gain.value=v;
  const nz=(dur,type,f0,f1,q,a,att=.02)=>{const s=AC.createBufferSource();s.buffer=noiseBuf();const f=AC.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+att);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+dur+.05)};
  const osc=(dur,type,f0,f1,a)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05)};
  if(kind==='roar'){nz(1.6,'bandpass',420,110,1.2,.9,.12);osc(1.5,'sawtooth',90,48,.35);osc(1.4,'square',61,40,.12)}
  if(kind==='wing'){nz(.28,'lowpass',500,140,.7,.7,.04)}
  if(kind==='fire'){nz(1.3,'bandpass',900,420,.6,.8,.25);nz(1.2,'lowpass',300,120,.5,.6,.2)}
  if(kind==='boom'){nz(.9,'lowpass',260,60,.8,1,.01);osc(.8,'sine',70,32,.7)}
  if(kind==='swish'){nz(.2,'highpass',1800,5200,.7,.55,.01)}
  if(kind==='clang'){for(const[f,a]of[[1250,.35],[2630,.22],[4120,.12]])osc(.7,'sine',f,f*0.98,a);nz(.08,'highpass',3000,6000,1,.4,.003)}
  if(kind==='hiss'){nz(1.4,'highpass',2500,1200,.5,.45,.1)}
  if(kind==='drum'){osc(.35,'sine',140,55,.9);nz(.12,'bandpass',900,300,1,.5,.003)}
  if(kind==='chime'){for(const[f,a]of[[880,.25],[1320,.18],[1760,.1]])osc(1.2,'sine',f,f,a)}
  if(kind==='puff'){nz(.5,'lowpass',1400,200,.7,.7,.02)}
  if(kind==='crow'){const seg=(d0,d,f0,f1,a)=>{const o=AC.createOscillator(),g=AC.createGain(),bp=AC.createBiquadFilter();o.type='sawtooth';bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=1.2;o.frequency.setValueAtTime(f0,t+d0);o.frequency.linearRampToValueAtTime(f1,t+d0+d);g.gain.setValueAtTime(0,t+d0);g.gain.linearRampToValueAtTime(a,t+d0+.04);g.gain.setValueAtTime(a,t+d0+d-.06);g.gain.linearRampToValueAtTime(0,t+d0+d);o.connect(bp);bp.connect(g);g.connect(out);o.start(t+d0);o.stop(t+d0+d+.05)};
    seg(0,.18,520,700,.5);seg(.2,.16,700,640,.5);seg(.38,.22,760,820,.55);seg(.62,.9,860,560,.6)}}
const ZH=[{rest:[430,505]},{rest:[500,470]},{rest:[570,505]}];
const ZSIL={};
const zmey={id:'zmey',title:'Калинов мост',sub:'Змей Горыныч сторожит переправу',bg:'zmey_bg',W:1000,H:1490,k:2.4,dark:0.55,music:'dark',drain:0.7,heroScale:1.12,camZoom:0.72,
 preload:['zbody','zwing_l','zwing_r','zhead','zhead_o','zneck','zfly','sword'],voices:['z_in1','z_in2','z_in3'],
 goal:'Найди меч-кладенец. Он блеснёт в свете фонаря, но свет видит и Змей',start:[880,1440],walk:[],
 itemDefs:{sword:{name:'меч-кладенец',img:'sword'}},
 items:[{id:'sword',img:'sword',x:352,y:1122,h:70,hidden:true}],
 props:[0,1,2].map(i=>({id:'h'+i,img:'petal',alpha:0,x:500,y:600,h:200,tap:true,at:[500,700],when:'hs'+i,shadow:false})),
 zones:[{id:'exit',x:500,y:330,r:70,when:'won'}],
 lights:[{x:120,y:600,r:230,a:.5,warm:true,flick:true},{x:300,y:640,r:200,a:.45,warm:true,flick:true},{x:720,y:640,r:200,a:.45,warm:true,flick:true},{x:900,y:600,r:230,a:.5,warm:true,flick:true}],
 init(A){const G=A.G;G.ph=1;G.fx=[];G.scorch=[];G.showHp=true;G.hp=G.maxHp=5;A.hpHud();G.hurtT=0;G.checkpoint=A.P(880,1440);
   G.fly={a:0,x:A.P(500,1100)[0],y:A.P(500,1100)[1],hgt:420,mode:'patrol',cd:3,ang:0};
   G.heads=ZH.map((h,i)=>({i,hp:3,st:'idle',t:0,x:0,y:0,alive:true,lean:0}));G.atkCD=2.5;
   // меч спрятан в одном из мест поля, далеко от старта
   const spots=[[352,1122],[740,1060],[770,1210],[90,1120],[210,1300]],snap=([x,y])=>{const C=ZM.C;let best=null,bd=1e9;for(let dy=-12;dy<=12;dy++)for(let dx=-12;dx<=12;dx++){const wx=x*2.4+dx*C,wy=y*2.4+dy*C;if(!zbit(ZM.bits,wx,wy))continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=[wx,wy]}}return best};
   const st=A.P(880,1440),cand=spots.map(snap).filter(q=>q&&Math.hypot(q[0]-st[0],q[1]-st[1])>900),pick=cand[Math.floor(Math.random()*cand.length)]||snap(spots[0]);
   const sw=G.items.find(i=>i.id==='sword');sw.x=pick[0];sw.y=pick[1];
   SPK.zmey={name:'Змей Горыныч',img:'zhead'};G.camFocus=[G.fly.x,G.fly.y-300];
   setTimeout(()=>{if(A.LV.id!=='zmey'||A.G!==G)return;zs('roar',.8);A.say([['zmey','z_in1','Кто посмел ступить на Калинов мост?!'],['zmey','z_in2','Человечишка! Да ещё со светящейся коробочкой… Ха-ха-ха!'],['zmey','z_in3','Ищи свой меч, ищи. А мы как раз проголодались.']],()=>{G.camFocus=null;A.toast('Змей видит свет фонарика. Выключай его, когда он рядом',4200);A.joke('j9_1',4600)})},700)},
 walkFn(p,G){if(G.ph===1&&p[1]<870*2.4)return false;if(G.ph===2&&p[1]<470*2.4)return false;if(G.ph===3&&p[1]<300*2.4)return false;
   if(zbit(ZM.bits,p[0],p[1]))return true;if(G.ph===3&&Math.abs(p[0]-1200)<200&&p[1]<900*2.4&&p[1]>290*2.4)return true;return false},
 hidden(A){const H=A.hero;return !!zbit(ZM.hbits,H.x,H.y)},
 hurt(A,fromX,fromY){const G=A.G,H=A.hero;if(G.hurtT>0||G.dead)return;G.hp--;G.hurtT=1.3;A.sfx('hurt');A.hpHud();G.shake=26;
   const dx=H.x-fromX,dy=H.y-fromY,d=Math.hypot(dx,dy)||1,bx=H.x+dx/d*90,by=H.y+dy/d*90;if(this.walkFn([bx,by],G)){H.x=bx;H.y=by}H.path=[];
   if(G.hp<=0){G.dead=true;A.buzz('lose');A.bark('z_dead','Ещё раз…',1800);A.fadeOut(()=>{G.hp=G.maxHp;A.hpHud();A.warp(...G.checkpoint);G.dead=false;G.hurtT=1.5;G.fx=[];for(const h of G.heads)if(h.alive){h.st='idle';h.t=0}A.set('hs0',false);A.set('hs1',false);A.set('hs2',false);if(G.fly){G.fly.mode='patrol';G.fly.cd=3}})}
   else A.bark('z_hit','Горячо!',900)},
 burst(A,x,y,n,kind,sp=1){const G=A.G;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(60+Math.random()*260)*sp;G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*0.5-(kind==='fire'?60:0),life:kind==='smoke'?1.6:0.7+Math.random()*0.5,max:1.2,s:kind==='spark'?3:kind==='smoke'?30:18+Math.random()*18,kind})}},
 pickup(A,id){if(id!=='sword')return;const G=A.G;A.joke('j9_2',2200);G.ph=1.5;A.goal('');A.toast('Меч-кладенец!',1800);zs('roar',1);G.shake=20;A.music('battle');
   const f=G.fly;f.mode='toBridge';f.t=0;f.sx=f.x;f.sy=f.y;G.camFocus=null},
 tap(A,id){const G=A.G;if(!id.startsWith('h'))return;const i=+id[1],h=G.heads[i];if(!h||h.st!=='stuck')return;
   const H=A.hero;if(Math.hypot(H.x-h.x,H.y-h.y)>300)return;if(G.swing&&G.swing.t<0.3)return;G.swing={t:0,i,hit:false};H.face=h.x<H.x?-1:1;zs('swish',.8)},
 headPos(A,i){const G=A.G,H=A.hero,h=G.heads[i],r=A.P(ZH[i].rest[0],ZH[i].rest[1]);return r},
 stump(A,i){const[bx,by]=A.P(500,405),bs=0.82,s=ZB.stumps[i];return[bx-ZB.W*bs/2+s[0]*bs,by-ZB.H*bs+s[1]*bs+(this.breath||0)]},
 update(A,dt){const G=A.G,H=A.hero,t=performance.now()/1000;G.hurtT=Math.max(0,G.hurtT-dt);this.breath=Math.sin(t*1.6)*4;
   // частицы
   for(const p of G.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.96;p.vy*=0.96;if(p.kind==='smoke'){p.vy-=20*dt;p.s+=30*dt}if(p.kind==='fire')p.vy-=40*dt;p.life-=dt}G.fx=G.fx.filter(p=>p.life>0);
   for(const sc of G.scorch)sc.a=Math.max(0,sc.a-dt*0.08);G.scorch=G.scorch.filter(s=>s.a>0);
   if(G.ph<2)this.updFly(A,dt,t);else this.updHeads(A,dt,t);
   if(G.swing){const S=G.swing;S.t+=dt;if(S.t>0.11&&!S.hit){S.hit=true;const h=G.heads[S.i];if(h.st==='stuck'){h.hp--;h.flash=1;G.shake=18;zs('clang',.9);this.burst(A,h.x,h.y-40,14,'spark',1.4);
       if(h.hp<=0){h.st='dead';h.alive=false;h.t=0;h.vx=(h.x<1200?-1:1)*(260+Math.random()*120);h.vy=-520;h.rot=0;A.set('hs'+S.i,false);zs('roar',.7);G.shake=34;this.burst(A,h.x,h.y,26,'fire',1.2);
         const left=G.heads.filter(q=>q.alive).length;A.toast(left?`Осталось голов: ${left}`:'Последняя голова!',1800);G.checkpoint=[H.x,H.y]}}}
     if(S.t>0.32)G.swing=null}},
 updFly(A,dt,t){const G=A.G,H=A.hero,f=G.fly;f.cd-=dt;
   const tick=Math.floor(t*2.4);if(tick!==f.wt){f.wt=tick;if(Math.hypot(f.x-H.x,f.y-H.y)<1400)zs('wing',.35)}
   if(f.mode==='patrol'){f.a+=dt*0.32;const[cx,cy]=A.P(500,1150),nx=cx+Math.sin(f.a)*820,ny=cy+Math.sin(f.a*2)*420;f.ang=Math.atan2(ny-f.y,nx-f.x);f.x=nx;f.y=ny;f.hgt+=(420-f.hgt)*dt;
     const hid=this.hidden(A),d=Math.hypot(f.x-H.x,f.y-H.y);G.hid=hid;
     if(hid&&!G.saidHide){G.saidHide=true;A.toast('Здесь, за укрытием, Змей тебя не видит',2600)}
     if(!hid&&f.cd<=0&&((G.lamp&&d<1350)||d<380)){f.mode='dive';f.t=0;f.tx=H.x;f.ty=H.y;f.sx=f.x;f.sy=f.y;zs('roar',.85);G.shake=10}}
   else if(f.mode==='dive'){f.t+=dt;const u=Math.min(1,f.t/1.25);if(f.t<0.35){f.tx=H.x;f.ty=H.y}f.x=f.sx+(f.tx-f.sx)*u*0.85;f.y=f.sy+(f.ty-180-f.sy)*u*0.85;f.hgt=420-200*u;f.ang=Math.atan2(f.ty-f.sy,f.tx-f.sx);
     if(f.t>=1.25){f.mode='climb';f.t=0;zs('fire',1);zs('boom',.6);G.shake=24;this.burst(A,f.tx,f.ty,40,'fire',1.3);this.burst(A,f.tx,f.ty,10,'smoke');G.scorch.push({x:f.tx,y:f.ty,r:190,a:1});
       if(Math.hypot(H.x-f.tx,H.y-f.ty)<175&&!this.hidden(A))this.hurt(A,f.tx,f.ty)}}
   else if(f.mode==='climb'){f.t+=dt;f.hgt=Math.min(420,220+f.t*260);f.a+=dt*0.32;const[cx,cy]=A.P(500,1150),nx=cx+Math.sin(f.a)*820,ny=cy+Math.sin(f.a*2)*420;f.x+=(nx-f.x)*Math.min(1,dt*1.5);f.y+=(ny-f.y)*Math.min(1,dt*1.5);f.ang=Math.atan2(ny-f.y,nx-f.x);if(f.t>1.4){f.mode='patrol';f.cd=2.6}}
   else if(f.mode==='toBridge'){f.t+=dt;const u=Math.min(1,f.t/2.6),e=u*u*(3-2*u),[bx,by]=A.P(500,330);f.x=f.sx+(bx-f.sx)*e;f.y=f.sy+(by-f.sy)*e;f.hgt=420-300*e;f.ang=Math.atan2(by-f.sy,bx-f.sx);G.camFocus=[(f.x+H.x)/2,(f.y-f.hgt+H.y)/2];
     if(u>=1){f.mode='landed';f.t=0;G.ph=2;G.landT=0;A.joke('j9_3',7000);zs('boom',1);zs('roar',1);G.shake=40;this.burst(A,bx,by,30,'smoke');this.burst(A,bx,by-40,20,'fire');G.camFocus=null;G.checkpoint=A.P(500,860);
       A.goal('Срази Змея! Уворачивайся от укусов и бей мечом застрявшую голову');setTimeout(()=>A.toast('Голова вонзилась в доски — тапни по ней, чтобы ударить',3500),1800)}}},
 updHeads(A,dt,t){const G=A.G,H=A.hero;G.landT=(G.landT||0)+dt;const alive=G.heads.filter(h=>h.alive);
   G.atkCD-=dt;const busy=G.heads.filter(h=>h.alive&&h.st!=='idle').length,maxBusy=alive.length===3?1:2;
   if(G.landT>1.6&&G.atkCD<=0&&busy<maxBusy&&!G.dead){const idle=alive.filter(h=>h.st==='idle');if(idle.length){const h=idle[Math.floor(Math.random()*idle.length)];
     const fire=Math.random()<(alive.length===1?0.45:0.35);h.st=fire?'aimF':'aimB';h.t=0;h.tx=H.x;h.ty=H.y;if(fire)zs('hiss',.6);
     G.atkCD=alive.length===3?2.3:alive.length===2?1.6:1.05}}
   for(const h of G.heads){const r=A.P(ZH[h.i].rest[0],ZH[h.i].rest[1]),sw=[Math.sin(t*1.3+h.i*2)*30,Math.cos(t*1.7+h.i)*16];h.flash=Math.max(0,(h.flash||0)-dt*4);h.t+=dt;
     const toward=(f)=>{const dx=H.x-r[0],dy=H.y-r[1],d=Math.hypot(dx,dy)||1;return[r[0]+dx/d*f,r[1]+dy/d*f]};
     if(h.st==='idle'){const[tx,ty]=toward(40);h.x+=(tx+sw[0]-h.x)*Math.min(1,dt*3);h.y+=(ty+sw[1]-h.y)*Math.min(1,dt*3);h.open=0}
     else if(h.st==='aimB'){if(h.t<0.55){h.tx=H.x;h.ty=H.y}const back=[r[0]-(h.tx-r[0])*0.18,r[1]-120];h.x+=(back[0]-h.x)*dt*5;h.y+=(back[1]-h.y)*dt*5;h.open=0.4;if(h.t>0.95){h.st='bite';h.t=0;h.sx=h.x;h.sy=h.y;zs('roar',.4)}}
     else if(h.st==='bite'){const u=Math.min(1,h.t/0.17);h.x=h.sx+(h.tx-h.sx)*u;h.y=h.sy+(h.ty-h.sy)*u;h.open=1;if(u>=1){h.st='stuck';h.t=0;G.shake=22;zs('boom',.7);this.burst(A,h.tx,h.ty,16,'smoke',0.6);this.burst(A,h.tx,h.ty,10,'spark');A.set('hs'+h.i);
         if(Math.hypot(H.x-h.tx,H.y-h.ty)<120)this.hurt(A,h.tx,h.ty)}}
     else if(h.st==='stuck'){h.open=0;h.x=h.tx+Math.sin(t*30)*(h.t<0.3?4:1.5);h.y=h.ty;const pr=A.prop('h'+h.i);if(pr){pr.x=h.x;pr.y=h.y+30;pr.at=[h.x+(H.x>h.x?130:-130),h.y+60]}
       if(h.t>2.1){h.st='back';h.t=0;A.set('hs'+h.i,false)}}
     else if(h.st==='aimF'){if(h.t<0.7){h.tx=H.x;h.ty=H.y}const[tx,ty]=toward(-30);h.x+=(tx-h.x)*dt*4;h.y+=(ty-60-h.y)*dt*4;h.open=Math.min(1,h.t/1.1);if(h.t>1.15){h.st='fire';h.t=0;zs('fire',1)}}
     else if(h.st==='fire'){h.open=1;const dx=h.tx-h.x,dy=h.ty-h.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
       for(let k=0;k<3;k++){const v=700+Math.random()*300,sp=(Math.random()-.5)*0.25;G.fx.push({x:h.x+ux*60,y:h.y+uy*60,vx:(ux+uy*sp)*v,vy:(uy-ux*sp)*v,life:0.55,max:0.55,s:26+Math.random()*20,kind:'fire'})}
       G.shake=Math.max(G.shake||0,6);const L=Math.min(1050,d+250),ex=h.x+ux*L,ey=h.y+uy*L;if(segD([H.x,H.y],[h.x,h.y],[ex,ey])<105&&h.t>0.15)this.hurt(A,h.x,h.y);
       if(Math.random()<dt*6)G.scorch.push({x:h.x+ux*L*Math.random(),y:h.y+uy*L*Math.random(),r:80,a:0.8});
       if(h.t>1.25){h.st='back';h.t=0}}
     else if(h.st==='back'){h.x+=(r[0]-h.x)*dt*4;h.y+=(r[1]-h.y)*dt*4;h.open=0;if(h.t>0.6)h.st='idle'}
     else if(h.st==='dead'){h.vy+=1300*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=dt*(h.vx>0?5:-5);if(!h.splash&&h.t>0.9){h.splash=true;this.burst(A,h.x,h.y,30,'fire',1.1);this.burst(A,h.x,h.y,12,'smoke');zs('hiss',.8)}}}
   if(!alive.length&&!G.fall){G.fall={t:0};A.goal('');zs('roar',1)}
   if(G.fall){const F=G.fall;F.t+=dt;G.shake=Math.max(G.shake||0,F.t<2.2?14:0);if(F.t>0.6&&F.t<2.4&&Math.random()<dt*14){const[bx,by]=A.P(500,330);this.burst(A,bx+(Math.random()-.5)*500,by-Math.random()*300,4,'fire');this.burst(A,bx,by,2,'smoke')}
     if(F.t>2.4&&!F.done){F.done=true;zs('boom',1);G.riverDim=1;G.ph=3;A.set('won');A.buildGrid();A.music('explore');
       A.goal('Мост свободен. Перейди на тот берег')}}
   if(G.riverDim)G.riverDim=Math.max(0,G.riverDim-dt*0.35)},
 zone(A,id){if(id==='exit')A.complete('Калинов мост','Змей Горыныч рухнул в Смородину, и огненная река на миг погасла. Мост пройден — впереди, за чёрным лесом, Тридевятое царство Кощея.')},
 camBias(A,vw,vh){const G=A.G,H=A.hero;if(G.ph>=2&&G.ph<3){const[bx,by]=A.P(500,330);return[(H.x*0.55+bx*0.45),(H.y*0.45+by*0.55)]}return null},
 drawUnder(ctx,A,t){const G=A.G;
   for(const s of G.scorch){const g=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r);g.addColorStop(0,`rgba(20,10,6,${0.6*s.a})`);g.addColorStop(.6,`rgba(120,40,10,${0.25*s.a})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(s.x,s.y,s.r,s.r*0.5,0,0,7);ctx.fill()}
   // предупреждения: куда ударит
   if(G.ph<2){const f=G.fly;if(f.mode==='dive'){const u=Math.min(1,f.t/1.25),R=175;ctx.save();ctx.translate(f.tx,f.ty);ctx.scale(1,0.5);ctx.fillStyle=`rgba(255,90,20,${0.12+0.25*u})`;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.strokeStyle=`rgba(255,170,60,${0.5+0.5*Math.sin(t*20)})`;ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,R*(1.4-0.4*u),0,7);ctx.stroke();ctx.restore()}
     // тень Змея
     const im=A.img('zfly');if(A.ready(im)&&f.mode!=='landed'){const sc=1.05,w=im.naturalWidth*sc,h=im.naturalHeight*sc;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.ang+Math.PI/2);ctx.scale(1+Math.sin(t*8)*0.05,0.55);ctx.globalAlpha=0.5;if(!ZSIL.c||ZSIL.src!==im){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#05070a';x.fillRect(0,0,c.width,c.height);ZSIL.c=c;ZSIL.src=im}ctx.drawImage(ZSIL.c,-w/2,-h/2,w,h);ctx.restore()}}
   else for(const h of G.heads){if(h.st==='aimB'){const u=Math.min(1,h.t/0.95);ctx.save();ctx.translate(h.tx,h.ty);ctx.scale(1,0.5);ctx.fillStyle=`rgba(255,60,30,${0.15+0.3*u})`;ctx.beginPath();ctx.arc(0,0,120,0,7);ctx.fill();ctx.strokeStyle=`rgba(255,140,60,${0.6+0.4*Math.sin(t*22)})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,120*(1.5-0.5*u),0,7);ctx.stroke();ctx.restore()}
     if(h.st==='aimF'){const dx=h.tx-h.x,dy=h.ty-h.y,d=Math.hypot(dx,dy)||1,L=Math.min(1050,d+250),u=Math.min(1,h.t/1.15);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.atan2(dy,dx));const g=ctx.createLinearGradient(0,0,L,0);g.addColorStop(0,`rgba(255,120,30,${0.35*u})`);g.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=g;ctx.fillRect(40,-100,L,200);ctx.strokeStyle=`rgba(255,170,70,${0.4*u*(0.6+0.4*Math.sin(t*18))})`;ctx.lineWidth=4;ctx.strokeRect(40,-100,L,200);ctx.restore()}}},
 sprites(list,A,t,ctx){const G=A.G,H=A.hero;
   // меч в руке героя
   if(A.has('sword')||G.ph>=1.5){list.push({y:H.y+0.6,f:()=>{const im=A.img('sword');if(!A.ready(im))return;const S=G.swing,face=H.face||1;let ang=-1.25+Math.sin(performance.now()/500)*0.05,off=0;if(S){const u=Math.min(1,S.t/0.22),e=1-(1-u)*(1-u);ang=-2.1+e*3.0;off=Math.sin(u*Math.PI)*40}
     ctx.save();ctx.translate(H.x+face*(24+off),H.y-88);ctx.scale(face,1);ctx.rotate(ang-Math.PI*0.75);const L=120;ctx.drawImage(im,-L*0.86,-L*0.14,L,L);ctx.restore();
     if(S&&S.t<0.24){ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(H.x+face*40,H.y-95);ctx.scale(face,1);const u=Math.min(1,S.t/0.22);ctx.strokeStyle=`rgba(190,225,255,${0.8*(1-u*0.6)})`;ctx.lineWidth=14;ctx.beginPath();ctx.arc(0,0,130,-2.4,-2.4+u*3.2);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle=`rgba(255,255,255,${0.9*(1-u)})`;ctx.beginPath();ctx.arc(0,0,138,-2.4,-2.4+u*3.2);ctx.stroke();ctx.restore()}}})}
   if(G.hurtT>0&&Math.floor(G.hurtT*12)%2===0)list.push({y:H.y+0.7,f:()=>{ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,80,40,.25)';ctx.beginPath();ctx.ellipse(H.x,H.y-90,60,100,0,0,7);ctx.fill();ctx.restore()}});
   if(G.ph<2)return;
   // туловище Змея
   const[bx,by]=A.P(500,405),bs=0.82,F=G.fall;let fall=0;if(F)fall=Math.min(1,F.t/2.4);if(F&&F.done)return;
   list.push({y:by,f:()=>{const land=Math.min(1,(G.landT||0)/0.6),al=(1-fall)*land,br=this.breath||0;ctx.save();ctx.globalAlpha=al;ctx.translate(bx,by+fall*120);ctx.rotate(fall*0.25*(Math.sin(t*20)*0.2+1));
     const flap=Math.sin(t*(F?9:2.2))*(F?0.35:0.12);for(const[n,p,side]of[['zwing_l',ZB.pl,-1],['zwing_r',ZB.pr,1]]){const im=A.img(n);if(!A.ready(im))continue;const box=side<0?ZB.wl:ZB.wr;ctx.save();const px=-ZB.W*bs/2+p[0]*bs,py=-ZB.H*bs+p[1]*bs+br;ctx.translate(px,py);ctx.rotate(side*flap);ctx.drawImage(im,(box[0]-p[0])*bs,(box[1]-p[1])*bs,(box[2]-box[0])*bs,(box[3]-box[1])*bs);ctx.restore()}
     const im=A.img('zbody');if(A.ready(im)){const sy=1+Math.sin(t*1.6)*0.012;ctx.save();ctx.scale(1,sy);ctx.drawImage(im,-ZB.W*bs/2,-ZB.H*bs,ZB.W*bs,ZB.H*bs);ctx.restore()}ctx.restore()}});
   // шеи и головы
   const nimg=A.img('zneck');if(A.ready(nimg)&&!G.npat)G.npat=ctx.createPattern(nimg,'repeat');
   for(const h of G.heads){const st=this.stump(A,h.i);if(h.st==='dead'){
       list.push({y:by+1,f:()=>{if(F&&F.done)return;ctx.save();ctx.globalAlpha=1-fall;ctx.fillStyle='rgba(40,30,22,1)';ctx.beginPath();ctx.ellipse(st[0],st[1],28,18,0,0,7);ctx.fill();ctx.restore();if(Math.random()<0.3)G.fx.push({x:st[0],y:st[1]-10,vx:(Math.random()-.5)*20,vy:-40,life:1.4,max:1.4,s:22,kind:'smoke'})}});
       if(h.y<A.P(0,900)[1]&&h.t<1.2)list.push({y:h.y,f:()=>{const im=A.img('zhead');if(!A.ready(im))return;ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.rot);ctx.globalAlpha=Math.max(0,1-h.t/1.2);const w=210,hh=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,-w/2,-hh/2,w,hh);ctx.restore()}});continue}
     const yS=h.y;list.push({y:Math.max(by+2,yS),f:()=>{if(F&&F.done)return;ctx.save();ctx.globalAlpha=1-fall;
       // шея — изогнутая труба с текстурой чешуи
       const side=h.i-1,mx=st[0]+(h.x-st[0])*0.45+side*110+Math.sin(t*1.2+h.i)*30,my=st[1]+(h.y-st[1])*0.3-40+Math.cos(t*1.5+h.i)*18,hx=h.x,hy=h.y-40,N=Math.max(26,Math.ceil((Math.hypot(mx-st[0],my-st[1])+Math.hypot(hx-mx,hy-my))/13));
       const P=u=>[(1-u)*(1-u)*st[0]+2*(1-u)*u*mx+u*u*hx,(1-u)*(1-u)*st[1]+2*(1-u)*u*my+u*u*hy];
       for(let k=0;k<=N;k++){const u=k/N,[x,y]=P(u),r=50-u*16;ctx.fillStyle='rgba(16,20,12,1)';ctx.beginPath();ctx.ellipse(x,y+3,r+4,r*0.9+4,0,0,7);ctx.fill()}
       for(let k=0;k<=N;k++){const u=k/N,[x,y]=P(u),r=50-u*16;ctx.fillStyle=G.npat||'#3a4a2a';ctx.beginPath();ctx.ellipse(x,y,r,r*0.9,0,0,7);ctx.fill();
         const g=ctx.createRadialGradient(x-r*0.3,y-r*0.3,2,x,y,r);g.addColorStop(0,'rgba(255,240,200,0.10)');g.addColorStop(1,'rgba(0,0,0,0.45)');ctx.fillStyle=g;ctx.fill()}
       for(let k=2;k<N;k+=3){const u=k/N,[x,y]=P(u),r=50-u*16;ctx.fillStyle='rgba(225,205,160,0.95)';ctx.beginPath();ctx.moveTo(x-7,y-r*0.7);ctx.lineTo(x,y-r*0.7-24);ctx.lineTo(x+7,y-r*0.7);ctx.fill()}
       const im=A.img(h.open>0.5?'zhead_o':'zhead');if(A.ready(im)){const w=220,hh=w*im.naturalHeight/im.naturalWidth,flip=h.x>H.x?-1:1,tilt=h.st==='stuck'?0.5*flip:h.st==='bite'?0.35*flip:0;ctx.save();ctx.translate(h.x,h.y-30);ctx.scale(flip,1);ctx.rotate(tilt*flip+(h.st==='aimB'?-0.25:0));ctx.drawImage(im,-w*0.45,-hh*0.55,w,hh);
         if(h.flash>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=h.flash*0.8;ctx.drawImage(im,-w*0.45,-hh*0.55,w,hh)}ctx.restore();
         if(h.open>0.05){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(h.x+flip*40,h.y-10,0,h.x+flip*40,h.y-10,90*h.open+20);g.addColorStop(0,`rgba(255,220,120,${0.7*h.open})`);g.addColorStop(1,'rgba(255,100,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(h.x+flip*40,h.y-10,110,0,7);ctx.fill();ctx.restore()}
         if(h.st==='stuck'){const pu=0.5+0.5*Math.sin(t*10);ctx.save();ctx.strokeStyle=`rgba(255,255,255,${0.35+0.4*pu})`;ctx.lineWidth=4;ctx.setLineDash([12,10]);ctx.beginPath();ctx.arc(h.x,h.y-30,120+pu*8,0,7);ctx.stroke();ctx.setLineDash([]);ctx.restore()}}
       ctx.restore()}})}},
 drawOver(ctx,A,t){const G=A.G;
   ctx.save();ctx.globalCompositeOperation='lighter';for(const p of G.fx){const a=Math.max(0,p.life/p.max);if(p.kind==='fire'){const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s);g.addColorStop(0,`rgba(255,230,140,${a})`);g.addColorStop(.5,`rgba(255,120,30,${a*0.7})`);g.addColorStop(1,'rgba(200,40,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}
     else if(p.kind==='spark'){ctx.fillStyle=`rgba(255,240,200,${a})`;ctx.fillRect(p.x-2,p.y-2,4,4)}}ctx.restore();
   for(const p of G.fx)if(p.kind==='smoke'){const a=Math.max(0,p.life/1.6)*0.35;ctx.fillStyle=`rgba(40,36,34,${a})`;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,7);ctx.fill()}
   if(G.ph<2){const f=G.fly,im=A.img('zfly');if(A.ready(im)&&f.mode!=='landed'){const w=im.naturalWidth*0.95,h=im.naturalHeight*0.95,fl=Math.sin(t*8);ctx.save();ctx.translate(f.x,f.y-f.hgt);ctx.rotate(f.ang+Math.PI/2);ctx.scale(1+fl*0.07,1-fl*0.03);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()}}
   if(G.riverDim>0){ctx.fillStyle=`rgba(0,0,0,${0.5*G.riverDim})`;const[,y0]=A.P(0,470),[,y1]=A.P(0,725);ctx.fillRect(0,y0,A.LV.W,y1-y0)}},
 holes(hole,A,t){const G=A.G;for(const p of G.fx)if(p.kind==='fire'&&Math.random()<0.5)hole(p.x,p.y,p.s*4,0.35*p.life/p.max);
   if(G.ph<2&&G.fly.mode==='dive')hole(G.fly.tx,G.fly.ty,220,0.3);
   if(G.ph>=2){for(const h of G.heads)if(h.alive){hole(h.x,h.y-30,170,0.4+0.4*(h.open||0))}const[bx,by]=A.P(500,250);hole(bx,by,500,0.35)}}};

// ======================= 7. SABBATH (Лысая гора) =======================
const SBM=unbits(__SBMAP__),SM=__SBMETA__;
const SBV={sb_h1:['hero','Ого… Костры, котёл, рогатые пляшут. Да тут шабаш ведьм!'],sb_h2:['hero','Маска! Надену — авось за своего сойду.'],sb_h3:['hero','Цветок папоротника! Говорят, он цветёт раз в году — в купальскую ночь.'],
  sb_h4:['hero','Ай! Маску сорвали!'],sb_h5:['hero','Петухи запели! Рассвет… Они исчезают!'],sb_w1:['hero','Фу-фу! Русским духом пахнет!'],sb_w2:['hero','Кто таков? А ну, покажи личико!'],sb_d1:['hero','Чужой! Чужой! Хватай его!'],sb_m1:['hero','В круг! Все в круг, пляшите!']};
const sbK=2.4,sbP=(x,y)=>[x*sbK,y*sbK];
function sheet(ctx,A,name,m,fi,x,y,h,flip,alpha=1){const im=A.img(name);if(!A.ready(im))return;const n=m.n,f=((fi%n)+n)%n,c=f%m.cols,r=Math.floor(f/m.cols),w=m.w/m.h*h;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(flip?-1:1,1);ctx.drawImage(im,c*m.w,r*m.h,m.w,m.h,-(m.ax??0.5)*w,-h,w,h);ctx.restore()}
const angD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// огонь: общий «пульс» для света
const fireK=(t,s)=>0.82+0.1*Math.sin(t*7.3+s)+0.06*Math.sin(t*17.1+s*2.3)+0.04*Math.sin(t*31+s*5);
const SB_FIRES=[{x:500,y:522,h:265,big:1},{x:282,y:396,h:105},{x:298,y:622,h:105},{x:722,y:620,h:105},{x:775,y:368,h:80,caul:1}];
const SB_COVER=[[205,495,58],[232,650,60],[345,760,55],[640,765,55],[795,555,55],[790,700,60],[425,250,42],[585,250,42]];
const SB_SMOKE=[[282,330,70],[298,556,70],[722,554,70],[775,300,95],[500,360,85]];
const SB_FL=[[300,775],[700,785],[200,565],[838,585],[345,285],[640,262],[738,412]];
const SB_GRASS=[[330,468],[258,560],[688,452],[765,472],[420,825],[598,835],[560,330],[392,332],[703,560],[455,610],[230,430]];
const SB_RING=[[500,705],[655,650],[700,505],[648,365],[500,318],[352,365],[300,505],[345,650]];
const sabbath={id:'sabbath',title:'Лысая гора',sub:'Купальская ночь и цветок папоротника',bg:'sb_bg',W:1000,H:1000,k:sbK,dark:0.8,music:'sabbath',drain:1.1,heroScale:1.12,camZoom:0.74,
 preload:['sb_old','sb_young','sb_devil','sb_goat','sb_stoker','sb_broom','sb_mistress','sb_hero_f','sb_hero_b','sb_fire','sb_grass','sb_fern_bud','sb_fern_bloom','sb_mask'],
 voices:Object.keys(SBV),goal:'Осмотрись',start:[500,962],walk:[],
 itemDefs:{mask:{name:'маска',img:'sb_mask'},fern:{name:'цветок папоротника',img:'sb_fern_bloom'}},
 items:[{id:'mask',img:'sb_mask',x:548,y:930,h:70,noInv:true}],
 zones:[{id:'exit',x:500,y:968,r:60,when:'won'}],
 init(A){const G=A.G,P=A.P;G.S=0;G.ph='intro';G.fl=0;G.fx=[];G.danceT=40;G.dance=null;G.alarm=null;G.cpSaid=false;G.said={};G.clock=0;
   const snap=(x,y)=>{const C=SBM.C;let best=[x*sbK,y*sbK],bd=1e9;for(let dy=-14;dy<=14;dy++)for(let dx=-14;dx<=14;dx++){const wx=x*sbK+dx*C,wy=y*sbK+dy*C;if(!wkG(SBM,wx,wy))continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=[wx,wy]}}return best};
   this.snap=snap;
   G.flowers=SB_FL.map(([x,y],i)=>{const[px,py]=snap(x,y);return{i,x:px,y:py,st:'closed',t:4+Math.random()*7+i*1.3,open:0,known:false,prog:0,got:false,last:i===6}});
   G.grass=SB_GRASS.map(([x,y],i)=>({x:x*sbK,y:y*sbK,ph:i*3.7,s:0.8+((i*37)%10)/25,flip:i%2}));
   const ring=SB_RING.map(p=>P(...p));
   const N=(id,img,o)=>Object.assign({id,img,fi:Math.random()*16,face:1,ang:Math.PI/2,q:0},o);
   G.sb=[N('old','old',{x:ring[0][0],y:ring[0][1],path:[ring[7],ring[0],ring[1],ring[0]],wp:1,sp:55,h:185,R:440,half:.55,smell:200,nat:-1,walk:1,fps:7}),
     N('young','young',{...(()=>{const[x,y]=P(392,440);return{x,y}})(),h:185,R:400,half:.6,smell:180,nat:1,fps:8,turnT:3,ang:Math.PI*0.25}),
     N('devil','devil',{x:ring[4][0],y:ring[4][1],path:ring,wp:5,sp:150,h:150,R:300,half:.5,smell:430,nat:-1,walk:1,fps:11}),
     N('goat','goat',{...(()=>{const[x,y]=P(728,560);return{x,y}})(),h:215,R:470,half:.42,smell:260,nat:1,fps:6,base:0.15}),
     N('stoker','stoker',{...(()=>{const[x,y]=P(712,352);return{x,y}})(),h:200,R:380,half:.6,smell:190,nat:1,fps:7,turnT:5,ang:Math.PI*0.6})];
   for(const n of G.sb){n.hx=n.x;n.hy=n.y;n.hwp=n.wp}
   G.broom=null;G.beam=null;G.cp=P(500,940);
   G.camFocus=P(500,600);setTimeout(()=>A.say([['hero','sb_h1',SBV.sb_h1[1]]],()=>{G.camFocus=null;A.goal('Надень маску — она лежит рядом');A.toast('Подними маску у тропы',2600)}),600)},
 walkFn(p,G){if(G.ph==='intro'&&p[1]<820*sbK)return false;return !!wkG(SBM,p[0],p[1])},
 pickup(A,id){if(id!=='mask')return;const G=A.G,H=A.hero;A.joke('j8_1',2600);zs('puff',.9);G.puff=1;
   G.skin={f:SM.hero_f,fi:'sb_hero_f',b:SM.hero_b,bi:'sb_hero_b',hs:1.06};A.bark('sb_h2',SBV.sb_h2[1],2600);
   setTimeout(()=>{G.ph='play';G.started=performance.now();A.buildGrid();this.hud(A);A.goal('Собери 7 цветков папоротника: 0 / 7');
     A.toast('Не свети фонарём при нечисти, не рви цветы у них на глазах и держись дыма — они чуют русский дух',5200)},1400)},
 hud(A){let e=document.getElementById('susp');if(!e){e=document.createElement('div');e.id='susp';e.innerHTML='<i class="eye"></i><b><s></s></b>';const st=document.createElement('style');st.textContent='#susp{position:fixed;top:calc(max(10px,env(safe-area-inset-top)) + 17px);right:66px;display:flex;align-items:center;gap:8px;z-index:12;pointer-events:none;padding:5px 10px;border-radius:20px;background:rgba(10,6,14,.55);transition:box-shadow .3s}#susp .eye{width:26px;height:16px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#111 0 3px,#e9d9a8 4px 6px,#3b2a14 7px);box-shadow:0 0 0 2px #e9d9a8 inset}#susp b{display:block;width:80px;height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}#susp s{display:block;height:100%;width:0;background:linear-gradient(90deg,#f2c14e,#e2552b,#ff2020);text-decoration:none}#susp.hot{box-shadow:0 0 18px rgba(255,40,30,.8)}#susp.calm .eye{transform:scaleY(.35)}';document.head.appendChild(st);document.body.appendChild(e)}
   const G=A.G;e.querySelector('s').style.width=Math.min(100,G.S)+'%';e.classList.toggle('hot',!!G.alarm||G.S>70);e.classList.toggle('calm',G.S<5&&!G.alarm)},
 inCirc(L,x,y){for(const[cx,cy,r]of L)if(Math.hypot(x-cx*sbK,(y-cy*sbK)*1.25)<r*sbK)return true;return false},
 seesCone(n,x,y){const d=Math.hypot(x-n.x,y-n.y);if(d>n.R)return 0;const a=Math.abs(angD(Math.atan2(y-n.y,x-n.x),n.ang));if(a>n.half)return 0;return 1-d/n.R*0.5},
 onTap(A,p){const G=A.G,D=G.dance,H=A.hero;if(!D||!D.inRing)return false;
   if(Math.hypot(p[0]-H.x,p[1]-H.y)>520){D.inRing=false;D.left=true;return false}
   const b=D.beats.find(b=>!b.done&&Math.abs(b.at-D.t)<0.32);if(b){b.done=true;b.ok=true;zs('drum',.9);G.fx.push({k:'ring',x:H.x,y:H.y-200,t:0});D.hits++}else{G.S=Math.min(100,G.S+12);A.toast('Не в такт!',900);zs('swish',.5)}return true},
 startDance(A){const G=A.G;A.joke('j8_2',4500);G.dance={t:0,dur:13,beats:Array.from({length:6},(_,i)=>({at:3+i*1.5,done:false})),inRing:false,hits:0,ang:0};A.bark('sb_m1',SBV.sb_m1[1],2600);zs('drum',1);
   A.goal(G.fl>=6?'Хоровод! Цветок у котла раскрылся — беги к нему, пока все пляшут':'Хоровод! Встань в круг у большого костра и тапай в такт');const c=G.flowers[6];if(c&&G.fl>=6){c.st='open';c.t=13;zs('chime',.5)}},
 endDance(A){const G=A.G,D=G.dance;G.dance=null;G.danceT=G.fl>=6?16:42+Math.random()*10;
   if(D.inRing||D.hits>0){const miss=D.beats.filter(b=>!b.ok).length;if(miss>2){G.S=Math.min(100,G.S+miss*6)}if(D.hits>=4){G.S=Math.max(0,G.S-25);A.toast('Сплясал как свой!',1600)}}
   A.goal(G.fl>=6?'Последний цветок — у котла. Жди следующего хоровода':`Собери 7 цветков папоротника: ${G.fl} / 7`);for(const n of G.sb){if(n.id==='young'||n.id==='devil'){n.x=n.hx;n.y=n.hy;n.wp=n.hwp}}},
 caught(A){const G=A.G;if(G.caughtF)return;G.caughtF=true;A.buzz('lose');A.bark('sb_h4',SBV.sb_h4[1],2200);zs('puff',.9);G.skin=null;
   A.fadeOut(()=>{A.warp(...G.cp);G.S=0;G.alarm=null;G.dance=null;G.danceT=30;for(const n of G.sb){n.x=n.hx;n.y=n.hy;n.wp=n.hwp;n.q=0}if(G.broom)G.broom.a=0;
     G.skin={f:SM.hero_f,fi:'sb_hero_f',b:SM.hero_b,bi:'sb_hero_b',hs:1.06};G.caughtF=false;A.toast('Маску подобрал. Цветы при тебе',2400)},500)},
 update(A,dt){const G=A.G,H=A.hero,t=performance.now()/1000,P=A.P;G.clock+=dt;
   for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<0.8);G.puff=Math.max(0,(G.puff||0)-dt*1.2);
   for(const n of G.sb)n.fi+=dt*n.fps;
   if(G.ph==='intro'||G.ph==='end'){if(G.ph==='end')this.updEnd(A,dt,t);return}
   const cover=this.inCirc(SB_COVER,H.x,H.y),smoke=this.inCirc(SB_SMOKE,H.x,H.y);G.cover=cover;G.smoke=smoke;
   // контрольные точки у костров
   for(const f of SB_FIRES)if(!f.big&&!f.caul){const[fx,fy]=P(f.x,f.y);if(Math.hypot(H.x-fx,H.y-fy)<300){const c=this.snap(f.x,f.y+55);if(G.cp[0]!==c[0]||G.cp[1]!==c[1]){G.cp=c;if(!G.cpSaid){G.cpSaid=true;A.toast('Костёр: если поймают — вернёшься сюда',2200)}}}}
   // хоровод
   if(!G.alarm){G.danceT-=dt;if(!G.dance&&G.danceT<=0)this.startDance(A)}
   const D=G.dance,[bx,by]=P(500,505),RR=420;
   if(D){D.t+=dt;const dr=Math.hypot(H.x-bx,(H.y-by)*1.35);if(D.left&&Math.abs(dr-RR)>170)D.left=false;if(!D.inRing&&!D.left&&!H.path.length&&Math.abs(dr-RR)<150){D.inRing=true;D.ang=Math.atan2((H.y-by)*1.35,H.x-bx);H.path=[];A.toast('Тапай, когда круг сожмётся',1800)}
     if(D.inRing){D.ang+=dt*0.42;const nx=bx+Math.cos(D.ang)*RR,ny=by+Math.sin(D.ang)*RR/1.35;H.ang=Math.atan2(ny-H.y,nx-H.x);H.dist+=Math.hypot(nx-H.x,ny-H.y);H.x=nx;H.y=ny;H.path=[]}
     for(const b of D.beats)if(!b.done&&D.t>b.at+0.35){b.done=true;if(D.inRing){G.S=Math.min(100,G.S+8);A.toast('Сбился с такта',800)}}
     // танцующие кружат
     const dz=G.sb.filter(n=>n.id==='young'||n.id==='devil');dz.forEach((n,i)=>{const a=D.ang+Math.PI*(0.7+i*0.6)+(D.inRing?0:t*0.42);const tx=bx+Math.cos(a)*RR,ty=by+Math.sin(a)*RR/1.35;n.face=tx>n.x?1:-1;n.x+=(tx-n.x)*Math.min(1,dt*3);n.y+=(ty-n.y)*Math.min(1,dt*3)});
     if(D.t>=D.dur)this.endDance(A)}
   // нечисть
   let rise=0,src=[];for(const n of G.sb)n.q=Math.max(0,n.q-dt*0.6);
   for(const n of G.sb){const dancing=D&&(n.id==='young'||n.id==='devil');
     if(G.alarm&&n.chase){const sp=n.id==='devil'?230:n.id==='old'?120:165,dx=H.x-n.x,dy=H.y-n.y,d=Math.hypot(dx,dy)||1;const nx=n.x+dx/d*sp*dt,ny=n.y+dy/d*sp*dt;if(wkG(SBM,nx,ny)||!wkG(SBM,n.x,n.y)){n.x=nx;n.y=ny}else if(wkG(SBM,nx,n.y))n.x=nx;else if(wkG(SBM,n.x,ny))n.y=ny;n.ang=Math.atan2(dy,dx);n.face=dx>0?1:-1;n.fi+=dt*n.fps*0.6;if(d<62)this.caught(A);continue}
     if(dancing)continue;
     if(n.walk&&n.path){const tp=n.path[n.wp],dx=tp[0]-n.x,dy=tp[1]-n.y,d=Math.hypot(dx,dy);if(d<10){n.wp=(n.wp+1)%n.path.length}else{n.x+=dx/d*n.sp*dt;n.y+=dy/d*n.sp*dt;const a=Math.atan2(dy,dx);n.ang+=angD(a,n.ang)*Math.min(1,dt*5);n.face=dx>0?1:-1}}
     else if(n.id==='goat'){n.ang=n.base+Math.sin(G.clock*0.75)*1.05}
     else if(n.turnT!==undefined){n.turnT-=dt;if(n.turnT<=0){n.turnT=3.5+Math.random()*3;n.ang=n.id==='stoker'?(n.ang>Math.PI*0.9?Math.PI*0.45:Math.PI*1.05):(Math.random()*Math.PI*2);n.face=Math.cos(n.ang)>0?1:-1}}
     if(D)continue;
     const d=Math.hypot(H.x-n.x,H.y-n.y),vis=!cover&&this.seesCone(n,H.x,H.y);let r=0;
     if(G.lamp&&d<700&&!cover){r+=24;if(!G.said.lamp){G.said.lamp=1;A.bark('sb_w2',SBV.sb_w2[1],2200)}}
     if(d<n.smell&&!smoke){r+=n.id==='devil'?18:11;if(!G.said['sm'+n.id]||G.clock-G.said['sm'+n.id]>14){G.said['sm'+n.id]=G.clock;A.bark('sb_w1',SBV.sb_w1[1],2000)}}
     if(G.picking&&vis)r+=70;
     if(r>0){n.q=1;rise+=r;src.push(n)}}
   // летающая ведьма и взгляд Хозяйки
   if(G.broom){const B=G.broom;B.a+=dt*0.26;const[cx,cy]=P(500,560);B.x=cx+Math.sin(B.a)*780;B.y=cy+Math.sin(B.a*1.7)*430;const vx=Math.cos(B.a)*780*0.26,vy=Math.cos(B.a*1.7)*1.7*430*0.26;B.face=vx>0?1:-1;B.sx=B.x+vx*0.9;B.sy=B.y+vy*0.9;
     if(!D&&!cover&&Math.hypot(H.x-B.sx,(H.y-B.sy)*1.6)<150){rise+=42;B.q=1}else B.q=Math.max(0,(B.q||0)-dt)}
   if(G.beam){const M=G.beam;M.t+=dt;M.ang=Math.PI/2+Math.sin(M.t*0.62)*0.95;const[ox,oy]=P(500,205);const a=Math.atan2(H.y-oy,H.x-ox),dd=Math.hypot(H.x-ox,H.y-oy);M.hit=!D&&!cover&&dd>120&&Math.abs(angD(a,M.ang))<0.085;if(M.hit)rise+=55}
   if(D&&!D.inRing&&D.t>3)rise+=9;
   if(rise>0)G.S=Math.min(100,G.S+rise*dt);else if(!G.alarm)G.S=Math.max(0,G.S-dt*7);
   // тревога
   if(!G.alarm&&G.S>=99){G.alarm={t:0,lost:0};A.bark('sb_d1',SBV.sb_d1[1],2400);zs('roar',.5);G.shake=10;for(const n of G.sb)n.chase=(n.id!=='stoker')&&Math.hypot(H.x-n.x,H.y-n.y)<1100;if(G.dance)this.endDance(A);A.goal('Тебя раскрыли! Скройся в дыму или за камнями')}
   if(G.alarm){const L=G.alarm;L.t+=dt;const hid=(cover||smoke);const near=G.sb.some(n=>n.chase&&Math.hypot(H.x-n.x,H.y-n.y)<260);L.lost=hid&&!near?L.lost+dt:Math.max(0,L.lost-dt*0.5);
     if(L.lost>2.5||L.t>25){G.alarm=null;G.S=55;for(const n of G.sb){n.chase=false;n.x=n.hx;n.y=n.hy;n.wp=n.hwp}A.toast('Потеряли след…',1800);A.goal(`Собери 7 цветков папоротника: ${G.fl} / 7`)}}
   // цветы
   G.picking=null;for(const f of G.flowers){if(f.got)continue;if(f.last&&G.fl<6)continue;
     if(!f.last){f.t-=dt;if(f.st==='closed'&&f.t<=0){f.st='open';f.t=8+Math.random()*2}else if(f.st==='open'&&f.t<=0){f.st='closed';if(f.known&&Math.hypot(A.hero.x-f.x,A.hero.y-f.y)<500)A.joke('j8_3',300);f.t=7+Math.random()*7}}
     else if(f.st==='open'&&!G.dance){f.st='closed'}
     f.open+=((f.st==='open'?1:0)-f.open)*Math.min(1,dt*2.5);
     if(!f.known&&A.coneLight(f.x,f.y-20)>0.3){f.known=true;if(!G.said.bud){G.said.bud=1;A.toast('Бутон папоротника. Он раскроется — тогда и рви',2600)}}
     if(f.st==='open'&&!f.seenOpen){f.seenOpen=true;if(!G.said.h3){G.said.h3=1;A.bark('sb_h3',SBV.sb_h3[1],3200)}}
     const near=Math.hypot(H.x-f.x,H.y-f.y)<120;if(near&&f.st==='open'&&!H.path.length&&!G.alarm){G.picking=f;f.prog+=dt/1.5;if(f.prog>=1)this.pick(A,f)}else f.prog=Math.max(0,f.prog-dt*2)}
   this.hud(A)},
 pick(A,f){const G=A.G;f.got=true;G.fl++;zs('chime',.8);G.fx.push({k:'burst',x:f.x,y:f.y-30,t:0});A.goal(`Собери 7 цветков папоротника: ${G.fl} / 7`);
   if(G.fl===3){const[x,y]=A.P(500,560);G.broom={a:0,x,y,face:1};A.toast('Над поляной кружит ведьма на метле. Не попадайся в пятно её взгляда',3600)}
   if(G.fl===5){G.beam={t:0,ang:Math.PI/2};zs('hiss',.6);A.toast('Хозяйка шабаша открыла глаза. Прячься от её взгляда за камнями',3600)}
   if(G.fl===6){G.danceT=Math.min(G.danceT,10);const c=G.flowers[6];c.known=true;G.camFocus=[c.x,c.y-60];setTimeout(()=>{G.camFocus=null},2600);A.goal('Последний цветок — у котла. Жди хоровода');A.toast('Последний цветок — у котла (справа вверху). Он раскроется во время хоровода: пока все пляшут, беги к нему',5200)}
   if(G.fl>=7)this.finish(A)},
 finish(A){const G=A.G;G.ph='end';G.endT=0;G.alarm=null;G.dance=null;G.S=0;A.goal('');setTimeout(()=>{zs('crow',1)},700);setTimeout(()=>A.bark('sb_h5',SBV.sb_h5[1],3000),2200);A.music(null)},
 updEnd(A,dt,t){const G=A.G;G.endT+=dt;if(G.endT>5&&!G.flags.won){A.set('won');A.goal('Рассвет. Возвращайся по тропе вниз');A.toast('Цветы освещают дорогу',2400)}this.hud(A)},
 zone(A,id){if(id==='exit')A.complete('Лысая гора','Пропел петух — и шабаш рассыпался дымом. Семь огненных цветков папоротника светятся в ладонях: говорят, кто их найдёт, тому откроются любые клады и тайные тропы. Даже тропа в Кощеево царство.')},
 camBias(A){return null},
 endFade(G){return G.ph==='end'?Math.min(1,G.endT/3.5):0},
 drawUnder(ctx,A,t){const G=A.G,ef=this.endFade(G);
   // отсветы костров на земле
   ctx.save();ctx.globalCompositeOperation='lighter';for(const f of SB_FIRES){const[x,y]=A.P(f.x,f.y),k=fireK(t,f.x)*(1-ef*0.8),r=(f.big?620:280);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,140,50,${0.22*k})`);g.addColorStop(.5,`rgba(220,80,20,${0.09*k})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.save();ctx.translate(x,y);ctx.scale(1,0.62);ctx.translate(-x,-y);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}ctx.restore();
   if(G.ph==='intro'||G.ph==='end')return;
   // конусы взгляда
   for(const n of G.sb){if(G.dance&&(n.id==='young'||n.id==='devil'))continue;if(G.dance)continue;const hit=n.q>0.5;ctx.save();ctx.translate(n.x,n.y);ctx.scale(1,0.62);const g=ctx.createRadialGradient(0,0,10,0,0,n.R);g.addColorStop(0,`rgba(255,40,30,${hit?0.42:0.26})`);g.addColorStop(1,'rgba(255,40,30,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,n.R,n.ang-n.half,n.ang+n.half);ctx.closePath();ctx.fill();ctx.restore()}
   // хоровод: круг
   if(G.dance){const[bx,by]=A.P(500,505),D=G.dance;ctx.save();ctx.translate(bx,by);ctx.scale(1,1/1.35);ctx.strokeStyle=`rgba(255,210,120,${D.inRing?0.25:0.5+0.3*Math.sin(t*6)})`;ctx.lineWidth=10;ctx.setLineDash([30,22]);ctx.lineDashOffset=-t*60;ctx.beginPath();ctx.arc(0,0,420,0,7);ctx.stroke();ctx.restore()}
   // пятно взгляда ведьмы на метле
   if(G.broom){const B=G.broom;ctx.save();ctx.translate(B.sx,B.sy);ctx.scale(1,0.62);const g=ctx.createRadialGradient(0,0,0,0,0,150);g.addColorStop(0,`rgba(170,255,120,${0.22+(B.q||0)*0.2})`);g.addColorStop(1,'rgba(120,255,90,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,150,0,7);ctx.fill();ctx.restore();
     ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(B.x,B.y,70,18,0,0,7);ctx.fill()}
   if(G.beam){const M=G.beam,[ox,oy]=A.P(500,186);ctx.save();ctx.translate(ox,oy);ctx.rotate(M.ang);const L=2300,g=ctx.createLinearGradient(0,0,L,0);g.addColorStop(0,`rgba(120,255,170,${M.hit?0.45:0.25})`);g.addColorStop(1,'rgba(120,255,170,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(L,-L*0.085);ctx.lineTo(L,L*0.085);ctx.closePath();ctx.fill();ctx.restore()}},
 sprites(list,A,t,ctx){const G=A.G,H=A.hero,ef=this.endFade(G),al=1-ef;
   // трава
   for(const g of G.grass)list.push({y:g.y,f:()=>sheet(ctx,A,'sb_grass',SM.grass,Math.floor(t*7+g.ph),g.x,g.y+6,78*g.s,g.flip)});
   // костры
   for(const f of SB_FIRES){const[x,y]=A.P(f.x,f.y);list.push({y:y+(f.big?40:10),f:()=>{const k=fireK(t,f.x),h=f.h*sbK*(1-ef*0.85)*(0.94+0.06*k);if(h<4)return;ctx.save();ctx.globalCompositeOperation='lighter';sheet(ctx,A,'sb_fire',{...SM.fire,ax:0.5},Math.floor(t*12+f.x),x,y+h*0.06,h,f.x%2>0.5);ctx.restore()}})}
   // цветы
   for(const f of G.flowers){if(f.got||(f.last&&G.fl<6))continue;list.push({y:f.y,f:()=>{const lit=A.coneLight(f.x,f.y-20),ab=Math.max(f.known?0.4:0.05,Math.min(1,lit*1.4))*(1-f.open);
       if(ab>0.02){A.shadow(f.x,f.y,20,6,.25*ab);const im=A.img('sb_fern_bud');if(A.ready(im)){const h=74,w=im.naturalWidth/im.naturalHeight*h;ctx.save();ctx.globalAlpha=ab;ctx.drawImage(im,f.x-w/2,f.y-h,w,h);ctx.restore()}}
       if(f.open>0.02){const im=A.img('sb_fern_bloom');if(A.ready(im)){const h=84*(0.8+0.2*f.open),w=im.naturalWidth/im.naturalHeight*h;ctx.save();ctx.globalAlpha=f.open;ctx.drawImage(im,f.x-w/2,f.y-h,w,h);ctx.restore()}}}})}
   // нечисть
   const names={old:'sb_old',young:'sb_young',devil:'sb_devil',goat:'sb_goat',stoker:'sb_stoker'};
   for(const n of G.sb){list.push({y:n.y,f:()=>{if(al<=0.01)return;A.shadow(n.x,n.y-2,n.h*0.2,n.h*0.06,.4*al);const flip=n.nat<0?n.face>0:n.face<0;let fi=Math.floor(n.fi);
       if(n.id==='goat'){const ph=(Math.sin(G.clock*0.75)+1)/2;fi=Math.round(ph*7)}
       ctx.save();if(ef>0){ctx.globalAlpha=al;ctx.filter=`blur(${ef*6}px)`}sheet(ctx,A,names[n.id],SM[n.id],fi,n.x,n.y,n.h,flip,al);ctx.restore()}})}
   // Хозяйка на троне
   {const[x,y]=A.P(500,262);list.push({y:y-5,f:()=>{if(al<=0.01)return;sheet(ctx,A,'sb_mistress',SM.mistress,Math.floor(t*6),x,y,470,false,al)}})}
   if(G.broom){const B=G.broom;list.push({y:B.y+400,f:()=>{if(al<=0.01)return;const bob=Math.sin(t*2.4)*14;sheet(ctx,A,'sb_broom',SM.broom,Math.floor(t*9),B.x,B.y-330+bob,175,B.face<0,al)}})}},
 drawOver(ctx,A,t){const G=A.G,H=A.hero;
   // дым над кострами и котлом
   for(const[x,y,r]of SB_SMOKE){const X=x*sbK,Y=y*sbK;for(let i=0;i<4;i++){const u=((t*0.12+i/4+x*0.01)%1),yy=Y+30-u*220,xx=X+Math.sin(t*0.7+i*2+x)*40*u,rr=r*sbK*(0.55+u*0.6);const g=ctx.createRadialGradient(xx,yy,0,xx,yy,rr);g.addColorStop(0,`rgba(70,64,72,${0.22*(1-u)})`);g.addColorStop(1,'rgba(60,56,64,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(xx,yy,rr,0,7);ctx.fill()}}
   // индикаторы ? !
   if(G.ph==='play'){ctx.save();ctx.textAlign='center';ctx.font='bold 76px Georgia,serif';for(const n of G.sb){const ch=G.alarm&&n.chase?'!':n.q>0.4?(G.S>70?'!':'?'):'';if(!ch)continue;const y=n.y-n.h-30+Math.sin(t*8)*5;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(ch,n.x+3,y+3);ctx.fillStyle=ch==='!'?'#ff4a2a':'#ffd36a';ctx.fillText(ch,n.x,y)}
     if(G.broom&&G.broom.q>0.4){const B=G.broom;ctx.fillStyle='#ffd36a';ctx.fillText('?',B.x,B.y-450)}ctx.restore()}
   // прогресс срывания
   if(G.picking){const f=G.picking;ctx.save();ctx.strokeStyle='rgba(255,230,150,.9)';ctx.lineWidth=7;ctx.beginPath();ctx.arc(f.x,f.y-120,26,-Math.PI/2,-Math.PI/2+f.prog*Math.PI*2);ctx.stroke();ctx.strokeStyle='rgba(255,230,150,.25)';ctx.beginPath();ctx.arc(f.x,f.y-120,26,0,7);ctx.stroke();ctx.restore()}
   // ритм хоровода
   const D=G.dance;if(D&&D.inRing){const nb=D.beats.find(b=>!b.done&&b.at-D.t<1.1);const cx=H.x,cy=H.y-230;ctx.save();ctx.strokeStyle='rgba(255,230,160,.85)';ctx.lineWidth=6;ctx.beginPath();ctx.arc(cx,cy,26,0,7);ctx.stroke();
     if(nb){const u=Math.max(0,(nb.at-D.t)/1.1);ctx.strokeStyle=`rgba(255,160,60,${1-u*0.6})`;ctx.lineWidth=8;ctx.beginPath();ctx.arc(cx,cy,26+u*90,0,7);ctx.stroke()}ctx.restore()}
   for(const f of G.fx){if(f.k==='ring'){const u=f.t/0.8;ctx.save();ctx.strokeStyle=`rgba(255,240,180,${1-u})`;ctx.lineWidth=6;ctx.beginPath();ctx.arc(f.x,f.y,26+u*60,0,7);ctx.stroke();ctx.restore()}}
   // пуф при надевании маски
   if(G.puff>0){ctx.save();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=40+(1-G.puff)*90;ctx.fillStyle=`rgba(200,190,170,${0.35*G.puff})`;ctx.beginPath();ctx.arc(H.x+Math.cos(a)*r,H.y-110+Math.sin(a)*r*0.6,34,0,7);ctx.fill()}ctx.restore()}
   // рассвет
   if(G.ph==='end'){const ef=this.endFade(G);ctx.save();ctx.globalAlpha=ef*0.35;ctx.fillStyle='#ffb98a';ctx.fillRect(0,0,A.LV.W,A.LV.H);ctx.restore()}},
 drawGlow(ctx,A,t){const G=A.G,ef=this.endFade(G);
   {const c=G.flowers&&G.flowers[6];if(c&&G.fl>=6&&!c.got&&c.open<0.5&&G.ph==='play'){const p=0.5+0.5*Math.sin(t*3),g=ctx.createRadialGradient(c.x,c.y-30,0,c.x,c.y-30,70);g.addColorStop(0,`rgba(255,170,80,${0.18+0.22*p})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y-30,70,0,7);ctx.fill()}}
   for(const f of SB_FIRES){const[x,y]=A.P(f.x,f.y),k=fireK(t,f.x)*(1-ef),r=f.big?320:140;if(k<=0.02)continue;const cy=y-r*0.4,g=ctx.createRadialGradient(x,cy,0,x,cy,r);g.addColorStop(0,`rgba(255,170,70,${0.28*k})`);g.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,cy,r,0,7);ctx.fill()}
   for(const f of G.flowers){if(f.got||(f.last&&G.fl<6))continue;const o=f.open;if(o<0.05)continue;const p=0.75+0.25*Math.sin(t*5+f.i),g=ctx.createRadialGradient(f.x,f.y-55,0,f.x,f.y-55,90);g.addColorStop(0,`rgba(255,220,120,${0.55*o*p})`);g.addColorStop(.4,`rgba(255,120,40,${0.25*o*p})`);g.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y-55,90,0,7);ctx.fill()}
   for(const f of G.fx)if(f.k==='burst'){const u=f.t/0.8,g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,40+u*160);g.addColorStop(0,`rgba(255,230,140,${0.8*(1-u)})`);g.addColorStop(1,'rgba(255,140,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,40+u*160,0,7);ctx.fill()}
   // глаза Хозяйки
   if(G.beam&&ef<1){const[x,y]=A.P(500,186);for(const dx of[-9,9]){const q=ctx.createRadialGradient(x+dx,y,0,x+dx,y,22);q.addColorStop(0,'rgba(170,255,190,.9)');q.addColorStop(1,'rgba(90,255,150,0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x+dx,y,22,0,7);ctx.fill()}}
   // собранные цветы в финале светят на тропе
   if(G.ph==='end'&&G.flags.won){for(let i=0;i<7;i++){const[x,y]=A.P(500+Math.sin(i*1.7)*30,560+i*55),p=0.7+0.3*Math.sin(t*4+i),g=ctx.createRadialGradient(x,y,0,x,y,70);g.addColorStop(0,`rgba(255,200,110,${0.35*p})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,70,0,7);ctx.fill()}}},
 holes(hole,A,t){const G=A.G,ef=this.endFade(G);
   for(const f of SB_FIRES){const[x,y]=A.P(f.x,f.y),k=fireK(t,f.x)*(1-ef);if(k<=0.02)continue;hole(x,y-(f.big?140:50),(f.big?900:380)*(0.92+0.08*k),(f.big?0.85:0.6)*k,0.75)}
   for(const f of G.flowers)if(!f.got&&f.open>0.05)hole(f.x,f.y-40,170,0.55*f.open);
   if(G.beam&&ef<1){const[x,y]=A.P(500,186);hole(x,y,200,0.4)}
   if(ef>0)hole(A.hero.x,A.hero.y,3000,0.75*ef)}};

// ======================= 8. ИЗБА С ЧЕРТЯМИ: ДУРАК =======================
const CDM=__CARDS__;
const DV=[{id:'dv1',name:'Бесёнок',img:'durak_dv1',h:600,lines:{in:['d1_in','Хи-хи-хи! Гость! Гость пришёл! Сыграешь с нами в дурака? А проиграешь — у нас останешься!'],win:['d1_win','Хи-хи-хи! Дурак! Дурак! Ещё разок, ещё разок!'],lose:['d1_lose','Ай-ай-ай! Нечестно! Нечестно! Сейчас старшего позову!'],take:['d1_take','Ой-ой-ой! Беру, беру!']}},
  {id:'dv2',name:'Чёрт-картёжник',img:'durak_dv2',h:680,lines:{in:['d2_in','Хе-хе-хе... Бесёнок-то слабоват. А со мной, голубчик, так легко не выйдет.'],win:['d2_win','Хе-хе-хе! В дураках остался, голубчик! Ещё партейку?'],lose:['d2_lose','Ш-ш-ш... Ловок, ловок. Ну, держись теперь — сам хозяин идёт!'],take:['d2_take','Тьфу ты! Беру...']}},
  {id:'dv3',name:'Хозяин нечисти',img:'durak_dv3',h:760,lines:{in:['d3_in','Ха-ха-ха! Кто тут моих чертенят обижает? Сыграем, человечек. В последний раз.'],win:['d3_win','Ха-ха-ха! Дурачок! Раздавай ещё!'],lose:['d3_lose','Не-е-ет! А тут ещё и петухи скоро... Уходим! В печь, все в печь!'],take:['d3_take','Хм-м... Беру.']}}];
const SUITN=['жёлуди','бубенцы','листья','сердечки'],RANKN={7:'семёрка',8:'восьмёрка',9:'девятка',10:'десятка',11:'валет',12:'дама',13:'король',14:'туз'};
const cName=c=>`${RANKN[c.r]} (${SUITN[c.s]})`;
// ---------- правила ----------
const beats=(d,a,T)=>(d.s===a.s&&d.r>a.r)||(d.s===T&&a.s!==T);
const cval=(c,T)=>c.r+(c.s===T?10:0);
function aiAttack(hand,lvl,st){if(lvl===0)return hand[Math.random()*hand.length|0];
  if(lvl===2&&!st.deck.length){const m=endSearch(st,'d');if(m)return m}
  const T=st.trump.s,non=hand.filter(c=>c.s!==T).sort((a,b)=>a.r-b.r);
  if(non.length){if(lvl===2){// старший черт ходит мастью, которой у игрока мало (по памяти о взятых картах)
      const known=st.known||[];const pref=non.find(c=>!known.some(k=>k.s===c.s&&beats(k,c,T)));if(pref&&pref.r<=12)return pref}
    return non[0]}
  return hand.slice().sort((a,b)=>a.r-b.r)[0]}
function aiDefend(hand,a,lvl,st){const T=st.trump.s,ok=hand.filter(c=>beats(c,a,T));if(!ok.length)return null;
  if(lvl===0)return Math.random()<0.65?ok[Math.random()*ok.length|0]:null;
  if(lvl===2&&!st.deck.length){const m=endSearch(st,'d',a);if(m!==undefined)return m}
  const same=ok.filter(c=>c.s!==T).sort((x,y)=>x.r-y.r);if(same.length)return same[0];
  const tr=ok.sort((x,y)=>x.r-y.r);const late=st.deck.length<=(lvl===2?8:4);
  if(a.r>=12||late||hand.length>=7)return tr[0];if(lvl===2&&a.r>=11)return tr[0];return null}
// полный перебор в эндшпиле (колода пуста — карты соперника известны)
function endSearch(st,mode,att){const T=st.trump.s,memo=new Map();let nodes=0;
  const K=h=>h.map(c=>c.s*20+c.r).sort((a,b)=>a-b).join('.');
  const term=(A,D)=>!A.length&&!D.length?0:!A.length?-1:!D.length?1:null;
  function turn(A,D,atk){const t=term(A,D);if(t!==null)return t;if(++nodes>40000)throw 0;const k='t'+K(A)+'|'+K(D)+atk;if(memo.has(k))return memo.get(k);
    const H=atk==='d'?D:A;let best=atk==='d'?-2:2;
    for(let i=0;i<H.length;i++){const c=H[i],nA=atk==='p'?A.filter((_,j)=>j!==i):A,nD=atk==='d'?D.filter((_,j)=>j!==i):D,v=defend(nA,nD,atk,c);best=atk==='d'?Math.max(best,v):Math.min(best,v)}
    memo.set(k,best);return best}
  function defend(A,D,atk,c){if(++nodes>40000)throw 0;const def=atk==='d'?'p':'d',H=def==='d'?D:A;
    let best=turn(def==='p'?A.concat([c]):A,def==='d'?D.concat([c]):D,atk);
    for(let i=0;i<H.length;i++){if(!beats(H[i],c,T))continue;const nA=def==='p'?A.filter((_,j)=>j!==i):A,nD=def==='d'?D.filter((_,j)=>j!==i):D,t=term(nA,nD),v=t!==null?t:turn(nA,nD,def);best=def==='d'?Math.max(best,v):Math.min(best,v)}
    return best}
  try{const A=st.hands.p,D=st.hands.d;
    if(att){let bestC=null,bv=turn(A,D.concat([att]),'p');for(let i=0;i<D.length;i++){if(!beats(D[i],att,T))continue;const nD=D.filter((_,j)=>j!==i),t=term(A,nD),v=t!==null?t:turn(A,nD,'d');if(v>bv){bv=v;bestC=D[i]}}return bestC}
    let bestC=D[0],bv=-3;for(let i=0;i<D.length;i++){const nD=D.filter((_,j)=>j!==i),v=defend(A,nD,'d',D[i]);if(v>bv){bv=v;bestC=D[i]}}return bestC}catch(e){return undefined}}
// подсказка для игрока
function hintAttack(st){const T=st.trump.s,h=st.hands.p,non=h.filter(c=>c.s!==T).sort((a,b)=>a.r-b.r);
  if(non.length)return{c:non[0],t:`Ходи ${cName(non[0])} — это самая младшая карта не козырной масти. Козыри побереги.`};
  const c=h.slice().sort((a,b)=>a.r-b.r)[0];return{c,t:`Остались одни козыри — ходи самым младшим: ${cName(c)}.`}}
function hintDefend(st,a){const T=st.trump.s,h=st.hands.p,ok=h.filter(c=>beats(c,a,T));
  if(!ok.length)return{c:null,t:'Покрыть нечем — нажми «Беру».'};
  const same=ok.filter(c=>c.s!==T).sort((x,y)=>x.r-y.r);if(same.length)return{c:same[0],t:`Покрой картой ${cName(same[0])} — она старше и той же масти.`};
  const tr=ok.sort((x,y)=>x.r-y.r)[0];if(a.r<=10&&st.deck.length>6&&h.length<7)return{c:null,alt:tr,t:`Можно покрыть козырем, но жалко тратить его на мелочь. Лучше взять — или покрой ${cName(tr)}, если не боишься.`};
  return{c:tr,t:`Покрой козырем: ${cName(tr)}.`}}

const durak={id:'durak',title:'Изба с чертями',sub:'Дурак при свечке',bg:'durak_bg',W:1000,H:1792,k:1,dark:0.42,music:'tavern',drain:0,camZoom:0.66,
 preload:['durak_dv1','durak_dv2','durak_dv3','cards'],voices:['d1_in','d1_win','d1_lose','d1_take','d2_in','d2_win','d2_lose','d2_take','d3_in','d3_win','d3_lose','d3_take','dh_1','dh_2'],
 goal:'',start:[500,2600],walk:[],
 lights:[{x:927,y:780,r:430,a:.7,warm:true,flick:true},{x:493,y:538,r:230,a:.5,warm:true,flick:true}],
 walkFn(){return false},
 camBias(){return[500,880]},
 init(A){const G=A.G;G.dv=-1;G.dvA=0;G.dvState='idle';G.dvT=0;G.cg=null;G.hint=store.get('durakHint',false);G.sleepT=0;
   this.ui(A);setTimeout(()=>A.say([['hero','dh_1','Изба пустая... Переночую тут, а утром пойду дальше.']],()=>this.night(A)),500)},
 night(A){const G=A.G;G.fade=1;A.toast('Полночь...',1800);A.sfx&&zs('boom',.6);setTimeout(()=>{G.fade=0;this.devilIn(A,0)},1800)},
 devilIn(A,i){const G=A.G,d=DV[i];G.dv=i;G.dvA=0;G.dvState='in';G.dvT=0;zs('puff',.9);G.shake=12;SPK[d.id]={name:d.name,img:d.img};
   setTimeout(()=>{if(A.LV.id!=='durak')return;const L=[[d.id,d.lines.in[0],d.lines.in[1]]];if(i===0)L.push(['hero','dh_2','Что?! Кто тут?.. Черти?! Ладно... в дурака я умею.']);A.say(L,()=>{this.newGame(A);if(i===0)A.joke('j7_1',1800);if(i===1)A.joke('j7_3',1800)})},900)},
 // ---------- интерфейс ----------
 ui(A){document.querySelectorAll('.lvui').forEach(e=>e.remove());const st=document.createElement('style');st.className='lvui';st.textContent=`
  body.cardmode #lamp,body.cardmode .bat,body.cardmode #goal{display:none!important}
  body.cardmode .dlg{z-index:20}body.cardmode .scr{z-index:25}
  #dk{position:fixed;inset:0;z-index:9;pointer-events:none;--cw:min(19vw,92px);--ch:calc(var(--cw)*1.5)}
  #dk .cd{position:absolute;width:var(--cw);height:var(--ch);left:0;top:0;border-radius:calc(var(--cw)*0.07);background-image:url(assets/cards.webp);background-repeat:no-repeat;box-shadow:0 3px 8px rgba(0,0,0,.55);transition:transform .38s cubic-bezier(.2,.8,.25,1),opacity .3s,filter .2s;will-change:transform;pointer-events:auto}
  #dk .cd.sm{}
  #dk .cd.hint{filter:drop-shadow(0 0 6px #ffd76a) drop-shadow(0 0 12px #ffb02a)}
  #dk .cd.ok{filter:drop-shadow(0 0 4px #9fe7ff)}
  #dk .cd.dim{filter:brightness(.6)}
  #dk .cd.shake{animation:cdsh .35s}
  @keyframes cdsh{25%{margin-left:-8px}75%{margin-left:8px}}
  #dk .bar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--ch) + 46px);display:flex;gap:10px;pointer-events:auto}
  #dk .msg{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--ch) + 92px);width:min(92vw,460px);text-align:center;color:#ffe6b0;font:15px/1.35 "PT Sans",sans-serif;text-shadow:0 1px 3px #000,0 0 8px #000;pointer-events:none}
  #dk .msg.h{background:rgba(30,20,8,.75);border:1px solid rgba(255,210,120,.45);border-radius:12px;padding:6px 10px}
  #dk .hintB{position:absolute;right:12px;top:calc(max(10px,env(safe-area-inset-top)) + 64px);pointer-events:auto;font-size:14px;padding:7px 12px}
  #dk .hintB.on{background:#ffd76a;color:#2a1a05}
  #dk .cnt{position:absolute;color:#ffe6b0;font:bold 14px "PT Sans",sans-serif;text-shadow:0 1px 3px #000}
  #dk .trumpL{position:absolute;color:#ffe6b0;font:12px "PT Sans",sans-serif;text-shadow:0 1px 3px #000}`;document.head.appendChild(st);
   let r=document.getElementById('dk');if(r)r.remove();r=document.createElement('div');r.id='dk';r.className='lvui';r.innerHTML='<div class="msg"></div><div class="bar"><button class="btn take" style="display:none">Беру</button></div><button class="btn alt hintB">💡 Подсказки</button><div class="cnt dcnt"></div><div class="cnt kcnt"></div><div class="trumpL"></div>';document.body.appendChild(r);document.body.classList.add('cardmode');
   const G=A.G;G.cel={};r.querySelector('.take').onclick=e=>{e.stopPropagation();this.pTake(A)};
   const hb=r.querySelector('.hintB');const upd=()=>{hb.classList.toggle('on',G.hint);hb.textContent=G.hint?'💡 Подсказки: вкл':'💡 Подсказки: выкл'};upd();hb.onclick=e=>{e.stopPropagation();G.hint=!G.hint;store.set('durakHint',G.hint);upd();this.render(A)};
   const obs=setInterval(()=>{if(A.LV.id!=='durak'||!document.getElementById('dk')){clearInterval(obs);document.body.classList.remove('cardmode');document.querySelectorAll('.lvui').forEach(e=>e.remove())}},500)},
 cardEl(A,c){const G=A.G,id=c?c.id:'x';let e=G.cel[id];if(!e){e=document.createElement('div');e.className='cd';document.getElementById('dk').appendChild(e);G.cel[id]=e;e.onclick=ev=>{ev.stopPropagation();this.tapCard(A,c)};e.style.transform=this.deckT(A)}
   return e},
 face(e,c,show){const w=Math.min(innerWidth*0.19,92),s=w/CDM.w,k=show?(c.s+'_'+c.r):'back',p=CDM.pos[k];e.style.backgroundSize=`${(CDM.aw||2100)*s}px auto`;e.style.backgroundPosition=`${-p[0]*s}px ${-p[1]*s}px`},
 deckT(A){const W=innerWidth,H=innerHeight;return `translate(${W*0.06}px,${H*0.42}px) rotate(0deg)`},
 render(A){const G=A.G,S=G.cg;if(!S)return;const W=innerWidth,H=innerHeight,dk=document.getElementById('dk');if(!dk)return;const cw=Math.min(W*0.19,92),ch=cw*1.5,seen=new Set();
   const place=(c,x,y,rot,show,z,sc=1,cls='')=>{const e=this.cardEl(A,c);seen.add(c.id);this.face(e,c,show);e.style.transform=`translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc})`;e.style.zIndex=z;e.className='cd '+cls;e.style.opacity=1;e.style.pointerEvents=(S.phase==='pA'||S.phase==='pD')&&S.hands.p.includes(c)?'auto':'none'};
   // колода и козырь
   const dx=W*0.04,dy=H*0.5;if(S.trump&&S.deck.length)place(S.trump,dx+cw*0.35,dy+ch*0.12,90,true,1,0.92);
   {const rest=S.deck.filter(c=>c!==S.trump),n=rest.length;rest.forEach((c,i)=>{const top=i>=n-3;if(!top){const e=this.cardEl(A,c);seen.add(c.id);e.style.opacity=0;e.style.transform=`translate(${dx}px,${dy}px) scale(.92)`;return}place(c,dx+(i-n+3)*1.5,dy-(i-n+3)*1.5,0,false,2+i,0.92)})}
   dk.querySelector('.kcnt').style.cssText=`left:${dx+cw*0.25}px;top:${dy+ch*0.98}px`;dk.querySelector('.kcnt').textContent=S.deck.length?`колода: ${S.deck.length}`:'колода пуста';
   const tl=dk.querySelector('.trumpL');tl.style.cssText=`left:${dx}px;top:${dy-24}px`;tl.textContent='козырь: '+SUITN[S.trump.s];
   // рука черта
   const dh=S.hands.d,n=dh.length,dsc=0.62;dh.forEach((c,i)=>{const sp=Math.min(cw*0.5,(W*0.8)/Math.max(1,n)),x=W/2-cw/2+(i-(n-1)/2)*sp,y=S.reveal?H*0.36:H*0.3;if(!S.reveal){const e=this.cardEl(A,c);seen.add(c.id);e.style.opacity=0;e.style.transform=`translate(${W*0.5-cw/2}px,${H*0.3}px) scale(.4)`;e.style.zIndex=5;return}place(c,x,y,(i-(n-1)/2)*4,true,10+i,0.7)});
   dk.querySelector('.dcnt').style.cssText=`left:${W*0.62}px;top:${H*0.37}px;background:rgba(20,12,6,.7);padding:3px 9px;border-radius:10px;border:1px solid rgba(255,210,120,.35)`;dk.querySelector('.dcnt').textContent=n&&!S.reveal?`🂠 у чёрта: ${n}`:'';dk.querySelector('.dcnt').style.display=n&&!S.reveal?'':'none';
   // стол
   const tx=W/2-cw/2+cw*0.15,ty=H*0.5;if(S.table.a)place(S.table.a,tx-cw*0.25,ty,-6,true,30);if(S.table.d)place(S.table.d,tx+cw*0.2,ty+ch*0.12,8,true,31);
   // рука игрока
   const ph=S.hands.p.slice().sort((a,b)=>(a.s===S.trump.s)-(b.s===S.trump.s)||a.s-b.s||a.r-b.r),m=ph.length,hint=G.hint?(S.phase==='pA'?hintAttack(S):S.phase==='pD'?hintDefend(S,S.table.a):null):null;
   const sp=Math.min(cw*0.95,(W-cw-16)/Math.max(1,m-1||1));
   ph.forEach((c,i)=>{const x=W/2-cw/2+(i-(m-1)/2)*sp,arc=Math.abs(i-(m-1)/2);let y=H-ch-14+arc*arc*2.2,cls='';
     if(S.phase==='pD'&&(G.hint||!G.firstDefDone)){const ok=beats(c,S.table.a,S.trump.s);cls=ok?'ok':'dim'}
     if(hint&&hint.c&&hint.c.id===c.id){cls='hint';y-=ch*0.18}else if(hint&&hint.alt&&hint.alt.id===c.id){cls='ok'}
     place(c,x,y,(i-(m-1)/2)*3,true,50+i,1,cls)});
   // сброс
   for(const c of S.discard){const e=G.cel[c.id];if(e&&!seen.has(c.id)){e.style.transform=`translate(${W*0.86}px,${H*0.43}px) rotate(${(c.id*37)%40-20}deg) scale(.8)`;e.style.zIndex=1;e.style.opacity=0.0;this.face(e,c,true)}seen.add(c.id)}
   // кнопки и подсказки
   const tb=dk.querySelector('.take');tb.style.display=S.phase==='pD'?'':'none';tb.classList.toggle('hint',!!(hint&&!hint.c&&S.phase==='pD'));
   const msg=dk.querySelector('.msg');let t=S.msg||'';if(hint)t=hint.t;msg.textContent=t;msg.classList.toggle('h',!!hint&&!!t);
   if(tb.classList.contains('hint'))tb.style.boxShadow='0 0 12px #ffd76a';else tb.style.boxShadow=''},
 // ---------- партия ----------
 newGame(A){const G=A.G;for(const k in G.cel)G.cel[k].remove();G.cel={};const deck=[];let id=1,r0=[9,8,7][Math.max(0,G.dv)]||9;for(let s=0;s<4;s++)for(let r=r0;r<=14;r++)deck.push({s,r,id:id++});
   for(let i=deck.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}
   const S={deck,trump:deck[0],hands:{p:[],d:[]},table:{a:null,d:null},discard:[],att:'p',phase:'deal',msg:'',lvl:G.dv,known:[]};G.cg=S;
   this.render(A);let k=0;const deal=()=>{if(k<10){const who=k%2?'d':'p';S.hands[who].push(S.deck.pop());k++;zs('swish',.25);this.render(A);setTimeout(deal,120)}else{S.phase='pA';S.msg='Твой ход: выбери карту и положи на стол';this.render(A)}};setTimeout(deal,300)},
 refill(S,first){for(const w of[first,first==='p'?'d':'p']){while(S.hands[w].length<5&&S.deck.length)S.hands[w].push(S.deck.pop())}},
 over(S){if(S.deck.length)return null;const p=!S.hands.p.length,d=!S.hands.d.length;if(p&&d)return'draw';if(p)return'p';if(d)return'd';return null},
 tapCard(A,c){const G=A.G,S=G.cg;if(!S||!S.hands.p.includes(c))return;
   if(S.phase==='pA'){S.hands.p=S.hands.p.filter(x=>x!==c);S.table.a=c;S.phase='wait';S.msg='';zs('swish',.5);this.render(A);setTimeout(()=>this.dDefend(A),900)}
   else if(S.phase==='pD'){if(!beats(c,S.table.a,S.trump.s)){const e=G.cel[c.id];e.classList.add('shake');setTimeout(()=>e.classList.remove('shake'),400);S.msg=c.s!==S.table.a.s&&c.s!==S.trump.s?'Нужна та же масть или козырь':'Эта карта младше — ею не покрыть';zs('swish',.3);this.render(A);return}
     G.firstDefDone=true;S.hands.p=S.hands.p.filter(x=>x!==c);S.table.d=c;S.phase='wait';S.msg='Отбился!';zs('swish',.5);this.render(A);setTimeout(()=>this.clearBeat(A,'p'),900)}},
 pTake(A){const G=A.G,S=G.cg;if(!S||S.phase!=='pD')return;G.firstDefDone=true;S.hands.p.push(S.table.a);S.known.push(S.table.a);S.table.a=null;S.phase='wait';S.msg='Ты взял карту';zs('swish',.4);this.laugh(A);this.render(A);setTimeout(()=>{this.refill(S,'d');this.next(A,'d')},700)},
 dDefend(A){const G=A.G,S=G.cg;if(!S||!S.table.a||A.LV.id!=='durak')return;const a=S.table.a,c=aiDefend(S.hands.d,a,S.lvl,S);
   if(c){S.hands.d=S.hands.d.filter(x=>x!==c);S.table.d=c;S.msg=`${DV[G.dv].name} покрыл`;zs('swish',.5);this.render(A);setTimeout(()=>this.clearBeat(A,'d'),1000)}
   else{const d=DV[G.dv];if(Math.random()<0.6)A.bark(d.lines.take[0],d.lines.take[1],1400);else A.toast(d.lines.take[1],1400);S.hands.d.push(a);S.table.a=null;S.msg=`${d.name} взял карту`;G.dvState='grr';G.dvT=0;this.render(A);setTimeout(()=>{this.refill(S,'p');this.next(A,'p')},800)}},
 clearBeat(A,defender){const S=A.G.cg;if(!S||!S.table.a)return;S.discard.push(S.table.a,S.table.d);S.table.a=S.table.d=null;const attacker=defender==='p'?'d':'p';this.refill(S,attacker);this.render(A);setTimeout(()=>this.next(A,defender),350)},
 next(A,att){const G=A.G,S=G.cg;if(!S||A.LV.id!=='durak')return;G.tn=(G.tn||0)+1;if(G.dv===0&&G.tn===5)A.joke('j7_2',900);S.att=att;const o=this.over(S);if(o){this.end(A,o);return}
   if(att==='p'){S.phase='pA';S.msg='Твой ход';this.render(A)}
   else{S.phase='wait';S.msg=`Ходит ${DV[G.dv].name.toLowerCase()}`;this.render(A);setTimeout(()=>{if(G.cg!==S)return;const c=aiAttack(S.hands.d,S.lvl,S);S.hands.d=S.hands.d.filter(x=>x!==c);S.table.a=c;S.phase='pD';S.msg='Покрой карту или нажми «Беру»';zs('swish',.5);this.render(A)},900)}},
 laugh(A){const G=A.G;G.dvState='laugh';G.dvT=0},
 end(A,who){const G=A.G,S=G.cg,d=DV[G.dv];S.phase='over';S.reveal=true;this.render(A);
   if(who==='p'||who==='draw'){G.dvState='lose';G.dvT=0;S.msg='Ты выиграл!';A.buzz('win');this.render(A);zs('chime',.8);
     setTimeout(()=>A.say([[d.id,d.lines.lose[0],d.lines.lose[1]]],()=>this.won(A)),900)}
   else{this.laugh(A);S.msg='Ты остался в дураках...';A.buzz('lose');this.render(A);const W=innerWidth,H=innerHeight;S.hands.p.forEach((c,i)=>{const e=G.cel[c.id];if(e){e.style.pointerEvents='none';e.style.transform=`translate(${W/2-40+(i-S.hands.p.length/2)*20}px,${H+60}px) rotate(${(i*23)%40-20}deg)`;e.style.opacity=0}});S.hands.p=[];setTimeout(()=>A.say([[d.id,d.lines.win[0],d.lines.win[1]]],()=>this.newGame(A)),900)}},
 won(A){const G=A.G,i=G.dv;
   if(i===0&&!G.unlocked){G.unlocked=true;const p=store.get('progress',0);if(A.LV.index+1>p)store.set('progress',A.LV.index+1);
     A.say([{q:'Бесёнок побеждён! Уровень пройден. Что дальше?',choices:[['Дальше по сказке',()=>this.finish(A,false)],['Сыграть с чёртом посильнее',()=>this.vanish(A,()=>this.devilIn(A,1))]]}]);return}
   if(i<2){this.vanish(A,()=>this.devilIn(A,i+1));return}
   this.vanish(A,()=>this.finish(A,true))},
 vanish(A,cb){const G=A.G;G.dvState='out';G.dvT=0;zs('puff',.9);for(const k in G.cel)G.cel[k].style.opacity=0;G.cg=null;setTimeout(()=>{for(const k in G.cel)G.cel[k].remove();G.cel={};cb&&cb()},1300)},
 finish(A,all){const G=A.G;zs('crow',1);G.dawn=0.01;setTimeout(()=>A.complete(all?'Черти посрамлены':'Изба с чертями',all?'Хозяин нечисти проиграл и с визгом утащил всех чертей в печь. Пропел петух, рассвело — а на столе осталась старая колода с жар-птицами. Говорят, с ней в дураках не останешься никогда.':'Бесёнок с визгом нырнул в печь. До рассвета тебя больше никто не тревожил, а утром ты отправился дальше. Говорят, в избе остались черти посильнее — можно вернуться и сыграть.'),1800)},
 update(A,dt){const G=A.G;G.dvT+=dt;if(G.dvState==='in')G.dvA=Math.min(1,G.dvA+dt*1.6);if(G.dvState==='out')G.dvA=Math.max(0,G.dvA-dt*1.2);
   if((G.dvState==='laugh'||G.dvState==='grr')&&G.dvT>1.6)G.dvState='idle';if(G.dawn)G.dawn=Math.min(1,G.dawn+dt*0.4)},
 sprites(list,A,t,ctx){const G=A.G;
   if(G.dv>=0&&G.dvA>0){const d=DV[G.dv],im=A.img(d.img);list.push({y:900,f:()=>{if(!A.ready(im))return;const h=d.h,w=im.naturalWidth/im.naturalHeight*h,st=G.dvState,u=G.dvT;let bob=Math.sin(t*1.8)*6,sx=1,sy=1+Math.sin(t*1.8)*0.012,rot=Math.sin(t*0.9)*0.02,ox=0;
       if(st==='laugh'){bob+=-Math.abs(Math.sin(u*14))*14*Math.max(0,1-u/1.6);rot+=Math.sin(u*18)*0.04}
       if(st==='grr'){ox=Math.sin(u*40)*5*Math.max(0,1-u/1.2)}
       if(st==='lose'){ox=Math.sin(u*30)*6*Math.max(0,1-u/1.5);sy*=1-Math.min(0.08,u*0.05)}
       if(st==='in'&&G.dvA<1){sy*=0.6+0.4*G.dvA;bob+=(1-G.dvA)*80}
       ctx.save();ctx.globalAlpha=G.dvA;ctx.translate(470+ox,1010+bob);ctx.rotate(rot);ctx.scale(sx,sy);if(st==='out'){ctx.filter=`blur(${(1-G.dvA)*8}px) brightness(${1+(1-G.dvA)})`}ctx.drawImage(im,-w/2,-h,w,h);ctx.restore()}})}
   // стол поверх нижней части черта
   if(!G.tableC){const bg=A.img('durak_bg');if(A.ready(bg)){const c=document.createElement('canvas');c.width=1000;c.height=1792;const x=c.getContext('2d');x.beginPath();x.moveTo(0,1046);x.lineTo(692,731);x.lineTo(1000,858);x.lineTo(1000,1792);x.lineTo(0,1792);x.closePath();x.clip();x.drawImage(bg,0,0,1000,1792);G.tableC=c}}
   if(G.tableC)list.push({y:2000,f:()=>ctx.drawImage(G.tableC,0,0)})},
 drawOver(ctx,A,t){const G=A.G;if(G.dvState==='out'||G.dvState==='in'){const k=G.dvState==='in'?Math.max(0,1-G.dvT*1.2):Math.min(1,G.dvT);if(k>0){for(let i=0;i<14;i++){const a=i*0.45+t,r=60+i*14+G.dvT*120;ctx.fillStyle=`rgba(40,36,40,${0.35*k})`;ctx.beginPath();ctx.arc(470+Math.cos(a)*r,700+Math.sin(a)*r*0.6-G.dvT*60,40+i*3,0,7);ctx.fill()}}}
   if(G.fade){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,1000,1792)}
   if(G.dawn){ctx.save();ctx.globalAlpha=G.dawn*0.35;ctx.fillStyle='#ffc890';ctx.fillRect(0,0,1000,1792);ctx.restore()}},
 holes(hole,A,t){const G=A.G;if(G.dv>=0&&G.dvA>0)hole(470,700,380,0.5*G.dvA);if(G.dawn)hole(500,900,2000,0.6*G.dawn)}};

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
const LT=unb(__LAIR_TREES__);
const lair={id:'lair',title:'Логово Кощея',sub:'Тени боятся света',bg:'lair',W:1000,H:1000,k:2.4,dark:0.82,music:'dark',drain:2.6,voices:voices(VL),
 preload:['chest','chest_open','duck_fly','lair_tm'],
 goal:'Найди сундук на дубу',start:[505,935],
 walk:[{poly:[[385,1000],[620,1000],[622,770],[388,770]]},{poly:[[40,795],[960,795],[960,610],[850,612],[760,560],[730,520],[700,430],[620,440],[575,440],[425,440],[300,430],[200,330],[90,330],[60,450],[45,600]]},
  {poly:[[95,330],[110,150],[280,150],[300,330],[200,330]]},{poly:[[428,312],[572,312],[578,445],[422,445]]},{poly:[[300,140],[700,140],[700,320],[300,320]]},{poly:[[700,140],[930,140],[930,280],[800,250],[720,320]]}],
 block:[{shapes:[{ell:{c:[230,470],rx:72,ry:48}},{circ:{c:[620,478],r:22}},{circ:{c:[722,705],r:26}},{circ:{c:[272,705],r:26}},{ell:{c:[500,170],rx:65,ry:42}},{poly:[[720,320],[800,252],[940,300],[940,560],[860,562],[730,520]]}]}],
 itemDefs:{hook:{name:'крюк',img:'hook'},chest:{name:'сундук',img:'chest'},egg:{name:'яйцо',img:'egg'},needle:{name:'игла',img:'needle'}},
 props:[{id:'chain',img:'chest',alpha:0,x:325,y:505,h:90,lift:0,tap:true,at:[360,560],when:'!down',shadow:false}],
 items:[{id:'chest',img:'chest',x:330,y:560,h:64,when:'down',noInv:true},{id:'egg',img:'egg',x:790,y:585,h:40,hidden:true,when:'duck',line:['h_egg',VL.h_egg[1]]}],
 npcs:[{id:'koschei',img:'koschei',x:500,y:245,h:320,ax:0,ay:80,at:[500,330],glow:130,when:'!kgone'}],
 enemies:[{x:470,y:640,h:180},{x:690,y:640,h:180},{x:210,y:650,h:180}],
 wisps:[[130,250],[870,200]],
 lights:[{x:725,y:490,r:110,a:.55,warm:true,flick:true},{x:830,y:520,r:110,a:.55,warm:true,flick:true},{x:420,y:300,r:100,a:.5,warm:true,flick:true},{x:350,y:400,r:110,a:.3},{x:675,y:420,r:110,a:.3},{x:160,y:740,r:120,a:.3},{x:890,y:570,r:110,a:.3}],
 init(A){const G=A.G;G.parts=G.parts||[];G.occA=0;A.give('hook');A.say([l('h_l_start')],()=>A.joke('j10_1',2500))},
 dust(A,x,y,n,kind,up=1){const G=A.G;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=40+Math.random()*160;G.parts.push({x:x+(Math.random()-.5)*40,y,vx:Math.cos(a)*v,vy:-Math.abs(Math.sin(a))*v*up,g:kind==='dust'?-10:420,life:0.7+Math.random()*0.6,max:1,kind,s:kind==='dust'?6+Math.random()*12:2+Math.random()*4})}},
 tap(A,id){if(id!=='chain')return;if(!A.has('hook'))return A.say([l('h_nohook')]);A.say([l('h_chain')],()=>{A.take('hook');A.G.fall={t:0};A.sfx('shot',.6)})},
 pickup(A,id){const G=A.G;
   if(id==='chest'){const[x,y]=A.P(330,560);G.props.push({id:'chestopen',img:'chest_open',x,y:y+10,h:92,shadow:true});A.sfx('pick',.8);this.dust(A,x,y-40,26,'gold',1.5);
     G.duck={t:0,a:[x,y-60],b:A.P(790,585)};A.joke('j10_3',900);A.goal('Утка! Следи за ней')}
   if(id==='egg'){A.take('egg');A.give('needle');A.joke('j10_2',600);A.goal('Отнеси иглу Кощею… или сломай её');G.checkpoint=A.P(790,620)}},
 portal(A,ending){const G=A.G;G.portal={t:0,ending};A.goal('Иди к свету');A.sfx('rise',.8)},
 talk(A,id){if(A.G.portal)return;if(!A.has('needle'))return A.say([l('k1')]);
   A.say([l('k2'),{q:'Что сделать с иглой?',choices:[['Сломать иглу',()=>A.say([l('k_break')],()=>{A.set('broken');A.take&&A.take('needle');A.G.kDie={t:0};A.set('kgone');A.sfx('die',1)})],
     ['Отдать иглу Кощею',()=>A.say([l('k_give')],()=>{A.take&&A.take('needle');this.portal(A,'give')})]]}])},
 update(A,dt){const G=A.G;if(!G.flags.wsaid&&G.enemies.some(e=>e.frz>0.6)){A.set('wsaid');A.bark('h_wraith',VL.h_wraith[1])}
   if(G.fall){G.fall.t+=dt;const T=G.fall.t;if(T>0.55&&!G.fall.land){G.fall.land=true;const[x,y]=A.P(330,560);this.dust(A,x,y,22,'dust');A.sfx('splat',1)}
     if(T>0.95){G.fall=null;A.set('down');G.checkpoint=A.P(360,580)}}
   if(G.duck){const D=G.duck;D.t+=dt;if(D.t>=3.6&&!D.done){D.done=true;G.camFocus=D.b.slice();setTimeout(()=>{G.camFocus=null},1800);this.dust(A,D.b[0],D.b[1]-30,20,'dust');A.sfx('cluck',.6);
       G.duck=null;A.say([l('h_chest')],()=>{A.set('duck');A.goal('Утка улетела к склепу. Посвети там')})}}
   if(G.kDie){const K=G.kDie;K.t+=dt;const n=A.npc('koschei');if(K.t>0.9&&K.t<3.6&&n){const p=(K.t-0.9)/2.7,yc=n.y-n.h*(1-p);this.dust(A,n.x+(Math.random()-.5)*n.h*0.35,yc,3,'dust',0.2)}
     A.LV.dark=Math.max(0.3,0.82-Math.max(0,K.t-1)*0.2);G.enemies.forEach(e=>e.when='never');
     if(K.t>3.6&&!K.done){K.done=true;A.set('kdead');A.say([l('h_end_a')],()=>this.portal(A,'broken'))}}
   if(G.portal){const P=G.portal;P.t+=dt;const[px,py]=A.P(500,175);if(P.t>2&&!P.done&&Math.hypot(A.hero.x-px,A.hero.y-py)<230){P.done=true;
     if(P.ending==='broken')A.complete('Кощей повержен','Игла хрустнула, и Кощей осыпался чёрным песком. Тени растаяли, а над троном засветилась дверь — та самая, через которую ты попал в лес. Конец.');
     else A.say([l('h_end_b')],()=>A.complete('Сделка с Кощеем','Кощей сдержал слово: дверь домой открылась. Ты вернулся, а лес так и остался тёмным. Может, когда-нибудь ты вернёшься и всё исправишь. Конец.'))}}},
 sprites(list,A,t,ctx){const G=A.G;
   // сундук висит на цепи и покачивается; потом падает
   if(!A.flag('down')){const[x,y0]=A.P(325,505),[,y1]=A.P(330,560);let y=y0,rot=Math.sin(t*1.6)*0.06,sq=1;
     if(G.fall){const T=G.fall.t;if(T<0.55){const u=T/0.55;y=y0+(y1-y0)*u*u;rot=u*0.25}else{const u=(T-0.55)/0.4;y=y1-Math.sin(Math.min(1,u)*Math.PI)*28*(1-u);rot=0.25*(1-u);sq=1-0.12*Math.max(0,1-u*3)}}
     list.push({y:y,f:()=>{if(G.fall&&G.fall.t>0.4)A.shadow(x,y1-3,50,14,.35);ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(1/sq,sq);const im=A.img('chest');if(A.ready(im)){const h=80,w=im.naturalWidth/im.naturalHeight*h;ctx.drawImage(im,-w/2,-h,w,h)}ctx.restore()}})}
   // Кощей рассыпается сверху вниз
   if(G.kDie&&!A.flag('kdead')){const n=A.npc('koschei'),K=G.kDie;list.push({y:n.y,f:()=>{const p=Math.max(0,Math.min(1,(K.t-0.9)/2.7)),sh=K.t<1.2?Math.sin(t*70)*6:0;ctx.save();ctx.beginPath();ctx.rect(n.x-400,n.y-n.h*(1-p),800,n.h*(1-p)+10);ctx.clip();
     ctx.globalAlpha=1-p*0.4;A.sprite('koschei',n.x+sh,n.y,n.h,n.flip);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.5*(1-p);A.sprite('koschei',n.x+sh,n.y,n.h,n.flip);ctx.restore();
     A.shadow(n.x,n.y-3,n.h*0.2*(1-p*0.5),n.h*0.06,.4)}})}
   list.push({y:A.hero.y+0.5,f:()=>{if(!G.tfg)G.tfg=maskLayer(A,'lair','lair_tm');if(G.tfg)occlude(A,ctx,G.tfg,LT,G)}})},
 drawOver(ctx,A,t){const G=A.G;
   if(G.duck){const D=G.duck,u=Math.min(1,D.t/3.6),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,[ax,ay]=D.a,[bx,by]=D.b,cx=(ax+bx)/2,cy=Math.min(ay,by)-240;
     const x=(1-e)*(1-e)*ax+2*(1-e)*e*cx+e*e*bx,y=(1-e)*(1-e)*ay+2*(1-e)*e*cy+e*e*by-Math.sin(u*Math.PI*6)*18;
     const im=A.img('duck_fly'),M=__DUCK_FLY__;if(A.ready(im)){const fr=Math.floor(t*12)%M.n,h=110,w=M.w/M.h*h,sc=0.7+0.5*Math.sin(u*Math.PI);ctx.save();ctx.translate(x,y);ctx.scale((bx<ax?-1:1)*sc,sc);ctx.drawImage(im,fr*M.w,0,M.w,M.h,-w/2,-h/2,w,h);ctx.restore()}D.x=x;D.y=y;G.camFocus=[x,y+80]}
   if(G.portal){const P=G.portal,p=Math.min(1,P.t/2),[px,py]=A.P(500,175);ctx.save();ctx.globalCompositeOperation='lighter';
     for(let i=0;i<12;i++){const a=-Math.PI/2+(i-5.5)*0.16+Math.sin(t*0.7+i)*0.04,L=(420+80*Math.sin(t*2+i))*p;const g=ctx.createLinearGradient(px,py,px+Math.cos(a)*L,py+Math.sin(a)*L*-1);g.addColorStop(0,`rgba(255,240,200,${0.22*p})`);g.addColorStop(1,'rgba(255,230,180,0)');ctx.strokeStyle=g;ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*L,py-Math.sin(a)*L*0.2+L*0.9);ctx.stroke()}
     const w=150*p,h=300*p,g=ctx.createRadialGradient(px,py-h*0.35,10,px,py-h*0.35,h*0.8);g.addColorStop(0,`rgba(255,252,235,${0.95*p})`);g.addColorStop(0.4,`rgba(255,235,180,${0.6*p})`);g.addColorStop(1,'rgba(255,220,150,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(px,py-h*0.35,w,h*0.75,0,0,7);ctx.fill();
     ctx.fillStyle=`rgba(255,250,230,${0.9*p})`;ctx.beginPath();ctx.moveTo(px-w*0.4,py);ctx.lineTo(px-w*0.4,py-h*0.6);ctx.quadraticCurveTo(px,py-h*0.85,px+w*0.4,py-h*0.6);ctx.lineTo(px+w*0.4,py);ctx.closePath();ctx.fill();ctx.restore()}},
 holes(hole,A,t){const G=A.G;if(G.duck&&G.duck.x)hole(G.duck.x,G.duck.y,140,.55);if(G.fall){const[x,y]=A.P(330,540);hole(x,y,180,.4)}
   if(G.portal){const p=Math.min(1,G.portal.t/2),[px,py]=A.P(500,175);hole(px,py-60,700*p,0.9*p)}if(G.kDie){const n=A.npc('koschei');hole(n.x,n.y-n.h*0.5,260,.5)}}};

return [forest,swamp,hut,village,grave,mill,durak,sabbath,zmey,lair];
})()
