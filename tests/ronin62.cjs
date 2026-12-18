const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function match(k,side=0,d=80){
 let g=new Duel(2,[k,k],true);g.intro=0;
 let p=g.p[side],o=g.p[1-side];p.x=320+(side?1:-1)*d/2;o.x=640-p.x;p.beans=4;return {g,p,o}
}
for(let i of [0,1]){
 for(const n of [17,18,26,27]){
  const {g,p,o}=match(5,i,150)
  g.input(i,'i')
  let held=[{},{}];held[i].i=true;
  for(let j=0;j<4+n;j++)g.tick(held)
  assert.equal(p.charge,n)
  for(let j=0;j<6;j++)g.tick()
  const expected=n>=18&&n<=26
  assert.equal(p.iai,expected);assert.equal(g.fields.some(e=>e.heroField==='rift'),expected)
  const hp=o.life;assert(hp<1500)
  if(n===26)o.x=i?620:20
  for(let j=0;j<30;j++)g.tick()
  assert.equal(o.life<hp,n===18)
 }
 {
  const {g,p,o}=match(5,i,39)
  g.input(i,'i',{s:true});g.input(1-i,'j')
  for(let j=0;j<24;j++)g.tick()
  assert(p.returnCut&&p.life===1500&&o.life<1500&&p.meter>0)
 }
 {
  const {g,p,o}=match(5,i,305)
  p.power=100;g.input(i,'wake');g.tick();g.input(i,'o')
  for(let j=0;j<32;j++)g.tick()
  assert(!p.beans&&!p.awake&&!p.meter&&o.life===1014,[o.life,p.meter])
 }
 console.log('ronin checks passed',i)
}
`)
