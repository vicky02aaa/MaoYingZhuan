const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
const check={}
for(let k=0;k<10;k++){
 for(const a of [openers[k],'second','extra',...([['rise','back'],['fan','counter'],['steam','quake'],['cloud','bolt']][k]||['up'+k,'down'+k]),'j1','shot','scroll0','scroll5',finishers[k]]){
  const g=new Duel(2,[k,1],true),[p,o]=g.p;p.a=a;g.hit(p,o,a,1,'')
  check[k+'/'+a]=1500-o.life
 }
}
if(process.argv[2]==='baseline')console.log(JSON.stringify(check))
else{
 const old=require('./v0.6.5.4/skills653.json')
 for(const key in check){
  const a=key.split('/')[1],skill=!['j1','shot','scroll0','scroll5',...finishers].includes(a)
  assert.equal(check[key],(skill||a==='j1')?Math.round(old[key]*110/100):old[key],key)
 }
 console.log('100 comparisons passed')
}
`)
