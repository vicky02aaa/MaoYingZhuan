const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<10;k++)for(let i of [0,1])for(const hp of [1500,375,376,2000,1]){
 const g=new Duel(2,[k,k],true),p=g.p[i],o=g.p[1-i];g.intro=0;p.beans=4
 assert.equal(p.maxHP,1500);assert.equal(p.life,1500)
 o.maxHP=Math.max(hp,1500);o.life=hp;g.input(i,'o')
 for(let n=0;n<50&&o.life===hp;n++)g.tick()
 assert.equal(o.life,Math.max(0,hp-o.maxHP/4),[k,i,hp])
 assert.equal(!!g.finalCut,hp<=375)
 if(!o.life){for(let n=0;n<49;n++)g.tick();assert.equal(g.end.win,i)}
}
console.log('10 heroes × 2 sides × 5 HP cases passed')
`)
