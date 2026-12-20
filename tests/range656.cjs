const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
const modes=new Set()
function fire(k,i,lane){
 const g=new Duel(2,i?[0,k]:[k,0],true);g.intro=0
 const p=g.p[i],o=g.p[1-i]
 p.x=i?422:218;o.x=640-p.x
 p.guard=45
 g.input(i,'uShot',{u:lane===1,s:lane===-1})
 for(let n=0;n<25&&!g.shots.length;n++)g.tick()
 const s=g.shots[0]
 assert(s&&s.lane===lane,[k,i,lane])
 modes.add(s.mode||'flight'+k)
 return {p,o,g,s}
}
for(let k=0;k<10;k++)for(let i=0;i<2;i++)for(let l of [0,1,-1]){
 const {p,o,g,s}=fire(k,i,l)
 for(let n=0;n<90&&o.life===1500;n++)g.tick()
 assert(o.life<1500,[k,i,l])
 if(s.mode){
  assert(s.spent)
  const age=s.age
  for(let n=0;n<35;n++)g.tick()
  assert(!g.shots.includes(s)&&age===s.age)
 }
}
assert.equal(modes.size,30)
for(let [k,l] of [[0,-1],[2,1],[3,0],[4,-1],[6,-1],[7,-1],[8,-1],[9,-1]]){
 const {o,g}=fire(k,0,l)
 o.x+=165
 for(let j=0;j<110;j++)g.tick()
 assert.equal(o.life,1500,'escape '+k)
}
for(let [k,l,state] of [[0,-1,'root'],[8,-1,'root'],[5,-1,'weak'],[2,1,'burning'],[9,-1,'root']]){
 const {o,g}=fire(k,0,l)
 for(let j=0;j<60&&o.life===1500;j++)g.tick()
 assert(o.states[state],k)
}
for(let k=0;k<10;k++)for(let l of [0,1,-1]){
 const {o,g}=fire(k,0,l)
 for(let j=0;j<95;j++)g.tick([{}, {s:true}])
 assert.equal(o.life,1500,'guard '+k+' '+l)
}
for(let k=0;k<10;k++){
 const {o,g}=fire(k,0,1)
 for(let j=0;j<42&&o.life===1500;j++){o.y=225;o.vy=0;o.ground=false;g.tick()}
 assert(o.life<1500,'air '+k)
}
console.log('30 guards, 10 anti-air hits')
console.log('30 distinct routes, 60 directional hits, 8 escapes, 5 status checks passed')
`)
