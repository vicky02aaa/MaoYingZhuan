const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(const side of [0,1])for(const awake of [0,420])for(let k=0;k<10;k++)for(const air of [false,true]){
 const g=new Duel(2,[k,k],true);g.intro=0;const p=g.p[side],o=g.p[1-side];p.x=320-p.d*19;o.x=320+p.d*19;p.awake=awake
 let hits=[],inputs=[]
 for(let i=0;i<145;i++){
  if(!i||p.a&&p.hit&&!g.freeze&&inputs.length<5){g.input(side,'j',{u:air&&!i,s:air&&inputs.length===4});inputs.push(i)}
  const n=o.life;g.tick()
  if(o.life<n&&p.a&&p.hit&&!hits.includes(p.a))hits.push(p.a)
 }
 const expect=air?['lift','air','air2','air3','dive']:['j1','j2','j3','j4','j5']
 assert.deepStrictEqual(hits,expect);assert.equal(inputs.length,5)
 console.log(k,side,awake,air,hits.join(','),inputs.join(','),1500-o.life)
}
`)
