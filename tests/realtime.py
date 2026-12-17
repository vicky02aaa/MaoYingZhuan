from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':1120,'height':730})
 p.goto(Path('index.html').resolve().as_uri())
 k=p.keyboard;wait=p.wait_for_function
 p.set_default_timeout(6000)
 wait('G.t>5')
 k.down('j');p.wait_for_timeout(410);k.down('d');wait('G.p[0].a==="j1"');k.up('d')
 wait("G.p[0].combo===5&&G.p[1].life===810");k.up('j');print('approach OK')
 p.get_by_text("双人对战",exact=True).click();p.locator('[data-action=go]').click();wait('!G.intro')
 k.down('d');k.down('ArrowLeft');wait('G.p[1].x-G.p[0].x<=40');k.up('d');k.up('ArrowLeft')
 k.press('1');wait('G.p[0].stun>0');k.down('j')
 print('stun start',p.evaluate('G.p[0].stun'))
 wait('G.p[0].combo===5&&G.p[1].life===810');k.up('j');print('recovery OK')
 k.press('Escape');p.click('[data-action=viewSettings]');p.screenshot(path='view2.png')
 p.click('[data-action=viewlarge]');p.click('[data-action=close]');p.reload();wait("document.body.classList.contains('large')")
 print('setting persisted',p.evaluate('[document.querySelector("footer").scrollWidth,innerWidth]'))
 b.close()
