const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(const side of [0,1]){
 const setup=(gap=39,k=0)=>{
   const g=new Duel(2,side?[k,6]:[6,k],true);g.intro=0;
   const p=g.p[side],o=g.p[1-side];p.x=320-gap*p.d/2;o.x=640-p.x
   return {g,p,o,run:n=>{while(n-->0)g.tick()},prime:(u,a)=>{g.start(u,a);u.f=combatMove(u.kind,a,u.boost)[0]}}
 }
 {
   const {g,p,o,prime}=setup()
   prime(p,'j5');prime(o,'j1');g.tick()
   assert.equal(p.plates,2);assert(p.clash&&p.life===1500&&o.life<1500&&g.freeze>=9)
 }
 {
   const {g,p,o,prime}=setup(50,6)
   prime(p,'j5');prime(o,'j5');g.tick()
   assert(g.p.every(u=>u.life===1500&&u.plates===2&&u.meter===2&&u.clash))
 }
 {
   const {g,p,o,prime,run}=setup()
   for(let i=0;i<3;i++){
     g.freeze=0;g.start(p,'j5');prime(o,'j1');g.tick()
     assert.equal(p.plates,2-i);assert(p.life<1500&&!p.stun)
   }
   assert.equal(p.forge,360);assert.equal(p.meter,3)
   g.freeze=0;g.start(p,'j5');prime(o,'j1');g.tick()
   assert(p.stun);run(358);assert(!p.plates);run(1);assert.equal(p.plates,3)
 }
 for(const [k,a] of [[0,'grab'],[7,'art7'],[0,'moon']]){
   const {g,p,o,prime}=setup(28,k)
   g.start(p,'j5');prime(o,a);g.tick()
   assert(p.stun&&p.plates===3,a)
 }
 {
   const {g,p,o,run}=setup(248)
   const keys=[{},{}];keys[side]={i:true};g.input(side,'i')
   for(let j=0;j<36;j++)g.tick(keys)
   assert(p.charge>=25);run(7);assert(g.fields.some(e=>e.heroField==='fault'));run(20)
   assert(o.life<1500)
 }
 {
   const {g,p,o,run}=setup(450)
   for(const a of ['art6','second','extra']){
     g.input(side,'i');run(1);assert.equal(p.a,a);run(60)
   }
   assert.equal(o.life,1500)
 }
 {
   const {g,p,o,run}=setup(95)
   p.beans=4;g.input(side,"o");run(70);assert.equal(o.life,1125);o.life=1500;run(36);
   p.plates=0;p.forge=100;p.power=100;g.input(side,'wake');run(1)
   assert(p.awake&&p.plates===3&&p.meter===3&&!p.forge)
   p.beans=4;g.input(side,'o');run(64);assert.equal(o.life,1125)
 }
}
console.log('鬼铠丸双侧验证通过')
`)
