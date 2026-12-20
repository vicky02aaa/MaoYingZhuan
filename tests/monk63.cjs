const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(const side of [0,1]){
 const setup=(gap=40)=>{
   const g=new Duel(2,[9,9],true);g.intro=0
   const p=g.p[side],o=g.p[1-side];p.x=320-gap*p.d/2;o.x=640-p.x
   return {g,p,o,run:n=>{while(n-->0)g.tick()}}
 }
 for(const awake of [false,true]){
   const {g,p,o,run}=setup(140)
   if(awake){p.power=100;g.input(side,'wake');run(1);assert.equal(p.meter,6)}
   p.beans=4;g.input(side,'o');run(65)
   assert.equal(o.life,awake?1050:1125);assert(!p.awake)
 }
 {
   const {g,p,o,run}=setup()
   g.start(p,'down9');g.start(o,'j1');run(7)
   assert.equal(p.life,1500);assert.equal(p.meter,3);assert(g.slow)
   run(20);assert(o.life<1500)
 }
 {
   const {g,p,o,run}=setup()
   for(let i=0;i<6;i++)g.hit(o,p,'j1',o.d,'guard')
   assert.equal(p.meter,6)
   p.block=0;g.start(p,'extra');run(9);assert.equal(p.meter,3)
   assert(g.fields.some(e=>e.heroField==='echoPalm'))
   const hp=o.life;run(26);assert(o.life<hp)
 }
 {
   const {g,p,o,run}=setup(450)
   for(const a of ['art9','second','extra']){
     g.input(side,'i');run(1);assert.equal(p.a,a);run(60)
   }
   assert.equal(o.life,1500)
 }
 {
   const {g,p,o,run}=setup()
   const d=p.d;g.start(p,'second');run(20);assert.equal(p.d,-d);assert((o.x-p.x)*d<0)
 }
 {
   const {g,p,o,run}=setup()
   p.meter=6;g.start(p,'art9');g.start(o,'j1');o.f=moveOf(9,'j1')[0];run(1)
   assert(p.life<1500);assert.equal(p.a,'art9')
 }
}
console.log('玄藏双侧通过：普通及觉醒奥义、精准防反、六印追掌、空挥三段、换边、金身承伤')
`)
