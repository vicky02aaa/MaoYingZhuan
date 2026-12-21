const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 for(const k of [7,8])for(const route of [1,2]){
   const g=new Duel(2,[k,0],true),[p,o]=g.p;g.intro=0;p.power=100;p.x=235;o.x=350;
   g.input(0,'wake',{u:route===2});g.tick();assert.equal(p.school,route);
   g.freeze=3;g.input(0,'j');for(let i=0;i<6;i++)g.tick();assert(!p.a);
   if(k===7){
     snowBind(g,p,o,'sky7');assert.equal(o.ice,180);
     g.start(p,'second');p.f=activeMove(p)[0]+1;heroMotion(g,p,o,0);
     assert.equal(g.fields.length,route===1?2:1)
   }else{
     venom(p,o,4);assert.equal(o.states.poison.layers,3);
     g.input(0,'lDash',{u:true});g.tick();assert.equal(p.x>o.x,route===2);assert.equal(p.meter,2);
     heroImpact(g,p,o,'extra',1);assert(!o.states.poison);assert(o.states.seal)
   }
   const run=new TrialRun(k,0,()=>.3),fight=run.enter(0);fight.end={};fight.p[1].life=0;run.settle(fight);
   assert.equal(run.offer.length,3)
 }
 console.log('Frost 610 OK')
}