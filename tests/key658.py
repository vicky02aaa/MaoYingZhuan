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
ev("pixelAtlas.decode()")
for k in range(10):
 act('select');act('pick0'+str(k));act('go')
 for awake in [0,420]:
  times=[]
  for low in [False,True]:
   act('near')
   ev(f"G.p[0].awake={awake};G.p[0].x=G.width/2-19;G.p[1].x=G.width/2+19")
   if low:p.keyboard.down('s')
   p.keyboard.press('j')
   if low:p.keyboard.up('s')
   pair=[]
   for i in range(2):
    ticks=ev("""()=>{let n=0;const o=G.p[1],hp=o.life;while(o.life===hp&&n<40){updateGame();n++}
    if(n===40)throw Error('miss');return n}""")
    pair.append(ticks)
    if not i:
     pair.append(ev('()=>{let n=0;while(G.freeze){n++;updateGame()}return n}'))
     p.keyboard.press('j')
   times.append(pair)
  print(k,awake,times)
  assert times[0]==times[1]
assert not errors,errors
b.close()
