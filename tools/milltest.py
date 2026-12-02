import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and '404' not in m.text else None);E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(5)");await pg.wait_for_timeout(3500)
    async def flush(n=12):
      for _ in range(n):
        await pg.wait_for_timeout(160)
        if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
    async def go(x,y,flushing=True):
      await E(f"window.__game.go({x*2.4},{y*2.4})")
      for _ in range(150):
        await pg.wait_for_timeout(200)
        if flushing and await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
        if await E("window.__game.hero.path.length===0"):break
    st=lambda: E("JSON.stringify({f:window.__game.G.flags,inv:window.__game.G.inv,beads:window.__game.G.beads,inside:window.__game.G.inside})")
    await flush(); await E("window.__game.API.setLamp(true)"); await pg.screenshot(path='raw/ml_start.png')
    await go(803,423); await E("window.__game.LV.tap(window.__game.API,'dunya')"); await pg.wait_for_timeout(400); await pg.screenshot(path='raw/ml_talk.png'); await flush()
    for k,(hx,hy) in enumerate([(810,500),(700,640),(560,760),(470,840)]):
      await go(hx,hy)
      for i in range(25):
        await E("(()=>{const g=window.__game,L=g.G.lily;if(L&&L.x){g.hero.ang=Math.atan2(L.y-(g.hero.y-110),L.x-g.hero.x)}})()"); await pg.wait_for_timeout(200)
      print(' lily u',await E("window.__game.G.lily&&window.__game.G.lily.u"))
      if k==1: await pg.screenshot(path='raw/ml_lily.png')
    print('lily u',await E("window.__game.G.lily&&window.__game.G.lily.u"))
    await E("window.__game.G.lily.u=9"); await pg.wait_for_timeout(500)
    await go(363,883,False); await pg.wait_for_timeout(1200); await pg.screenshot(path='raw/ml_mem1.png'); await flush(); print(await st())
    await go(888,362); await pg.wait_for_timeout(1500); await pg.screenshot(path='raw/ml_inside.png'); print('inside',await E("window.__game.G.inside"))
    await go(330,640); await go(725,770); await pg.wait_for_timeout(1500); print('inv',await E("window.__game.G.inv"),'inside',await E("window.__game.G.inside"))
    await go(817,383); await E("window.__game.LV.tap(window.__game.API,'wheel')"); await flush(); await pg.wait_for_timeout(1000); await pg.screenshot(path='raw/ml_wheel.png'); await pg.wait_for_timeout(3500)
    await go(800,430,False); await pg.wait_for_timeout(1000); await flush(); print(await st())
    for i in range(7):
      await E(f"(()=>{{const it=window.__game.G.items.find(q=>q.id==='bead{i}');it.seen=true}})()")
      x,y=await E(f"(()=>{{const it=window.__game.G.items.find(q=>q.id==='bead{i}');return [it.x/2.4,it.y/2.4]}})()"); await go(x,y)
    await pg.wait_for_timeout(3800); await pg.screenshot(path='raw/ml_mem3.png'); await flush(); print(await st())
    await go(888,362); await pg.wait_for_timeout(1500); await go(763,575); await go(300,520); await E("window.__game.LV.tap(window.__game.API,'lantern')"); await flush(4); await pg.wait_for_timeout(2500); await pg.screenshot(path='raw/ml_lamp.png'); await flush()
    await go(725,770); await pg.wait_for_timeout(5000); await pg.screenshot(path='raw/ml_miller.png'); await flush(4); await pg.wait_for_timeout(2000); await pg.screenshot(path='raw/ml_free.png'); await pg.wait_for_timeout(2000); await flush()
    print(await st())
    await pg.wait_for_timeout(1500); await pg.screenshot(path='raw/ml_bridge.png')
    await go(165,200); await pg.wait_for_timeout(1000); await flush(); await pg.wait_for_timeout(1500)
    print('hero',await E("[window.__game.hero.x/2.4,window.__game.hero.y/2.4]"),'won',await E("document.getElementById('win').classList.contains('show')"),errs[:5])
    await b.close()
asyncio.run(main())
