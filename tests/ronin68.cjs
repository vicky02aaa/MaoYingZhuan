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
 assert(!new TrialRun(4,0).drafts.flat().some(a=>a.id.startsWith('iai')));
 console.log('ronin68: both sides, routes, costs, input, projectiles, finishers, trial ok')
}