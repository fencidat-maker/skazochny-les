import asyncio
from playwright.async_api import async_playwright
K=2.4
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(4)");await pg.wait_for_timeout(2500)
    await E("window.__game.next()");await E(f"window.__game.API.warp({560*K},{560*K})")
    await E("(()=>{const g=window.__game;g.G.hen=true;g.API.arm()})()")
    await E("(()=>{const g=window.__game;g.G.wave=1;g.G.toSpawn=10;g.G.waveTxt='Волна 2 из 3';g.API.hpHud()})()")
    for i in range(10):
      await pg.wait_for_timeout(1500)
      print(i,await E("JSON.stringify({hp:window.__game.G.hp,n:window.__game.G.ghouls.length,w:window.__game.G.wave})"))
      if i in(3,5):await pg.screenshot(path=f'raw/c_stand{i}.png')
    print(errs);await b.close()
asyncio.run(main())
