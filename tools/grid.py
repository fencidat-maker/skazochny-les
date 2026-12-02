import asyncio,base64,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(600)
    for i in [int(x) for x in sys.argv[1:]]:
      await pg.evaluate(f"window.__game.startLevel({i})");await pg.wait_for_timeout(2500)
      data=await pg.evaluate("""(()=>{const g=window.__game,LV=g.LV,c=document.createElement('canvas'),s=900/Math.max(LV.W,LV.H);c.width=LV.W*s;c.height=LV.H*s;const x=c.getContext('2d');
        const im=new Image();im.src='assets/'+LV.bg+'.webp';x.drawImage(im,0,0,c.width,c.height);x.fillStyle='rgba(255,0,0,.35)';
        for(let yy=0;yy<LV.H;yy+=16)for(let xx=0;xx<LV.W;xx+=16)if(g.walkable([xx+8,yy+8]))x.fillRect(xx*s,yy*s,16*s+.5,16*s+.5);
        const dot=(p,c)=>{x.fillStyle=c;x.beginPath();x.arc(p[0]*s,p[1]*s,6,0,7);x.fill()};
        dot(LV.start,'#0f0');(LV.npcs||[]).forEach(n=>{dot([n.x,n.y],'#f0f');if(n.at)dot(n.at,'#fff')});(LV.items||[]).forEach(n=>dot([n.x,n.y],'#ff0'));(LV.zones||[]).forEach(n=>dot([n.x,n.y],'#0ff'));(LV.marks||[]).forEach(n=>dot([n.x,n.y],'#0f8'));(LV.enemies||[]).forEach(n=>dot([n.x,n.y],'#000'));(LV.props||[]).forEach(n=>dot([n.x,n.y],'#fa0'));LV.wisps.forEach(w=>dot(w,'#08f'));
        return c.toDataURL('image/png')})()""")
      open(f'raw/grid_{i}.png','wb').write(base64.b64decode(data.split(',')[1]))
    print('errors',errs);await b.close()
asyncio.run(main())
