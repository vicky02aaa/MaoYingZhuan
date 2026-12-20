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
import base64
folder=Path(sys.argv[2]);folder.mkdir(exist_ok=True)
ev("display.quality=2;window.rigCanvas=document.createElement('canvas');rigCanvas.width=520;rigCanvas.height=330")
for k in range(10):
 act('select');act('pick0'+str(k));act('go');act('near')
 for j in range(4):
  if j==1:p.keyboard.press('j')
  result=ev("""j=>{
    const p=G.p[0];let n=[0,2,0,6][j];
    while(n-->0)updateGame();
    if(j===2)for(let u=0;u<20&&p.a&&p.f<=activeMove(p)[0];u++)updateGame();
    draw();const old=c;c=rigCanvas.getContext('2d');c.setTransform(1,0,0,1,0,0);
    c.fillStyle='#ece2cb';c.fillRect(0,0,520,330);
    c.setTransform(3.2,0,0,3.2,212-p.x*3.2,274-p.y*3.2);
    celActor(p,G.t,false,false);c=old;
    return [p.kind,p.a,p.f,p.x,p.y,G.p[1].life,rigCanvas.toDataURL()]
  }""",j)
  assert result[0]==k and (j!=2 or result[1])
  print(k,j,*result[1:-1])
  (folder/f'{k}{j}.png').write_bytes(base64.b64decode(result[-1].split(',')[1]))
assert not errors,errors
b.close()
