const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let count=0
for(let k=0;k<4;k++)for(let i of [0,1])for(let team of [false,true]){
 const ok=(v,label)=>{assert(v,[label,k,i,team].join(' '));count++}
 const r=[k,(k+1)%4,(k+2)%4],rows=i?[[0,1,2],r]:[r,[0,1,2]]
 let g,p,o,d=i?-1:1
 function setup(x=300){
 g=team?new Squad(2,rows,true):new Duel(2,rows.map(a=>a[0]),true)
 g.intro=0;p=g.p[i];o=g.p[1-i];p.x=i?640-x:x;o.x=p.x+d*38
 }
 function tick(a={},b={}){g.tick(i?[b,a]:[a,b])}
 setup();g.input(i,'i')
 for(let t=0;t<22&&!p.phase2;t++)tick()
 ok(p.phase2,'open');while(g.freeze)tick();g.input(i,'i')
 for(let t=0;t<18;t++)tick()
 ok(!p.phase2&&p.combo===2&&p.cd,'follow')
 if(team){
   setup();g.input(i,'i');for(let t=0;t<22&&!p.phase2;t++)tick()
   g.switchIn(p);ok(!p.phase2&&p.kind!==k,'tag')
 }
 setup();g.input(i,'i');for(let t=0;t<30;t++)tick({},{s:true})
 ok(p.phase2&&p.beans===2,'blocked continuation')
 setup();g.input(i,'uShot',{s:true})
 for(let t=0;t<32;t++)tick({},{s:true})
 ok(o.life===1500-arts[k][1][3]&&!o.toss,'throw')
 setup();g.input(i,'uShot',{s:true});g.input(1-i,'k')
 for(let t=0;t<24;t++)tick()
 ok(o.life===1500,'jump')
 setup();g.input(i,'uShot',{s:true})
 for(let t=0;t<18&&!o.toss;t++)tick()
 g.input(1-i,'escape');for(let t=0;t<9;t++)tick()
 ok(!o.toss&&o.escapeCD&&!o.stun,'escape')
 setup(548);g.input(i,'j')
 for(let t=0;t<130&&!p.pursue;t++){if(t&&p.hit&&!g.freeze&&p.a!=="j5")g.input(i,'j');tick({})}
 ok(p.pursue&&o.bounced,'wall')
 g.input(i,'j');let max=0,n=0
 for(let t=0;t<80;t++){tick({j:true});max=Math.max(max,p.combo);if(p.pursue)n++}
 ok(max>=6&&!n,'chase')
}
console.log(count+' passed')
`)
