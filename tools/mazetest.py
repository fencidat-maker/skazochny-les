import asyncio,base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(0)");await pg.wait_for_timeout(2500)
    async def flush():
      for _ in range(8):
        await pg.wait_for_timeout(150)
        if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
    await flush()
    # map overview
    data=await E("""(()=>{const g=window.__game,G=g.G,M=G.maze,c=document.createElement('canvas'),s=10;c.width=M[0].length*s;c.height=M.length*s;const x=c.getContext('2d');
      for(let y=0;y<M.length;y++)for(let i=0;i<M[0].length;i++){x.fillStyle=M[y][i]?'#264':'#dca';x.fillRect(i*s,y*s,s,s)}
      G.items.forEach(it=>{x.fillStyle='#f00';x.fillRect(it.cell[0]*s+2,it.cell[1]*s+2,6,6)});(G.mush||[]).forEach(m=>{x.fillStyle='#0ff';x.fillRect(m.x/120*s-2,m.y/120*s-2,4,4)});
      G.wisps.forEach(w=>{x.fillStyle='#00f';x.fillRect(w.x/120*s-2,w.y/120*s-2,4,4)});x.fillStyle='#0f0';x.fillRect(g.hero.x/120*s-3,g.hero.y/120*s-3,6,6);return c.toDataURL()})()""")
    open('raw/maze_map.png','wb').write(base64.b64decode(data.split(',')[1]))
    await E("window.__game.API.setLamp(true)");await E("(()=>{const h=window.__game.hero;h.ang=-Math.PI/2})()");await pg.wait_for_timeout(1500)
    await pg.screenshot(path='raw/maze1.png')
    # walk to each charm via findPath
    for k in range(3):
      ok=await E(f"(()=>{{const g=window.__game,it=g.G.items[{k}];return g.go(it.x,it.y)}})()");print('path to charm',k,ok)
      for _ in range(120):
        await pg.wait_for_timeout(250)
        if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
        if await E("window.__game.hero.path.length===0"):break
      await pg.wait_for_timeout(1800);await flush();await pg.wait_for_timeout(1300)
      print(' got',await E("window.__game.G.got"),'anim',await E("Object.keys(window.__game.G.anim).length"))
      if k==0:await pg.screenshot(path='raw/maze2.png')
    ok=await E("window.__game.go(9*120+60,2*120-40)");print('to exit',ok)
    for _ in range(160):
      await pg.wait_for_timeout(250)
      if await E("window.__game.hero.path.length===0"):break
    await E("window.__game.talk('leshy')");await flush();await pg.wait_for_timeout(1500)
    print('won',await E("document.getElementById('win').classList.contains('show')"),errs[:3])
    await b.close()
asyncio.run(main())
