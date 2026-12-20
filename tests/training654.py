from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
w=sync_playwright().start()
b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
p=b.new_page(viewport={'width':1280,'height':840});ev=p.evaluate;errors=[]
p.on('pageerror',lambda e:errors.append(str(e)))
p.add_init_script('window.requestAnimationFrame=()=>1')
p.goto(Path(sys.argv[1]).resolve().as_uri())
act=lambda s:ev("s=>document.querySelector('[data-action='+s+']').click()",s)
def step(n):ev("n=>{while(n-->0)updateGame();draw()}",n)
assert ev("G.mapId===1&&G.width===832&&G.stage===realms[1]&&!G.dummy")
step(5)
p.locator('#stage').screenshot(path='/tmp/start654.png')
act('shield');step(8);assert ev("G.p[1].hold")
act('training');act('dummy0');assert ev("!G.p[1].hold&&!G.p[1].block");act('close')
for key in ['reset','near','far']:
 act('shield');step(7);act(key);step(2)
 assert ev('G.dummy===0&&!G.p[1].hold&&!G.p[1].block')
for k in range(10):
 act('select');act('pick0'+str(k));act('go');act('near')
 for i in range(3):
  p.keyboard.press('i')
  print(k,i,ev("""()=>{updateGame();const a=G.p[0].a;if(!a)throw Error('skill missing')
  for(let j=0;j<62;j++){updateGame();const o=G.p[1];if(o.hold||o.block)throw Error('guard');if(j===12)draw()}
  return [a,G.p[1].life]}"""))
 assert ev('G.p[1].life<1300')
assert not errors,errors
print('training passed')
b.close()
