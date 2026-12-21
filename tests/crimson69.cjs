const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 for(const k of [4,6]){
 for(const side of [0,1])for(const route of [1,2]){
  const g=new Duel(2,[k,k],true);g.intro=0;const p=g.p[side],o=g.p[1-side];
  p.power=100;g.input(side,'wake',{u:route===2});g.tick();assert.equal(p.school,route);
  g.freeze=3;g.input(side,'j');for(let i=0;i<6;i++)g.tick();assert(!p.a);
  p.x=side?370:270;o.x=640-p.x;p.d=side?-1:1;
  if(k===4)moonHit(g,p,o,'j3',30);
  if(k===6)p.plates=2;
  g.input(side,'lDash',{u:true});g.tick();assert.equal(p.meter,2);assert(p.qi<=81);
  if(k===4)assert.equal((p.x-o.x)*(side?-1:1)>0,route===2);
  else assert.equal(p.plates,route===2?3:2);
  g.start(p,'j1');assert.equal(p.aspect,route);
  if(k===6)assert.equal(!!oniGuard(p),route===2);
  g.start(p,'sky'+k);assert.equal(p.aspect,route);
 }
 for(const route of [1,2]){
   const g=new Duel(2,[k,0],true),[p,o]=g.p;
   g.intro=0;p.x=218;o.x=360;p.power=100;g.input(0,'wake',{u:route===2});g.tick();
   if(k===4){
     moonHit(g,p,o,'j3',30);moonHit(g,p,o,'j3',30);
     g.start(p,'j5');moonHit(g,p,o,'j5',40);
     assert.equal(!!o.states.bleeding,route===2);
     moonHit(g,p,o,'j3',30);o.x=g.width-16;p.x=o.x-100;
     moonStep(g,p,o,{u:true});assert(p.x<o.x)
   }else{
     g.start(p,'j1');crackPlate(g,p,true);assert.equal(g.fields.length,route===2?1:0);
     rangedImpact(g,p,o,{source:k,mode:'fault',aspect:route},1);
     assert.equal(!!o.states.root,route===2)
   }
   g.start(p,'sky'+k);const box=field(p,o);
   if(route===2)assert.equal(box[0]+box[2]/2,p.x)
 }
 const squad=new Squad(2,[[k,0,1],[2,1,0]],true),q=squad.p[0];
 squad.intro=0;q.power=100;squad.input(0,'wake',{u:true});squad.tick();
 squad.switchIn(q);assert(!q.school&&!q.aspect);squad.switchIn(q);assert.equal(q.school,2);
 const run=new TrialRun(k,0,()=>.3),fight=run.enter(0);fight.end={};fight.p[1].life=0;run.settle(fight);
 assert.equal(run.offer.length,3);
 for(const art of run.offer){
 const g=new Duel(2,[k,0],true),[p,o]=g.p;g.trial=run;run.arts=[art];p.meter=2;
 if(k===4){
  moonHit(g,p,o,'j3',30);assert.equal(o.states.bleeding.petals,art.id==='bud'?2:1);
  p.x=200;o.x=305;moonStep(g,p,o,{u:true});assert.equal(p.qi,art.id==='dance'?90:80);
  moonHit(g,p,o,'extra',30);assert.equal(g.fields.length,art.id==='thorn'?2:1)
 }else{
  crackPlate(g,p,false);assert.equal(g.fields.length,art.id==='anvil'?1:0);
  p.plates=1;crackPlate(g,p,false);assert.equal(p.forge,art.id==='forge'?210:360);
  g.start(p,'art6');p.charge=30;p.f=activeMove(p)[0]+1;heroMotion(g,p,o,0);
  assert.equal(g.fields.filter(e=>e.x<p.x).length,art.id==='riftBack'?1:0)
 }
 }
 }
 console.log('crimson69: dual routes, both sides, freeze, switch, six arts passed')
}