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


 const source=fs.readFileSync('src/pixelfx/imperial.js','utf8')+'\n'+fs.readFileSync('src/tyrant.js','utf8');
 const art=await js('(async()=>{'+source+'\nreturn ('+(async function(){
 await Promise.all(Object.values(tImages).map(img=>img.decode()));
 const a=document.createElement('canvas');a.width=960;a.height=540;
 const c=window.c=a.getContext('2d'),cap=window.cap=(v,l,h)=>Math.min(h,Math.max(l,v));
 for(let i=0;i<4;i++){
 c.save();c.translate(i%2*480,Math.floor(i/2)*270);c.scale(.75,.75);c.beginPath();c.rect(0,0,640,360);c.clip();
 imperialHall(180,1+i%3);tigerBody({x:400,y:310,d:-1,crown:{wind:75,k:[-1,1,0,3][i],frame:[0,63,79,79][i],phase:[1,1,2,3][i]}},180);c.restore()
 }
 return a.toDataURL('image/jpeg',.87).split(',')[1]
}).toString()+' )()})()');
 fs.writeFileSync('evidence/study.txt',art);sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();process.exit(process.exitCode||0)});