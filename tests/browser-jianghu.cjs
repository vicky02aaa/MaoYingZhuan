const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),os=require('node:os'),url=require('node:url'),assert=require('node:assert');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mao-pfx-'));
const chrome=cp.spawn(process.env.CHROMIUM||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--disable-extensions','--user-data-dir='+tmp,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'});
const sleep=n=>new Promise(r=>setTimeout(r,n));
async function run(){
 let f=path.join(tmp,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(f);i++)await sleep(100);
 const port=fs.readFileSync(f,'utf8').split('\n')[0];
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const sock=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise(r=>sock.onopen=r);
 sock.onclose=()=>{if(pending.size)throw Error('Chrome closed during capture')};
 let id=0,pending=new Map(),errors=[];
 sock.onmessage=({data})=>{let a=JSON.parse(data);if(a.id)pending.get(a.id)?.(a.result);pending.delete(a.id);if(a.method==='Runtime.exceptionThrown')errors.push(a.params.exceptionDetails.exception?.description)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);sock.send(JSON.stringify({method,params,id}))});
 const js=async expression=>{let a=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description);return a.result.value};
 await send('Runtime.enable');await send('Page.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0'});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false});

 for(const file of process.argv.slice(2)){
 const modern=file!=='old.html';
 await send('Page.navigate',{url:url.pathToFileURL(path.resolve(file)).href});
 for(let i=0;i<70&&!await js('!!window.__omGame');i++)await sleep(80);
 if(errors.length)throw Error(errors.join('\n'));
 async function snap(key){
 await sleep(180);
 const clip=await js('(()=>{let {x,y,width,height}=document.getElementById("stage").getBoundingClientRect();return {x,y,width,height,scale:960/width}})()');
 const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:91,clip});
 fs.writeFileSync((modern?'new':'old')+key+'.jpg',Buffer.from(shot.data,'base64'))
 }
 await js('Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas].map(i=>i.decode())).then(()=>{draw();settings(0)})');
 await js('exitSettings();actions.trial();draw();true');
 if(!modern){
 await snap('hub');await js('launchJ(newPath(0,1,0,20));for(let i=0;i<100;i++)updateGame();draw();true');await snap('battle');await js('newGame(0);putJ(0,null);true');continue
 }
 const result=await js('('+exercise.toString()+')()');
 console.log('PASS',JSON.stringify(result));
 fs.writeFileSync(file+'.json',JSON.stringify(result));
 await snap('hub');
 await js('handleJ("jhPlay0");draw();true');await snap('battle');
 await js('pauseJ();true');await snap('pause');
 await js('handleJ("jhExit");handleJ("jhPlay1");draw();true');await snap('elite');
 fs.mkdirSync('movie',{recursive:true});
 for(let i=0;i<result.count;i+=12)(await js('take.slice('+i+','+(i+12)+')')).forEach((v,j)=>fs.writeFileSync('movie/'+(i+j)+'.jpg',Buffer.from(v.split(',')[1],'base64')));
 if(errors.length)throw Error(errors.join('\n'));
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});
async function exercise(){
 const check=(v,msg)=>{if(!v)throw Error(msg)};

 newGame(0);for(let j=0;j<3;j++)putJ(j,null);settings(0);check(rules.time===90&&rules.hp1===rules.hp2,'rules');exitSettings();
 hubJ();handleJ('jhNew');check(panel==='jPick'&&G.run.opening&&jSlot===0,'opening');
 handleJ('jhPick0');check(G.run.w===1&&G.run.d===0&&G.p[0].life>=2200,'start');
 let runs=[],shots=[],seen=new Set();
 for(let m=0;m<5;m++){
 const r=newPath(m,0,0,20);gainJ(r,offerJ(r)[0]);launchJ(r);
 let frames=0,picks=1,maxCombo=0,blocks=0,attacks=0,eliteAt=-1,first=[],lives=r.revive;
 while(r.phase!=='over'&&frames<72000){
 if(r.phase==='pick'){picks++;clockJ(12000);if(r.phase==='pick')handleJ('jhPick0');continue}
 if(r.phase!=='fight')break;
 const g=G,[p,o]=g.p;
 if(!g.t){
 if(r.w<6)check(!g.command&&g.targets().every(z=>z.enemy),'early elite');
 if(r.w===6){check(g.elite&&g.mobs.length===2&&!o.enemy&&r.kills>=43,'elite');eliteAt=r.kills;if(!m)shots[1]=structuredClone(getJ(jSlot))}
 if(r.w<7)first.push(g.total)
 }
 for(let z of g.targets())if(z.enemy)seen.add(z.job);
 const dx=o.x-p.x,keys={l:dx< -37,r:dx>37};
 held[0]=keys;
 if(frames%17===0)g.input(0,p.beans>=4&&Math.abs(dx)<120?'o':!p.cd&&Math.abs(dx)<122?'i':Math.abs(dx)>125?'uShot':'j',keys);
 if(frames%65===0&&p.y>o.y+34)g.input(0,'k',keys);
 if(p.power>=100)g.input(0,'wake',keys);
 updateGame();clockJ(1000/60);frames++;maxCombo=Math.max(maxCombo,p.combo);
 if(r.phase!=='fight'){blocks+=g.blocks;attacks+=g.attempts}
 if(frames%900===0)draw()
 }
 runs.push({m,first,eliteAt,frames,picks,maxCombo,blocks,attacks,revives:lives-r.revive,kills:r.kills,stage:r.w,time:timeJ(r),phase:r.phase,win:journal().won.includes(m)});
 console.log(JSON.stringify(runs.at(-1)));
 check(runs.at(-1).win&&eliteAt>=43,'failed before elite '+JSON.stringify(runs.at(-1)))
 }
 jSlot=0;let r=newPath(1,0,4,20);gainJ(r,45);launchJ(r);
 window.take=[];
 for(let i=0;i<390;i++){
 const [p,o]=G.p,dx=o.x-p.x;
 if(i===61){saveJ();shots[0]=structuredClone(getJ(0))}
 if(i>66&&i%15===0)G.input(0,i%105===0?'i':Math.abs(dx)>100?'uShot':'j',{});
 held[0]={l:dx< -38,r:dx>38};updateGame();clockJ(1000/60);draw();
 if(i%2===0)take.push(canvas.toDataURL('image/jpeg',.84));if(paused)break
 }
 check(take.length>45,'short clip');
 const legacy=newPath(0,1,1);delete legacy.format;legacy.max=legacy.life=1800;launchJ(legacy);check(legacy.life===2200,'migration');
 check(verifyJ({version:812,slots:[shots[0],shots[1],legacy],book:journal()}),'backup');
 launchJ(structuredClone(shots[1]));check(!G.p[1].enemy&&G.mobs.length===2&&G.elite,'restored elite');
 clockJ(1200000);check(G.run.phase==='over','time');
 newGame(0);putJ(1,shots[1]);putJ(0,shots[0]);hubJ();handleJ('jhPlay0');check(G.age===shots[0].snap.age&&G.targets().length===shots[0].snap.units.length,'restore');
 pauseJ();const age=G.run.ms;clockJ(4000);check(G.run.ms===age,'pause');handleJ('jhExit');draw();
 return {runs,count:take.length,jobs:seen.size}
}