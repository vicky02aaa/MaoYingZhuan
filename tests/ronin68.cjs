const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 function pair(route=0,side=0){
  const g=new Duel(2,[5,5],true);g.intro=0;const p=g.p[side],o=g.p[1-side];
  p.x=side?345:295;o.x=640-p.x;
  if(route){p.power=100;g.input(side,'wake',{u:route===2});g.tick();assert.equal(p.school,route);assert.equal(p.meter,3)}
  return {g,p,o}
 }
 for(const side of [0,1])for(const route of [0,1,2]){
  const {g,p,o}=pair(route,side);p.meter=2;g.input(side,'j');
  for(let i=0;i<24&&!g.freeze;i++)g.tick();
  assert(p.cancel);g.input(side,'lDash',{u:true});while(g.freeze)g.tick();g.tick();assert.equal(p.a,'j1');
  g.input(side,'lDash',{u:true});g.tick();
  assert.equal(p.meter,1);assert.equal(p.qi,80);assert.equal(p.a,route===2?'wheel':'rush');
  assert.equal(Math.sign(p.x-o.x),(side?1:-1)*(route===2?1:-1));
  const t=pair(route,side);t.p.meter=2;t.g.start(t.p,'j1');assert(!t.g.action(t.p,{key:'lDash',u:true}));assert.equal(t.p.meter,2);
  const u=pair(route,side);u.p.beans=4;u.g.input(side,'o');for(let i=0;i<38;i++)u.g.tick();
  assert(!u.p.beans&&!u.p.awake);assert(u.o.life<1500);assert.equal(u.p.bladeForm,route);
  for(const lane of [-1,0,1]){
   const r=pair(route,side);r.o.x=side?50:590;r.p.meter=2;
   r.g.input(side,'uShot',{u:lane>0,s:lane<0});for(let i=0;i<20&&!r.g.shots.length;i++)r.g.tick();
   const s=r.g.shots[0];assert(s);assert.equal(s.bladeForm,route);assert.equal(s.lane,lane)
  }
 }
 for(let i=0;i<3;i++){
  const run=new TrialRun(5,0,()=>.3),fight=run.enter(0);fight.end={};fight.p[1].life=0;run.settle(fight);
  assert(run.offer.every(a=>a.id.startsWith('iai')));run.choose(i);assert.equal(run.arts.length,1)
 }
 for(const id of ['iaiMirror','iaiTide','iaiWind']){
  const {g,p,o}=pair();g.trial=new TrialRun(5,0,()=>.2);g.trial.arts=[iaiArts.find(a=>a.id===id)];
  g.trial.path=[{damage:1}];p.meter=2;
  if(id==='iaiMirror'){
   g.input(0,'i');for(let j=0;j<10;j++)g.tick();
   assert.equal(g.fields.filter(e=>e.heroField==='rift').length,1)
  }else if(id==='iaiTide'){
   o.x=510;g.input(0,'uShot',{s:true});for(let j=0;j<31&&!o.stun;j++)g.tick();
   assert(o.vx<0&&o.life<1500)
  }else{
   g.input(0,'j');for(let j=0;j<20&&!p.cancel;j++)g.tick();while(g.freeze)g.tick();
   g.input(0,'lDash',{u:true});g.tick();for(let j=0;j<18&&!p.windLink;j++)g.tick();
   assert(p.windLink&&o.vy<0);
   while(g.freeze)g.tick();g.input(0,'j');g.tick();assert.equal(p.a,'air')
  }
 }
 for(const route of [0,1,2]){
  const {g,p,o}=pair(route);g.input(0,'i');let phase=0,seen=new Set();
  for(let i=0;i<90;i++){
   if(!g.freeze&&((p.phase2&&!phase)||(p.phase3&&phase===1))){g.input(0,'i');phase++}
   g.tick();if(p.cut)seen.add(p.cut.stage)
  }
  assert.equal(seen.size,3);assert(o.life<1350);if(route===2)assert.equal(p.x,295)
 }
 const squad=new Squad(2,[[5,0,1],[2,1,0]],true),q=squad.p[0];
 squad.intro=0;q.power=100;squad.input(0,'wake',{u:true});squad.tick();
 squad.switchIn(q);assert(!q.school&&!q.bladeForm,'no school inherited by ally');
 squad.switchIn(q);assert.equal(q.school,2);assert(q.awake>0);
 for(const charge of [26,27]){
   const {g,p,o}=pair(2);g.start(p,'art5');p.charge=charge;
   g.hit(p,o,'art5',1,'guard');assert.equal(!!o.broken,charge===27)
 }
 const miss=pair();miss.p.meter=2;miss.o.x=600;miss.g.input(0,'j');
 for(let j=0;j<24;j++){if(j===3)miss.g.input(0,'lDash',{u:true});miss.g.tick()}
 assert.equal(miss.p.meter,2);assert.equal(miss.p.qi,100);
 assert(!new TrialRun(4,0).drafts.flat().some(a=>a.id.startsWith('iai')));
 console.log('ronin68: both sides, routes, costs, input, projectiles, finishers, trial ok')
}