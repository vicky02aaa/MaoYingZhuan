const fs=require('fs')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let tier=0;tier<5;tier++){
 const g=new Duel(1,[0,1],true);g.tier=tier;g.intro=0;g.p[1].x=g.p[0].x+40
 let n=0;g.input=(i,k)=>{if(['j','i','o','extra','uShot'].includes(k))n++}
 for(let i=0;i<36000;i++)g.think()
 console.log(tier,n)
}
`)
