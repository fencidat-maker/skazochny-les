import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(6)");await pg.wait_for_timeout(3000)
    async def flush(n=10,ch=None):
      for _ in range(n):
        await pg.wait_for_timeout(150)
        if await E("document.getElementById('dlg').classList.contains('show')"):
          if ch is not None and await E("document.querySelectorAll('#dlgC button').length>0"): await E(f"window.__game.choose({ch})")
          else: await E("window.__game.next()")
    async def go(x,y):
      await E(f"window.__game.go({x*2.4},{y*2.4})")
      for _ in range(120):
        await pg.wait_for_timeout(200)
        if await E("window.__game.hero.path.length===0"):break
    async def frz(): await E("window.__game.G.enemies.forEach(e=>e.when='never')")
    await flush(); await frz(); await E("window.__game.API.setLamp(true)")
    await go(200,400); await pg.wait_for_timeout(500); await pg.screenshot(path='raw/lr_behind.png')
    await go(360,560); await E("window.__game.API.LV.tap(window.__game.API,'chain')"); await flush(4)
    await pg.wait_for_timeout(300); await pg.screenshot(path='raw/lr_fall.png'); await pg.wait_for_timeout(900)
    await go(330,565); await pg.wait_for_timeout(1900); await pg.screenshot(path='raw/lr_duck.png')
    await pg.wait_for_timeout(2500); await flush(); print('duck flag',await E("window.__game.G.flags.duck"))
    await go(790,610); await pg.wait_for_timeout(400)
    await E("(()=>{const g=window.__game,e=g.G.items.find(i=>i.id==='egg');e.seen=true})()"); await go(790,590); await flush()
    print('needle',await E("window.__game.API.has('needle')"))
    await go(500,335); await E("window.__game.talk('koschei')"); await flush(12,ch=0)
    for _ in range(60):
      await pg.wait_for_timeout(100)
      if await E("(window.__game.G.kDie&&window.__game.G.kDie.t>2.0)||false"):break
    await pg.screenshot(path='raw/lr_kmid.png')
    await pg.wait_for_timeout(2200); await pg.screenshot(path='raw/lr_kdie.png'); await pg.wait_for_timeout(2400); await flush()
    await pg.wait_for_timeout(1500); await pg.screenshot(path='raw/lr_portal.png')
    await go(500,230); await pg.wait_for_timeout(1500)
    print('won',await E("document.getElementById('win').classList.contains('show')"),errs[:3])
    await b.close()
asyncio.run(main())
