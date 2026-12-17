const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function setup(n){
 const g=new Duel(2,[0,1],true),[p,o]=g.p;g.intro=0;p.scroll=n;p.x=250;o.x=288
 function run(t){while(t--)g.tick()}
 function cast(){g.input(0,'extra');run(1)}
 function incoming(){g.shots.push({owner:o,source:0,x:p.x+6,y:p.y-30,v:-6,vy:0,age:0});run(1)}
 return {g,p,o,run,cast,incoming}
}
for(let count=1;count<=3;count++){
 let {g,p,o,cast,run}=setup(6);cast()
 for(let j=0;j<60&&p.chill<count;j++)run(1)
 assert.equal(p.chill,count);o.x=580
 let n=45*(1+count);assert.equal(o.ice,n);run(n-1);assert.equal(o.stun,1);run(1);assert.equal(o.stun,0);assert.equal(o.ice,0)
}
for(let beans=0;beans<=4;beans++){
 const {p,cast}=setup(8);p.beans=beans;cast();cast();assert.equal(p.beans,Math.min(beans+2,4));assert.equal(!!p.extraCD,beans!==4)
}
{
 const {p,o,cast,incoming}=setup(9);cast();incoming();assert.equal(o.life,932);assert.equal(p.life,1000);assert.equal(p.mirror,0)
}
for(const delay of [14,15,89]){
 const {p,run,cast,incoming,g}=setup(10);cast();run(delay-1);incoming()
 assert.equal(p.life,1000);assert.equal(p.perfect,delay<15);assert.equal(p.phaseTime,(delay<15?180:90)-delay)
 const x=p.x;g.tick([{l:true},{}]);assert(Math.abs(x-p.x-4.55*(delay<15?1.4:1))<.001)
 run(p.phaseTime);incoming();assert(p.life<1000)
}
{
 const {g,p,o,cast,run,incoming}=setup(11);cast();incoming();assert.equal(p.life,970);assert.equal(p.stun,0)
 o.scroll=6;g.input(1,'extra');run(32);assert(!p.ice&&!p.stun&&p.life<970)
 run(p.iron);incoming();assert(p.stun)
}
for(let i=8;i<12;i++)assert(new TrialRun(0,i).drafts.flat().every(x=>x.id!=='scroll'))
console.log('manuals passed')
for(const guard of [false,true]){
 const {g,p,o,cast}=setup(12);o.x=390;cast()
 for(let t=0;t<35;t++)g.tick([{}, {s:guard}])
 assert.equal(o.beans,guard?1:0);assert.equal(p.beans,1);assert.equal(o.life,guard?1000:966)
}
for(const [n,d,damage] of [[13,45,54],[14,208,42],[13,150,0]]){
 const {p,o,cast,run}=setup(n);o.x=p.x+d;cast();run(210);assert.equal(1000-o.life,damage)
}
for(const [x,y,end] of [[200,350,392],[200,500,350],[550,612,570]]){
 const {p,o,cast}=setup(15);p.x=x;o.x=y;cast();assert.equal(p.x,end);assert.equal(p.inv,0)
}
console.log('eight manuals passed')
`)
