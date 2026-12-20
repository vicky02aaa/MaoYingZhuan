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
 let id=0,pending=new Map(),errors=[];
 sock.onmessage=({data})=>{let a=JSON.parse(data);if(a.id)pending.get(a.id)?.(a.result);if(a.method==='Runtime.exceptionThrown')errors.push(a.params.exceptionDetails.exception?.description)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);sock.send(JSON.stringify({method,params,id}))});
 const js=async expression=>{let a=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description);return a.result.value};
 await send('Runtime.enable');await send('Page.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0'});
 let last;
 for(const file of process.argv.slice(2)){
  await send('Page.navigate',{url:url.pathToFileURL(path.resolve(file)).href});
  for(let i=0;i<70&&!await js('!!window.__omGame');i++)await sleep(80);
  if(errors.length)throw Error(errors.join('\n'));
  const result=await js('('+exercise.toString()+')()');
  if(result.movie?.length){
   fs.mkdirSync('movie',{recursive:true});
   result.movie.forEach((v,i)=>fs.writeFileSync('movie/'+i+'.jpg',Buffer.from(v.split(',')[1],'base64')));
  }
  delete result.movie;
  const images=result.images;delete result.images;
  console.log(JSON.stringify(result));
  if(last)assert.deepStrictEqual(result.log,last);
  last=result.log;
  fs.writeFileSync(file+'.json',JSON.stringify(result));
  for(let [i,pic] of images.entries())fs.writeFileSync(file+i+'.png',Buffer.from(pic.split(',')[1],'base64'));
  assert.equal(result.failed.length,0);assert.equal(result.key,true);assert(!errors.length);
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});
async function exercise(){
 const movie=[],modern=typeof ComicFX!=='undefined',images=[],log=[],types=[];
 await Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas].map(i=>i.decode()));
 const tests=runChecks(),failed=Object.keys(tests).filter(k=>!tests[k].pass);
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 Object.assign(display,{effects:true,depth:false,flash:true,quality:2});
 const tick=g=>{if(modern)ComicFX.tick(g);InkFX.tick(g)};
 const drawOne=g=>render(g,false,false);
 const scenarios=['hit','heavy','guard','parry','break','landing','wallBurst'];
 for(const [i,type] of scenarios.entries()){
  const g=new Arena(0,[0,1],true),[p,o]=g.p;
  p.x=280;o.x=325;
  if(i<5){
   const move=['j1','j5','j1','j1','breach'][i];g.start(p,move);p.f=moveOf(0,move)[1];
   g.hit(p,o,move,1,['','','guard','counter','guard'][i])
  }else{
   o.ground=false;o.y=308;o.vy=3;
   if(i===6)Object.assign(o,{x:g.wallRight,y:288,stun:20,rebound:1,vx:8}),p.x=o.x-64;
   g.step(o,p,{})
  }
  tick(g);
  if(modern){let h=ComicFX.host(g);types.push(h.items.map(it=>it.spec.type));check(h.items.some(it=>it.spec.type===type),type+JSON.stringify(types))}
  for(let j=0;j<3;j++){g.tick();tick(g)}
  log.push([o.life,o.guard,o.x,o.y,o.stun,p.beans,g.t]);
  drawOne(g);
  const crop=document.createElement('canvas');crop.width=462;crop.height=290;
  const x=i===6?818:365;
  crop.getContext('2d').drawImage(canvas,x,i===6?340:390,462,290,0,0,462,290);
  images.push(crop.toDataURL());
  if(modern){
   const h=ComicFX.host(g),f=h.frame;tick(g);drawOne(g);check(f===h.frame,'paused');
   for(let j=0;j<30;j++){
    if(j<20){drawOne(g);movie.push(canvas.toDataURL('image/jpeg',.91))}
    g.tick();tick(g)
   }
   check(!h.items.some(it=>it.spec.type===type),'expired '+type)
  }
 }
 G.p[0].x=300;G.p[1].x=335;
 const life=G.p[1].life;
 for(const name of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(name,{code:'KeyJ',key:'j',bubbles:true}));
 for(let i=0;i<20;i++)updateGame();
 const key=G.p[1].life<life;
 const timing=[];
 for(const quality of [1,2,3,4]){
  display.quality=quality;
  const g=new Arena(0,[0,1],true);g.p[0].x=270;g.p[1].x=325;
  const samples=[];
  for(let n=0;n<36;n++){
   g.tick();if(n%6===0)g.fx('heavy',320,279,1,0,'',23);
   tick(g);const t=performance.now();drawOne(g);
   if(n>=6)samples.push(performance.now()-t)
  }
  samples.sort((a,b)=>a-b);
  timing.push({quality,mean:+(samples.reduce((a,b)=>a+b)/30).toFixed(2),p95:+samples[28].toFixed(2)})
 }
 return {modern,movie,timing,images,types,log,key,total:Object.keys(tests).length,failed}
}