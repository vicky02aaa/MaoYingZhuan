from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1280, 'height': 820})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script('window.requestAnimationFrame = callback => {window.nextFrame=callback; return 42}')
    page.add_init_script('let trialSeed=20261217; Math.random=()=>((trialSeed=(Math.imul(trialSeed,1664525)+1013904223)>>>0)/4294967296)')
    page.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').resolve().as_uri())
    run = page.evaluate
    def click(key):
        page.locator(f'[data-action="{key}"]:visible').last.click()
    def tick(frames):
        run('n=>{for(let i=0;i<n&&!paused;i++){updateGame();if(G.end)showEnd()}draw()}', frames)
    click('trial')
    click('trialHero2')
    click('trialScroll2')
    click('trialBegin')
    assert run("trial.route.map(row=>row.length).join(',')==='2,2,1'")
    assert run("new Set(Array.from({length:32},()=>JSON.stringify(new TrialRun(2,2).route))).size>2")
    for depth in range(3):
        click('trialNode0')
        assert run('G.p[0].life===trial.life&&G.p[0].scroll===2&&G.p[1].life===trial.path.at(-1).life')
        tick(60)
        if depth == 0:
            page.keyboard.press('Escape')
            assert run("paused&&panel==='trialPause'")
            page.keyboard.press('Escape')
        # 只靠键盘输入与正常 60 Hz 战斗逻辑完成对局。
        for turn in range(300):
            state = run('({done:paused, x:G.p[0].x, enemy:G.p[1].x, y:G.p[0].y, ey:G.p[1].y, ready:!G.p[0].cd||G.p[0].phase2||G.p[0].phase3,scroll:!G.p[0].extraCD,qi:G.p[0].qi, beans:G.p[0].beans, power:G.p[0].power, stun:G.p[0].stun, chain:G.p[0].chain, escape:G.p[0].escapeCD})')
            if state['done']:
                break
            dist = state['enemy'] - state['x']
            if state['beans'] and state['stun'] and state['chain']>=2 and not state['escape']:
                key='g'
            elif state['beans'] == 4:
                key='o'
            elif state['power'] == 100:
                key='h'
            elif state['scroll'] and abs(dist)<185:
                key='k'
            elif state['ready'] and abs(dist)<79:
                key='i'
            elif abs(dist)>64 and state['qi']>=15 and abs(state['ey']-state['y'])<55:
                key='u'
            elif abs(dist)>53:
                key='d' if dist>0 else 'a'
            else:
                key='j'
            page.keyboard.down(key)
            tick(12 if key in ('d','a') else 20)
            page.keyboard.up(key)
        print('round', depth+1, run('({phase:trial.phase,life:G.p.map(p=>p.life),wn:trial.won,frames:G.t})'))
        if depth<2:
            assert run("trial.phase==='reward'&&trial.offer.length===3&&new Set(trial.offer).size===3")
            click('trialArt'+str(run('Math.max(0,trial.offer.findIndex(a=>a.id==="heal"))')))
            assert run('trial.arts.length===trial.depth&&trial.phase==="map"')
        else:
            assert run("trial.phase==='done'&&trial.won")
    click('trialLeave')
    assert run('trial===null&&G.mode===0')
    click('trial')
    click('trialBegin')
    click('trialNode1')
    run('G.p[0].life=0;G.intro=0')
    tick(1)
    assert run("trial.phase==='done'&&!trial.won")
    click('trialAgain')
    click('trialBegin')
    assert run('trial.depth===0&&trial.life===1000&&!trial.arts.length')
    click('trialConfirmLeave')
    click('trialLeave')
    assert run("trial===null")
    assert not errors, errors
    print('全程按键通关、分支、继承、三选一、失败、重开和退出通过')
    browser.close()
