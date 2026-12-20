const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=['combat','team','moves/presentation','pixelfx/events','pixelfx/runtime','tests','adventure','realms','depths','range','inkfx','pixelfx/comic'].map(p=>fs.readFileSync('src/'+p+'.js','utf8')).join('\n');
const env={assert,console,Image:class{},display:{effects:true,quality:2,flash:true}};
vm.runInNewContext(src+'\n('+exercise.toString()+')()',env);
function exercise(){
 const cases=['hit','heavy','guard','parry','break','landing','wallBurst'];
 function trial(i,enabled){
  display.effects=enabled;
  const g=new Arena(0,[0,1],true),[p,o]=g.p;p.x=280;o.x=325;
  if(i<5){
   const move=['j1','j5','j1','j1','breach'][i];g.start(p,move);p.f=moveOf(0,move)[1];
   g.hit(p,o,move,1,['','','guard','counter','guard'][i])
  }else{
   o.ground=false;o.y=308;o.vy=3;
   if(i===6)Object.assign(o,{x:g.wallRight,y:288,stun:20,rebound:1,vx:8}),p.x=o.x-64;
   g.step(o,p,{})
  }
  ComicFX.tick(g);let h=ComicFX.host(g);
  assert.equal(h.size(),enabled?1:0);
  if(enabled)assert.equal(h.items[0].spec.type,cases[i]);
  const f=h.frame;ComicFX.tick(g);assert.equal(h.frame,f);
  const trace=[];
  for(let j=0;j<45;j++){g.tick();ComicFX.tick(g);InkFX.tick(g);trace.push(JSON.stringify([g.p,g.t,g.seed,g.freeze]))}
  assert.equal(h.size(),0);
  return trace.join('|')
 }
 cases.forEach((t,i)=>{assert.ok(trial(i,true)===trial(i,false),t);console.log(t,'ok')});
 const g=new Arena();display.effects=true;
 g.p[1].guard=1;g.hit(...g.p,'j1',1,'guard');ComicFX.tick(g);
 assert.equal(ComicFX.host(g).items[0].spec.type,'break');
 for(let q=1;q<=4;q++){
  g.reset();display.quality=q;
  for(let n=0;n<25;n++)g.fx('heavy',320,290,1,0);
  ComicFX.tick(g);const h=ComicFX.host(g);
  assert.equal(h.size(),[5,9,14,18][q-1]);
  assert.equal(h.items.filter(x=>x.instance&&x.spec.type==='heavy').length,h.size());
  display.effects=false;ComicFX.tick(g);assert.equal(h.size(),0);display.effects=true;
 }
 g.reset();
 g.fx('dust',280,310,1,0,'',9);g.effects.at(-1).landed=true;
 g.fx('dust',280,310,1,0,'',14);g.effects.at(-1).slamFloor=true;
 g.tick();ComicFX.tick(g);assert.equal(ComicFX.host(g).size(),1,'delayed landing');
 console.log('depletion, budgets and clearing ok')
}