const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 for(const n of [19,20,35]){
   const g=new Duel(2,[2,0],true),[p,o]=g.p;g.intro=0;p.x=222;o.x=278;
   g.input(0,'i');for(let i=0;i<56;i++)g.tick([{i:i<n+4},{s:true}]);
   assert.equal(p.charge,n);assert.equal(o.guard,n>=20?0:75)
 }
 for(const k of [2,3])for(const route of [1,2])for(const side of [0,1]){
   const g=new Duel(2,[k,k],true),p=g.p[side],o=g.p[1-side];g.intro=0;
   const d=side?-1:1;p.x=320-80*d;o.x=320+80*d;p.power=100;
   g.input(side,'wake',{u:route===2});g.tick();assert.equal(p.school,route);
   g.freeze=3;g.input(side,'j');for(let i=0;i<17;i++)g.tick();assert(!p.a);
   o.mark=k===3?240:0;g.input(side,'lDash',{u:true});g.tick();
   assert.equal(p.meter,2);assert(p.qi<=81);assert.equal(o.mark,0);
   if(k===3)assert.equal((p.x-o.x)*d>0,route===2);
   let sent='',last=false;
   for(let i=0;i<95;i++){
     if(!g.freeze&&p.cancel&&sent!==p.a&&/^(j[1-4]|rush|air|air2)$/.test(p.a)){sent=p.a;g.input(side,'j')}
     const hp=o.life;g.tick();if(o.life<hp&&p.a===(k===2?'j5':'air3'))last=true
   }
   assert(last);
   const run=new TrialRun(k,0,()=>.3),fight=run.enter(0);fight.end={};fight.p[1].life=0;run.settle(fight);assert.equal(run.offer.length,3)
 }
 for(const edge of [false,true]){
   const g=new Duel(2,[3,0],true),[p,o]=g.p;g.intro=0;p.x=g.width-160;o.x=g.width-15;
   p.awake=200;p.school=2;p.meter=1;o.mark=edge?120:0;
   g.input(0,'lDash',{u:true});g.tick();assert.equal(p.meter,edge?0:1);assert(p.x<o.x)
 }
 console.log('Thunder: guard threshold, both directions, wall, mark, aerial and grounded chains passed')
}