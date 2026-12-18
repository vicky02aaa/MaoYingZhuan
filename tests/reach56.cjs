const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<10;k++)for(let side=0;side<2;side++)for(let key of ['o','uShot']){
 const d=key==='o'?480:k===2?140:330;
 const g=new Duel(2,[k,k],true);g.intro=0;
 const p=g.p[side],o=g.p[1-side];p.x=320+(side?1:-1)*d/2;o.x=640-p.x;p.beans=4;
 g.input(side,key);
 for(let j=0;j<100;j++)g.tick([{},{}]);
 assert(o.life<1500,[k,side,key].join())
}
console.log('40 range checks passed')
`)
