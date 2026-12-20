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
import base64
out=Path(sys.argv[2]);out.mkdir(exist_ok=True)
for k,key,frames in [(2,'',20),(4,'w',19),(6,'',22),(7,'s',22),(8,'',22),(9,'w',19)]:
 act('select');act('pick0'+str(k));act('go');act('near')
 ev("G.p[0].x=G.width/2-102;G.p[1].x=G.width/2+102;G.p[0].qi=100")
 if key:p.keyboard.down(key)
 p.keyboard.press('u')
 if key:p.keyboard.up(key)
 data=ev("""n=>{for(let i=0;i<n;i++){updateGame();draw()}return C.canvas.toDataURL('image/jpeg',.92)}""",frames)
 (out/f'{k}.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
assert not errors,errors
b.close()
