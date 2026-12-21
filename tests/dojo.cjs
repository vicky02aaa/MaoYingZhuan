const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 function bench(){
 let count=0,hits=0;
 for(let k=0;k<10;k++)for(let t=0;t<5;t++)for(let n=0;n<4;n++){
  const g=new Duel(1,[0,k],true);g.intro=0;g.tier=t;g.seed=19+n*73;g.p[0].x=180;g.p[1].x=230+n*69;
  const start=g.start.bind(g);
  g.start=(p,a,...v)=>{if(p.i&&!['dash','escape'].includes(a))count++;return start(p,a,...v)};
  for(let f=0;f<480;f++)g.tick([{},{}]);
  hits+=1500-g.p[0].life
 }
 return {count,hits}
}
 const current=bench();
 const previous=Function(['combat','team','adventure'].map(k=>fs.readFileSync('baseline/src/'+k+'.js','utf8')).join('\n')+'\n'+bench.toString()+';return bench()')();
 console.log({previous,current});
 assert(current.count>previous.count&&current.count<previous.count*1.2);
 const g=new Duel(0,[0,1],true),[a,b]=g.p;
 g.freeze=3;g.input(0,'i');for(let t=0;t<10;t++)g.tick([{},{}]);assert(!a.a&&!a.nine);
 g.dummy=4;b.stun=22;b.chain=2;b.beans=2;g.tick([{},{}]);assert(b.escapeCD>0);
 g.dummy=3;let blocked=0;for(let n=0;n<60;n++){a.a=n%2?'j1':'';if(g.think().s)blocked++}
 assert(blocked>0&&blocked<60)
}