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
def step(n):ev("n=>{while(n-->0)updateGame();draw()}",n)
def change(name,value):
 p.locator('#rule_'+name).fill(str(value))
def settings():
 p.keyboard.press('Escape');act('custom')
settings()
assert ev("document.querySelector('#timeVal').value==='60 秒'")
change('hp1',2200);change('hp2',3000);change('time',120);change('tier',3)
assert ev("document.querySelectorAll('.ruleTrack i:not([hidden])').length===4")
p.screenshot(path='对战设置-v0.6.2.8.png')
act('applyBout');step(1);assert ev('G.p[0].life===2200&&G.p[1].maxHP===3000&&G.left===Infinity')
p.reload();assert ev('G.p[0].life===2200&&G.p[1].maxHP===3000&&rules.tier===3')
act('atlas');act('place4');p.locator('[data-mode="2"]').evaluate('el=>el.click()');act('go');step(55)
assert ev('G.left===7200&&G.tier===3')
ev("G.p[0].x=32;G.p[1].x=G.width-32")
p.keyboard.down('a');p.keyboard.down('ArrowRight');step(64)
p.keyboard.up('a');p.keyboard.up('ArrowRight')
assert ev('G.p[0].x===14&&G.p[1].x===G.width-14')
p.screenshot(path='断剑峰界线-v0.6.2.8.png')
p.keyboard.press('Space');step(4);p.keyboard.press('Space');step(3);assert ev('G.p[0].vx>0')
ev('G.left=1;G.p[0].life=200');step(1);assert ev('G.end.win===1')
ev('showEnd()');act('next');assert ev('G.left===7200&&G.p[0].life===2200')
settings();change('time',0);act('applyBout');step(150);assert ev("G.left===Infinity&&$('time').textContent==='∞'")
ev("squads=[[0,1,2],[3,2,1]];newGame(2)");assert ev('G.p[0].bench.life===2200&&G.p[1].bench.maxHP===3000')
assert ev("()=>{const t=new TrialRun(0,0,Math.random,rules),g=t.enter(0);return g.p[0].maxHP===2200&&g.p[1].maxHP===780&&g.left===Infinity&&g.tier===3}")
settings();act('ruleDefault');act('applyBout');assert ev('G.p[0].maxHP===1300&&G.left===3600&&G.tier===1')
assert not errors,errors
print('settings, persistence, timer, walls, wall jump, rematch, teams, trial and reset passed')
b.close()
