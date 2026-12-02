import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(0)");await pg.wait_for_timeout(3500)
    async def flush(n=10):
      for _ in range(n):
        await pg.wait_for_timeout(150)
        if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
    await flush(); await E("window.__game.API.setLamp(true)")
    await pg.wait_for_timeout(600); await pg.screenshot(path='raw/mz_start.png')
    for k in range(3):
      ok=await E(f"(()=>{{const g=window.__game,it=g.G.items.find(i=>i.id==='charm{k}');return g.go(it.x,it.y)}})()");print('path to charm',k,ok)
      shot=False
      for i in range(240):
        await pg.wait_for_timeout(250)
        if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
        if not shot and i==12: await pg.screenshot(path=f'raw/mz_walk{k}.png'); shot=True
        if await E("window.__game.hero.path.length===0"):break
      await pg.wait_for_timeout(1300); print(' got',await E("window.__game.G.got"))
      if k<2:
        await pg.wait_for_timeout(700); await pg.screenshot(path=f'raw/mz_fog{k}.png')
        await pg.wait_for_timeout(2600); await flush(); print(' stage',await E("window.__game.G.stage"))
        await pg.screenshot(path=f'raw/mz_after{k}.png')
    await flush()
    ok=await E("(()=>{const g=window.__game,n=g.G.npcs[0];return g.go(n.at[0],n.at[1])})()");print('to leshy',ok)
    for _ in range(200):
      await pg.wait_for_timeout(250)
      if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
      if await E("window.__game.hero.path.length===0"):break
    await pg.screenshot(path='raw/mz_end.png')
    await E("window.__game.talk('leshy')");await flush();await pg.wait_for_timeout(1500)
    print('won',await E("document.getElementById('win').classList.contains('show')"),errs[:3])
    await b.close()
asyncio.run(main())
