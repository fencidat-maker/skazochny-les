import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(8)");await pg.wait_for_timeout(3500)
    for _ in range(4): await E("window.__game.next()");await pg.wait_for_timeout(300)
    async def go(x,y):
      await E(f"window.__game.go({x*2.4},{y*2.4})")
      for _ in range(150):
        await pg.wait_for_timeout(200)
        if await E("window.__game.hero.path.length===0"):break
    await pg.screenshot(path='raw/zm_start.png')
    await E("window.__game.API.setLamp(true)")
    for i in range(40):
      await pg.wait_for_timeout(200)
      if await E("window.__game.G.fly.mode==='dive'"): break
    await pg.wait_for_timeout(700); await pg.screenshot(path='raw/zm_dive.png')
    await pg.wait_for_timeout(900); await pg.screenshot(path='raw/zm_fire.png')
    print('hp after dive',await E("window.__game.G.hp"))
    await E("window.__game.API.setLamp(false)")
    sx,sy=await E("(()=>{const s=window.__game.G.items.find(i=>i.id==='sword');s.seen=true;return [s.x/2.4,s.y/2.4]})()"); await go(sx,sy); await pg.wait_for_timeout(1500); await pg.screenshot(path='raw/zm_fly2bridge.png')
    print('ph',await E("window.__game.G.ph"),'inv',await E("window.__game.G.inv"))
    await pg.wait_for_timeout(2500); print('ph',await E("window.__game.G.ph"))
    await go(500,780); await pg.wait_for_timeout(800); await pg.screenshot(path='raw/zm_bridge.png')
    await E("window.__game.G.maxHp=99;window.__game.G.hp=99")
    shots=0
    for k in range(600):
      await pg.wait_for_timeout(100)
      st=await E("window.__game.G.heads.map(h=>h.st)")
      if 'aimF' in st and shots<1: await pg.screenshot(path='raw/zm_aimF.png'); shots=1
      if 'fire' in st and shots<2: await pg.screenshot(path='raw/zm_breath.png'); shots=2
      i=next((j for j,s in enumerate(st) if s=='stuck'),None)
      if i is not None:
        hx,hy=await E(f"[window.__game.G.heads[{i}].x,window.__game.G.heads[{i}].y]")
        await E(f"(()=>{{const g=window.__game;g.API.warp({hx}+120,{hy}+60)}})()")
        await E(f"window.__game.LV.tap(window.__game.API,'h{i}')")
        if shots<3: await pg.wait_for_timeout(90); await pg.screenshot(path='raw/zm_slash.png'); shots=3
      if await E("!!window.__game.G.fall"): break
    print('heads',await E("window.__game.G.heads.map(h=>h.st+':'+h.hp)"),'fall',await E("!!window.__game.G.fall"))
    await pg.wait_for_timeout(1200); await pg.screenshot(path='raw/zm_fall.png'); await pg.wait_for_timeout(2500)
    print('ph',await E("window.__game.G.ph"))
    await go(500,330); await pg.wait_for_timeout(1500)
    print('won',await E("document.getElementById('win').classList.contains('show')"),errs[:4])
    await b.close()
asyncio.run(main())
