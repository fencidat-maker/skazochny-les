import asyncio,sys,json
from playwright.async_api import async_playwright
K=2.4
async def main(which):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    E=pg.evaluate
    async def dlg(): return await E("document.getElementById('dlg').classList.contains('show')")
    async def flush(choices=None,maxn=12):
      for _ in range(maxn):
        await pg.wait_for_timeout(150)
        if not await dlg(): return
        n=await E("document.querySelectorAll('#dlgC button').length")
        txt=await E("document.getElementById('dlgT').textContent")
        if n>1 or (choices and await E("!!document.querySelector('#dlgC .alt')")):
          c=choices.pop(0) if choices else 0;await E(f"window.__game.choose({c})")
        else: await E("window.__game.next()")
    async def go(x,y,k=K,timeout=40):
      ok=await E(f"window.__game.go({x*k},{y*k})")
      if not ok: print('  NO PATH to',x,y);return False
      for _ in range(timeout*5):
        await pg.wait_for_timeout(200)
        if await E("window.__game.hero.path.length===0||window.__game.paused"):break
      return True
    async def aim(x,y,k=K):
      await E(f"(()=>{{const h=window.__game.hero;h.ang=Math.atan2({y*k}-(h.y-110),{x*k}-h.x)}})()");await pg.wait_for_timeout(700)
    async def lamp(on=True): await E(f"window.__game.API.setLamp({str(on).lower()})")
    async def st(): return await E("JSON.stringify({flags:window.__game.G.flags,inv:window.__game.G.inv,pos:[Math.round(window.__game.hero.x),Math.round(window.__game.hero.y)],done:!!window.__game.G.done,bat:Math.round(window.__game.G.bat)})")
    async def start(i):
      await E(f"window.__game.startLevel({i})");await pg.wait_for_timeout(2500);await flush()
    async def shot(n): await pg.screenshot(path=f'raw/p_{n}.png')
    async def won(): await pg.wait_for_timeout(1300);return await E("document.getElementById('win').classList.contains('show')")
    if which=="0old":
      await start(0);await shot('f0')
      await go(500,705);await flush();await lamp();await aim(690,648);await pg.wait_for_timeout(300);await shot('f1')
      print(' wrong test');await go(498,505);await pg.wait_for_timeout(300);await flush();await pg.wait_for_timeout(1500);print(' after wrong',await st())
      await lamp(False);await go(650,640);await go(840,460);await go(800,262);await go(575,355);await shot('f2')
      await E("window.__game.talk('leshy')");await flush(choices=[0,1,2]);print(' won',await won(),await st())
    if which=='1':
      await start(1);await lamp()
      await go(760,810,1);await pg.wait_for_timeout(3500);await flush();print(' met',await st())
      await go(880,1790,1);await aim(900,1820,1);await go(900,1820,1);await flush()
      await go(560,1250,1);await aim(415,1190,1);await go(330,1150,1);await flush()
      await go(160,1020,1);await go(830,1000,1);await aim(880,960,1);await go(880,960,1);await flush()
      print(' ',await st());await go(760,810,1);await E("window.__game.talk('vod')");await flush();await pg.wait_for_timeout(2500);await flush()
      await go(580,430,1);await flush();print(' won',await won(),await st())
    if which=='2':
      await start(2);await go(500,650);await E("window.__game.API.LV.tap(window.__game.API,'hut')");await flush(choices=[0]);await pg.wait_for_timeout(2200);await shot('h1')
      await E("window.__game.talk('yaga')");await flush();print(' ',await st())
      await go(205,480);await flush();await go(770,545);await flush();await lamp();await go(760,760);await aim(810,790);await go(810,790);await flush();await shot('h2')
      await go(495,690);await go(440,600);await E("window.__game.talk('yaga')");await flush();print(' ',await st())
      await pg.wait_for_timeout(1500);r=await go(505,90);print(' path to exit',r);await flush();print(' won',await won(),await st());await shot('h3')
    if which=='3':
      await start(3);await shot('v0')
      await go(400,690);await E("window.__game.talk('baker')");await flush()
      await go(500,500);await E("window.__game.talk('granny')");await flush()
      await go(470,390);await E("window.__game.talk('smith')");await flush();print(' ',await st())
      await go(505,165);await flush();print(' won',await won(),await st())
    if which=='4':
      await start(9);await shot('l0')
      await lamp();await go(500,700);await aim(470,640);await pg.wait_for_timeout(1500);await shot('l1');print(' ',await st())
      await E("(()=>{const G=window.__game.G;G.enemies.forEach(e=>e.when='never')})()")
      await go(360,560);await E("window.__game.API.LV.tap(window.__game.API,'chain')");await flush();await go(330,565);await flush();print(' ',await st())
      await go(790,620);await aim(790,585);await go(790,590);await flush();print(' ',await st())
      await go(500,340);await E("window.__game.talk('koschei')");await flush(choices=[0]);print(' won',await won(),await st());await shot('l2')
    print(' errors',[e for e in errs if '404' not in e][:5])
    await b.close()
asyncio.run(main(sys.argv[1]))
