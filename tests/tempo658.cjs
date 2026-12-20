const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let n=0;
function sample(k,awake,side,low){
 const g=new Duel(2,[k,k],true);g.intro=0;
 const p=g.p[side],o=g.p[1-side];p.x=side?339:301;o.x=640-p.x;p.awake=awake;
 let previous=o.life;const hits=[];g.input(side,'j',{s:low});
 for(let t=0;t<62;t++){
  if(!g.freeze&&hits.length===1&&p.hit)g.input(side,'j');
  g.tick()
  if(p.hit&&p.a&&(!hits.length||p.a!==hits[0][0])){assert(o.life<previous);hits.push([p.a,t])}
  previous=o.life
  if(hits.length===2)break
 }
 assert.equal(hits.length,2,[k,awake,side,low,hits].join());
 return hits.map(h=>h[1])
}
for(let k=0;k<10;k++)for(let awake of [0,420])for(let i of [0,1]){
 const ref=sample(k,awake,i,false),actual=sample(k,awake,i,true);
 assert.deepStrictEqual(actual,ref,[k,awake,i,actual,ref].join());n++;
 if(!i)console.log(k,awake,actual.join('/'))
}
for(let k=0;k<10;k++)for(const awake of [0,420]){
 const g=new Duel(2,[k,0],true),p=g.p[0];p.awake=awake;
 for(const stage of [1,2,3,4,5]){
  p.a='';g.start(p,'j1');if(stage===1)p.a='';else g.start(p,'j'+(stage-1));
  g.start(p,'low');assert.deepStrictEqual(activeMove(p).slice(0,3),combatMove(k,'j'+stage,awake).slice(0,3));
 }
}
console.log(n+' tempo pairs passed')
`)
