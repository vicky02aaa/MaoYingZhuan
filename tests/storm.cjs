const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){console.log((function check(){
let count=0, hits=0;
for(const kind of [2,3])for(const form of [0,1,2])for(const side of [0,1])for(const gap of [60,475])for(let n=0;n<27;n++){
 const g=new Duel(2,side?[0,kind]:[kind,0],true),p=g.p[side],o=g.p[1-side];g.intro=0;
 g.p[0].x=60;g.p[1].x=60+gap;
 if(form){p.awake=450;p.school=form}
 const tick=()=>g.tick([{},{}]);
 for(let i=0;i<3;i++){
   const dir=Math.floor(n/3**i)%3;
   g.input(side,'i',{u:dir===1,s:dir===2});tick();
   if(p.nine?.stage!==i||p.nine.row!==dir)throw Error(JSON.stringify({side,gap,n,i,form,a:p.a,f:p.f,cd:p.cd,dir,phase:p.phase2,third:p.phase3}));
   for(let t=0;t<55;t++){
     if(i<2&&!g.freeze&&!g.slow&&(p.phase2||p.phase3))break;
     tick()
   }
 }
 if(!p.cd||p.phase2||p.phase3||!Number.isFinite(p.x+p.y))throw Error('end '+n);
 if(o.life<1500)hits++;
 count++
}
for(const kind of [2,3]){const g=new Duel(2,[kind,0],true),p=g.p[0];g.intro=0;g.freeze=4;g.input(0,'i',{u:true});
for(let t=0;t<12;t++)g.tick([{},{}]);if(p.a||p.nine)throw Error('buffer');
g.input(0,'i');for(let t=0;t<205;t++)g.tick([{},{}]);if(p.cd<330||p.phase2)throw Error('timeout '+p.cd);
}return {count,hits}})());const results=[];
for(const [kind,route,form,gap] of [[2,'000',1,132],[2,'112',2,72],[3,'210',2,188],[3,'222',1,131],[3,'222',0,34]]){
 const g=new Duel(2,[kind,0],true),[p,o]=g.p;g.intro=0;p.x=120;o.x=p.x+gap;p.meter=kind===2?2:1;p.beans=0;
 if(form){p.awake=350;p.school=form}
 for(let i=0;i<3;i++){
   g.input(0,'i',{u:route[i]==='1',s:route[i]==='2'});
   for(let j=0;j<80;j++){g.tick([{},{}]);if(i===0&&j>26||i===1&&j>22){if(!g.freeze&&!g.slow&&(p.phase2||p.phase3))break}}
 }
 results.push([route,p.beans,p.meter,o.mark,p.nine?.stage])
}
const e={x:105,y:180,tile:0,left:100,d:1,heroField:'groundVolt',cast:{}},map={width:640,tiles:[[108,205,193,'lift',true]]};
if(!stormTick(map,e)||e.x!==123||e.y!==193)throw Error('platform follow');map.tiles[0][4]=false;if(stormTick(map,e))throw Error('platform disappearance');
for(const kind of [2,3]){
 const g=new Duel(2,[kind,0],true),[p,o]=g.p;g.intro=0;p.x=185;o.x=302;p.meter=2;o.mark=160;
 g.input(0,'lDash',{u:true});
 for(let i=0;i<44;i++){g.tick([{},{}]);if(!g.freeze&&p.a==='rush'&&p.cancel)g.input(0,'i')}
 results.push([kind,p.nine?.stage,p.meter,p.qi])
}
assert(results.slice(0,5).every(v=>v[1]===1&&v[4]===2));
assert(results.slice(0,3).every(v=>v[2]===0&&!v[3]));
assert(results.slice(3,5).every(v=>v[2]===2&&v[3]>0));
assert(results.slice(5).every(v=>v[1]===0&&v[2]===2));
console.log(results)}