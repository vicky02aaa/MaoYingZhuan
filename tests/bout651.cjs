const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
const make=(distance=38)=>{
 const g=new Duel(2,[0,1],true);g.intro=0
 const [p,o]=g.p;p.x=320-distance/2;o.x=640-p.x;
 for(const u of g.p)u.maxHP=u.life=1300
 return {g,p,o,run:n=>{while(n-->0)g.tick()}}
}
for(const [id,secs] of [[0,6],[2,6],[3,6],[4,7],[5,8],[6,7],[7,6],[10,14],[11,18],[15,9]]){
 const {g,p}=make();p.scroll=id;g.input(0,'extra');g.tick();assert.equal(p.extraCD,60*secs)
}
for(const [id,ratio] of [[0,1.3],[3,1.2]]){
 const {g,p,run}=make(480);p.scroll=id;g.input(0,'extra');run(80)
 const x=p.x;g.tick([{r:true},{}]);assert(Math.abs(p.x-x-ratio*4.55)<.001)
 run(100);assert(!p.states.gust&&!p.states.fleet)
}
{
 const {g,p,o}=make();p.scroll=2;g.input(0,'extra');g.tick()
 g.hit(o,p,'j1',-1,'');assert.equal(p.life,1271)
 g.hit(o,p,'storm',-1,'');assert.equal(p.life,946);assert.equal(g.freeze,3)
}
for(const a of ['scroll5','scroll7']){
 const {g,p,o,run}=make(240);g.hit(p,o,a,1,'')
 const id=a==='scroll5'?'burning':'bleeding'
 assert.equal(o.states[id].time,180);assert.equal(!!o.states.scorch,a==='scroll5')
 if(a==='scroll5'){o.stun=o.vx=o.vy=g.freeze=0;o.ground=true;const x=o.x;g.tick([{}, {r:true}]);assert(Math.abs(o.x-x-4.55*.7)<.001);run(179)}
 else run(180)
 assert(!o.states[id]&&!o.states.scorch)
}
for(const lock of ['stun','block','freeze','slow']){
 const {g,p,run}=make();(['freeze','slow'].includes(lock)?g:p)[lock]=5
 for(const a of ['i','j','lDash','uShot','k','extra'])g.input(0,a)
 run(40);assert(!p.a&&!p.cd&&!p.extraCD&&!p.combo&&!p.buf.length&&p.qi===100)
}
for(const a of ['i','j']){
 const {g,p,run}=make();g.input(0,a);run(1)
 for(let i=0;i<9;i++)g.input(0,a)
 run(68);assert.equal(p.combo,1);assert.equal(p.buf.length,0)
}
for(let id=1;id<=10;id++)for(const side of [0,1]){
 const {g,run}=make();useStage(g,id,false);assert(!g.relic);useStage(g,id,true);assert.equal(g.width,832)
 const r=g.relic,p=g.p[side],o=g.p[1-side];p.x=r.x-p.d*28;o.x=r.x+p.d*142;p.guard=32
 applyState(p,'poison',90,3)
 g.input(side,'j',{s:true});run(10);assert(r.cd>0,id)
 if(r.kind==='净莲')assert(!p.states.poison&&p.guard>=62)
 if(r.kind==='涌泉')assert(!p.ground&&p.vy<0)
 if(r.kind==='弩机'){run(34);assert(o.vx*p.d>0)}
}
console.log('冷却、增益、流血、灼缓、停顿、零缓存及十境双向互动通过')
`)
