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
ev("Promise.all([pixelAtlas.decode(),comboAtlas.decode()])")
stats=ev("""()=>{
 const buf=document.createElement('canvas');buf.width=230;buf.height=180;
 const orig=c,pen=buf.getContext('2d',{willReadFrequently:true});
 c=pen;
 const digest=()=>{let h=0;for(const n of new Uint32Array(pen.getImageData(0,0,230,180).data.buffer))h=(Math.imul(h,31)+n)|0;return h};
 const result=[];
 try{
  for(const quality of [1,2,3,4]){
   display.quality=quality;
   const groups=Array.from({length:10},()=>new Set);
   for(let k=0;k<10;k++)for(const [a,i] of Object.entries(strikeSlot)){
    const p=actor(0,k,0);p.a=a;const m=activeMove(p);p.f=m[0]+1;
    pen.clearRect(0,0,230,180);pen.save();pen.translate(85,125);
    comboStroke(p,m,i);pen.restore();
    const stroke=digest();if(!stroke)throw Error('empty stroke '+a+k);
    pen.clearRect(0,0,230,180);
    if(!contact659({x:110,y:88,d:1,color:k,comboSlot:i},.13))throw Error('atlas missing');
    const hit=digest();if(!hit)throw Error('empty impact '+a+k);
    groups[i].add(hit)
   }
   result.push(groups.map(g=>g.size))
  }
 }finally{c=orig}
 return result
}""")
print(stats)
assert stats==[[10]*10]*4
assert not errors,errors
b.close()
