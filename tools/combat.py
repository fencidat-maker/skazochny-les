import asyncio
from playwright.async_api import async_playwright
K=2.4
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500);E=pg.evaluate
    async def flush():
      for _ in range(8):
        await pg.wait_for_timeout(200)
        if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
    await E("window.__game.startLevel(4)");await pg.wait_for_timeout(2500);await flush()
    await E(f"window.__game.go({850*K},{500*K})");await pg.wait_for_timeout(9000)
    await E("window.__game.API.setLamp(true)");await E(f"(()=>{{const h=window.__game.hero;h.ang=Math.atan2({478*K}-(h.y-110),{868*K}-h.x)}})()");await pg.wait_for_timeout(800)
    await E(f"window.__game.go({868*K},{478*K})");await pg.wait_for_timeout(2500);await flush()
    print('armed?',await E("JSON.stringify({armed:window.__game.G.armed,hen:window.__game.G.hen,wave:window.__game.G.wave})"))
    await E(f"window.__game.go({560*K},{560*K})")
    for i in range(40):
      await pg.wait_for_timeout(2500)
      st=await E("JSON.stringify({w:window.__game.G.wave,hp:window.__game.G.hp,n:window.__game.G.ghouls.length,eggs:window.__game.G.eggs.length,armed:window.__game.G.armed,done:!!window.__game.G.done})")
      print(i,st)
      if i==3:await pg.screenshot(path='raw/c1.png')
      if i==6:await pg.screenshot(path='raw/c2.png')
      # keep hero alive: kite between two points
      tgt=[(380,480),(650,560),(560,720),(300,600)][i%4];await E(f"window.__game.go({tgt[0]*K},{tgt[1]*K})")
      if '"done":true' in st:break
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
