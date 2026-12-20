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
ev("Promise.all([pixelAtlas.decode(),comboAtlas.decode(),InkFX.atlas.decode()])")
act('select');act('pick04');act('go');act('near')
ev('G.p[0].awake=450;G.p[1].awake=450')
p.keyboard.press('j')
ev("for(let n=0;n<7;n++){updateGame();draw()}")
assert ev("Array.from(InkFX.scene(G).weapons.values()).some(w=>w.length>=2)")
act('near');p.keyboard.press('l')
ev("for(let n=0;n<5;n++){updateGame();draw()}")
assert ev("InkFX.scene(G).live.length>0&&G.p[0].trail.length>0")
print('weapon path and dash OK')
for q in range(1,5):
 act('near')
 ev("""q=>{display.quality=q;G.p[0].awake=440;G.p[1].awake=440; G.p[0].x-=90;G.p[1].x+=90;draw()}""",q)
 p.keyboard.down('w');p.keyboard.press('u');p.keyboard.up('w')
 sample=ev("""()=>{
  let tick=0,drawMs=0,peak=0,total=0;
  for(let j=0;j<36;j++){
   const a=performance.now();updateGame();const b=performance.now();draw();const end=performance.now();
   peak=Math.max(peak,InkFX.scene(G).live.length);
   if(j>=6){tick+=b-a;drawMs+=end-b;total++}
  }
  return [G.p[1].life,G.p[0].qi,peak,+(tick/total).toFixed(2),+(drawMs/total).toFixed(2)]
 }""")
 if q==1:ref=sample[:2]
 assert ref==sample[:2]
 print(q,sample)
assert not errors,errors
b.close()
