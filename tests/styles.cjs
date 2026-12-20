const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<4;k++)for(let dir of [1,-1]){
 function trial(d,key){
 const g=new Duel(0,[k,1],false)
 let [p,o]=g.p;p.x=320-dir*d/2;o.x=320+dir*d/2;p.dir=dir;o.dir=-dir;g.input(0,key)
 let hits=[]
 for(let t=0;t<110;t++){if(key==='j'&&t&&p.hit&&!g.freeze&&p.a!=='j5')g.input(0,'j');let n=o.life;g.tick([{j:key==='j'},{}]);if(o.life<n)hits.push(p.a)}
 return [1500-o.life,hits]
 }
 assert.deepStrictEqual(trial(38,'j'),[[227,215,242,200][k],['j1','j2','j3','j4','j5']])
 assert.equal(trial(38,'uShot')[0],[30,30,50,35][k])
 assert.equal(trial(612,'uShot')[0],[30,30,0,35][k])
}
console.log('24 passed')
`)
