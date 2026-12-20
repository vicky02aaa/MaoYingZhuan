const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<4;k++)for(let i=0;i<2;i++)for(let team of [false,true])for(let guard of [false,true]){
 const g=team?new Squad(2,[[k,(k+1)%4,2],[k,(k+1)%4,2]]):new Duel(2,[k,k],true)
 g.intro=0;g.p[0].x=35;g.p[1].x=guard?73:605
 const p=g.p[i],o=g.p[1-i],seen=new Set()
 for(let t=0;t<85;t++){
   if(!t||!g.freeze&&(p.phase2||p.phase3))g.input(i,'i')
   const keys=[{},{}];keys[1-i].s=guard;g.tick(keys);seen.add(p.a)
 }
 assert(seen.has('second')&&seen.has('extra'),[k,i,team,guard,...seen].join())
 assert(p.cd&&!p.phase2&&!p.phase3)
 if(!guard)assert(o.life===1500&&p.beans===2)
}
const g=new Duel(2,[0,0],true);g.intro=0
const [p,o]=g.p
applyState(o,'burning',180,12);applyState(o,'bleeding',180,8)
for(let j=0;j<180;j++)g.tick()
assert.equal(o.life,1440);assert.equal(o.stun,0);assert.equal(p.beans,2);assert.equal(o.chain,0)
applyState(o,'seal',120);o.qi=40;for(let j=0;j<110;j++)g.tick();assert.equal(o.qi,40)
assert.deepStrictEqual([controlScale(p),controlScale(p),controlScale(p)],[1,.7,.45])
for(let j=0;j<240;j++)g.tick();assert.equal(controlScale(p),1)
console.log('32 chain scenarios and status tests passed')
`)
