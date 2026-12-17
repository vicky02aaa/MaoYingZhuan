from playwright.sync_api import sync_playwright
import os
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1280,'height':840});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("window.requestAnimationFrame=()=>1;localStorage.setItem('maoScrolls36','[[8,9,10,11],[1,2,3,4]]')")
 p.goto(next(Path('.').glob('*5.5.html')).resolve().as_uri() if list(Path('.').glob('*5.5.html')) else Path('index.html').resolve().as_uri())
 ev=p.evaluate
 assert ev('equipped[0].length===10&&equipped[0].slice(0,4).join()==="8,9,10,11"')
 def act(n):p.locator('[data-action="'+n+'"]:visible').last.click(timeout=3000)
 for k in range(4,10):
  act('select');act('pick0'+str(k));act('books');act('hero'+str(k));act('book15');act('bookDone');act('go')
  assert ev('G.p[0].scroll===15&&G.p[0].kind==='+str(k))
  ev('''()=>{for(let s=0;s<16;s++){
    const g=new Duel(2,G.kinds,true);g.intro=0;g.p[0].x=300;g.p[1].x=337;g.p[0].scroll=s;g.input(0,'extra');
    for(let t=0;t<60;t++){g.tick();if(t%8===0)render(g,false,false)}
    if(!g.p[0].extraCD)throw Error(s)
  }}''')
  print(k,'16 loadouts OK')
 act('party');act('pc04');act('pc15');act('pc29');act('pg')
 assert ev('G.p[0].kind===4&&G.p[0].bench.kind===5&&G.p[0].helper===9')
 ev('''()=>{G.input(0,'tag');for(let t=0;t<14;t++){updateGame();draw()}}''')
 assert ev('G.p[0].kind===5')
 assert not errors,errors
 print('legacy archive and squad OK');b.close()
