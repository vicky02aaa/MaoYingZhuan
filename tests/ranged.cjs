const fs=require('fs'),assert=require('assert')
process.chdir(__dirname+'/..')
eval(['combat','team'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+`
let count=0
function check(v,m){assert(v,m);count++}
for(let k=0;k<4;k++)for(let i=0;i<2;i++){
 let p,o,g,keys
 function setup(qi=100){g=new Duel(2,i?[0,k]:[k,0],true);g.intro=0;g.p[0].x=300;g.p[1].x=338;p=g.p[i];o=g.p[1-i];p.qi=qi;keys=[{},{}]}
 function run(n){while(n--)g.tick(keys)}
 function beats(key){
  setup();keys[i][key]=true;g.input(i,key);let a=[],time=0
  for(let t=0;t<145&&a.length<5;t++){
   const pre=o.life,q=p.qi,frozen=g.freeze
   run(1);if(frozen)continue
   if(key==='j'?o.life<pre:p.qi<q)a.push(time)
   time++
  }
  check(a.length===5,key+' count')
  return a.slice(1).map((n,j)=>n-a[j])
 }
 assert.deepStrictEqual(beats('j'),beats('uShot'));count++
 setup(9);g.input(i,'uShot');run(1);check(p.qi===9&&!p.a,'low')
 setup(10);g.input(i,'uShot');keys[i].uShot=true;run(1);check(!p.qi&&p.empty===180,'empty');run(175);check(!p.a&&!p.qi&&p.beans===1,'stop')
 setup(19);g.input(i,'lDash');run(1);check(!p.dash&&p.qi===19,'low dash')
 setup(20);g.input(i,'lDash');run(1);check(p.dash&&!p.qi&&p.empty===180,'dash')
 setup(0);g.input(i,'uShot',{s:true});run(1);check(p.a==='grab'&&!p.qi,'grab')
 setup();g.input(i,'uShot');run(1);check(p.qi===90,'cost');run(35);check(p.qi===95&&p.beans===1,'single')
 setup();p.beans=0;run(1801);check(!p.beans,'no refill')
}
console.log(count+' passed')
`)
