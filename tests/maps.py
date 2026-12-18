import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':1280,'height':840});ev=p.evaluate;errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:140]))
 p.add_init_script('window.requestAnimationFrame=()=>1')
 p.goto(Path(sys.argv[1]).resolve().as_uri())
 act=lambda s:ev("s=>document.querySelector('[data-action='+s+']').click()",s)
 ev("document.querySelector('[data-mode=\"2\"]').click()")
 act('mapSelect');act('rule1');act('place7');act('go')
 assert ev('G.mapId===7&&G.mode===2&&G.chaos')
 def step(n):ev('n=>{for(let i=0;i<n;i++)updateGame();draw()}',n)
 step(56)
 for k in ['d','ArrowLeft']:p.keyboard.down(k)
 step(24)
 for k in ['d','ArrowLeft']:p.keyboard.up(k)
 for k in ['j','1']:p.keyboard.down(k)
 step(7)
 for k in ['j','1']:p.keyboard.up(k)
 assert ev('G.p.every(p=>p.life===1493)')
 print('local duel keyboard trade passed')
 for id in range(11):
  act('atlas');act('place'+str(id));step(56)
  res=ev('''()=>[1,2,3,4].map(level=>{
    display.quality=level;G.reset();G.intro=0;
    const a=performance.now()
    for(let i=0;i<330;i++){
     if(i%112===0)G.input(0,'k');if(i%99===0)G.input(1,'uShot')
     G.tick([{r:i<130,l:i>204},{}])
     if(i%50===0||i===310)draw()
    }
    const elapsed=performance.now()-a;
    return [Math.round(elapsed),JSON.stringify([G.p,G.tiles,G.cam,G.signal])]
   })''')
  assert len(set(r[1] for r in res))==1
  print(id,ev('G.stage.name'),[r[0] for r in res],flush=True)
 act('atlas');act('place-3');assert ev('G.mapId>=1&&G.mapId<=10')
 act('atlas');act('place-1');assert ev('!G.stage&&G.flat')
 assert not errors,errors
 print('11 maps × 4 qualities deterministic (ms per 330 simulation ticks with 8 draws including resize), random, flat, zero page errors')
