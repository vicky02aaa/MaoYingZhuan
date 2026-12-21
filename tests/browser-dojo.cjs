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
  if(last)assert.equal(result.standard.length,last.length);
  last=result.standard;
  fs.writeFileSync(file+'.json',JSON.stringify(result));
  for(let [i,pic] of images.entries())fs.writeFileSync(file+i+'.png',Buffer.from(pic.split(',')[1],'base64'));
  for(const [idx,cmd] of [[0,result.modern?'book(0);for(let n=0;n<17;n++)bookTick();draw()':'routes()'],[3,'training()'],[6,result.modern?'labSetup()':'training()']]){
   const clip=await js(cmd+';(()=>{const {x,y,width,height}=document.querySelector("#stage").getBoundingClientRect();return {x,y,width,height,scale:1280/width}})()');
   const snap=await send('Page.captureScreenshot',{format:'png',clip});
   fs.writeFileSync(file+idx+'.png',Buffer.from(snap.data,'base64'))
  }
  assert.equal(result.failed.length,0);assert.equal(result.key,true);assert(!errors.length);
 }
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});
async function exercise(){
 const modern=document.title.includes('v0.7.7'),images=[],movie=[],log=[],standard=[];
 await Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas].map(i=>i.decode()));
 const failed=[];let anchors=0;
 Object.assign(display,{effects:true,depth:false,wash:true,classic:false,flash:true,quality:2});
 if(modern){
   const seal=skySeal;
   try{
     for(let k=0;k<10;k++)for(const d of [-1,1])for(const action of ['','j3',openers[k],'second','extra']){
       const g=new Duel(2,[k,0],true),p=g.p[0];p.awake=200;p.school=1;p.x=320;p.d=d;
       if(action){g.start(p,action);p.f=activeMove(p)[0]+1}
       let found=false;
       skySeal=(x,y,r,...rest)=>{
         if(r===36&&!found){
           if(!Number.isFinite(x+y)||Math.abs(x)>32||y>0||y< -65)throw Error('anchor '+k);
           found=true;anchors++
         }
         return seal(x,y,r,...rest)
       };
       celActor(p,40,false,false);if(!found)throw Error('missing aura '+k)
     }
   }finally{skySeal=seal}
 }
 if(modern){
   const old=bind[0][8];bind[0][8]='Mouse3';
   for(let k=0;k<10;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     book(k,i,j);
     if(!$('card').textContent.includes(keyName('Mouse3')))throw Error('binding');
     for(let n=0;n<11;n++)bookTick();
     if(folio.g.p[0].nine?.stage!==j)throw Error('preview '+k+i+j)
   }
   bind[0][8]=old;labSetup();const meter=document.querySelector('[data-meter="beans"]');
   meter.value=2;document.querySelector('[data-action="applyLab"]').click();
   if(G.p[0].beans!==2)throw Error('meter');
 }
 for(const [kind,mode,dummy] of [[0,0,0],[9,0,4],[7,0,5],[4,1,0]]){
   const g=new Duel(mode,[kind,3],true);g.intro=0;g.dummy=modern?dummy:0;
   const [p,o]=g.p;p.x=260;o.x=mode?410:309;o.beans=2;
   for(let i=0;i<102;i++){
     if(!mode&&[0,16,32,50,70,88].includes(i))g.input(0,dummy===5?'j':'i',{u:kind===0});
     g.tick([{},{}]);if(modern)labTick(g);
     ComicFX.tick(g);InkFX.tick(g);render(g,dummy===5,false);if(modern)labPaint(g);
     if(modern)movie.push(canvas.toDataURL('image/jpeg',.86));
     if([10,27,63].includes(i)){images.push(canvas.toDataURL());log.push([kind,i,o.a,o.life,g.lab?.msg])}
   }
 }
 G.p[0].x=300;G.p[1].x=335;const life=G.p[1].life;
 for(const name of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(name,{code:'KeyJ',key:'j',bubbles:true}));
 for(let i=0;i<60;i++){updateGame();standard.push([G.p[0].a,G.p[0].f,G.p[1].life])}
 const key=G.p[1].life<life;
 if(!key)throw Error('Keyboard J did not hit the practice target');
 if(modern){
  for(const kind of [0,1,2,3,4,5,6,7,8,9])for(const route of [1,2]){
   const g=new Duel(0,[kind,0],true);g.p[0].power=100;G=g;held=[{},{}];
   const fire=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
   if(route===2)fire('KeyW',true);fire('KeyH',true);fire('KeyH',false);if(route===2)fire('KeyW',false);
   updateGame();if(g.p[0].school!==route)throw Error('keyboard route '+route)
  }
 }
 if(modern){
  for(let i=0;i<10;i++){
    const g=new Duel(1,[i,(i+1)%10],true);useStage(g,i,i%2===1);g.intro=0;
    for(let n=0;n<95;n++){
      if(n===0||n===28||n===55)g.input(0,'i',{s:i%2===1,u:i%2===0});
      g.tick([{},{}]);
    }
    render(g,false,false);
    if(g.p.some(p=>!Number.isFinite(p.x+p.y+p.life)))throw Error('map '+i)
  }
  const original=bind[0][8];try{
   const g=new Duel(2,[0,1],true);g.intro=0;G=g;held=[{},{}];bind[0][8]='Mouse3';
   for(const type of ['mousedown','mouseup'])canvas.dispatchEvent(new MouseEvent(type,{button:3,bubbles:true,cancelable:true}));
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:bind[1][8],bubbles:true}));
   updateGame();if(g.p.some(p=>p.nine?.stage!==0))throw Error('mouse or second player')
  }finally{bind[0][8]=original}
 }
 return {modern,movie,standard,log,images,key,anchors,failed}
}