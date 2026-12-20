const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=['combat','team','moves/presentation','pixelfx/events','pixelfx/runtime','tests','adventure','realms','depths','range','inkfx','pixelfx/comic'].map(p=>fs.readFileSync('src/'+p+'.js','utf8')).join('\n');
const env={assert,console,Image:class{},display:{effects:true,quality:2,flash:true}};
vm.runInNewContext(src+'\n('+exercise.toString()+')()',env);
function exercise(){
 for(let k=0;k<10;k++){
 const g=new Arena(0,[k,1],true),[p,o]=g.p;p.x=280;o.x=313;g.input(0,'j',{u:true});let last='',sent='',bounced=false;
for(let i=0;i<135;i++){
 if(p.a!==last||o.floorUsed&&!bounced){last=p.a}
 if(o.floorUsed)bounced=true;
 if(!g.freeze&&p.cancel&&p.a!==sent&&['lift','air','air2','air3'].includes(p.a)){sent=p.a;g.input(0,'j',{u:p.a==='air3'})}
 if(p.floorChase&&p.ground)g.input(0,'j');
 g.tick()
}
 assert(bounced&&p.combo===10,'lift to rebound '+k)
 }
 const pair=(kind=0)=>{const g=new Arena(0,[kind,1],true);g.p[0].x=280;g.p[1].x=313;return g};
 for(let kind=0;kind<10;kind++){
  const g=pair(kind),[p,o]=g.p;g.input(0,'j');
  for(let i=0;i<25&&!g.freeze;i++)g.tick();
  assert.ok(p.cancel&&g.freeze,'hit '+kind);
  for(const key of ['j','lDash','i','k','uShot'])g.input(0,key);
  assert.equal(p.buf.length,0,'no hitstop input '+kind);
  while(g.freeze)g.tick();g.tick();assert.equal(p.a,'j1','no delayed attack '+kind);
  g.input(0,'j');g.tick();assert.equal(p.a,'j2','live press '+kind);
  const m=activeMove(p);for(let f=0;f<=m[0]+m[1]+m[2];f++){
   p.f=f;assert.equal(g.timeline(p).phase,f<=m[0]?'前摇':f<=m[0]+m[1]?'生效':'后摇')
  }
 }
 for(const a of ['j3','j4']){
  const g=pair(),[p,o]=g.p;g.start(p,a);p.f=activeMove(p)[0]+1;
  assert.equal(g.action(p,{key:'k'}),false);
  g.hit(p,o,a,1,'');assert(g.action(p,{key:'k'}));assert(!p.ground&&!p.a);assert.equal(g.timeline(p).phase,'上升')
 }
 const g=pair(),[p,o]=g.p;
 g.start(p,'air2');p.ground=false;p.cancel=4;p.hit=true;
 assert(g.action(p,{key:'lDash'}));assert.equal(p.qi,80);assert(p.airDash);
 g.start(p,'air3');p.y=250;p.ground=false;p.cancel=5;o.y=250;o.ground=false;
 assert(g.action(p,{key:'j',u:true}));assert.equal(p.a,'dive');g.hit(p,o,'dive',1,'');
 assert.equal(p.qi,65);for(let i=0;i<10&&!o.floorUsed;i++)g.step(o,p,{});
 assert(o.floorUsed&&!o.down&&o.vy<0&&p.floorChase);
 assert.equal(g.timeline(p).chase,18);
 g.start(p,'dive');p.reboundDive=true;g.hit(p,o,'dive',1,'');assert.equal(p.qi,65);
 const v=pair(),[a,b]=v.p;v.start(a,'j1');a.f=3;v.input(0,'j');v.tick();assert(!a.buf.length);for(let n=0;n<9;n++)v.tick();assert.equal(a.a,'j1');
 a.stun=8;v.tick();assert(!a.buf.length);
 const w=pair(),[x,y]=w.p;w.start(x,'air');y.chain=8;y.ground=false;w.hit(x,y,'air',1,'');assert(y.stun<24&&y.vy>-5.2);
 y.chain=11;w.hit(x,y,'air',1,'');assert(y.inv&&y.fall);
 console.log('flow067: ten heroes, hitstop, jump, air dash, rebound, scaling, lockout ok')
}