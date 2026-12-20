from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
w=sync_playwright().start()
b=w.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
p=b.new_page(viewport={'width':1280,'height':840});ev=p.evaluate
errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
p.add_init_script('window.requestAnimationFrame=()=>1')
p.goto(next(Path('.').glob('*0.6.5.html')).resolve().as_uri())
act=lambda s:ev("s=>document.querySelector('[data-action='+s+']').click()",s)
act('select');act('pick06');act('pick10');act('go');act('atlas');act('place6')
def step(n):
 ev('n=>{for(let i=0;i<n;i++)updateGame();draw()}',n)
def key(k,mod=None):
 if mod:p.keyboard.down(mod)
 p.keyboard.press(k)
 if mod:p.keyboard.up(mod)
def reset_duel():
 ev("G.dummy=2;G.p[0].x=305;G.p[1].x=341;G.p[0].power=100;G.p[0].beans=4")
reset_duel()
p.keyboard.down('i');step(35);p.keyboard.up('i');step(2)
key('1');step(5)
print(ev('[G.p[0].a,G.p[0].f,G.p[0].charge,G.p[0].plates,G.p[0].clash,G.p[1].life]'))
assert ev("G.p[0].clash&&G.p[0].life===1500&&G.p[0].plates===2&&G.p[1].life<1500")
p.locator('canvas').first.screenshot(path='/tmp/clash65.png')
key('t');reset_duel();ev('G.p[0].life=G.p[1].life=1500')
key('i','s');step(57)
assert ev('G.p[0].stance')
ev('G.p[0].cd=0')
p.keyboard.down('i')
for i in range(3):
 key('1');step(13)
 print(ev('G.p.map(p=>[p.a,p.f,p.life,p.plates,p.forge])'))
step(9)
p.keyboard.up('i')
assert ev("!G.p[0].plates&&G.p[0].forge&&G.p[0].a==='art6'")
p.locator('canvas').first.screenshot(path='/tmp/fracture65.png')
step(70);key('h');step(3)
assert ev("G.p[0].plates===3&&G.p[0].awake&&!G.p[0].forge")
assert not errors,errors
print('键盘拼刀、蓄力碎甲、觉醒重铸通过')
b.close()
