const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<4;k++)for(let i=0;i<2;i++)for(const spacing of [0,150,178,180]){
 const g=new Duel(2,[k,k],true);g.intro=0;g.p[0].x=20;g.p[1].x=620
 const p=g.p[i],step=n=>{for(let j=0;j<n;j++)g.tick()},cast=()=>{g.input(i,'i');step(1)}
 cast();assert.equal(p.cd,360)
 for(const slot of ['phase2','phase3']){
   for(let j=0;j<42&&!p[slot];j++)step(1)
   assert.equal(p[slot],180)
   step(spacing)
   if(spacing===180){assert.equal(p[slot],0);cast();assert(!p.a);break}
   cast();assert.equal(p.a,slot==='phase2'?'second':'extra')
   assert.equal(p.cd,Math.max(0,361-g.t))
 }
 assert.equal(p.beans,1)
}
for(const hit of [true,false]){
 const g=new Duel(2,[0,1],true);g.intro=0
 if(hit)g.p[1].x=g.p[0].x+38
 g.input(0,'i');g.tick()
 const p=g.p[0]
 for(let t=1;t<=360;t++){g.tick();assert.equal(p.cd,360-t)}
 assert(!p.phase2)
}
console.log('32 timing routes and 720 cooldown frames passed')
`)
