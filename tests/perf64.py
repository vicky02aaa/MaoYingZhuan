import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for src in sys.argv[1:]:
  p=b.new_page(viewport={'width':1280,'height':840});p.add_init_script('window.requestAnimationFrame=()=>1')
  p.goto(Path(src).resolve().as_uri())
  print(Path(src).name,flush=True)
  for lv in range(1,5):
   print(lv,p.evaluate("""level=>{
    display.quality=level;G=new Duel(2,[7,4],false);G.intro=0;G.p[0].power=100;G.input(0,"wake");
    if(typeof useStage==='function')useStage(G,7,true);
    heads();let samples=[];
    for(let j=0;j<70;j++){
     if(j===11)G.input(0,'i');if(j===40)G.input(1,'uShot')
     const t=performance.now();G.tick();draw();C.getImageData(0,0,1,1)
     if(j>=10)samples.push(performance.now()-t)
    }
    samples.sort((a,b)=>a-b);return [samples[30].toFixed(2),samples[56].toFixed(2)]
   }""",lv),flush=True)
  p.close()
 b.close()
