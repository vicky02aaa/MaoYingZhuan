const fs=require('fs'),assert=require('assert');
eval(['src/combat.js','src/team.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const make=(r=[0,1,3],mode=2)=>{let g=new Squad(mode,[r,[2,3,0]]);g.intro=0;g.p[0].x=300;g.p[1].x=338;return g};
function run(g,n,cmd){if(cmd)g.input(0,cmd);while(n--)g.tick()}
let num=0;const ok=(value,label)=>{assert(value,label);num++};
for(const key of Object.keys(bonds)){
 const r=Array.from(key,Number);r.push([0,1,2,3].find(n=>!r.includes(n)));
 let g=make(r),[p,o]=g.p;
 p.qi=50;p.duoCD=60;run(g,1,'duo');ok(!p.a&&p.qi===50,'duo cooldown');
 p.duoCD=0;run(g,24,'duo');ok(p.qi>=50&&p.duoCD>0&&o.life===740,'duo '+key);
 g=make(r);p=g.p[0];p.qi=p.bench.qi=100;g.dummy=1;for(let i=0;i<25;i++){if(i===0)g.input(0,'duo');g.tick([{}, {s:true}])}ok(g.p[1].life===1000,'guard');
 g=make(r);p=g.p[0];p.life=501;p.qi=62;p.cd=114;run(g,6,'tag');ok(p.kind===r[0],'delay');run(g,1);ok(p.kind===r[1]&&p.bench.life===501&&p.qi===63&&p.swap===360,'swap');
 run(g,15,'tag');ok(p.kind===r[1]&&p.bench.cd===92,'cooldown');
 g=make(r);p=g.p[0];p.life=0;run(g,1);ok(!g.end&&p.kind===r[1]&&!p.bench.life,'substitute');p.life=0;run(g,1);ok(g.end.win===1,'knockout');
 g=make(r);p=g.p[0];g.input(1,'j');run(g,2);run(g,12,'tag');ok(p.kind===r[0]&&!p.tagging&&!p.swap,'interrupt');
}
for(let i=0;i<4;i++){
 let g=make([i,(i+1)%4,(i+2)%4]),[p,o]=g.p;
 p.power=100;p.qi=100;run(g,1,'wake');ok(p.awake===480&&p.qi===100,'wake');run(g,25,'j');ok(p.qi===100,'no qi');run(g,490);ok(!p.awake,'expire');
 g=make([i,(i+1)%4,(i+2)%4]);p=g.p[0];run(g,30,'aid');ok(p.assist>680&&p.qi===100&&((p.helper===1&&p.wallTime)||g.p[1].life<1000),'aid '+p.helper)
}
let g=make();g.p[1].x=625;run(g,28,'uShot');run(g,12,'tag');ok(g.p[0].beans===1&&g.p[0].qi===100,'shot owner');
g=make();run(g,1,'tag');g.reset();ok(!g.p[0].tagging&&!g.events.length,'reset');
for(let cmd of teamKeys){let solo=new Arena();run(solo,11,cmd);ok(!solo.p[0].bench&&!solo.p[0].a,'solo')}
for(let round=0;round<2;round++){
 if(!round)g=make([0,1,3],1);else g.next();
 run(g,8000);ok(g.end?.win===1&&g.p[0].bench.life===0,'cpu match')
}
console.log(num+' checks passed')
`)
