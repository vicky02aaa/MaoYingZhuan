const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let count=0
function ok(v,label){assert(v,label);count++}
for(let k=0;k<4;k++)for(let i=0;i<2;i++){
 let g,p,o
 function setup(active=true){
  g=new Duel(2,i?[1,k]:[k,1],true);g.intro=0;g.p[0].x=300;g.p[1].x=338;p=g.p[i];o=g.p[1-i]
  if(active){p.power=100;g.input(i,'wake');g.tick()}
 }
 function step(t,key,def={}){let keys=[{},{}];if(key)keys[i][key]=true;keys[1-i]=def;while(t--)g.tick(keys)}
 for(const active of [false,true]){
  setup(active);p.qi=0;step(60);ok(p.qi===(active?15:10),'gas')
  setup(active);g.input(i,'uShot');step(45);ok(1500-o.life===(active?[35,35,49,40]:[30,30,43,35])[k],'damage')
 }
 for(const a of [openers[k],'second','extra','scroll0','scroll1','scroll2','scroll3']){
   setup();g.start(p,a);let m=moveOf(k,a);p.f=m[0]+(a==='scroll0'?25:a==='scroll2'?13:1)
   let b=g.box(p);ok(b&&b[2]*(a==='scroll2'?3:1)>=Math.round(m[5]*1.15),'reach '+a)
   g.hit(p,o,a,p.d,'')
   ok(1500-o.life===Math.round((a.startsWith('scroll')?m[3]:Math.round(m[3]*1.1))*1.15),'skill damage '+a)
 }
 function pace(active,key){
  setup(active);g.input(i,key)
  let ticks=0,shots=0
  for(let t=0;t<180;t++){if(key==='j'&&p.hit&&p.cancel<=6&&!g.freeze)g.input(i,'j');let prev=p.qi,stop=g.freeze;step(1,key);if(!stop)ticks++
   if(prev>p.qi)shots++
   if(key==='j'?p.a==='j5'&&p.hit:shots===5)return ticks
  }
  throw Error('incomplete '+k+key)
 }
 for(const key of ['j','uShot']){
   const ratio=pace(false,key)/pace(true,key)
   ok(ratio>1.15&&ratio<1.30,'speed '+ratio)
 }
 for(const mode of ['move','jump','guard']){
   setup();g.input(i,'uShot');for(let t=0;t<18&&!o.stun;t++)step(1,'uShot')
   while(o.stun>0)step(1,'uShot')
   const hp=o.life
   if(mode==='jump')g.input(1-i,'k')
   const def=mode==='guard'?{s:true}:mode==='move'?{r:true}:{}
   step(5,'uShot',def)
   ok(mode==='guard'?o.hold:mode==='jump'?o.vy<0:o.walk,'defense')
   if(mode==='guard'){step(35,'uShot',def);ok(o.life===hp,'next guarded')}
 }
 setup();p.awake=3;g.input(i,'uShot');step(46);ok(!p.awake&&1500-o.life===[30,30,43,35][k],'expires')
}
console.log(count+' passed')
`)
