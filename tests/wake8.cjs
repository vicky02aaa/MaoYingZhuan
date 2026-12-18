const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function stage(id,mode=2,chaos=true){
 const g=new Duel(mode,[0,1],false);useStage(g,id,chaos);g.intro=0;return g
}
for(let id=1;id<=10;id++)for(const side of [0,1]){
 const g=stage(id),p=g.p[side],o=g.p[1-side],s=g.props[side],d=p.d;
 assert.equal(stage(id,2,false).props.length,0)
 assert.equal(p.beans,2)
 if(s.type==='wind'||s.type==='gate'){
  p.x=s.x-44*d;g.input(side,'lDash');for(let i=0;i<4;i++)g.tick()
  if(s.type==='wind'){assert.equal(p.qi,100);assert.equal(p.dc,0)}
  else {assert.equal(p.x,g.props[1-side].x+18*d);assert(g.props[1-side].cd)}
 }else if(s.type==='spring'){
  p.x=s.x;p.qi=10;p.guard=20;const h=[{},{}];h[side]={s:true}
  for(let i=0;i<24;i++)g.tick(h)
  assert(p.qi>=45&&p.guard>=45)
 }else{
  p.x=s.x-34*d;o.x=s.x+90*d;g.input(side,'j')
  for(let i=0;i<12&&!s.cd;i++)g.tick()
  assert(o.vx*d>0&&!o.ground&&o.life===1500)
 }
 assert(s.cd>0,[id,side]);g.reset();assert(!g.props[side].cd)
}
console.log('20 interactions, both sides + standard isolation and rematch reset passed')
for(let k=0;k<10;k++)for(const side of [0,1]){
 const g=new Duel(2,[k,k],true),p=g.p[side];g.intro=0;
 Object.assign(p,{power:100,cd:301,extraCD:601});g.input(side,'wake');g.tick();
 assert.equal(p.cd,240);assert.equal(p.extraCD,480);assert(Math.abs(awakeRun(p)-1.36)<1e-6)
 p.cd=0;g.input(side,'i');g.tick();assert.equal(p.cd,288)
 const boost=awakeRun(p);for(let i=0;i<200;i++)g.tick()
 assert(awakeRun(p)<boost&&awakeRun(p)>1)
 for(let i=0;i<320;i++)g.tick()
 assert.equal(awakeRun(p),1)
 for(let a of ['j1','j2','j3','j4','j5','air','air2','air3','shot']){
  const sum=m=>m[0]+m[1]+m[2];assert(sum(combatMove(k,a,true))<sum(combatMove(k,a,false)))
 }
}
console.log('20 awakenings, cooldown, movement falloff and 180 motion timings passed')
const team=new Squad(2,[[0,1,2],[1,0,2]],true);assert(team.p.every(p=>p.beans===2))
const trial=new TrialRun(1,0);assert(trial.enter(0).p.every(p=>p.beans===2))
console.log('team and trial start beans passed')
`)
