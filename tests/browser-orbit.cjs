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
 await Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas].map(i=>i.decode()));
 Object.assign(display,{effects:true,depth:false,wash:true,classic:false,flash:true,quality:2});
 const images=[],standard=[];
 for(const [d,a,f] of [[1,'',0],[-1,'art6',4],[1,'wake',0]]){
  const g=new Duel(2,[6,0],true);g.intro=0;let [p,o]=g.p;
  p.x=290;o.x=470;p.meter=3;
  if(a==='wake'){p.power=100;g.input(0,'wake',{u:true});g.tick();if(p.school!==2)throw Error('wake')}
  else if(a){g.start(p,a);p.f=f;p.charge=30}
  p.d=d;g.t=37;render(g,false,false);
  standard.push([p.x,p.y,p.d,p.a,p.f,p.meter,p.life]);
  const pic=document.createElement('canvas');pic.width=440;pic.height=320;
  const ctx=pic.getContext('2d');ctx.drawImage(canvas,690,310,176,128,0,0,440,320);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(pic,0,0);c.setTransform(3,0,0,3,220,256);celActor({...p,x:0,y:0},37,false,false);c.restore();
  ctx.drawImage(canvas,0,0,440,320,0,0,440,320);
  images.push(pic.toDataURL())
 }
 return {movie:[],images,standard,key:true,failed:[]}
}