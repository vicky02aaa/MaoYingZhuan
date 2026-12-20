const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let total=0
const ok=(v,s)=>{assert(v,s);total++}
for(let k=0;k<4;k++){
 let g,p,o
 function setup(d=38){g=new Duel(0,[k,0],true);[p,o]=g.p;p.x=200;o.x=200+d}
 function run(n,key){if(key)g.input(0,key);while(n--)g.tick()}
 setup();run(899);ok(p.beans===2,'start');run(1);ok(p.beans===2,'15s');run(2700);ok(p.beans===2,'no passive');p.beans=4
 run(1,'o');ok(!p.beans&&p.qi===100,'ultimate')
 setup();p.beans=3;run(1,'o');ok(!p.a&&p.beans===3,'blocked')
 setup();run(16,'i');ok(p.beans===3&&p.phase2,'first');while(g.freeze)run(1);run(18,'i');ok(p.beans===3&&p.combo===2,'second')
 run(32);p.x=200;o.x=238;o.y=310;o.inv=o.down=0;o.ground=true
 run(36,'extra');ok(p.beans===4&&p.extraCD&&p.cd&&p.qi===100,'K '+k)
 setup(400);run(40,'extra');ok(p.beans===2&&p.extraCD===scrolls[p.scroll][2]*60-39,'miss');run(p.extraCD-1);ok(p.extraCD===1,'clock');run(1);ok(!p.extraCD,'ready')
 setup();p.qi=20;run(1,'lDash');ok(!p.qi&&p.empty===180,'empty');run(180);ok(!p.qi&&!p.empty,'3 seconds');run(60);ok(p.qi===10,'regen')
 setup();g.hit(o,p,'j1',-1,'');run(3,'lDash');ok(!p.escapeCD&&p.beans===2,'independent');run(1,'escape');ok(p.beans===1&&p.escapeCD===900&&p.qi===100,'escape');run(899);ok(p.escapeCD===1,'cooldown');run(1);ok(!p.escapeCD,'15s ready')
 setup();p.beans=0;g.hit(o,p,'j1',-1,'');run(4,'escape');ok(!p.escapeCD&&p.stun,'no beans')
 for(let x of [14,626]){
  setup();p.x=x;run(12,'k');run(3,'k');ok(p.vy<0&&p.jumps===2&&Math.abs(p.x-x)>20,'wall');let v=p.vy;run(1,'k');ok(p.vy>v,'no third')
 }
}
let team=new Squad(2,[[0,1,2],[3,2,1]],true),a=team.p[0];team.intro=0
a.beans=3;a.qi=10;a.extraCD=320;team.switchIn(a)
ok(a.beans===3&&a.qi===10&&!a.extraCD&&a.bench.extraCD===320,'tag')
console.log(total+' passed')
`)
