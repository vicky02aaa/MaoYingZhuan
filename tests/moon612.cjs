const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 for(const k of [0,1])for(const route of [1,2])for(const side of [0,1]){
   const g=new Duel(2,[k,k],true),p=g.p[side],o=g.p[1-side];g.intro=0;
   const d=side?-1:1;p.x=320-80*d;o.x=320+80*d;p.power=100;
   g.input(side,'wake',{u:route===2});g.tick();assert.equal(p.school,route);
   g.freeze=3;g.input(side,'j');for(let i=0;i<6;i++)g.tick();assert(!p.a);
   const start=p.x;g.input(side,'lDash',{u:true});g.tick();
   assert.equal(k?p.snow:p.meter,k?1:2);assert(p.qi<=81);
   if(k===1&&route===2){assert((p.x-start)*d<0);assert.equal(p.a,'shot')}
   else assert.equal((p.x-o.x)*d>0,k===0&&route===1);
   for(let i=0;i<65;i++)g.tick();assert(o.life<1500);
   if(k===1&&route===2)assert.equal(p.snow,1);
 }
 for(const k of [0,1]){
   const g=new Duel(2,[k,2],true),[p,o]=g.p;g.intro=0;p.x=518;o.x=g.width-15;
   p.meter=2;p.snow=2;g.input(0,'lDash',{u:true});g.tick();assert(p.x<o.x);
   const run=new TrialRun(k,0,()=>.3),fight=run.enter(0);fight.end={};fight.p[1].life=0;run.settle(fight);assert.equal(run.offer.length,3)
 }
 console.log('Moon: both sides, costs, routes, hit stop, limits, trials passed')
}