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
 await js('let before=newPath(0,3,4,24);before.w=50;launchJ(before);G.intro=0;draw();true');await snap('king');
 await js('royalCast(G,3);G.p[0].x=390;for(let n=0;n<G.king.wind+6;n++)emperorTick(G);draw();true');await snap('final');
 await js('launchJ(newPath(0,1,0,20));for(let i=0;i<125;i++)updateGame();draw();true');await snap('battle');
 await js("newGame(0);let opening=newPath(0,3,4,24);opening.phase='pick';opening.opening=true;opening.remaining=1;opening.found=-1;opening.choices=offerJ(opening);launchJ(opening);true");await snap('pick');
 await js('newGame(0);putJ(0,null);true');continue
 }
 await js('Promise.all(Object.values(tImages).map(i=>i.decode())).then(()=>true)');
 const result=await js('('+exercise.toString()+')()');
 console.log('PASS',JSON.stringify(result));fs.writeFileSync(file+'.json',JSON.stringify(result));
 await js("newGame(0);let opening=newPath(0,3,4,24);opening.phase='pick';opening.opening=true;opening.remaining=1;opening.found=-1;opening.choices=offerJ(opening);launchJ(opening);true");
 await snap('pick');
 await js("handleJ('jhPick0');for(let i=0;i<152;i++)updateGame();draw();true");await snap('battle');
 await js("let trial90=newPath(0,3,4,24);trial90.w=50;launchJ(trial90);G.intro=0;draw();true");await snap('king');
 const movie=await js('('+demo.toString()+')()');result.count=movie;
 await js('let finish=newPath(0,3,4,24);finish.w=50;launchJ(finish);G.intro=0;G.p[1].x=390;G.p[0].x=306;G.king.phase=G.phase=5;G.p[1].life=12500;royalCast(G,15);for(let n=0;n<G.king.wind+76;n++)emperorTick(G);draw();true');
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
 for(let style=0;style<2;style++)for(let m=0;m<4;m++){let ticks=0;
 const r=newPath(m,m,0,20);gainJ(r,offerJ(r)[0]);launchJ(r);
 let frames=0,picks=1,maxCombo=0,blocks=0,attacks=0,eliteAt=-1,first=[],lives=r.revive;
 while(r.phase!=='over'&&frames<160000){
 if(panel==='jPause'&&paused)closePanel();if(r.phase==='pick'){picks++;clockJ(2500);if(r.phase==='pick')handleJ('jhPick0');continue}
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
 if(g.king)ticks++;
 const h=g.king,threat=style&&(h&&h.k>=0&&!h.lock?h.zones.some(a=>a.at-h.frame>0&&a.at-h.frame<16&&Math.abs(p.x-a.x)<a.r+24):g.runes.some(a=>a.t<=14&&Math.abs(p.x-a.x)<a.r+18));
 if(threat){
 keys.l=dx<0;keys.r=!keys.l;
 if(!h||h.zones.some(a=>a.at-h.frame<=5))g.input(0,'lDash',keys);
 }else if(frames%(style?12:17)===0)g.input(0,p.beans>=4&&Math.abs(dx)<120?'o':!p.cd&&Math.abs(dx)<122?'i':Math.abs(dx)>125?'uShot':'j',keys);
 if(frames%65===0&&p.y>o.y+34)g.input(0,'k',keys);
 if(style&&p.stun&&p.beans&&!p.escapeCD)g.input(0,'escape',keys);if(p.power>=100)g.input(0,'wake',keys);
 updateGame();clockJ(1000/60);frames++;maxCombo=Math.max(maxCombo,p.combo);
 if(r.phase!=='fight'){blocks+=g.blocks;attacks+=g.attempts}
 if(frames%2900===0)draw()
}
runs.push([m,r.w,r.phase,frames,r.life,r.max,r.kills,r.cards.length,timeJ(r),G.king?.phase,G.king?.dead,G.p[1].life,r.kills,style,ticks,G.p[0].life,!!G.cleared&&r.w===length90(r)]);}
 check(runs.every(x=>x[1]>=6&&['over','retry'].includes(x[2]))&&runs.slice(4).every(x=>x.at(-1)),'runs '+JSON.stringify(runs));
 check(archive90.length===405,'pool');
 for(let id=150;id<555;id++){const r=newPath(0,1,1);r.choices=[id];gainJ(r,id);const z=new Expedition(r);z.proc(z.p[1],'j1',25);check(Number.isFinite(z.p[1].life),'card '+id)}
const reports=[];
 const trial=newPath(0,3,0);trial.w=50;
 const q=new Expedition(trial),[hero,king]=q.p;q.intro=0;hero.x=king.x-60;royalCast(q,3);q.king.frame=q.king.wind-1;emperorTick(q);
 hero.power=100;q.input(0,'wake');emperorTick(q);check(!q.king.lock&&!hero.stun&&hero.awake,'wake release');
 const free=new Expedition(newPath(0,1,1));free.intro=0;free.input(0,'j');check(free.p[0].a&&!free.p[0].buf.length,'immediate');
 for(let d=0;d<4;d++){
 const r=newPath(0,d,0,33);check(r.max===1000,'start');r.w=length90(r);r.life=504;launchJ(r);G.intro=0;
 const h=G.king,[p,b]=G.p;
 check(h.layers===[3,6,10,16][d]&&b.maxHP===[6000,18000,42000,80000][d],'hp');
 check(p.life===[1000,804,654,504][d],'prep '+p.life);p.life=382;G.heal(150);p.iron=90;check(p.life===382&&p.iron===0,'heal');saveJ();
 check(verifyJ({version:812,slots:[getJ(0),null,null],book:journal()}),'snapshot');
 launchJ(getJ(0));check(G.p[0].life===382,'repeated prep');
 let count=0;
 for(const k of decks912.slice(0,d+1).flat()){
 const g=new Expedition({...r,snap:null,life:1000}),[v,o]=g.p,H=g.king;g.intro=0;v.x=o.x-63;
 royalCast(g,k);const a=H.zones[0];v.x=a.x;if(k===12)v.y=216;H.frame=H.wind-1;
 emperorTick(g);
 if(throws912[k]){
 check(H.lock,'capture '+k);let limit=150;while(H.lock&&--limit)emperorTick(g);
 check(limit>0&&v.inv>=48&&H.safe&&v.tilt912===0,'release '+k);
 check(v.life===1000-Math.round(tyrantSkills[k][4]*[.55,.83,1.02,1.16][d]),'budget '+v.life+' '+k);
 v.inv=H.safe=0;v.phaseTime=20;royalCast(g,k);H.frame=H.wind-1;v.x=H.zones[0].x;emperorTick(g);check(!H.lock,'phase');
 count++
 }else check(v.life<1000,'miss '+k+' '+v.life)
 }
 let v=G.p[1];for(let z=1;z<G.king.phases;z++){v.life=Math.floor(v.maxHP*fateGate(G.king));emperorTick(G);check(G.king.phase===z+1,'phase '+z);G.king.change=0}
 saveJ();check(verifyJ({version:812,slots:[getJ(0),null,null],book:journal()}),'last snapshot');
 fracture(G,2000);check(G.king.broken===[240,180,150,120][d],'break');reports.push([d,count,b.maxHP,h.layers,G.king.phase]);
 }
 const v=newPath(0,2,3);v.w=12;v.phase='pick';v.remaining=1;v.choices=offerJ(v);v.ms=650000;launchJ(v);handleJ('jhPick0');check(v.elapsed===650000&&v.ms===0&&v.w===13,'chapter');
 clockJ(300);check(v.ms===0,'paused');closePanel();clockJ(1200000);check(v.phase==='over','cap');
 const old=newPath(0,0,1);old.format=818;old.cards=[1,2,3];launchJ(old);check(G.paths[0]===3&&!G.fused[0],'legacy');
 newGame(0);jRank=3;jHero=4;beginJ();handleJ('jhLock0');let id=G.run.choices[0];handleJ('jhRoll');check(G.run.choices.includes(id),'locking');let j=G.run.choices.indexOf(id);handleJ('jhBan'+j);check(!G.run.choices.includes(id),'ban');draw();
 return {runs,reports,skills:22,slots:true,chapter:true,cards:archive90.length}
}
function demo(){
 window.take=[];window.poses=[];
 for(const [index,k] of [3,5,10,11,12,13,14,15,19,21].entries()){
 const r=newPath(0,3,4,24);r.w=50;launchJ(r);G.intro=0;const [p,b]=G.p,h=G.king;
 const stage=[1,2,3,3,4,4,4,5,4,5][index];b.x=k===14?458:395;p.x=k===5||k===13?166:b.x-64;b.d=-1;h.phase=G.phase=stage;
 b.life=Math.round(b.maxHP*[0,1,.7,.52,.31,.16][stage]);h.layer=Math.ceil(b.life/h.unit);
 royalCast(G,k);
 const frames=h.wind+(throws912[k]?.[0]||75)+8;
 for(let i=0;i<frames;i++){
 if(k===12&&i===h.wind-11){p.vy=-10;p.ground=false}
 updateGame();draw();
 if(i%2===0)take.push(canvas.toDataURL('image/jpeg',.85));
 if(i===h.wind+([32,24,41,44,32,47,51,78,24,18][index]))poses.push(canvas.toDataURL('image/jpeg',.9))
 }
 if(throws912[k]&&p.life===1000)throw Error('demo missed '+k)
 }
 return take.length
}
function pose(){return poses}
