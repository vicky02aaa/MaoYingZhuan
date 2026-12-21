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

 await js('exitSettings();true');
 if(!modern){
 await js('launchJ(newPath(0,1,0,20));for(let i=0;i<125;i++)updateGame();draw();true');await snap('battle');
 await js("G.run.phase='pick';G.run.choices=offerJ(G.run);G.run.remaining=1;pickJ();true");await snap('pick');
 await js('newGame(0);putJ(0,null);true');continue
 }
 await js('Promise.all(Object.values(tImages).map(i=>i.decode())).then(()=>true)');
 const result=await js('('+exercise.toString()+')()');
 console.log('PASS',JSON.stringify(result));fs.writeFileSync(file+'.json',JSON.stringify(result));
 await snap('pick');
 await js("handleJ('jhPick0');for(let i=0;i<152;i++)updateGame();draw();true");await snap('battle');
 await js("let trial90=newPath(0,2,4,24);trial90.w=35;launchJ(trial90);G.intro=0;draw();true");await snap('king');
 const movie=await js('('+demo.toString()+')()');result.count=movie;
 await snap('final');
 const showcase=await js('('+pose.toString()+')()');
 for(const [i,data] of showcase.entries())fs.writeFileSync('pose'+i+'.jpg',Buffer.from(data.split(',')[1],'base64'));
  fs.mkdirSync('movie',{recursive:true});
 for(let i=0;i<result.count;i+=12)(await js('take.slice('+i+','+(i+12)+')')).forEach((v,j)=>fs.writeFileSync('movie/'+(i+j)+'.jpg',Buffer.from(v.split(',')[1],'base64')));
 if(errors.length)throw Error(errors.join('\n'));
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});

function exercise(){
 newGame(0);for(let i=0;i<3;i++)putJ(i,null);
 const check=(v,m)=>{if(!v)throw Error(m)}; let runs=[],shots=[],seen=new Set();
 for(let m=0;m<4;m++){
 const r=newPath(m,m,0,20);gainJ(r,offerJ(r)[0]);launchJ(r);
 let frames=0,picks=1,maxCombo=0,blocks=0,attacks=0,eliteAt=-1,first=[],lives=r.revive;
 while(r.phase!=='over'&&frames<160000){
 if(panel==='jPause'&&paused)closePanel();if(r.phase==='pick'){picks++;clockJ(12000);if(r.phase==='pick')handleJ('jhPick0');continue}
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
 if(frames%2900===0)draw()
}
runs.push([m,r.w,r.phase,frames,r.life,r.max,r.kills,r.cards.length,timeJ(r),G.king?.phase,G.king?.dead,G.p[1].life,r.kills,!!journal().won.includes(m===0?0:m)]);}
 check(runs.every(x=>x.at(-1)&&x[9]===3&&x[10]>=77),'full run '+JSON.stringify(runs));
 check(archive90.length===405,'pool');
 for(let id=150;id<555;id++){const r=newPath(0,1,1);r.choices=[id];gainJ(r,id);const z=new Expedition(r);z.proc(z.p[1],'j1',25);check(Number.isFinite(z.p[1].life),'card '+id)}
 let boss=newPath(0,3,1);boss.w=50;launchJ(boss);G.intro=0;let h=G.king;
 fracture(G,999);check(h.broken>=240,'break');h.broken=0;
 for(let i=0;i<10;i++){royalCast(G,i);let count=h.duration;for(let j=0;j<count;j++){emperorTick(G);if(j===h.wind)draw()}check(h.k===-1,'skill '+i)}
 saveJ();check(verifyJ({version:812,slots:[getJ(0),null,null],book:journal()}),'snapshot');
 launchJ(getJ(0));check(G.king.serial===h.serial,'restore');
 const v=newPath(0,2,3);v.w=12;v.phase='pick';v.remaining=1;v.choices=offerJ(v);v.ms=650000;launchJ(v);handleJ('jhPick0');check(v.elapsed===650000&&v.ms===0&&v.w===13,'chapter');
 clockJ(300);check(v.ms===0,'paused');closePanel();clockJ(1200000);check(v.phase==='over','cap');
 const old=newPath(0,0,1);old.format=818;old.cards=[1,2,3];launchJ(old);check(G.fused[0],'legacy');
 newGame(0);jRank=3;jHero=4;beginJ();handleJ('jhLock0');let id=G.run.choices[0];handleJ('jhRoll');check(G.run.choices.includes(id),'locking');let j=G.run.choices.indexOf(id);handleJ('jhBan'+j);check(!G.run.choices.includes(id),'ban');draw();
 return {runs,skills:10,slots:true,chapter:true,cards:archive90.length}
}
function demo(){
 window.take=[];const [p,b]=G.p;
 for(let i=0;i<600;i++){
 if(i===170)b.life=Math.floor(b.maxHP*.64);
 if(i===345)b.life=Math.floor(b.maxHP*.29);
 if(i%22===0)G.input(0,i%88===0?'i':'uShot',{});
 if(i%110===0)G.input(0,'k',{});
 updateGame();clockJ(1000/60);draw();if(i%2===0)take.push(canvas.toDataURL('image/jpeg',.86))
 }
 return take.length
}
function pose(){
 const pictures=[];
 for(let k=0;k<10;k++){
 let r=newPath(0,3,3,9);r.w=50;launchJ(r);G.intro=0;const h=G.king;G.p[0].x=243;G.p[1].x=420;h.phase=G.phase=k<4?1:k<7?2:3;G.p[1].life=Math.floor(G.p[1].maxHP*[1,1,.56,.26][h.phase]);
 royalCast(G,k);for(let i=0;i<h.wind+[1,-16,4,0,12,12,10,8,7,5][k];i++)emperorTick(G);draw();pictures.push(canvas.toDataURL('image/jpeg',.85))
 }
 return pictures
}