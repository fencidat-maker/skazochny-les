import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2);E=pg.evaluate
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
    await E("window.__game.startLevel(6)");await pg.wait_for_timeout(3500)
    shots=0;games=0;wins=0;last=None
    for k in range(1500):
      await pg.wait_for_timeout(150)
      st=await E("""(()=>{const g=window.__game,G=g.G,S=G.cg,dl=document.getElementById('dlg').classList.contains('show');const ch=document.querySelectorAll('#dlgC button').length;
        return {dl,ch,txt:document.getElementById('dlgT').textContent,ph:S&&S.phase,dv:G.dv,p:S&&S.hands.p.length,d:S&&S.hands.d.length,deck:S&&S.deck.length,done:G.done}})()""")
      if st['done']:print('DONE');break
      if st['dl']:
        if st['ch']>=2:
          print('choice:',st['txt']);await pg.screenshot(path='raw/dk_choice.png')
          await E("document.querySelectorAll('#dlgC button')[1].click()")
        else:await E("window.__game.next()")
        continue
      if st['ph']=='pA':
        if shots==0:await pg.screenshot(path='raw/dk_play.png');shots=1
        await E("(()=>{const g=window.__game,G=g.G,S=G.cg;const c=S.hands.p.slice().sort((a,b)=>(a.s===S.trump.s)-(b.s===S.trump.s)||a.r-b.r)[0];g.LV.tapCard(g.API,c)})()")
      elif st['ph']=='pD':
        if shots==1:await E("window.__game.G.hint=true;window.__game.LV.render(window.__game.API)");await pg.wait_for_timeout(500);await pg.screenshot(path='raw/dk_def.png');shots=2
        await E("""(()=>{const g=window.__game,G=g.G,S=G.cg,T=S.trump.s,a=S.table.a;const ok=S.hands.p.filter(c=>(c.s===a.s&&c.r>a.r)||(c.s===T&&a.s!==T)).sort((x,y)=>(x.s===T)-(y.s===T)||x.r-y.r);if(ok.length)g.LV.tapCard(g.API,ok[0]);else g.LV.pTake(g.API)})()""")
      if st['ph']!=last and st['ph']=='over':games+=1;print('game over dv',st['dv'],'p',st['p'],'d',st['d'])
      last=st['ph']
    print('errs',errs[:5]);await b.close()
asyncio.run(main())
