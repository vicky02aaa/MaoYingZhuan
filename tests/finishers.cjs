const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let n=0
const ok=(v,label)=>{assert(v,label);n++}
for(const team of [false,true])for(let k=0;k<4;k++)for(let i=0;i<2;i++){
 let g,p,o
 function setup(distance=235){
  const r=[k,(k+1)%4,(k+2)%4],rows=i?[[0,1,2],r]:[r,[0,1,2]]
  g=team?new Squad(2,rows,true):new Duel(2,rows.map(a=>a[0]),true);g.intro=0
  p=g.p[i];o=g.p[1-i];p.x=320+(i?1:-1)*distance/2;o.x=640-p.x;p.beans=4
 }
 function run(t,guard=false){while(t--){let keys=[{},{}];keys[1-i]={s:guard};g.tick(keys)}}
 const start=[16,18,20,15][k],damage=[390,370,420,380][k],stun=[68,78,72,70][k]
 setup();g.input(i,'o');run(start);ok(!p.beans&&o.life===1000,'windup')
 run(1);ok(o.life===1000-damage&&g.freeze===12,'hit')
 run(12);ok(o.stun===stun,'stop');run(stun-1);ok(o.stun===1&&o.life===1000-damage,'one hit')
 run(1);ok(!o.stun,'end')
 setup();g.input(i,'o');run(62,true);ok(o.life===1000&&o.guard<100,'guard')
 setup();g.input(i,'o');run(start+1);g.input(1-i,'escape');run(13);ok(!o.stun&&o.escapeCD&&o.inv,'escape')
 setup(600);g.input(i,'o');run(60);ok(o.life===1000&&!p.beans,'miss')
 setup();p.beans=3;g.input(i,'o');run(45);ok(o.life===1000&&p.beans===3,'cost')
 setup();g.input(i,'o');run(5);o.chain=5;o.stun=35;run(start-4);ok(o.life===1000-Math.floor(damage*.75),'scaled')
 if(k===3){setup(600);o.mark=100;g.input(i,'o');run(24);ok(!o.mark&&o.life===620,'mark')}
}
console.log(n+' passed')
`)
