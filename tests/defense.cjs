const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let count=0
function ok(val,msg){assert(val,msg);count++}
for(let k=0;k<4;k++)for(let i=0;i<2;i++){
 let g=new Duel(2,i?[0,k]:[k,0],true);g.intro=0;
 let p=g.p[i],o=g.p[1-i];g.p[0].x=300;g.p[1].x=338
 function run(n,key={}){while(n--)g.tick(i?[{},key]:[key,{}])}
 g.input(1-i,'j');run(4);run(1,{s:true})
 ok(!p.reply&&!o.stun&&p.life===1000&&p.guard===90,'ordinary')
 g.input(i,'j');run(10,{s:true,j:true})
 ok(p.a!=='riposte'&&!p.reply,'no return '+k)
 run(45)
 g.hit(o,p,'j1',o.d,'guard');ok(!p.reply,'guard')
 run(12);g.hit(o,p,'breach',o.d,'guard');g.input(i,'escape');run(7)
 ok(p.broken&&!p.escapeCD&&!p.reply,'break')
 run(50);let origin=o.d;g.hit(o,p,'j1',o.d,'');g.input(i,'escape');run(3)
 ok(p.escapeCD===900&&!p.stun&&p.inv&&!p.chain&&(p.x-o.x)*origin<0,'escape')
 run(24);g.hit(o,p,'j1',o.d,'');g.input(i,'escape');run(3);ok(p.stun&&p.escapeCD<900,'cooldown')
}
let g=new Squad(2,[[0,1,2],[1,2,3]]);g.p[0].escapeCD=500;g.switchIn(g.p[0]);ok(g.p[0].escapeCD===500,'tag')
console.log(count+' checks passed')
`)
