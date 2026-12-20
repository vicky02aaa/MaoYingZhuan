const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function stage(id,mode=2,chaos=true){
 const g=new Duel(mode,[0,1],false);useStage(g,id,chaos);g.intro=0;return g
}
assert.equal(realms.length,11);assert.equal(new Set(realms.map(m=>JSON.stringify(m.layout))).size,11)
let count=0
for(const {id,layout,width} of realms){
 for(let i=0;i<layout.length;i++){
  const g=stage(id,2,false),p=g.p[0],[l,r,h,type]=g.tiles[i];
  g.p[1].x=l>width/2?24:width-24;
  Object.assign(p,{x:(l+r)/2,y:h-46,vy:55,ground:false});g.tick()
  assert.equal(p.y,g.tiles[i][2],[id,i,'sweep']);assert(p.ground)
  const offset=p.x-g.tiles[i][0];for(let t=0;t<48;t++){g.tick();assert.equal(p.y,g.tiles[i][2],[id,i,t]);assert(Math.abs(p.x-g.tiles[i][0]-offset)<.001)}
  if(type!=='rock'){g.input(0,'k',{s:true});g.tick();assert(!p.ground,[id,i,'drop'])}
  count++
 }
 const g=stage(id)
 for(let i=0;i<760;i++){
   if(i%115===0)g.input(0,'k')
   if(i%91===0)g.input(1,'i')
   g.tick([{l:i<360,r:i>=360},{r:i<360,l:i>=360}])
   for(const p of g.p){
    assert(p.x>=14&&p.x<=width-14&&p.y<=310)
    const cam=g.cam;assert(Math.abs(p.x-cam.x)*cam.z<=301);assert(220+(p.y-70-cam.y)*cam.z>=108.9);assert(220+(p.y-cam.y)*cam.z<=331.1)
   }
 }
 g.reset();assert(g.stage&&g.clock===0&&g.width===width)
}
console.log(count,'platforms · swept descent, riding and drop-through; 8360 camera/bounds ticks')
{
 const g=stage(4),p=g.p[0];p.x=65;p.vx=85;g.tick();assert.equal(p.x,g.tiles[0][0]-9)
 p.x=820;p.vx=-120;g.tick();assert.equal(p.x,g.tiles.at(-1)[1]+9)
}
{
 const g=stage(1),p=g.p[0];p.x=g.tiles[1][1]-1;p.y=190;p.vx=6;g.tick();assert(p.coyote);g.input(0,'k');g.tick();assert.equal(p.jumps,1)
}
{
 const g=stage(4),p=g.p[0];p.x=229;p.y=201;p.a='j5';p.f=moveOf(0,'j5')[0]+1;g.tick()
 assert(!g.tiles[1][4]&&!p.ground);for(let i=0;i<214;i++)g.tick();assert(g.tiles[1][4])
}
for(let id of [1,2,3,4,5,6,7,8,9,10]){
 const g=stage(id,1,false),[a,b]=g.p;
 const index=g.tiles.findIndex(q=>q[3]!=='rock'&&q[2]>189),q=g.tiles[index];
 a.x=(q[0]+q[1])/2;a.y=q[2];b.x=a.x+15;
 for(let i=0;i<14;i++)g.tick()
 assert(b.y<260,[id,b.y,'pursue']);
 g.reset();g.intro=0;const t=g.tiles[index];
 const [l,r,h]=t;Object.assign(g.p[1],{x:(l+r)/2,y:h});g.p[0].x=(l+r)/2+32;g.tick()
 assert(!g.p[1].ground,[id,'drop'])
}
console.log('solid/coyote/fracture/recovery and ten CPU elevation routes passed')
for(let id=1;id<=10;id++){
 const g=stage(id),p=g.p[0];g.clock=240;mechanism(g);const x=g.signal.x;p.x=x;
 for(let t=241;t<300;t++){g.clock=t;mechanism(g)}
 assert([false,p.vx>0,p.vx<0,!!p.vx,!!p.vx,p.states.cold,p.states.burning,p.stun,p.veil,p.vy===-10,p.vy===-13][id],id)
 const h=stage(id,2,false);h.clock=240;mechanism(h);assert(!h.signal)
 for(const method of ['guard','inv','phaseTime','hit']){
  const a=stage(id),[u,v]=a.p;u.kind=id-1;u.beans=4;a.input(0,'o')
  if(method==='inv'||method==='phaseTime')v[method]=90;
  for(let i=0;i<60;i++)a.tick([{}, {s:method==='guard'}])
  assert.equal(v.life,method==='hit'?1125:1500,[id,method])
 }
}
console.log('10 mechanisms, arena isolation and 40 ultimate guard/invincibility/phase/hit cases passed')
`)
