const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
assert.equal(names.length,10)
for(let k=4;k<10;k++)for(let i of [0,1]){
 let p,o,g
 function setup(d=34){
   g=new Duel(2,[k,k],true);g.intro=0;g.p[0].x=300;g.p[1].x=300+d;p=g.p[i];o=g.p[1-i]
 }
 function run(n,h={}){
   while(n--){
    g.tick(i?[{},h]:[h,{}])
    for(let v of g.p)assert([v.x,v.y,v.life,v.vx,v.vy,v.meter].every(Number.isFinite),[k,i,p.a,v.a].join())
   }
 }
 for(let [key,opt] of [['i',{}],['i',{s:true}],['i',{u:true}],['uShot',{}],['uShot',{s:true}],['o',{}],['j',{}]]){
   setup();p.beans=4;g.input(i,key,opt);run(104,key==='j'?{j:true}:opt)
   assert(o.life<1500,[k,i,key,JSON.stringify(opt)].join())
   if(key==='o')assert.equal(p.beans,0)
   if(key==='j')assert.equal(p.combo,1)
 }
 setup();for(let j=0;j<3;j++){g.input(i,'i');run(16);while(g.freeze)run(1)}
 run(50);assert.equal(p.meter,0);assert.equal(p.beans,3)
 setup(308);for(let j=0;j<3;j++){g.input(i,'i');run(110)}
 assert(!p.phase2&&!p.phase3&&p.cd>0)
 if(k===5||k===6){setup();g.input(i,'i');run(36,{i:true});assert(p.charge>=30);run(30);assert(o.life<1500)}
 const rows=[[k,0,1],[k,1,0]];g=new Squad(2,rows,true);g.intro=0;p=g.p[i];p.meter=2;g.switchIn(p);assert.equal(p.bench.meter,2);g.switchIn(p);assert.equal(p.meter,2)
 const trial=new TrialRun(k,0);assert.equal(trial.enter(0).p[0].kind,k)
 console.log(names[k],i,'passed')
}
for(let k=0;k<10;k++)for(let j=0;j<10;j++){
 let g=new Duel(1,[k,j],true);g.intro=0
 for(let t=0;t<480&&!g.end;t++){
   if(t%85===0)g.input(0,'j')
   if(t%92===0)g.input(0,'i')
   if(t===37)g.input(0,'extra')
   g.tick([{j:true,r:t<30},{}])
   for(const p of g.p)assert([p.x,p.y,p.life,p.meter].every(Number.isFinite))
 }
}
console.log('100 matchups passed')
`)
