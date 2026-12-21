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
 await snap('prefs');
 await js('exitSettings();actions.trial();draw();true');await snap('hub');
 if(!modern)continue;
 const result=await js('('+exercise.toString()+')()');
 console.log('PASS',JSON.stringify(result));
 fs.writeFileSync(file+'.json',JSON.stringify(result));
 await js('launchJ(newPath(1,1,1,20));G.intro=0;for(let i=0;i<85;i++)updateGame();draw();true');
 await snap('battle');
 fs.mkdirSync('movie',{recursive:true});
 for(let i=0;i<result.count;i+=12)(await js('take.slice('+i+','+(i+12)+')')).forEach((v,j)=>fs.writeFileSync('movie/'+(i+j)+'.jpg',Buffer.from(v.split(',')[1],'base64')));
 await js('G.finalCut=null;G.p[1].life=0;checkJ();draw();true');await snap('pick');
 if(errors.length)throw Error(errors.join('\n'));
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});
async function exercise(){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 newGame(0);settings(0);
 check(document.querySelectorAll('.jTrack').length===3&&rules.time===90,'sliders');
 $('opt_hp1').value=2200;$('opt_hp1').oninput();check(draft.r.hp2===2200,'sync');
 $('opt_hp1').nextElementSibling.click();check(draft.r.hp2===1300,'defaults');
 exitSettings();newGame(2);check(G.left===5400&&G.p[1].life===G.p[0].life,'duel');

 const sample=[];
 for(let m=0;m<5;m++){
 const r=newPath(m,1,0,23);let frames=0,loss=0,picks=0;
 while(r.w<=roads[m][1]){
 let g=new Expedition(r),p=g.p[0],b=g.p[1],t=0;
 while(t<7200&&b.life>0&&r.lamp){
 let d=b.x-p.x,keys={l:d< -32,r:d>32};
 if(t%15===0)g.input(0,p.beans>=4&&Math.abs(d)<100?'o':!p.cd&&Math.abs(d)<150?'i':Math.abs(d)>120?'uShot':'j',keys);
 if(t%60===0&&p.y>b.y+40)g.input(0,'k',keys);
 if(p.power>=100)g.input(0,'wake',keys);
 g.tick([keys,{}]);t++;
 if(!p.life){loss++;p.life=p.maxHP;g.end=null;g.finalCut=null}
 }
 frames+=t;if(!r.lamp)r.lamp=100;
 r.xp+=14*(g.defeated||0)+(g.boss?125:g.elite?95:72);
 let n=1+Math.floor(r.xp/100);r.xp%=100;picks+=n;
 while(n--)gainJ(r,offerJ(r)[0]);
 r.life=Math.min(r.max,p.life+(m===2?610:405));r.w++;
 }
 sample.push([m,Math.round(frames/60),picks,loss])
 }
 let waves=0;
 for(let m=0;m<5;m++){
 launchJ(newPath(m,m%4,m,10));
 while(G.run.phase!=='over'){
 let g=G;g.intro=0;
 if(g.boss){g.p[1].life=500;g.cast();g.advance();check(g.phase===2,'phase')}
 for(let j=0;j<12;j++)updateGame();
 draw();g.p[1].life=0;g.finalCut=null;checkJ();waves++;
 if(waves>65)throw Error('loop');
 while(G.run.phase==='pick'){
 check(new Set(G.run.choices).size===3,'choices');
 check(verifyJ({version:812,book:journal(),slots:[G.run,null,null]}),'save validation');let old=G.run.choices.join();launchJ(getJ(jSlot));check(old===G.run.choices.join(),'restore');handleJ('jhPick0')
 }
 }
 }
 check(waves===59,'waves '+waves);
 launchJ(newPath(1,1,2));clockJ(1200000);check(G.run.phase==='over'&&!getJ(jSlot),'cap');
 for(let h=0;h<10;h++){
 let r=newPath(1,1,h,h);r.cards=[15*h,15*h+12,15*h+13];
 launchJ(r);G.intro=0;G.mobs[0].x=G.p[0].x+27;G.input(0,'j',{});
 for(let j=0;j<95;j++){if(j===35)G.input(0,'i',{});updateGame();if(j%20===0)draw()}
 check(G.fused[h],'fusion')
 }

 launchJ(newPath(1,1,3,12));G.intro=0;
 const two=G.mobs.slice(0,2);
 for(let o of two){o.x=G.p[0].x+24;o.wait=99}
 G.input(0,'j',{});for(let i=0;i<20;i++)updateGame();
 check(two.every(o=>o.life<o.maxHP),'area hit');
 const oldTime=G.run.ms;pauseJ();clockJ(5000);check(G.run.ms===oldTime,'paused');
 check(!verifyJ({version:812,slots:[null,null,{h:-1}],book:journal()}),'malformed save');
 for(const key of Object.keys(mix)){
 const g=new Expedition(newPath(1,1,0,12)),b=g.p[1];g.affinity=key.split('').map(Number);
 g.proc(b,'j1',20);g.proc(b,'j1',20);check(b.jMarkUntil===0,'reaction '+key)
 }
 let r=newPath(1,1,4,20);r.cards=[45,75,46,47,32];r.items=[3];launchJ(r);G.intro=0;
 window.take=[];
 for(let i=0;i<360;i++){
 const [p,o]=G.p;
 held[0]={l:o.x<p.x-38,r:o.x>p.x+38};
 if(i%85===0)G.input(0,'i',{});
 else if(i%14===0)G.input(0,Math.abs(p.x-o.x)>110?'uShot':'j',held[0]);
 updateGame();clockJ(1000/60);draw();
 if(i%2===0)take.push(canvas.toDataURL('image/jpeg',.84));
 if(paused)break
 }
 check(take.length>60,'movie');
 return {sample,waves,count:take.length,heroes:10,modes:5,damage:G.p[1].maxHP-G.p[1].life,settings:true,cap:true,resume:true}
}