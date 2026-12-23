const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [mode,width,height] of [['pc',1280,832],['phone',844,390],['tablet',1024,768]]){
 let match;
 for(const ver of [0,1]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:mode!=='pc',isMobile:mode!=='pc'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;let seed=124;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)});
 await page.goto('http://127.0.0.1:8754/MaoYingZhuan-v0.11.'+ver+'.html');
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([pixelfxHitSpark,pixelAtlas,comboAtlas,...Object.values(tImages)].map(im=>im.decode()));kinds=[0,1];flat=true;newGame(0);G.intro=0;G.p[0].x=280;G.p[1].x=323;G.p[0].beans=4;draw()});
 const snap=async path=>page.screenshot({path:'pics/'+path+'.jpg',quality:92});
 let got=false;
 for(let frame=0;frame<240;frame+=4){
 const q=await page.evaluate(frame=>{
 for(let j=0;j<4;j++){
 if(frame+j>=8&&frame+j<112&&(frame+j)%4===0){input(0,4,true);input(0,4,false)}
 updateGame();draw()
 }
 const [p,b]=G.p;
 return [p.combo,p.sum,b.stun,p.show,p.a]
 },frame);
 if(ver&&mode==='pc')await snap('clip'+frame/4);
 if(!got&&q[0]>=3&&q[2]>0){
 got=true;await snap(mode+ver);console.log('MATCH',mode,ver,frame,q);
 if(!ver)match=[frame,...q];else{
 assert.deepEqual([frame,...q],match);
 assert(await page.evaluate(()=>{const a=document.querySelector('.pcRead.side0');return a.offsetWidth>0&&a.querySelector('.damage').textContent==='伤害 '+G.p[0].sum&&getComputedStyle(a).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(document.querySelector('#chain')).display==='none'&&!G.p[0].buf.length}))
 }
 }
 if(got&&(!ver||mode!=='pc'))break
 }
 assert(got,'combo');
 if(ver&&mode==='pc'){
 assert(await page.evaluate(()=>{for(let i=0;i<90;i++)updateGame();draw();return document.querySelector('.side0').hidden}));
 const proof=await page.evaluate(()=>{
 newGame(2);G.intro=0;for(const p of G.p){p.combo=3;p.sum=96;p.show=50}draw();
 const ok=[...document.querySelectorAll('.pcRead')].every(e=>!e.hidden);
 const p=G.p[0];p.stun=8;p.a='';input(0,4,true);input(0,4,false);
 for(let i=0;i<16;i++)updateGame();draw();
 return [ok,!p.a,p.buf.length]});
 assert.deepEqual(proof,[true,true,0]);console.log('HUD PASS fade, dual sides, no deferred strike');
 }
 assert.deepEqual(errors,[]);await page.close()
 }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})