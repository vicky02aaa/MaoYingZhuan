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
 await js('Promise.all(Object.values(tImages).map(i=>i.decode())).then(()=>true)');
 for(let part=0;part<2;part++){
 const img=await js('('+lineup.toString()+')('+part+','+modern+')');
 fs.writeFileSync((modern?'new':'old')+(part?'final':'king')+'.jpg',Buffer.from(img.split(',')[1],'base64'))
 }
 if(!modern){


 await js('launchJ(newPath(0,1,0,20));for(let i=0;i<125;i++)updateGame();draw();true');await snap('battle');
 await js("newGame(0);let opening=newPath(0,3,4,24);opening.phase='pick';opening.opening=true;opening.remaining=1;opening.found=-1;opening.choices=offerJ(opening);launchJ(opening);true");await snap('pick');
 await js('newGame(0);putJ(0,null);true');continue
 }
 await js('Promise.all(Object.values(tImages).map(i=>i.decode())).then(()=>true)');
 await js("settings(4);true");await snap('controls');await js("exitSettings();true");
 await js('('+validation.toString()+')()');
 const result=await js('('+exercise.toString()+')()');
 console.log('PASS',JSON.stringify(result));fs.writeFileSync(file+'.json',JSON.stringify(result));
 await js("newGame(0);let opening=newPath(0,3,4,24);opening.phase='pick';opening.opening=true;opening.remaining=1;opening.found=-1;opening.choices=offerJ(opening);launchJ(opening);true");
 await snap('pick');
 await js("handleJ('jhPick0');for(let i=0;i<152;i++)updateGame();draw();true");await snap('battle');


 console.log('CHECK101',await js('('+checks101.toString()+')()'));
 for(const name of ['basic','range','branch','skill','awake','ult','boss','crowd']){
 console.log('FILM',await js('('+shoot101.toString()+')("'+name+'")'));
 fs.mkdirSync('film/'+name,{recursive:true});
 for(let j=0;j<60;j+=10)(await js('shots101.slice('+j+','+(j+10)+')')).forEach((v,i)=>fs.writeFileSync('film/'+name+'/'+(j+i)+'.jpg',Buffer.from(v,'base64')))
 }
 for(const [width,height] of [[1280,720],[1366,768],[1920,1080],[2560,1440],[3840,2160],[2560,1080]]){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
 if(!await js('document.querySelector("#stage").getBoundingClientRect().width>0'))throw Error('layout')
 }
 if(errors.length)throw Error(errors.join('\n'));
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});

function exercise(){
 newGame(0);for(let i=0;i<3;i++)putJ(i,null);
 const check=(v,m)=>{if(!v)throw Error(m)}; let runs=[],shots=[],seen=new Set();
 for(const [m,seed] of [[0,20],[1,20],[2,20],[3,20],[3,21]]){let style=1,ticks=0;
 const r=newPath(m,m,0,seed);gainJ(r,offerJ(r)[0]);launchJ(r);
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
 const dx=o.x-p.x,keys={l:dx< -32,r:dx>32};const aim={l:dx<0,r:dx>=0};
 held[0]=keys;
 if(g.king)ticks++;
 const h=g.king,threat=style&&(h&&h.k>=0&&!h.lock?h.zones.some(a=>a.at-h.frame>0&&a.at-h.frame<16&&Math.abs(p.x-a.x)<a.r+24):g.runes.some(a=>a.t<=14&&Math.abs(p.x-a.x)<a.r+18));
 if(!h&&o.a&&!o.enemy&&!p.a&&Math.abs(dx)<126&&o.f<=g.timeline(o).start){
 if(o.f>=g.timeline(o).start-4&&!p.dc)g.input(0,'lDash',aim);else keys.s=true
 }else if(threat){
 keys.l=dx<0;keys.r=!keys.l;
 if(!h||h.zones.some(a=>a.at-h.frame<=5))g.input(0,'lDash',keys);
 }else if(frames%(style?9:17)===0)g.input(0,p.beans>=4&&Math.abs(dx)<120?'o':!p.cd&&Math.abs(dx)<122?'i':Math.abs(dx)>125?'uShot':'j',aim);
 if(frames%65===0&&p.y>o.y+34)g.input(0,'k',keys);
 if(style&&g.command&&!h&&!p.extraCD&&Math.abs(dx)<115)g.input(0,'extra',aim);
 if(style&&p.stun&&p.beans&&!p.escapeCD)g.input(0,'escape',keys);if(p.power>=100)g.input(0,'wake',keys);
 updateGame();clockJ(1000/60);frames++;maxCombo=Math.max(maxCombo,p.combo);
 if(r.phase!=='fight'){blocks+=g.blocks;attacks+=g.attempts}
 if(frames%2900===0)draw()
}
runs.push([m,r.w,r.phase,frames,r.life,r.max,r.kills,r.cards.length,timeJ(r),G.king?.phase,G.king?.dead,G.p[1].life,r.kills,style,ticks,G.p[0].life,!!G.cleared&&r.w===length90(r),seed]);}
 check(runs.every(x=>x[1]>=6&&['over','retry'].includes(x[2])&&x[7]===x[1]),'single pick '+JSON.stringify(runs));
 check([0,1,2,3].every(d=>runs.some(x=>x[0]===d&&x.at(-2))),'route wins '+JSON.stringify(runs));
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
 return {runs,turnChecks:80,awakeChecks:20,reports,skills:22,slots:true,chapter:true,cards:archive90.length}
}
function validation(){const check=(v,m)=>{if(!v)throw Error(m)};
 for(let k=0;k<10;k++){
 for(const key of ['j','i','uShot','o']){
 let g=new Expedition(newPath(0,1,k,14));g.intro=0;const p=g.p[0],b=g.p[1];p.x=340;b.x=368;for(const x of g.mobs)x.x=410;const left=g.mobs[0];left.x=265;p.beans=6;
 g.input(0,key,{l:true});check(p.d===-1&&g.p[1]===left&&p.a,'left '+k+key);
 }
 for(const key of ['j','i','uShot','o']){
 const g=new Duel(0,[k,2],true),[p,o]=g.p;p.x=310;o.x=380;p.beans=6;g.intro=0;g.input(0,key,{l:true});
 for(let f=0;f<42;f++){g.tick([{},{}]);check(!p.a||p.d===-1,'involuntary turn '+k+key)}
 check(o.life===o.maxHP,'back hit '+k+key)
 }
 for(let side of [false,true]){
 const r=newPath(0,1,k,2);let g=new Expedition(r),p=g.p[0];g.intro=0;p.power=100;g.input(0,'wake',{u:side});check(p.awake===900,'awake '+k);p.awake=451;
 r.snap=g.snapJ();g=new Expedition(r);p=g.p[0];check(p.awake===451&&g.woke,'load '+k);delete r.snap;
 G=g;G.cleared=true;r.xp=99;checkJ();check(r.remaining===1,'one card');handleJ('jhPick0');check(G.run.w===2&&G.p[0].awake===451&&G.run.cards.length===1,'carry '+k);G.tick([{},{}]);check(G.p[0].awake===451,'intro')
 }
 }
 const duel=new Duel(2,[0,1],true);duel.p[0].power=83;duel.p[1].awake=574;duel.end={match:false};duel.next();check(duel.p[0].power===83&&duel.p[1].awake===574,'duel carry');duel.end={match:true};duel.next();check(!duel.p[1].awake&&!duel.p[0].power,'new bout');
 for(let d=0;d<4;d++){let r=newPath(0,d,2);r.w=6;let g=new Expedition(r);g.rand=()=>0;g.intro=0;g.input(0,'j',{l:true});check(g.tier===d+1&&!!g.intent===(d>=2),'tier/read '+d)}
return true}
function lineup(part,modern){
 launchJ(newPath(0,1,0,24));G.intro=0;draw();
 c.save();const z=canvas.width/640;c.setTransform(z,0,0,z,0,0);
 c.fillStyle='#11202b';c.fillRect(0,0,640,360);c.fillStyle='#ffdc91';c.font='bold 16px serif';c.textAlign='left';c.fillText(modern?'群雄问鼎   /   v0.10.0':'天命之战   /   v0.9.12',20,28);
 c.font='12px serif';c.fillStyle='#adbcb7';c.fillText(part?'江湖兵谱   11 — 20':'江湖兵谱   01 — 10',477,28);
 for(let j=0;j<10;j++){
 const k=part*10+j,x=68+j%5*126,y=154+Math.floor(j/5)*154;
 c.save();c.translate(x,y);
 c.fillStyle=j%2?'#1a303b':'#223641';c.fillRect(-58,-112,119,146);
 c.fillStyle='#0e1c25';c.beginPath();c.ellipse(0,0,35,5,0,0,7);c.fill();
 c.translate(-7,0);c.scale(1.69,1.69);littleCat({job:k,d:1,x:0,y:0,walk:.9,wind:0},31);c.restore();
 c.textAlign='center';c.font='bold 13px serif';c.fillStyle='#ffedc4';c.fillText(guards[k],x,y+22)
 }
 c.restore();return canvas.toDataURL('image/jpeg',.94)
}
function checks101(){
 const ok=(a,m)=>{if(!a)throw Error(m)};
 let count=0;
 for(let k=0;k<10;k++)for(let d of [-1,1])for(let dx of [219,220,221])for(let lane of [-1,0,1]){
 const p={x:300,y:310,i:0,d,kind:k},o={x:300+d*dx,y:310,life:12};
 let g={run:true,targets:()=>[{...o,x:300-d},{...o,x:300+d,life:0},{...o,x:300+d,arrive:15},o],width:640};
 const z=closeShotTarget(g,p);ok(z===(dx>220?null:o),'target');
 const s=forgeRange(g,p,z||{x:300+d*220,y:310},{lane,source:k,v:d*10,vy:0});
 ok(s.aim===300+d*Math.min(dx,220),'aim');count++
 }
 const r=newPath(4,1,2,27);launchJ(r);saveJ();saveJ();
 const key=jKey+jSlot;localStorage.setItem(key,'{');ok(getJ(jSlot)?.h===2,'backup');putJ(jSlot,null);ok(!getJ(jSlot)&&!localStorage.getItem(key+'.bak'),'clear');
 held[0]={r:true};window.dispatchEvent(new Event('blur'));ok(!held[0].r&&paused,'focus');
 newGame(0);let ticks=0,peak=0;
 for(let j=0;j<60;j++){
  const g=new Duel(2,[j%10,(j+1)%10],true);g.intro=0;
  for(let i=0;i<3600;i++){
   if(i%31===0)g.input(0,i%2?'uShot':'j');
   g.tick([{},{}]);ticks++;peak=Math.max(peak,g.shots.length);
   if(g.end)g.reset()
  }
  ok(g.p.every(p=>Number.isFinite(p.x+p.y+p.life)),'soak')
 }
 return {count,ticks,peak}
}
function shoot101(name){
 display.quality=3;display.effects=display.flash=true;
 const frames=[],actions=new Set(),boss=name==='boss',herd=name==='crowd';
 let k=({basic:0,range:2,branch:7,skill:4,awake:3,ult:5,boss:9,crowd:4})[name];
 if(boss||herd){
  const r=newPath(0,2,k,24);r.w=boss?length90(r):4;launchJ(r);
 }else{kinds=[k,6];flat=true;newGame(0)}
 G.intro=0;const [p,b]=G.p;p.beans=6;p.power=100;
 p.x=G.width/2-65;b.x=p.x+({range:170,branch:104,awake:69,ult:66,skill:56}[name]||48);
 if(boss){p.x=b.x-63;royalCast(G,3);p.x=G.king.zones[0].x}
 if(herd){let n=0;for(const o of G.targets()){o.x=p.x+(n%2?-1:1)*(55+21*n);o.wait=20+n*9;o.arrive=0;n++}}
 let stage=0,hit=false,grab=false;
 for(let i=0;i<180;i++){
  let key='',dir={};
  if(i>=10&&!G.freeze&&!G.slow){
   if(name==='basic'&&i%5===0)key='j';
   if(name==='range'&&(i===10||i===90)){key='uShot';dir={u:i>60}}
   if(name==='branch'){if(i===10){key='uShot';dir={u:true}}if(i===91){key='uShot';dir={s:true}}}
   if(name==='skill'&&stage<3&&(!stage||(stage===1?p.phase2:p.phase3))){key='i';dir={u:stage===1};stage++}
   if(name==='awake'){if(i===10)key='wake';if(i===75)key='i'}
   if(name==='ult'&&i===10)key='o';
   if(herd&&[10,38,66,115,147].includes(i))key=i===10?'wake':i===38?'j':'i';
   if(key)G.input(0,key,dir)
  }
  updateGame();draw();if(p.a)actions.add(p.a);hit||=b.life<b.maxHP;grab||=!!G.king?.lock;
  if(i%3===0)frames.push(canvas.toDataURL('image/jpeg',.91).split(',')[1])
 }
 window.shots101=frames;return {name,actions:[...actions],hit,grab,awake:p.awake,hp:p.life}
}