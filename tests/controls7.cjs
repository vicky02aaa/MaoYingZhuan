const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let kind=0;kind<10;kind++)for(let i of [0,1])for(let lift of [false,true]){
 const g=new Duel(2,[kind,kind],true);g.intro=0;const p=g.p[i];p.x=320-p.d*18;g.p[1-i].x=320+p.d*18
 const keys=[{},{}];keys[i]={j:true,u:lift};g.input(i,'j',keys[i]);const seen=new Set()
 for(let t=0;t<140;t++){g.tick(keys);if(p.a)seen.add(p.a)}
 assert.deepStrictEqual([...seen],[lift?'lift':'j1'])
}
console.log('40 single-press ground/launcher cases passed')
let counts=[]
for(let tier=0;tier<5;tier++){
 let attacks=0
 for(let n=0;n<20;n++){
  const g=new Duel(1,[n%10,(n+1)%10],true)
  g.tier=tier;g.intro=0;g.seed=100+n;g.p[0].life=g.p[0].maxHP=50000
  const start=g.start.bind(g);g.start=(p,a)=>{if(p.i&&a!=='wake')attacks++;return start(p,a)}
  for(let j=0;j<900;j++)g.tick()
 }
 counts.push(attacks)
}
console.log('20 x 900 frames per tier, AI actions',counts)
assert(counts.every((v,i)=>!i||v>counts[i-1]))
`)
