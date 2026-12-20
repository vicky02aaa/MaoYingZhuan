const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
const make=(distance=38)=>{
 const g=new Duel(2,[0,1],true);g.intro=0
 const [p,o]=g.p;p.x=320-distance/2;o.x=640-p.x;
 for(const u of g.p)u.maxHP=u.life=1300
 return {g,p,o,run:n=>{while(n-->0)g.tick()}}
}
for(let id=1;id<=10;id++){
 const {g,p,o,run}=make();useStage(g,id,false);g.hit(p,o,'j5',1);assert(!g.cracks)
 useStage(g,id,true);g.hit(p,o,'j5',1,'guard');assert(!g.cracks)
 for(let i=1;i<=3;i++){g.hit(p,o,'j5',1);assert.equal(g.cracks,i)}
 run(18);assert(g.drop)
 const time=g.left,life=o.life;g.input(0,'j');assert(!p.buf.length)
 while(g.drop)run(1)
 assert(g.depth&&time===g.left&&o.life===life&&p.ground&&o.ground&&p.x<o.x)
 run(90);assert(g.p.every(a=>a.y<=310&&Number.isFinite(a.x)))
 g.reset();assert(!g.depth&&!g.drop&&!g.cracks)
}
{
 const {g,p,o,run}=make();useStage(g,1,true);p.x=234;o.x=363;g.input(0,'j');run(12);assert(g.hazard?.kind==='竹');run(19);assert(o.x>363)
}
{
 const {g,p,o,run}=make();useStage(g,4,true);p.x=260;o.x=480;g.tick([{s:true},{}]);assert.strictEqual(g.sword,0);run(16);g.input(0,'j');run(13);assert(g.hazard?.kind==='剑');run(16);assert(o.x>480)
}
{
 const {g,p,o,run}=make();useStage(g,10,true);fracture(g,p,o,'scroll4',false,false);assert(g.hazard.kind==='雷');run(22);assert(o.y<310)
}
{
 const {g,p,o,run}=make();useStage(g,5,true);g.tick([{r:true},{}]);const x=p.x;run(2);assert(p.x>x)
}
console.log('十图三击破境、格挡、转层时间与血量、重置、断竹、拔剑、导电、冰滑通过')
`)
