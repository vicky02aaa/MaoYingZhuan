const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 function pair(gap,side=0){
   const g=new Duel(2,[9,9],true);g.intro=0;
   const p=g.p[side],o=g.p[1-side];p.x=side?490:130;o.x=p.x+p.d*gap;
   return {g,p,o}
 }
 for(const side of [0,1]){
   const {g,p,o}=pair(320,side);g.input(side,'uShot');let hits=[],sent='';
   for(let i=0;i<138;i++){
     if(!g.freeze&&!p.a&&p.meter&&!sent){g.input(side,'lDash',{u:true});sent='entry'}
     if(!g.freeze&&p.cancel&&sent!==p.a&&/^(rush|j[1-4])$/.test(p.a)){sent=p.a;g.input(side,'j')}
     const hp=o.life;g.tick();if(o.life<hp)hits.push(p.a);
     if(p.vault&&p.f===1){assert.equal(p.meter,0);assert(p.qi<=81)}
   }
   assert.equal(hits.slice(1).join(','),'rush,j2,j3,j4,j5')
 }
 for(const gap of [260,320,400]){
   const {g,p,o}=pair(gap);g.input(0,'i');for(let j=0;j<24;j++)g.tick();assert.equal(o.life<1500,gap<400)
 }
 for(const route of [1,2]){
   const {g,p,o}=pair(55);p.power=100;g.input(0,'wake',{u:route===2});g.tick();
   assert.equal(p.school,route);assert.equal(p.stance,route===2);assert.equal(p.meter,6);
   g.freeze=3;g.input(0,'j');for(let i=0;i<6;i++)g.tick();assert(!p.a);
   g.start(p,'j2');monkImpact(g,p,o,'j2',1);assert.equal(g.fields.length,route===2?1:0);
   g.start(p,'extra');monkImpact(g,p,o,'extra',1);assert.equal(p.meter,3)
 }
 for(const route of [0,1,2]){
   const {g,p,o}=pair(40);p.school=route;p.awake=route?200:0;p.stance=route===2;
   g.start(p,'j1');g.hit(p,o,'j1',1,'guard');assert.equal(o.guard,[85,81,90][route])
 }
 const {g,p}=pair(320);g.input(0,'lDash',{u:true});g.tick();assert(!p.vault);
 console.log('Vajra: both directions, five hits, range limits, routes, seals, freeze passed')
}