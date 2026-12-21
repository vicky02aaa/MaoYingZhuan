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
const urlGame=url.pathToFileURL(path.resolve(process.argv[2])).href;
 async function launch(){
   await send('Page.navigate',{url:'about:blank'});await sleep(160);
   await send('Page.navigate',{url:urlGame});
   for(let i=0;i<100&&!await js('!!window.__omGame');i++)await sleep(80);
   if(errors.length)throw Error(errors.join('\n'))
 }
 async function check(expr){
   if(!await js(expr))throw Error(expr)
 }
 await launch();
 await check("G.left===Infinity&&rules.time===90");
 await check("newGame(1);G.left===5400");
 await check("newGame(2);G.left===5400");
 for(let i=0;i<4;i++){
   await js('settings('+i+');draw()');
   await check("document.getElementById('card').scrollHeight<=document.getElementById('card').clientHeight+1");
   const clip=await js('(()=>{const {x,y,width,height}=document.querySelector("#card").getBoundingClientRect();return {x:x-8,y:y-8,width:width+16,height:height+16,scale:0.88}})()');
   const snap=await send('Page.captureScreenshot',{format:'jpeg',quality:88,clip});
   fs.writeFileSync('menu'+i+'.txt',snap.data);
 }
 await check("configAction('time120');configAction('tab1');configAction('shake');configAction('exit');rules.time===90&&!paused");
 await check("G.wins[0]=1;settings();document.querySelector('[data-action=cfg-time120]').click();configAction('tab3');document.querySelector('[data-action=key08]').click();rebind('Mouse3');draft.r.time===120&&draft.b[0][8]==='Mouse3'&&bind[0][8]!=='Mouse3'");
 await js("configAction('save')");
 await check("rules.time===120&&G.left===5400&&G.wins[0]===1&&bind[0][8]==='Mouse3'");
 await check("G.end={match:false};actions.next();G.left===5400");
 await check("newGame(1);G.left===7200");
 await js("localStorage.setItem('maoBout7',JSON.stringify({time:60,hp1:1700,tier:3}))");
 await launch();
 await check("rules.time===90&&rules.hp1===1700&&rules.tier===3&&bind[0][8]==='Mouse3'");
 await js("settings();configAction('time60');configAction('save')");
 await launch();await check("rules.time===60");
 await js("settings();configAction('reset');configAction('save')");
 await launch();await check("rules.time===90");
 await check("settings();configAction('time0');draft.r.time===0");
 await js("configAction('save')");await launch();await check("newGame(1);G.left===Infinity");
 await js("select(1);settings();configAction('exit')");
 await check("!!document.querySelector('[data-action=go]')&&!draft");
 await js("closePanel();settings(2);configAction('enabled');configAction('save')");
 await launch();await check("!enabled");
 await check("settings(3);waitKey=[0,4];rebind(draft.b[1][4]);new Set(draft.b.flat()).size===32");
 assert(!errors.length);console.log('SETTINGS PASS');
 sock.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{chrome.kill();setTimeout(()=>process.exit(process.exitCode||0),250)});
