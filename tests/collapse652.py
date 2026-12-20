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
  for mid in [3,1,2,4,5,6,7,8,9,10]:
   act('atlas');act('place'+str(mid))
   ev('display.quality=2;G.p[0].x=385;G.p[1].x=510;G.p[0].beans=4;draw()')
   p.keyboard.press('o')
   result=ev("""()=>{for(let i=0;i<130;i++){
    updateGame();if(G.drop===6||G.drop===22||G.landed===26)draw()
    if(G.drop===6)window.smash=C.canvas.toDataURL()
    if(G.landed===26)window.afterFall=C.canvas.toDataURL()
   }draw();return [G.depth,G.p[1].life,G.p[0].beans,G.tiles.length,G.p[0].y]}""")
   print(mid,result)
   assert result[:3]==[1,975,0] and result[3]>=3 and result[4]==310
   if mid==3:
    import base64
    for key in ['smash','afterFall']:
     Path('/tmp/'+key+'.png').write_bytes(base64.b64decode(ev('window.'+key).split(',')[1]))
   p.keyboard.press('j');ev('updateGame()');assert ev('!!G.p[0].a')
  act('atlas');act('place1')
  ev('G.p[0].x=385;G.p[1].x=550')
  p.keyboard.down('s');p.keyboard.press('j');p.keyboard.up('s')
  y=ev('()=>{let y=310;for(let i=0;i<55;i++){updateGame();y=Math.min(y,G.p[0].y)}return y}')
  print('spring',y);assert 131<y<137
  assert not errors,errors
 b.close()
