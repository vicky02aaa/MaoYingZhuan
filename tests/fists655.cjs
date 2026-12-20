const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team','adventure','realms'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
const make=(distance=38)=>{
 const g=new Duel(2,[0,1],true);g.intro=0
 const [p,o]=g.p;p.x=320-distance/2;o.x=640-p.x;
 for(const u of g.p)u.maxHP=u.life=1300
 return {g,p,o,run:n=>{while(n-->0)g.tick()}}
}
for(const side of [0,1])for(let k=0;k<10;k++){
 const g=new Duel(2,[k,k],true);g.intro=0;const p=g.p[side],o=g.p[1-side];p.x=320-p.d*19;o.x=320+p.d*19
 let hits=[],inputs=[]
 for(let i=0;i<170;i++){
  if(!i||p.a&&p.hit&&!g.freeze&&p.a!=='j5'&&inputs.length<5){g.input(side,'j');inputs.push(i)}
  const n=o.life;g.tick()
  if(o.life<n&&p.a)hits.push(p.a)
 }
 assert.deepStrictEqual(hits,['j1','j2','j3','j4','j5']);assert.equal(inputs.length,5)
 console.log(k,side,hits.join(','),inputs.join(','),1500-o.life)
}
for(let k=0;k<10;k++)for(const a of Object.keys(normalRank)){
 const damage=awake=>{const g=new Duel(2,[k,1],true),[p,o]=g.p;p.a=a;p.awake=awake;g.hit(p,o,a,1,'');return 1500-o.life};
 const n=damage(0);assert(n>0);assert.equal(damage(400),Math.round(n*115/100),k+'/'+a)
}
`)
