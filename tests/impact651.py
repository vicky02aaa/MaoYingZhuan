from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,statistics
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for file in sys.argv[1:]:
  p=b.new_page(viewport={'width':1280,'height':840});ev=p.evaluate;errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script('window.requestAnimationFrame=()=>1')
  p.goto(Path(file).resolve().as_uri())
  act=lambda s:ev("s=>document.querySelector('[data-action='+s+']').click()",s)
  act('select');act('pick06');act('go');act('atlas');act('rule1');act('place1')
  ev('display.quality=1;G.p[0].beans=4;draw()')
  p.keyboard.press('o')
  r=ev('''()=>{
   const times=[];let stop=0
   for(let i=0;i<47;i++){
    updateGame();stop=Math.max(stop,G.freeze)
    if(G.p[1].life===G.p[1].maxHP)continue
    const a=performance.now();draw();C.getImageData(0,0,1,1)
    times.push(performance.now()-a)
   }
   return [stop,G.p[1].life,times]
  }''')
  print(file,r[0],r[1],len(r[2]),round(statistics.median(r[2]),2),flush=True)
  if '0.6.5.1' in file:
   assert r[0]==3 and r[1]==975
   ev('display.quality=2')
   for mid in [1,2,3]:
    act('atlas');act('place'+str(mid))
    ev('G.p[0].x=385;G.p[1].x=559;G.p[0].guard=25;G.p[0].qi=40;draw()')
    p.keyboard.down('s');p.keyboard.press('j');p.keyboard.up('s')
    ev('for(let i=0;i<12;i++)updateGame();draw()')
    assert ev('G.relic.cd>0&&G.width===832')
    p.locator('#stage').screenshot(path='/tmp/realm651-'+str(mid)+'.png')
   act('atlas');act('place1')
   p.keyboard.press('i');ev('updateGame()')
   for _ in range(4):p.keyboard.press('i')
   ev('for(let j=0;j<70;j++)updateGame();draw()')
   assert ev('!G.p[0].a&&G.p[0].phase2&&!G.p[0].phase3&&!G.p[0].buf.length')
  assert not errors,errors
  p.close()
 b.close()
