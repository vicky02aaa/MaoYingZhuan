const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
const make=(distance=38)=>{
 const g=new Duel(2,[0,1],true);g.intro=0
 const [p,o]=g.p;p.x=320-distance/2;o.x=640-p.x;
 for(const u of g.p)u.maxHP=u.life=1300
 return {g,p,o,run:n=>{while(n-->0)g.tick()}}
}
let count=0
for(let kind=0;kind<10;kind++){
 for(const awake of [0,400]){
  const g=new Duel(2,[kind,1],true);g.intro=0;const p=g.p[0];p.awake=awake
  for(let j=1;j<=4;j++){
   g.input(0,'k');g.tick();assert.equal(p.jumps,Math.min(j,awake?3:2))
   for(let s=0;s<8;s++)g.tick()
  }
  for(let s=0;s<60;s++)g.tick()
  assert(p.ground&&!p.jumps)
 }
 for(const a of ['j1','j5','shot',openers[kind],'second','extra','scroll0','scroll2','scroll4','scroll5','scroll7',finishers[kind]]){
  const damage=awake=>{
   const g=new Duel(2,[kind,1],true),[p,o]=g.p;p.awake=awake;p.a=a;p.boost=!!awake
   g.hit(p,o,a,1,'');return 1500-o.life
  };
  const base=damage(0),actual=damage(300)
  const expected=a===finishers[kind]&&ultimateRates[a]?Math.round(1500*ultimateRates[a]):base
  assert.equal(actual,Math.round(expected*115/100),kind+' '+a);count++
 }
}
const {p,o,g}=make();p.awake=3;applyState(o,'poison',180,8,p);p.awake=0;
for(let i=0;i<180;i++)tickStates(g,o)
assert.equal(1300-o.life,28)
console.log(count,'damage comparisons, 20 jump sequences and poison passed')
`)
