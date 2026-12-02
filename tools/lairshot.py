import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(400)
    await pg.evaluate("window.__game.startLevel(4)");await pg.wait_for_timeout(2500);await pg.evaluate("window.__game.next()")
    await pg.evaluate("window.__game.go(500*2.4,760*2.4)");await pg.wait_for_timeout(3000)
    await pg.screenshot(path='raw/lair_dark.png')
    await pg.evaluate("(()=>{window.__game.API.setLamp(true);const h=window.__game.hero,e=window.__game.G.enemies[0];h.ang=Math.atan2(e.y-60-(h.y-110),e.x-h.x)})()");await pg.wait_for_timeout(1200)
    await pg.screenshot(path='raw/lair_lit.png');await b.close()
asyncio.run(main())
