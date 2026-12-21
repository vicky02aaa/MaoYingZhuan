const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){console.log((function check(){
let count=0, hits=0;
for(const kind of [4,6])for(const form of [0,1,2])for(const side of [0,1])for(const gap of [60,475])for(let n=0;n<27;n++){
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
for(const kind of [4,6]){const g=new Duel(2,[kind,0],true),p=g.p[0];g.intro=0;g.freeze=4;g.input(0,'i',{u:true});
for(let t=0;t<12;t++)g.tick([{},{}]);if(p.a||p.nine)throw Error('buffer');
g.input(0,'i');for(let t=0;t<205;t++)g.tick([{},{}]);if(p.cd<330||p.phase2)throw Error('timeout '+p.cd);
}const log=[],modern=true;for(const [kind,route,form] of [[4,'111',1],[4,'222',2],[6,'110',1],[6,'222',2]]){
 const g=new Duel(2,[kind,0],true);g.intro=0;const [p,o]=g.p;
 p.x=238;o.x=304;p.meter=2;
 if(form){p.awake=360;p.school=form}
 for(let i=0;i<102;i++){
   if([0,29,58].includes(i)){
     const dir=route[i/29];g.input(0,'i',{u:dir==='1',s:dir==='2'})
   }
   g.tick([{},{}]);
   if(modern&&[0,29,58].includes(i)&&p.nine?.stage!==i/29)throw Error('route '+route+' '+i+' '+p.a+' '+g.freeze);
   if((kind===4?[9,38,70]:[14,43,75]).includes(i)){
      log.push([route,i,p.a,p.f,p.x,o.life,p.nine?.m[6],o.states.bleeding?.petals])
   }
 }
}
if(!log[2][7]||log[5][7]||log[3][4]<=304)throw Error('marks / cross');
return {count,hits,names}
})())}