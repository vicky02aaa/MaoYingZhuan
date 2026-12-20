const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function duel(k,d){
 let g=new Duel(2,[k,0],true);g.intro=0;g.p[0].x=180;g.p[1].x=180+d;return g
}
for(let k=0;k<4;k++)for(let awake of [0,200])for(let mash of [false,true]){
 const data=[]
 for(let lift of [false,true]){
   const g=duel(k,34),[p,o]=g.p;p.awake=awake
   g.input(0,'j',{u:lift})
   let frames=[]
   for(let t=0;t<90;t++){
     if(t&&(mash||t%7===0))g.input(0,'j')
     g.tick([{j:true},{}])
     if(p.f===1&&p.a)frames.push([p.a,t])
   }
   if(lift)assert.deepStrictEqual(frames.map(f=>f[0]).slice(0,5),["lift",...airborne,"dive"])
   if(lift)frames.shift()
   data.push(frames.slice(0,3))
 }
 assert.deepStrictEqual(data[1].map(x=>x[0]),airborne);assert.deepStrictEqual(...data.map(row=>row.map(x=>x[1]-row[0][1])))
 console.log(k,awake,mash,JSON.stringify(data))
}
for(let i=0;i<8;i++){
 let result=[]
 for(let d of [38,120,190,260,370]){
  const g=duel(0,d),[p,o]=g.p;p.scroll=i;g.input(0,'extra')
  let hits=0
  for(let t=0;t<150;t++){let hp=o.life;g.tick();if(o.life<hp)hits++}
  result.push([1500-o.life,hits])
 }
 assert.deepStrictEqual(result.map(v=>v[1]),[[1,1,0,0,0],[1,1,1,1,0],[3,2,1,0,0],[2,2,2,2,0],[1,1,1,1,1],[5,5,3,0,0],[3,3,0,0,0],[4,4,4,3,0]][i])
 console.log(scrolls[i][0],JSON.stringify(result))
}
{
 const g=duel(0,143),[p,o]=g.p;p.scroll=0;g.input(0,'extra')
 for(let i=0;i<6;i++)g.tick()
 g.shots.push({source:0,owner:o,x:o.x-40,y:280,v:-8,vy:0,age:1})
 g.tick();assert(g.shots[0].owner===p)
 for(let i=0;i<10;i++)g.tick()
 assert(o.life===1470&&p.life===1500)
 const trial=new TrialRun(0,0);trial.arts=trialArts.filter(a=>['air','scroll'].includes(a.id))
 for(const a of [...airborne,'burn','dashSeal',...scrolls.map((_,i)=>'scroll'+i)])assert.equal(trial.damage(p,o,a,40),50)
}
for(let i=0;i<8;i++){
 const g=duel(0,105),[p,o]=g.p;g.mode=1;p.scroll=i;g.input(0,'extra')
 for(let t=0;t<480&&!g.end;t++){
   if(t%80===50)g.input(0,'j')
   g.tick([{j:t%80>=50},{}])
   for(const a of g.p)assert([a.x,a.y,a.life].every(Number.isFinite))
 }
 assert.equal(p.extraCD,Math.max(0,scrolls[i][2]*60-g.t+1));console.log("CPU",i,p.life,o.life)
}
`)
