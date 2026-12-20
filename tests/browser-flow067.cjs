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
 const modern=typeof G.timeline==='function',images=[],movie=[],log=[];
 await Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas].map(i=>i.decode()));
 const tests=runChecks(),failed=Object.keys(tests).filter(k=>!tests[k].pass);
 Object.assign(display,{effects:true,depth:false,flash:true,quality:2});
 function play(route){
  const g=new Arena(0,[0,1],true),[p,o]=g.p;p.x=280;o.x=313;
  const frames=[],moves=[];let last='',sent='',did=false;
  g.input(0,'j',{u:route!==0});
  for(let i=0;i<130;i++){
   if(route===0){
    if(!g.freeze&&p.cancel&&['j1','j2','j3'].includes(p.a)&&sent!==p.a){sent=p.a;g.input(0,p.a==='j3'?'k':'j')}
   }else if(!g.freeze&&p.cancel&&p.a!==sent&&['lift','air','air2','air3'].includes(p.a)&&!did){
    sent=p.a;g.input(0,'j',{u:p.a==='air3'&&route===1})
   }
   if(route===1&&i===61){did=true;g.input(0,'j')}
   g.tick();ComicFX.tick(g);InkFX.tick(g);
   if(p.a!==last){moves.push([i,p.a]);last=p.a}
   frames.push([p.a,p.f,p.x,p.y,o.life,o.stun,o.y,p.qi,o.chain]);
   if((route===0&&i===40)||(route===1&&[34,60,69].includes(i))){
    render(g,true,false);images.push(canvas.toDataURL())
   }
   if(route===1&&modern&&i%2===0){render(g,true,false);movie.push(canvas.toDataURL('image/jpeg',.93))}
  }
  log.push(moves);return frames
 }
 const jump=play(0),bounce=play(1),standard=play(2);
 if(modern&&!(jump[40][3]<310&&bounce[69][8]===6))throw Error(JSON.stringify([jump[40],bounce[69]]));
 if(modern&&(!log[0].some(a=>a[1]==='j2')||log[1].filter(a=>a[1]==='lift').length<2))throw Error(JSON.stringify(log));
 G.p[0].x=300;G.p[1].x=335;const life=G.p[1].life;
 for(const name of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(name,{code:'KeyJ',key:'j',bubbles:true}));
 for(let i=0;i<20;i++)updateGame();
 return {modern,images,movie,standard,log,key:G.p[1].life<life,total:Object.keys(tests).length,failed}
}