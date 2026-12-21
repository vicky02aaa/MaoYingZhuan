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
 let last;
 for(const file of process.argv.slice(2)){
  await send('Page.navigate',{url:url.pathToFileURL(path.resolve(file)).href});
  for(let i=0;i<70&&!await js('!!window.__omGame');i++)await sleep(80);
  if(errors.length)throw Error(errors.join('\n'));
  const result=await js('('+exercise.toString()+')().then(r=>{window.take=r.movie;delete r.movie;return {...r,count:take.length}})');
  result.movie=[];
  for(let i=0;i<result.count;i+=16)result.movie.push(...await js('take.slice('+i+','+(i+16)+')'));
  if(result.movie?.length){
   fs.mkdirSync('movie',{recursive:true});
   result.movie.forEach((v,i)=>fs.writeFileSync('movie/'+i+'.jpg',Buffer.from(v.split(',')[1],'base64')));
  }
  delete result.movie;
  const images=result.images;delete result.images;
  console.log(JSON.stringify({...result,standard:result.standard.length}));
  if(last)assert.deepStrictEqual(result.standard,last);
  last=result.standard;
  fs.writeFileSync(file+'.json',JSON.stringify(result));
  for(let [i,pic] of images.entries())fs.writeFileSync(file+i+'.png',Buffer.from(pic.split(',')[1],'base64'));
  assert.equal(result.failed.length,0);assert.equal(result.key,true);assert(!errors.length);
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});
async function exercise(){
 const modern=document.title.includes('v0.6.11'),images=[],movie=[],log=[],standard=[];
 await Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas].map(i=>i.decode()));
 const failed=[];let anchors=0;
 Object.assign(display,{effects:true,depth:false,wash:true,classic:false,flash:true,quality:2});
 for(const kind of [9])for(const [mode,form,shot] of [['chain',0,66],['distance',0,12],['bridge',0,39],['shadow',1,10],['art',1,41],['sky',1,41],['steel',2,10],['chase',2,36],['sky',2,41]]){
  const g=new Duel(2,[kind,0],true);g.intro=0;const [p,o]=g.p;
  p.power=100;p.beans=4;p.x=218;o.x=mode==='chase'?360:422;
  if(mode==='chain'){p.x=288;o.x=325}
  if(['distance','bridge','art','chase'].includes(mode)){p.x=130;o.x=450}
  
  if(form)g.input(0,'wake',{u:form===2});else g.input(0,mode==='distance'?'i':mode==='bridge'?'uShot':'j');
  let sent='',follow=false,max=0;
  for(let i=0;i<(mode==='shadow'||mode==='steel'?24:mode==='chain'?94:mode==='art'?108:mode==='distance'?44:mode==='bridge'?126:mode==='chase'?100:66);i++){
   if(i===32&&mode==='bridge')g.input(0,'lDash',{u:true});
   if(i===21){
    if(mode==='sky')g.input(0,'o');
    if(mode==='bolt')g.input(0,'uShot',{u:true});
    if(mode==='art')g.input(0,'i');
    if(mode==='chase'){g.input(0,'lDash',{u:true});follow=true}
   }
   if(!g.freeze&&p.cancel&&sent!==p.a){
    if(['chain','bridge','chase'].includes(mode)&&/^(rush|j[1-4])$/.test(p.a)){sent=p.a;g.input(0,'j')}
    if(mode==='chase'&&!follow){follow=true;g.input(0,'lDash',{u:true})}
   }
   if(mode==='art'&&!g.freeze&&i>30&&p.phase2&&!sent){g.input(0,'i');sent='second'}
   if(mode==='art'&&!g.freeze&&p.phase3&&sent==='second'){g.input(0,'i');sent='extra'}
   g.tick();ComicFX.tick(g);InkFX.tick(g);max=Math.max(max,p.combo||0);
   if(i===shot||(modern&&i%2===0)){
    render(g,false,false);
    if(i===shot){images.push(canvas.toDataURL());log.push([kind,mode,form,p.a,p.f,p.x,o.life,p.meter,p.school||0])}
    if(modern&&i%2===0)movie.push(canvas.toDataURL('image/jpeg',.88))
   }
  }
  if(modern&&mode==='chain'&&sent!=='j4')throw Error('five hits '+max);
  if(modern&&mode==='art'&&sent!=='extra')throw Error('skill '+kind+' '+sent);
  if(modern&&form&&p.school!==form)throw Error('school '+mode);
  if(modern&&mode==='bridge'&&sent!=='j4')throw Error('broken approach '+JSON.stringify(log));
  if(modern&&mode==='distance'&&o.life>=1500)throw Error('missed step')
  if(modern&&mode==='sky'&&o.life>=1500)throw Error('missed ultimate')
 }
 G.p[0].x=300;G.p[1].x=335;const life=G.p[1].life;
 for(const name of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(name,{code:'KeyJ',key:'j',bubbles:true}));
 for(let i=0;i<60;i++){updateGame();standard.push([G.p[0].a,G.p[0].f,G.p[1].life])}
 const key=G.p[1].life<life;
 if(!key)throw Error('Keyboard J did not hit the practice target');
 if(modern){
  for(const kind of [9])for(const route of [1,2]){
   const g=new Duel(0,[kind,0],true);g.p[0].power=100;G=g;held=[{},{}];
   const fire=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
   if(route===2)fire('KeyW',true);fire('KeyH',true);fire('KeyH',false);if(route===2)fire('KeyW',false);
   updateGame();if(g.p[0].school!==route)throw Error('keyboard route '+route)
  }
 }
 return {modern,movie,standard,log,images,key,anchors,failed}
}