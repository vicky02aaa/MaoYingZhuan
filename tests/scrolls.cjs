const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let n=0
const ok=(v,msg)=>{assert(v,msg);n++}
for(let i=0;i<2;i++)for(let k=0;k<4;k++){
 let g,p,o
 function reset(){
 g=new Duel(2,i?[0,k]:[k,0],true);g.intro=0;g.p[0].x=300;g.p[1].x=338;p=g.p[i];o=g.p[1-i]
 }
 function run(t,key){if(key)g.input(i,key);while(t--)g.tick()}
 for(let s=0;s<8;s++){
  equipped[i][k]=s;reset()
  run(38,'extra')
  if(p.beans!==3||o.life===1500)console.log(s,p.beans,o.life,p.a,p.extraCD)
  ok(p.scroll===s&&o.life<1500&&p.beans===3,'book '+[i,k,s])
  ok(p.extraCD===scrolls[s][2]*60-37&&!p.cd&&p.qi===100,'cd')
  ok(p.power>0&&o.power>0,'power')
 }
 reset();run(1,'i');for(let t=0;t<32&&(!p.phase2||g.freeze);t++)run(1);run(1,'i');for(let t=0;t<32&&(!p.phase3||g.freeze);t++)run(1);run(40,'i')
 ok(p.combo===3&&p.beans===3&&p.cd>0&&!p.extraCD,'triple '+k)
 reset();run(900);ok(!p.power&&!o.power,'idle')
 run(1,'wake');ok(!p.awake,'early')
 for(let j=0;j<20&&p.power<100;j++)g.hit(p,o,'pierce',p.d,'')
 ok(p.power===100,'full')
 run(g.freeze);run(10,'wake');ok(p.awake>0&&!p.power&&p.qi===100,'solo awakening')
 run(490);ok(!p.awake,'end')
}
let t=new Squad(2,[[0,1,2],[1,2,3]]),a=t.p[0];a.power=62;a.bench.power=45;equipped[0][1]=2;t.switchIn(a)
ok(a.power===45&&a.bench.power===62&&a.scroll===2,'bench')
console.log(n+' passed')
`)
