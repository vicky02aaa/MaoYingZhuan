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
ev("InkFX.atlas.decode()")
for q in [1,2,3,4]:
 act('near')
 res=ev("""q=>{
 display.quality=q; display.effects=true;
 const p=G.p[0],o=G.p[1];p.awake=440;o.awake=440;p.iron=200;o.phaseTime=72;
 for(const id of ['burning','poison','bleeding'])applyState(p,id,120);
 o.ice=45;
 const limit=InkFX.limit();
 for(const tag of ['parry','guard','break','dash','hit'])G.fx(tag,p.x,p.y-25,1,1,'',18);
 updateGame();draw();
 const s=InkFX.scene(G);
 InkFX.burst(s,p.x,308,1,2,3000,4,2);
 const peak=s.live.length;
 const x=s.live[0].x;draw();draw();
 if(x!==s.live[0].x)throw Error('draw moved particles');
 for(let i=0;i<50;i++)updateGame();
 draw();const count=s.live.length;
 display.effects=false;updateGame();draw();
 return [limit,peak,count,s.live.length,s.pool.length]
}""",q)
 print(q,res)
 assert res[0]==res[1]==[150,400,900,1800][q-1] and res[2]<res[0] and res[3]==0
assert not errors,errors
b.close()
