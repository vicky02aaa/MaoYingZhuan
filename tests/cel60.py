from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':1280,'height':840})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.add_init_script("window.requestAnimationFrame=()=>1")
 p.goto(Path(sys.argv[1]).resolve().as_uri())
 results=p.evaluate("""()=>{
 const samples=[],results=[];
 for(let quality of [1,2,3,4]){
   display.quality=quality;
   const g=new Duel(2,[4,5],true);g.intro=0;g.p[0].x=250;g.p[1].x=292;
   let log=[],start=performance.now();
   for(let n=0;n<90;n++){
    if(n===0||n===26||n===53)g.input(0,'i');
    g.tick();render(g,false,true);
    log.push(g.p.map(o=>[o.x,o.y,o.a,o.f,o.life,o.stun,o.cd,o.meter]))
   }
   C.getImageData(0,0,1,1);
   if(canvas.width!==quality*640||canvas.height!==quality*360)throw Error('size');
   results.push([quality,((performance.now()-start)/90).toFixed(2)]);
   samples.push(JSON.stringify(log))
 }
 if(new Set(samples).size!==1)throw Error('quality drift');
 display.quality=2;let checks=0;
 for(let k=0;k<10;k++)for(let side=0;side<2;side++){
   let g=new Duel(2,[k,k],true);g.intro=0;const p=g.p[side];
   for(let a of ['j1','j2','j3','j4','j5','low','lift','air','grab','shot',openers[k],'second','extra',finishers[k]]){
    g.start(p,a);const m=combatMove(k,p.a,p.boost);p.f=m[0]+1;render(g,false,false);checks++
   }
 }
 return {results,checks}
}""")
 assert not errors,errors
 print(results)
