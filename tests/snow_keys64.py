from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
w=sync_playwright().start()
b=w.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
p=b.new_page(viewport={'width':1280,'height':840});ev=p.evaluate
errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
p.add_init_script('window.requestAnimationFrame=()=>1')
p.goto(next(Path('.').glob('*0.6.4.html')).resolve().as_uri())
act=lambda s:ev("s=>document.querySelector('[data-action='+s+']').click()",s)
act('select');act('pick07');act('go');act('atlas');act('place5')
def step(n):
 ev('n=>{for(let i=0;i<n;i++)updateGame();draw()}',n)
def key(k,mod=None):
 if mod:p.keyboard.down(mod)
 p.keyboard.press(k)
 if mod:p.keyboard.up(mod)
ev("G.p[0].x=300;G.p[1].x=360;G.p[0].beans=4;G.p[0].power=100")
key('o');step(24)
assert ev('G.p[1].ice>165 && G.p[1].life===1125 && G.p[1].rime===3')
step(65)
key('j','s');step(14)
print(ev('G.p.map(p=>[p.a,p.rime,p.ice,p.life,p.thaw,p.shards])'))
assert ev('G.p[1].thaw>0&&!G.p[1].ice&&!G.p[1].rime')
step(55);key('h');step(4);key('l','w');step(4)
print(ev('[G.p[0].meter,G.p[0].dash,G.p[0].snowStep,G.p[0].y]'))
assert ev('G.p[0].meter===2&&G.p[0].snowStep&&G.p[0].dash')
assert not errors,errors
print('雪见键盘验证通过')
b.close()
