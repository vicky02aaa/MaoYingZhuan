const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(const side of [0,1]){
 function stage(gap=80){
   const g=new Duel(2,[7,7],true);g.intro=0;
   const p=g.p[side],o=g.p[1-side];p.x=320-gap*p.d/2;o.x=640-p.x
   return {g,p,o,hit:a=>g.hit(p,o,a,p.d,'',7),run:n=>{while(n-->0)g.tick()}}
 }
 for(const n of [1,2,3]){
   const {g,p,o}=stage(260);snowMark(o,n);const x=o.x;
   const keys=[{},{}];keys[1-side]={r:true};g.tick(keys);
   assert(Math.abs(o.x-x-4.55*(1.06)*(1-[0,.25,.4,.55][n]))<.001,[n,o.x-x])
 }
 {
   const {g,p,o,hit,run}=stage()
   hit('shot');assert.equal(o.ice,30);run(30)
   assert(!o.ice&&o.thaw===36);hit('art7');assert(!o.ice&&o.rime===2)
   run(36);assert(!o.thaw);hit('shot');assert.equal(o.ice,29)
   hit('sky7');assert.equal(o.ice,180);run(180);assert(o.thaw&&!o.ice)
   run(120);assert(!o.rime&&!o.states.cold)
 }
 for(const a of ['low','j5']){
   const {p,o,hit}=stage()
   hit('sky7');const old=o.life;hit(a)
   assert(!o.ice&&!o.rime&&o.shards&&o.thaw&&!o.states.cold)
   assert.equal(old-o.life,Math.round((Math.floor(moveOf(7,a)[3]*.9)+48)*(a==='low'?110:120)/100))
 }
 {
   const {g,p,o,run}=stage(260)
   p.meter=1;g.input(side,'lDash',{u:true});run(4)
   assert(!p.meter&&p.snowStep&&p.y<290&&p.qi===80)
 }
 {
   const {g,p,o,run}=stage(480)
   for(const a of ['art7','second','extra']){
    g.input(side,'i');run(1);assert.equal(p.a,a);run(55)
   }
   assert.equal(o.life,1500)
 }
 {
   const {g,p,o,run}=stage(235)
   g.input(side,'i',{s:true});run(17)
   assert(g.fields.some(e=>e.heroField==='frostwall'))
   g.input(1-side,'uShot');run(40);assert.equal(p.life,1500)
   assert(!g.fields.some(e=>e.heroField==='frostwall'))
 }
}
console.log('雪见双侧验证通过')
`)
