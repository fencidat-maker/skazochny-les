import asyncio,base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(0)");await pg.wait_for_timeout(2500)
    for _ in range(8):
      await pg.wait_for_timeout(150)
      if await E("document.getElementById('dlg').classList.contains('show')"):await E("window.__game.next()")
    # snapshot layout 0
    snap=lambda: E("(()=>{const M=window.__game.G.maze;return M.map(r=>r.join('')).join('|')})()")
    s0=await snap()
    await E("(()=>{const g=window.__game,it=g.G.items[0];g.hero.x=it.x;g.hero.y=it.y+10;g.hero.path=[]})()")
    await pg.wait_for_timeout(1500)
    print('got',await E("window.__game.G.got"))
    await pg.wait_for_timeout(1700)
    await pg.screenshot(path='raw/morph_mid.png')
    await pg.wait_for_timeout(2500)
    s1=await snap()
    print('layout changed:',s0!=s1, 'anim left:',await E("Object.keys(window.__game.G.anim).length"))
    print('items:',await E("window.__game.G.items.map(i=>i.id+':'+i.got).join(' ')"))
    await pg.screenshot(path='raw/morph_after.png')
    print('errors',errs)
    await b.close()
asyncio.run(main())
