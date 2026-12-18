const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let count=0
function check(k,i,key,dir,dist,meter=0){
 const g=new Duel(2,[k,k],true);g.intro=0;
 const p=g.p[i],o=g.p[1-i];p.x=320+(i?1:-1)*dist/2;o.x=640-p.x;p.meter=meter;
 g.input(i,key,{[dir]:true});g.tick()
 assert.equal(p.a,key==='j'?(dir==='u'?'lift':'low'):dist===33?'grab':'shot')
 for(let j=0;j<95&&o.life===1500;j++)g.tick()
 assert(o.life<1500,[k,i,key,dir,dist].join())
 count++
 return {p,o}
}
for(let k=0;k<10;k++)for(let i=0;i<=1;i++){
 for(let dir of ['u','s']){
  check(k,i,'j',dir,76)
  const {p,o}=check(k,i,'uShot',dir,342)
  assert(dir==='u'?o.vy<0||o.ice:o.states.wind)
 }
 check(k,i,'uShot','s',33)
}
const {p,o}=check(5,0,'uShot','u',310,2)
assert.equal(p.meter,1);assert.equal(o.life,1447)
console.log(count+' branch checks passed')
`)
