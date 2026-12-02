import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));E=pg.evaluate
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(600)
    await pg.screenshot(path='raw/menu.png')
    await pg.click('#lvls button[data-i="0"]');await pg.wait_for_timeout(2500)
    print('intro shown',await E("document.getElementById('introW').classList.contains('show')"),'t=',await E("document.getElementById('introV').currentTime.toFixed(1)"),'dur',await E("document.getElementById('introV').duration"))
    await pg.screenshot(path='raw/intro_play.png')
    await pg.click('#skipB');await pg.wait_for_timeout(3000)
    print('level',await E("window.__game.LV&&window.__game.LV.id"),'introSeen',await E("localStorage.getItem('skazka_introSeen')"))
    print(errs);await b.close()
asyncio.run(main())
