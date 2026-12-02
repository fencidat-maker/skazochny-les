import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':800})
    await pg.add_init_script("window.__st=[];const _s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__st.push(this.buffer&&this.buffer.duration.toFixed(0));return _s.apply(this,a)}")
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(400)
    await pg.mouse.click(200,300);await pg.wait_for_timeout(3000);print('menu',await pg.evaluate('window.__st'))
    await pg.evaluate("window.__game.startLevel(5)");await pg.wait_for_timeout(4000);print('lair',await pg.evaluate('window.__st'))
    await b.close()
asyncio.run(main())
