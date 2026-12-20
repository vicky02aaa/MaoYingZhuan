const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(let k=0;k<10;k++)for(const side of [0,1])for(const lane of [0,1,-1])for(const awake of [0,420]){
 const g=new Duel(2,side?[0,k]:[k,0],true);g.intro=0;
 const p=g.p[side],o=g.p[1-side];p.x=side?422:218;o.x=640-p.x;p.awake=awake;
 g.input(side,'uShot',{u:lane===1,s:lane===-1});
 let time=-1,hp=o.life,first;
 for(let i=0;i<110;i++){
  g.tick();
  if(o.life<hp&&time===-1){time=i;first=hp-o.life}
 }
 assert(time>=0,[k,side,lane,awake])
 console.log(k,side,lane,awake,time,first,hp-o.life,p.qi,o.ice,o.stun,Object.keys(o.states).join(',')||'-')
}
`)
