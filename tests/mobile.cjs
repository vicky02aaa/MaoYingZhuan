const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const url=process.argv[2],live=url.startsWith('https:');
async function test(engine,full){
 const browser=await engine.launch();
 try{
 for(const [width,height,mode] of [[844,390,'phone'],[1024,768,'tablet'],[1366,768,'desktop'],...(full?[[667,375,'small'],[1280,800,'wide']]:[])]){
 const touch=mode!=='desktop',errors=[];
 const device=engine===webkit&&touch?require('playwright').devices[mode==='tablet'?'iPad Pro 11':'iPhone 13']:null;
 const page=await browser.newPage({...(device||{}),screen:{width,height},viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
 page.on('pageerror',e=>{errors.push(e.message);console.log('JSERR',e.message)});
 page.setDefaultTimeout(7000);
 const res=await page.goto(url);assert.equal(res.status(),200);
 assert((await res.body()).equals(fs.readFileSync('dist/MaoYingZhuan-v0.11.1.html')));
 await page.waitForFunction(()=>window.__omGame?.ready&&!G.intro);
 const key=j=>page.locator('[data-key="0-'+j+'"]');
 const point=async j=>{let r=await key(j).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}};
 if(touch){
 console.log('ENV',engine.name(),mode,await page.evaluate(()=>[navigator.userAgent,navigator.maxTouchPoints,matchMedia('(pointer:coarse)').matches]));await key(4).waitFor();console.log('READY',mode);
 await page.evaluate(()=>{G.p[0].power=65;G.p[0].beans=5});
 await page.waitForTimeout(130);
 if(full)await page.screenshot({path:'pics/'+mode+'.jpg',quality:90});
 let bad=await page.evaluate(()=>[...document.querySelectorAll('.finger')].filter(b=>{let r=b.getBoundingClientRect();return r.left<-.2||r.right>innerWidth+.2||r.y<0||r.bottom>innerHeight+.2||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.finger')!==b}).map(b=>b.dataset.key));
 assert.deepEqual(bad,[]);
 await key(4).tap();await page.waitForFunction(()=>G.p[0].a==='j1');
 await page.waitForFunction(()=>!G.p[0].a);
 if(engine===chromium){
 const c=await page.context().newCDPSession(page);
 const evt=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
 let a={...await point(2),id:1},b={...await point(7),id:2};
 await evt('touchStart',[a]);await evt('touchStart',[a,b]);
 assert(await page.evaluate(()=>held[0].u&&held[0].uShot&&G.p[0].lane===1),'up+shot');
 await evt('touchCancel',[]);await page.waitForFunction(()=>!held[0].u&&!held[0].uShot);
 await evt('touchStart',[{...await point(0),id:3}]);await evt('touchMove',[{...await point(1),id:3}]);
 await page.waitForFunction(()=>held[0].r&&!held[0].l);
 await evt('touchEnd',[]);await page.waitForFunction(()=>!held[0].r);
 }
 await page.waitForTimeout(180);await page.tap('#arrange');console.log('EDITOR',await page.evaluate(()=>[paused,panel,document.getElementById('tune').hidden]));await page.waitForSelector('#tune');
 const prev=await point(4);
 await page.mouse.move(prev.x,prev.y);await page.mouse.down();await page.mouse.move(width*.61,height*.64,{steps:5});await page.mouse.up();
 await page.locator('#alpha').evaluate(b=>{b.value=22;b.dispatchEvent(new Event('input'))});
 await page.tap('#keepPad');await page.waitForSelector('#tune',{state:'hidden'});await page.reload();await key(4).waitFor();
 assert(Math.abs((await point(4)).x-width*.61)<3,'drag persistence');
 assert.equal(await page.evaluate(()=>document.getElementById('touch').style.getPropertyValue('--tone')),'0.22');
 await page.setViewportSize({width:height,height:width});await page.waitForTimeout(350);
 const orientation=await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,matchMedia('(orientation:portrait)').matches]);console.log('ORIENTATION',mode,orientation);
 if(orientation[4]||orientation[3]>orientation[2])await page.waitForSelector('#rotateHelp');
 else{
  assert.equal(engine.name(),'webkit');
  const vertical=await browser.newPage({...device,isMobile:true,hasTouch:true,screen:{width:height,height:width},viewport:{width:height,height:width},deviceScaleFactor:1});
  await vertical.goto(url);await vertical.waitForSelector('#rotateHelp',{timeout:5000});await vertical.close();
  console.log('WebKit used separate portrait context')
 }
 await page.setViewportSize({width,height});await page.waitForTimeout(250);await key(4).waitFor();
 await page.waitForFunction(()=>!paused);await page.waitForTimeout(350);await page.tap('#arrange');console.log('RESET',mode,await page.evaluate(()=>[paused,panel,document.getElementById('tune').hidden]));await page.tap('#defaultPad');await page.tap('#keepPad');
 assert(Math.abs((await point(4)).x-prev.x)<3,'reset');
 if(mode==='phone'){
 await page.setViewportSize({width:1024,height:768});await page.waitForTimeout(200);assert((await point(4)).x>840);
 await page.setViewportSize({width,height});await page.waitForTimeout(240);
 console.log('HUB');await page.tap('[data-action=trial]');await page.getByText('新的冒险',{exact:true}).tap();await page.waitForFunction(()=>G.run?.phase==='pick');
 await page.locator('[data-action=jhPick0]').first().tap();await page.waitForFunction(()=>G.run?.phase==='fight'&&!G.intro);
 await key(4).tap();
 if(full)await page.screenshot({path:'pics/venture.jpg',quality:88});
 await page.reload();await page.waitForFunction(()=>window.__omGame?.ready);await page.tap('[data-action=trial]');await page.getByText('继续上次冒险',{exact:true}).tap();await page.waitForFunction(()=>G.run?.phase==='fight');
 }
 if(full&&mode==='tablet'){
 const count=await page.evaluate(()=>{
 const seen=new Set();for(let i=0;i<10;i++){kinds=[i,0];newGame(0);G.intro=0;paintPad();for(let n of [4,7,8,9,13,14])seen.add(document.querySelector('[data-key="0-'+n+'"] path').getAttribute('d'))}
 newGame(2);G.intro=0;paintPad();return seen.size});
 assert.equal(count,60);await page.locator('[data-key="1-4"]').tap();await page.waitForFunction(()=>G.p[1].a==='j1');
 await page.screenshot({path:'pics/dual.jpg',quality:88});
 }
 }else{
 assert.equal(await page.locator('.finger').count(),0);await page.keyboard.press('j');await page.waitForFunction(()=>G.p[0].a==='j1');await page.waitForFunction(()=>!G.p[0].a);
 await page.keyboard.press('u');await page.waitForFunction(()=>G.p[0].a==='shot');
 }
 assert.deepEqual(errors,[]);console.log('PASS',engine.name(),mode);await page.close()
 }
 }finally{await browser.close()}
}
(async()=>{await test(chromium,true);if(!live)await test(webkit,false)})().catch(e=>{console.error(e);process.exitCode=1})