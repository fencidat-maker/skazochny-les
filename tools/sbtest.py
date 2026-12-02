import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    pg.on('response',lambda r:errs.append('404 '+r.url) if r.status==404 else None)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(7)");await pg.wait_for_timeout(4000)
    async def go(x,y,wx=False):
      r=await E(f"window.__game.go({x if wx else x*2.4},{y if wx else y*2.4})")
      for _ in range(150):
        await pg.wait_for_timeout(200)
        if await E("window.__game.hero.path.length===0"):break
      return r
    await pg.screenshot(path='raw/sb_intro.png')
    await E("window.__game.next()");await pg.wait_for_timeout(300)
    await go(548,930);await pg.wait_for_timeout(2000)
    print('ph',await E("window.__game.G.ph"),'skin',await E("!!window.__game.G.skin"))
    await pg.screenshot(path='raw/sb_mask.png')
    await go(500,760);await pg.wait_for_timeout(1500);await pg.screenshot(path='raw/sb_mid.png')
    print('S',await E("window.__game.G.S"))
    # flowers reachability
    for i in range(7):
      fx,fy=await E(f"[window.__game.G.flowers[{i}].x,window.__game.G.flowers[{i}].y]")
      ok=await E(f"window.__game.walkable([{fx},{fy}])")
      print('flower',i,round(fx/2.4),round(fy/2.4),ok)
    # pick flowers by forcing bloom, suspicion off
    for i in range(6):
      await E("window.__game.G.S=0;window.__game.G.sb.forEach(n=>{n.R=1;n.smell=1})")
      fx,fy=await E(f"[window.__game.G.flowers[{i}].x,window.__game.G.flowers[{i}].y]")
      await go(fx,fy,True)
      await E(f"(()=>{{const f=window.__game.G.flowers[{i}];f.st='open';f.t=9}})()")
      await pg.wait_for_timeout(2300)
      print('d',round(await E(f"Math.hypot(window.__game.hero.x-{fx},window.__game.hero.y-{fy})")))
      print('fl',await E("window.__game.G.fl"),'S',round(await E("window.__game.G.S")),'alarm',await E("!!window.__game.G.alarm"))
      if i==2: await pg.screenshot(path='raw/sb_broom.png')
      if i==4: await pg.screenshot(path='raw/sb_beam.png')
    await E("window.__game.G.danceT=0.1");await pg.wait_for_timeout(800)
    await go(500,700);await pg.wait_for_timeout(600)
    print('inRing',await E("window.__game.G.dance&&window.__game.G.dance.inRing"))
    await pg.screenshot(path='raw/sb_dance.png')
    # tap beats
    for k in range(60):
      await pg.wait_for_timeout(100)
      hit=await E("(()=>{const D=window.__game.G.dance;if(!D)return -1;const b=D.beats.find(b=>!b.done&&Math.abs(b.at-D.t)<0.15);return b?1:0})()")
      if hit==1:
        await E("(()=>{const g=window.__game;g.LV.onTap(g.API,[g.hero.x,g.hero.y])})()")
      if hit==-1:break
    print('after dance S',round(await E("window.__game.G.S")))
    await E("window.__game.G.danceT=0.1");await pg.wait_for_timeout(500)
    f=await E("[window.__game.G.flowers[6].x,window.__game.G.flowers[6].y,window.__game.G.flowers[6].st]");print('caul',f)
    await go(f[0],f[1],True);await pg.wait_for_timeout(2500)
    print('fl',await E("window.__game.G.fl"),'ph',await E("window.__game.G.ph"))
    await pg.wait_for_timeout(3000);await pg.screenshot(path='raw/sb_end.png')
    await pg.wait_for_timeout(3000)
    await go(500,950);await pg.wait_for_timeout(1500)
    print('done',await E("window.__game.G.done"))
    # caught test
    await E("window.__game.startLevel(7)");await pg.wait_for_timeout(3500);await E("window.__game.next()")
    await go(548,930);await pg.wait_for_timeout(2000);await go(500,760)
    await E("window.__game.G.S=100");await pg.wait_for_timeout(600);await pg.screenshot(path='raw/sb_alarm.png')
    for k in range(40):
      await pg.wait_for_timeout(250)
      if k%8==0: print(await E("window.__game.G.sb.map(n=>n.id+':'+(n.chase?1:0)+':'+Math.round(Math.hypot(n.x-window.__game.hero.x,n.y-window.__game.hero.y)))"))
      if await E("!window.__game.G.alarm"):break
    print('after alarm S',round(await E("window.__game.G.S")),'hero',await E("[Math.round(window.__game.hero.x/2.4),Math.round(window.__game.hero.y/2.4)]"))
    print('errs',errs[:5])
    await b.close()
asyncio.run(main())
