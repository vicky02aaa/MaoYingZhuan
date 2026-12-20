const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<10;k++)for(let i=0;i<2;i++)for(let test of ['open','guard','miss']){
 const g=new Duel(2,i?[0,k]:[k,0],true);g.intro=0
 const p=g.p[i],o=g.p[1-i],keys=[{},{}]
 p.x=320+(i?1:-1)*(test==='miss'?210:38);o.x=640-p.x
 p.guard=45;o.qi=100
 keys[1-i].s=test==='guard'
 g.input(i,'j',{s:true})
 for(let n=0;n<18&&!p.lowLink;n++)g.tick(keys)
 if(test!=='open'){assert(!p.lowLink&&o.life===1500,[k,i,test]);continue}
 assert(p.lowLink&&!o.fall&&o.life<1500,[k,i,'low'])
 const states=[o.states.root&&p.states.ambush,o.states.cold&&p.guard>=57,o.states.burning&&o.vy<0,o.mark&&o.qi<=90,o.states.bleeding?.petals===2&&o.states.bleeding.dot===10,p.meter===1,o.vy<0&&o.states.weak,o.rime===1,o.states.root&&o.states.poison,p.meter>0&&o.states.root]
 assert(states[k],[k,i,'property'])
 const life=o.life
 while(g.freeze)g.tick()
 g.tick();g.input(i,'j');g.tick()
 assert.equal(p.a,lowArts[k][2])
 for(let n=0;n<18&&o.life===life;n++)g.tick()
 assert(o.chain>=2&&o.life<life)
 console.log(k,i,life-o.life,p.a,o.chain)
}
for(const k of [5,7]){
 const g=new Duel(2,[k,0],true);g.intro=0
 const [p,o]=g.p;p.x=280;o.x=340
 if(k===7)snowMark(o,1);else p.meter=3
 g.input(0,'j',{s:true})
 for(let n=0;n<18&&!p.lowLink;n++)g.tick()
 assert(k===7?o.ice>0:o.vy<0,k)
}
for(let k=0;k<10;k++){
 for(const mode of ['up','early','air']){
  const g=new Duel(2,[k,0],true);g.intro=0
  const [p,o]=g.p;p.x=280;o.x=340
  if(mode==='air'){p.y=224;p.ground=false;p.jumps=1}
  g.input(0,'j',{s:true});g.tick()
  if(mode==='air'){assert.equal(p.a,'dive');continue}
  if(mode==='early')g.input(0,'j')
  for(let n=0;n<18&&!p.lowLink;n++)g.tick()
  while(g.freeze)g.tick()
  if(mode==='early'){for(let n=0;n<5;n++)g.tick();assert.equal(p.a,'low');continue}
  g.input(0,'j',{u:true});g.tick();assert.equal(p.a,'lift')
 }
}
{
 const g=new Duel(2,[6,0],true);g.intro=0
 const [p,o]=g.p;p.x=535;o.x=600
 g.input(0,'j',{s:true})
 for(let n=0;n<40&&!o.bounced;n++)g.tick()
 assert(o.bounced)
}
console.log('10 lift routes, 10 early presses, 10 dives, 1 wall bounce')
console.log('60 open/guard/miss cases, 20 follow-ups and properties, 2 enhanced starts')
`)
