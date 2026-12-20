const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let results=[],wide=process.argv.includes("--wide")
for(let j=0;j<(wide?90:30);j++){
 let g=new Duel(1,[j%10,wide?(j%10+1+Math.floor(j/10))%10:(j*7+3)%10],false)
 useStage(g,1+(j+(wide?Math.floor(j/10)*3:0))%10,wide?j%2===1:j>=20);g.seed=300+j;g.intro=0
 for(const u of g.p)u.life=u.maxHP=1300
 let keys={}
 for(let i=0;i<7800&&!g.end;i++){
  if(!(i%16)){
   const [a,b]=g.p,d=b.x-a.x,dy=b.y-a.y;keys={}
   const press=s=>g.input(0,s,keys)
   if(a.stun&&a.chain>=3&&a.beans&&!a.escapeCD)press('escape')
   else if(a.beans===4&&Math.abs(d)<350)press('o')
   else if(a.phase2||a.phase3)press('i')
   else if(dy<-48&&a.jumps<2)press('k')
   else if(dy>48&&a.ground&&a.y<310){keys.s=true;press('k')}
   else if(b.a&&Math.abs(d)<100&&i%48===0)keys.s=true
   else if(!a.cd&&Math.abs(d)<105)press('i')
   else if(Math.abs(d)>55){keys[d>0?'r':'l']=true;if(i%48===0)press('uShot')}
   else {keys.j=true;press('j')}
  }
  g.tick([keys,{}])
 }
 const t=+(g.t/60).toFixed(2);results.push(t);console.log(j,g.kinds.join('/'),g.stage.name,t,g.p.map(p=>p.life),g.end?.win)
}
results.sort((a,b)=>a-b);console.log('median',(results[results.length/2-1]+results[results.length/2])/2,'45-90',results.filter(t=>t>=45&&t<=90).length)
`)
