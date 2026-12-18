const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
for(const side of [0,1]){
 let g,p,o
 function setup(){g=new Duel(2,[4,4],true);g.intro=0;p=g.p[side];o=g.p[1-side];p.life=500;p.x=side?400:240;o.x=640-p.x}
 function hit(a,def=''){g.hit(p,o,a,p.d,def,4)}
 setup();hit('shot','guard');assert(!o.states.bleeding)
 hit('shot');assert.equal(p.life,500);assert.equal(o.states.bleeding.petals,1)
 hit('j3');assert(p.life>500);hit('art4');assert.equal(o.states.bleeding.petals,3);
 const life=p.life;hit('phantom');assert.equal(p.life,life);assert.equal(o.states.bleeding.petals,3)
 hit('extra');assert.equal(o.states.bleeding.petals,1);assert.equal(p.meter,0)
 setup();hit('shot');while(g.freeze)g.tick();g.input(side,'lDash',{u:true});g.tick();assert.equal(p.a,'rush');assert.equal(p.qi,80);assert.equal(p.meter,0);assert.equal(g.fields.length,1)
 setup();Object.assign(p,{meter:2,stun:30,chain:1,beans:1});g.input(side,'escape',{s:true});g.tick();assert.equal(p.meter,1);assert.equal(p.beans,0);assert.equal(g.fields.length,1)
 setup();p.life=245;p.meter=3;hit('j1');assert.equal(p.fury,240);p.fury=0;hit('j1');assert(!p.fury)
 setup();p.power=100;g.input(side,'wake');g.tick();assert(p.awake&&p.meter===3)
 p.beans=4;g.input(side,'o');for(let i=0;i<36;i++)g.tick()
 assert(!p.awake&&!p.beans&&o.life===1084,[p.awake,p.beans,o.life])
 console.log('crimson mechanics OK',side)
}
`)
