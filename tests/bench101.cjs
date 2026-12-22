const {chromium,firefox}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const output={};
 for(const engine of [chromium,firefox]){
 const browser=await engine.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
 await page.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2])).href);
 await page.waitForFunction(()=>window.__omGame?.ready,null,{polling:100});
 await page.evaluate(()=>{if(!document.title.includes("凝神追影"))throw Error("title");for(let hz of [60,120,144]){newGame(0);G.intro=0;last=0;acc=0;let renders=0,n=0,orig=updateGame;updateGame=()=>n++;const origDraw=draw;draw=()=>renders++;try{for(let f=0;f<=hz;f++)frame(100+1000*f/hz);if(renders<59||renders>61)throw Error("duplicate render "+renders);if(n<59||n>60)throw Error("refresh "+n)}finally{draw=origDraw;updateGame=orig}}});
 const stats=await page.evaluate(()=>{
 const check=(x,s)=>{if(!x)throw Error(s)};
 display.quality=1;
 const results=[];
 for(let scale of [.8,1,1.25,1.5]){document.body.style.zoom=scale;const rect=document.getElementById('stage').getBoundingClientRect();check(rect.width>0&&rect.height>0,'zoom');results.push([scale,Math.round(rect.width)])}
 document.body.style.zoom='';
 const first=newPath(0,0,2,20);launchJ(first);saveJ();saveJ();localStorage.setItem(jKey+jSlot,'{');check(getJ(jSlot)?.h===2,'restore');putJ(jSlot,null);check(!getJ(jSlot),'delete');
 
 for(let m=0;m<5;m++){const r=newPath(m,1,0,25);launchJ(r);G.intro=0;for(let i=0;i<75;i++)updateGame();draw();saveJ();check(getJ(jSlot)?.m===m,'route '+m)}
 const cost=[],frames=[];
 for(let k=0;k<10;k++){
 let r=newPath(0,2,k,30);launchJ(r);G.intro=0;G.p[0].power=100;
 for(let i=0;i<60;i++){
   let t=performance.now();if(i===12)G.input(0,'wake');if(i===53)G.input(0,'i');updateGame();let u=performance.now();draw();cost.push(u-t);frames.push(performance.now()-t)
 }
 }
 const p=a=>[.5,.95,.99].map(q=>+a.sort((x,y)=>x-y)[Math.floor(a.length*q)].toFixed(2));
 return {zoom:results,logic:p(cost),drawIncluded:p(frames)}
 });
 for(const [width,height] of [[1280,720],[1366,768],[1920,1080],[2560,1440],[3840,2160],[2560,1080]]){
 await page.setViewportSize({width,height});
 const bounds=await page.evaluate(()=>{let r=document.querySelector('#stage').getBoundingClientRect();return [r.width,r.height,r.x,r.y]});
 assert(bounds[0]>0&&bounds[1]>0&&bounds[2]>=-1&&bounds[3]>=-1,JSON.stringify(bounds))
 }
 assert.deepEqual(errors,[]);output[engine.name()]={version:browser.version(),...stats};console.log('TIMING',JSON.stringify(output))
 }finally{await browser.close()}
 }
 fs.writeFileSync('timings.json',JSON.stringify(output,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
