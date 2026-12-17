from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':1100,'height':730});p.set_default_timeout(3500)
 p.on('pageerror',lambda e:print('ERROR',e))
 p.goto(Path('index.html').resolve().as_uri())
 def act(s):p.click('[data-action="'+s+'"]')
 k=p.keyboard;wait=p.wait_for_function
 act('party');p.screenshot(path='pick.png');act('pg');p.screenshot(path='battle.png')
 k.press('q');wait('G.p[0].kind===1');k.press('e');wait('G.p[0].assist>0')
 k.press('f');act('near');k.press('f');k.press('r');wait('G.p[1].life===740')
 print(p.evaluate('G.p.map(p=>[p.life,p.qi,p.bench.qi,p.kind])'))
 act('party');act('pc02');act('pc13');act('pg');k.press('f');k.press('h');wait('G.p[0].awake>0');k.press('i');wait('G.p[0].cd>0')
 act('party');act('pm1');act('pg');wait('!G.intro');k.press('e');k.press('q');wait('G.p[0].kind===3')
 print('real ok');b.close()
