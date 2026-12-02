import asyncio
from playwright.async_api import async_playwright
K=2.4
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(2)");await pg.wait_for_timeout(2500);await E("window.__game.next()")
    await E(f"window.__game.go({500*K},{650*K})");await pg.wait_for_timeout(4000)
    await E("window.__game.G.turnT=0")
    for i in range(4):
      await pg.wait_for_timeout(700);await pg.screenshot(path=f'raw/turn{i}.png',clip={'x':40,'y':120,'width':310,'height':420})
    await pg.wait_for_timeout(800);print('turned',await E("window.__game.G.flags.turned"))
    await E("(()=>{const g=window.__game;g.API.set('catf');const c=g.API.prop('catf');c.x=g.hero.x+60;c.y=g.hero.y})()")
    await E(f"window.__game.go({620*K},{560*K})");await pg.wait_for_timeout(900)
    x,y=await E("(()=>{const g=window.__game,[cx,cy,S,W,H]=g.cam,c=g.API.prop('catf');return[(c.x-cx)*S+W/2,(c.y-cy)*S+H/2]})()")
    for i in range(3):
      await pg.screenshot(path=f'raw/catw{i}.png',clip={'x':max(0,x-80),'y':max(0,y-120),'width':160,'height':150});await pg.wait_for_timeout(120)
    print(errs);await b.close()
asyncio.run(main())
