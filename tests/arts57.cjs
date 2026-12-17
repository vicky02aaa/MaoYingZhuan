const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function match(k,side=0,d=80){
 let g=new Duel(2,[k,k],true);g.intro=0;
 let p=g.p[side],o=g.p[1-side];p.x=320+(side?1:-1)*d/2;o.x=640-p.x;p.beans=4;return {g,p,o}
}
for(let i of [0,1]){
 for(let a of Object.keys(frostFrames)){
  let {g,p,o}=match(7,i,45);
  if(a==='frostwall')g.hit(p,o,a,p.d,'',7);
  else g.start(p,a);
  for(let j=0;j<90&&!o.ice;j++)g.tick();
  console.log(a,o.ice,o.stun);
  assert.equal(o.ice,frostFrames[a]);assert(o.states.cold);
  if(a==='sky7'){
   for(let j=0;j<179;j++)g.tick();
   assert.equal(o.ice,1);g.tick();assert(!o.ice&&o.states.cold.time===120)
  }
 }
 let {g,p,o}=match(5,i,164);
 for(let n=0;n<3;n++){
  let x=p.x,life=o.life;
  g.input(i,'i');for(let t=0;t<26;t++)g.tick();
  console.log(n,x,p.x,o.x,o.life);
  assert((p.x-o.x)*(x-o.x)<0&&o.life<life&&Math.abs(p.x-x)>100)
 }
}
{const {g,p,o}=match(7);g.hit(p,o,'sky7',1,'',7);g.hit(p,o,'frostwall',1,'',7);assert.equal(o.ice,180);assert.equal(o.stun,180)}
{const {g,p,o}=match(7);g.hit(p,o,'shot',1,'guard',7);assert(!o.ice&&!o.states.cold)}
console.log('arts passed')
`)
